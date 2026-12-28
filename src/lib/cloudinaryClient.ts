import { auth } from './firebase';

export interface CloudinaryStatus {
  configured: boolean;
  folder: string;
}

export interface UploadedMediaResult {
  url: string;
  thumbnailUrl?: string;
  publicId: string;
  resourceType: 'image' | 'video';
  width: number;
  height: number;
}

export async function fetchCloudinaryStatus(): Promise<CloudinaryStatus> {
  try {
    const res = await fetch('/api/cloudinary/status');
    if (!res.ok) return { configured: false, folder: 'shofela-portfolio' };
    return (await res.json()) as CloudinaryStatus;
  } catch {
    return { configured: false, folder: 'shofela-portfolio' };
  }
}

/**
 * Requests a short-lived signed upload payload from our Node backend (verifying
 * the caller's Firebase ID token) and uploads directly to Cloudinary with progress.
 */
export async function uploadToCloudinarySigned(
  file: File,
  onProgress?: (percent: number) => void
): Promise<UploadedMediaResult> {
  const user = auth.currentUser;
  if (!user) {
    throw new Error('You must be signed in as an authorized administrator.');
  }

  const idToken = await user.getIdToken();
  const resourceType: 'image' | 'video' = file.type.startsWith('video/')
    ? 'video'
    : 'image';

  const sigRes = await fetch('/api/cloudinary/signature', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${idToken}`,
    },
    body: JSON.stringify({ resourceType }),
  });

  const sigData = await sigRes.json();
  if (!sigRes.ok) {
    throw new Error(sigData?.error || 'Could not obtain upload signature.');
  }

  const formData = new FormData();
  formData.append('file', file);
  formData.append('api_key', sigData.apiKey);
  formData.append('timestamp', String(sigData.timestamp));
  formData.append('signature', sigData.signature);
  formData.append('folder', sigData.folder);

  const endpoint = `https://api.cloudinary.com/v1_1/${sigData.cloudName}/${resourceType}/upload`;

  return new Promise<UploadedMediaResult>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('POST', endpoint);

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable && onProgress) {
        onProgress(Math.round((event.loaded / event.total) * 100));
      }
    };

    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        try {
          const parsed = JSON.parse(xhr.responseText);
          const url: string = parsed.secure_url || parsed.url;
          const thumbnailUrl =
            resourceType === 'video' && parsed.public_id
              ? `https://res.cloudinary.com/${sigData.cloudName}/video/upload/so_0/${parsed.public_id}.jpg`
              : url;
          resolve({
            url,
            thumbnailUrl,
            publicId: parsed.public_id || '',
            resourceType,
            width: Number(parsed.width) || 0,
            height: Number(parsed.height) || 0,
          });
        } catch {
          reject(new Error('Invalid upload response from Cloudinary.'));
        }
      } else {
        reject(new Error(`Cloudinary upload failed (${xhr.status}).`));
      }
    };

    xhr.onerror = () => {
      reject(new Error('Network error while uploading to Cloudinary.'));
    };

    xhr.send(formData);
  });
}
