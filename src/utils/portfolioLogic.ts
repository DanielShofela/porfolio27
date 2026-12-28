import type {
  CaseStudyMode,
  PortfolioProject,
  ProjectStatus,
} from '../types';

export const AUTHORIZED_ADMIN_EMAIL = 'digitalsoutien@gmail.com';

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 120);
}

export function sanitizeId(input: string): string {
  const cleaned = input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9_-]/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-+|-+$/g, '');
  return (cleaned || `item-${Date.now()}`).slice(0, 120);
}

export function isValidSafeUrl(url: string, allowMailto = false): boolean {
  const trimmed = url.trim();
  if (!trimmed) return true;
  if (trimmed.startsWith('/src/assets/images/') || trimmed.startsWith('/assets/')) {
    return trimmed.length <= 1200;
  }
  try {
    const parsed = new URL(trimmed);
    const allowed = allowMailto
      ? ['https:', 'http:', 'mailto:']
      : ['https:', 'http:'];
    return allowed.includes(parsed.protocol) && trimmed.length <= 1200;
  } catch {
    return false;
  }
}

export function filterAndSortProjects(
  projects: PortfolioProject[],
  categorySlug: string,
  options?: { includeDrafts?: boolean }
): PortfolioProject[] {
  const includeDrafts = options?.includeDrafts ?? false;
  return projects
    .filter((project) => (includeDrafts ? true : project.status === 'Published'))
    .filter((project) =>
      categorySlug === 'all' ? true : project.category === categorySlug
    )
    .slice()
    .sort((a, b) => {
      if (a.sortOrder !== b.sortOrder) return a.sortOrder - b.sortOrder;
      return b.year.localeCompare(a.year);
    });
}

export function getCaseStudyMode(categorySlug: string): CaseStudyMode {
  switch (categorySlug) {
    case 'branding':
      return 'branding';
    case 'graphic-design':
      return 'poster';
    case 'motion-design':
    case 'video':
      return 'motion';
    case 'illustration':
      return 'illustration';
    default:
      return 'editorial';
  }
}

export function getVideoEmbedInfo(
  rawUrl: string
): { kind: 'youtube' | 'vimeo' | 'direct' | 'link'; src: string } | null {
  const trimmed = rawUrl.trim();
  if (!trimmed || !isValidSafeUrl(trimmed)) return null;

  try {
    const url = new URL(trimmed);
    const host = url.hostname.replace(/^www\./, '').toLowerCase();

    // YouTube
    if (host === 'youtube.com' || host === 'm.youtube.com') {
      const id = url.searchParams.get('v');
      if (id && /^[a-zA-Z0-9_-]{6,20}$/.test(id)) {
        return { kind: 'youtube', src: `https://www.youtube-nocookie.com/embed/${id}` };
      }
      const shortsMatch = url.pathname.match(/^\/(embed|shorts)\/([a-zA-Z0-9_-]{6,20})/);
      if (shortsMatch) {
        return {
          kind: 'youtube',
          src: `https://www.youtube-nocookie.com/embed/${shortsMatch[2]}`,
        };
      }
    }
    if (host === 'youtu.be') {
      const id = url.pathname.slice(1).split('/')[0];
      if (id && /^[a-zA-Z0-9_-]{6,20}$/.test(id)) {
        return { kind: 'youtube', src: `https://www.youtube-nocookie.com/embed/${id}` };
      }
    }

    // Vimeo
    if (host === 'vimeo.com' || host === 'player.vimeo.com') {
      const match = url.pathname.match(/(?:video\/)?(\d{5,15})/);
      if (match) {
        return { kind: 'vimeo', src: `https://player.vimeo.com/video/${match[1]}` };
      }
    }

    // Direct video asset (Cloudinary, MP4, WebM, MOV)
    if (/\.(mp4|webm|ogg|mov)(\?.*)?$/i.test(url.pathname)) {
      return { kind: 'direct', src: trimmed };
    }

    return { kind: 'link', src: trimmed };
  } catch {
    return null;
  }
}

export interface ContactValidationResult {
  valid: boolean;
  errors: Partial<Record<'name' | 'email' | 'subject' | 'message', string>>;
}

export function validateContactForm(input: {
  name: string;
  email: string;
  subject: string;
  message: string;
}): ContactValidationResult {
  const errors: ContactValidationResult['errors'] = {};
  const name = input.name.trim();
  const email = input.email.trim();
  const subject = input.subject.trim();
  const message = input.message.trim();

  if (name.length < 1) {
    errors.name = 'Please enter your name.';
  } else if (name.length > 120) {
    errors.name = 'Name must be 120 characters or fewer.';
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 200) {
    errors.email = 'Please enter a valid email address.';
  }

  if (subject.length > 180) {
    errors.subject = 'Subject must be 180 characters or fewer.';
  }

  if (message.length < 5) {
    errors.message = 'Please write at least 5 characters.';
  } else if (message.length > 3000) {
    errors.message = 'Message must be 3,000 characters or fewer.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function validateProjectDraft(project: {
  title: string;
  slug: string;
  category: string;
  year: string;
  coverImage: string;
  status: ProjectStatus;
}): { valid: boolean; errors: string[] } {
  const errors: string[] = [];
  if (!project.title.trim() || project.title.trim().length > 160) {
    errors.push('Title is required (max 160 characters).');
  }
  if (!/^[a-z0-9-]+$/.test(project.slug.trim()) || project.slug.trim().length > 160) {
    errors.push('Slug must use lowercase letters, numbers, and hyphens only.');
  }
  if (!project.category.trim()) {
    errors.push('Please select a category.');
  }
  if (!/^\d{4}(?:\s*-\s*\d{4})?$/.test(project.year.trim()) && project.year.trim().length < 4) {
    errors.push('Year must be at least 4 characters (e.g. 2026).');
  }
  if (!isValidSafeUrl(project.coverImage)) {
    errors.push('Cover image URL must use http://, https://, or a local asset path.');
  }
  if (project.status !== 'Draft' && project.status !== 'Published') {
    errors.push('Status must be Draft or Published.');
  }
  return { valid: errors.length === 0, errors };
}

export function getRelatedProjects(
  allProjects: PortfolioProject[],
  current: PortfolioProject,
  max = 3
): PortfolioProject[] {
  const published = allProjects.filter(
    (p) => p.status === 'Published' && p.id !== current.id
  );
  const sameCat = published.filter((p) => p.category === current.category);
  const others = published.filter((p) => p.category !== current.category);
  return [...sameCat, ...others].slice(0, max);
}
