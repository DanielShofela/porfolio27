import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import express from 'express';
import { getApp, getApps, initializeApp as initAdminApp } from 'firebase-admin/app';
import { getAuth as getAdminAuth } from 'firebase-admin/auth';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const configPath = path.resolve(__dirname, 'firebase-applet-config.json');
let firebaseProjectId = process.env.FIREBASE_PROJECT_ID || '';
if (fs.existsSync(configPath)) {
  try {
    const parsed = JSON.parse(fs.readFileSync(configPath, 'utf-8'));
    firebaseProjectId = parsed.projectId || firebaseProjectId;
  } catch {
    // Fallback to env var if config file cannot be parsed
  }
}

const adminApp =
  getApps().length > 0
    ? getApp()
    : initAdminApp(firebaseProjectId ? { projectId: firebaseProjectId } : undefined);

const DEFAULT_ADMIN_EMAILS = ['digitalsoutien@gmail.com'];
function getAllowedAdmins(): string[] {
  const raw = process.env.ADMIN_EMAILS;
  if (!raw) return DEFAULT_ADMIN_EMAILS;
  return raw
    .split(',')
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
}

function isCloudinaryConfigured(): boolean {
  return Boolean(
    process.env.CLOUDINARY_CLOUD_NAME &&
      process.env.CLOUDINARY_API_KEY &&
      process.env.CLOUDINARY_API_SECRET
  );
}

async function verifyAdminRequest(
  req: express.Request,
  res: express.Response
): Promise<{ email: string; uid: string } | null> {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Missing Authorization Bearer token.' });
    return null;
  }
  const token = authHeader.slice('Bearer '.length).trim();
  if (!token) {
    res.status(401).json({ error: 'Empty authorization token.' });
    return null;
  }
  try {
    const decoded = await getAdminAuth(adminApp).verifyIdToken(token);
    const email = (decoded.email || '').toLowerCase();
    const allowed = getAllowedAdmins();
    if (!decoded.email_verified || !email || !allowed.includes(email)) {
      res.status(403).json({ error: 'Account is not authorized for admin media uploads.' });
      return null;
    }
    return { email, uid: decoded.uid };
  } catch {
    res.status(401).json({ error: 'Invalid or expired Firebase ID token.' });
    return null;
  }
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.get('/api/cloudinary/status', (_req, res) => {
    res.json({
      configured: isCloudinaryConfigured(),
      folder: process.env.CLOUDINARY_UPLOAD_FOLDER || 'shofela-portfolio',
    });
  });

  // Secure server-side Cloudinary upload signature route
  app.post('/api/cloudinary/signature', async (req, res) => {
    const admin = await verifyAdminRequest(req, res);
    if (!admin) return;

    if (!isCloudinaryConfigured()) {
      res.status(503).json({
        configured: false,
        error:
          'Cloudinary environment variables are not configured. Use the direct URL fallback or set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET in Secrets.',
      });
      return;
    }

    const cloudName = process.env.CLOUDINARY_CLOUD_NAME!;
    const apiKey = process.env.CLOUDINARY_API_KEY!;
    const apiSecret = process.env.CLOUDINARY_API_SECRET!;

    const requestedResourceType =
      req.body?.resourceType === 'video' ? 'video' : 'image';
    const rawFolder =
      typeof req.body?.folder === 'string' && req.body.folder.trim()
        ? req.body.folder.trim()
        : process.env.CLOUDINARY_UPLOAD_FOLDER || 'shofela-portfolio';
    const folder = rawFolder.replace(/[^a-zA-Z0-9/_-]/g, '').slice(0, 80) || 'shofela-portfolio';
    const timestamp = Math.round(Date.now() / 1000);

    // Cloudinary requires parameters sorted alphabetically before signing
    const paramsToSign = `folder=${folder}&timestamp=${timestamp}`;
    const signature = crypto
      .createHash('sha1')
      .update(`${paramsToSign}${apiSecret}`)
      .digest('hex');

    res.json({
      configured: true,
      cloudName,
      apiKey,
      timestamp,
      folder,
      signature,
      resourceType: requestedResourceType,
    });
  });

  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(distPath, 'index.html'));
    });
  }

  const port = Number(process.env.PORT) || 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`SHOFELA portfolio server listening on http://localhost:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
