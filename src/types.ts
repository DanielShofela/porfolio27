export type ProjectStatus = 'Draft' | 'Published';

export type ProjectLayoutFormat =
  | 'featured'
  | 'tall'
  | 'wide'
  | 'square'
  | 'compact'
  | 'full';

export type CaseStudyMode =
  | 'branding'
  | 'poster'
  | 'motion'
  | 'illustration'
  | 'editorial';

export interface GalleryItem {
  id: string;
  url: string;
  alt: string;
  caption?: string;
  aspect?: 'landscape' | 'portrait' | 'square' | 'wide';
}

export interface VideoItem {
  id: string;
  title: string;
  url: string;
  thumbnailUrl?: string;
  duration?: string;
}

export interface PortfolioProject {
  id: string;
  title: string;
  slug: string;
  category: string; // matches category slug e.g. 'graphic-design', 'branding', 'motion-design'
  year: string;
  client: string;
  shortDescription: string;
  projectContext: string;
  creativeChallenge: string;
  creativeDirection: string;
  myContribution: string;
  creativeProcess: string;
  deliverables: string[];
  coverImage: string;
  coverAlt: string;
  layoutFormat: ProjectLayoutFormat;
  accentColor: string;
  isPlaceholder: boolean;
  gallery: GalleryItem[];
  videos: VideoItem[];
  featured: boolean;
  sortOrder: number;
  status: ProjectStatus;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface CategoryItem {
  id: string;
  code: string;
  name: string;
  slug: string;
  filterLabel: string;
  description: string;
  accentHex: string;
  sortOrder: number;
  updatedAt?: unknown;
}

export interface SkillItem {
  id: string;
  name: string;
  group: string;
  shortCode: string;
  description: string;
  iconColor: string;
  sortOrder: number;
  updatedAt?: unknown;
}

export interface ProfileData {
  displayName: string;
  roleTitle: string;
  portraitUrl: string;
  portraitAlt: string;
  shortBio: string;
  philosophy: string;
  location: string;
  availability: string;
  email: string;
  whatsapp: string;
  expertiseSummary: string[];
  updatedAt?: unknown;
}

export interface SocialLinkItem {
  id: string;
  platform: string;
  label: string;
  handle: string;
  url: string;
  sortOrder: number;
  updatedAt?: unknown;
}

export interface MediaAsset {
  id: string;
  url: string;
  thumbnailUrl?: string;
  publicId?: string;
  resourceType: 'image' | 'video';
  alt: string;
  title: string;
  source: 'cloudinary' | 'url' | 'local';
  width?: number;
  height?: number;
  createdAt?: unknown;
}

export type MessageStatus = 'Unread' | 'Read' | 'Archived';

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  status: MessageStatus;
  createdAt?: unknown;
}

export interface SiteSettings {
  siteTitle: string;
  heroHeadlineLine1: string;
  heroHeadlineLine2: string;
  heroSubtext: string;
  introEnabled: boolean;
  contactHeadline: string;
  contactSubtext: string;
  updatedAt?: unknown;
}

export type AdminSection =
  | 'overview'
  | 'projects'
  | 'categories'
  | 'media'
  | 'profile'
  | 'skills'
  | 'social'
  | 'messages'
  | 'settings';
