import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  db,
  handleFirestoreError,
  OperationType,
} from './firebase';
import {
  DEFAULT_CATEGORIES,
  DEFAULT_PROFILE,
  DEFAULT_SETTINGS,
  DEFAULT_SKILLS,
  DEFAULT_SOCIAL_LINKS,
  PLACEHOLDER_PROJECTS,
} from '../data/defaultContent';
import type {
  CategoryItem,
  ContactMessage,
  MediaAsset,
  MessageStatus,
  PortfolioProject,
  ProfileData,
  SiteSettings,
  SkillItem,
  SocialLinkItem,
} from '../types';
import { sanitizeId } from '../utils/portfolioLogic';

export interface PublicPortfolioBundle {
  profile: ProfileData;
  settings: SiteSettings;
  categories: CategoryItem[];
  skills: SkillItem[];
  socialLinks: SocialLinkItem[];
  projects: PortfolioProject[];
  fromFirestore: boolean;
}

/**
 * Fetches publicly readable portfolio documents from Firestore, falling back cleanly
 * to exhibition placeholder defaults when the database has not yet been seeded.
 */
export async function fetchPublicPortfolio(): Promise<PublicPortfolioBundle> {
  const [profileSnap, settingsSnap, catSnap, skillSnap, socialSnap, projSnap] =
    await Promise.all([
      getDoc(doc(db, 'profile', 'main')).catch(() => null),
      getDoc(doc(db, 'settings', 'site')).catch(() => null),
      getDocs(query(collection(db, 'categories'), orderBy('sortOrder', 'asc'), limit(30))).catch(
        () => null
      ),
      getDocs(query(collection(db, 'skills'), orderBy('sortOrder', 'asc'), limit(40))).catch(
        () => null
      ),
      getDocs(query(collection(db, 'socialLinks'), orderBy('sortOrder', 'asc'), limit(20))).catch(
        () => null
      ),
      getDocs(
        query(
          collection(db, 'projects'),
          where('status', '==', 'Published'),
          limit(60)
        )
      ).catch(() => null),
    ]);

  const categories =
    catSnap && !catSnap.empty
      ? catSnap.docs.map((d) => d.data() as CategoryItem)
      : DEFAULT_CATEGORIES;

  const skills =
    skillSnap && !skillSnap.empty
      ? skillSnap.docs.map((d) => d.data() as SkillItem)
      : DEFAULT_SKILLS;

  const socialLinks =
    socialSnap && !socialSnap.empty
      ? socialSnap.docs.map((d) => d.data() as SocialLinkItem)
      : DEFAULT_SOCIAL_LINKS;

  const projects =
    projSnap && !projSnap.empty
      ? (projSnap.docs.map((d) => d.data() as PortfolioProject) as PortfolioProject[]).sort(
          (a, b) => a.sortOrder - b.sortOrder
        )
      : PLACEHOLDER_PROJECTS;

  const profile =
    profileSnap && profileSnap.exists()
      ? (profileSnap.data() as ProfileData)
      : DEFAULT_PROFILE;

  const settings =
    settingsSnap && settingsSnap.exists()
      ? (settingsSnap.data() as SiteSettings)
      : DEFAULT_SETTINGS;

  return {
    profile,
    settings,
    categories,
    skills,
    socialLinks,
    projects,
    fromFirestore: Boolean(
      (projSnap && !projSnap.empty) ||
        (profileSnap && profileSnap.exists()) ||
        (catSnap && !catSnap.empty)
    ),
  };
}

/**
 * Check whether current signed-in UID has an explicit /admins/{uid} record
 * (used in addition to verified owner email check).
 */
export async function checkAdminDocExists(uid: string): Promise<boolean> {
  try {
    const snap = await getDoc(doc(db, 'admins', uid));
    return snap.exists();
  } catch {
    return false;
  }
}

/**
 * Public visitor contact form submission (PII-isolated create-only collection).
 */
export async function submitContactMessage(input: {
  name: string;
  email: string;
  subject: string;
  message: string;
}): Promise<string> {
  const id = sanitizeId(`msg-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`);
  const path = `messages/${id}`;
  try {
    await setDoc(doc(db, 'messages', id), {
      id,
      name: input.name.trim().slice(0, 120),
      email: input.email.trim().slice(0, 200),
      subject: input.subject.trim().slice(0, 180),
      message: input.message.trim().slice(0, 3000),
      status: 'Unread',
      createdAt: serverTimestamp(),
    });
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

/**
 * Admin: One-time studio seed so the admin can initialize Firestore collections
 * from the curated exhibition structure and placeholder slots.
 */
export async function seedStarterContent(): Promise<void> {
  try {
    const batch = writeBatch(db);
    batch.set(doc(db, 'profile', 'main'), {
      ...DEFAULT_PROFILE,
      updatedAt: serverTimestamp(),
    });
    batch.set(doc(db, 'settings', 'site'), {
      ...DEFAULT_SETTINGS,
      updatedAt: serverTimestamp(),
    });
    for (const cat of DEFAULT_CATEGORIES) {
      batch.set(doc(db, 'categories', cat.id), {
        ...cat,
        updatedAt: serverTimestamp(),
      });
    }
    for (const skill of DEFAULT_SKILLS) {
      batch.set(doc(db, 'skills', skill.id), {
        ...skill,
        updatedAt: serverTimestamp(),
      });
    }
    for (const link of DEFAULT_SOCIAL_LINKS) {
      batch.set(doc(db, 'socialLinks', link.id), {
        ...link,
        updatedAt: serverTimestamp(),
      });
    }
    await batch.commit();

    const projBatch = writeBatch(db);
    for (const proj of PLACEHOLDER_PROJECTS) {
      projBatch.set(doc(db, 'projects', proj.id), {
        ...proj,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    await projBatch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'seed');
  }
}

/**
 * Admin Data Loaders
 */
export async function fetchAllAdminData() {
  try {
    const [profileSnap, settingsSnap, catSnap, skillSnap, socialSnap, projSnap, mediaSnap, msgSnap] =
      await Promise.all([
        getDoc(doc(db, 'profile', 'main')),
        getDoc(doc(db, 'settings', 'site')),
        getDocs(query(collection(db, 'categories'), orderBy('sortOrder', 'asc'), limit(40))),
        getDocs(query(collection(db, 'skills'), orderBy('sortOrder', 'asc'), limit(60))),
        getDocs(query(collection(db, 'socialLinks'), orderBy('sortOrder', 'asc'), limit(30))),
        getDocs(query(collection(db, 'projects'), limit(100))),
        getDocs(query(collection(db, 'media'), limit(120))),
        getDocs(query(collection(db, 'messages'), limit(100))),
      ]);

    const projects = projSnap.docs
      .map((d) => d.data() as PortfolioProject)
      .sort((a, b) => a.sortOrder - b.sortOrder);
    const categories = catSnap.docs.map((d) => d.data() as CategoryItem);
    const skills = skillSnap.docs.map((d) => d.data() as SkillItem);
    const socialLinks = socialSnap.docs.map((d) => d.data() as SocialLinkItem);
    const media = mediaSnap.docs.map((d) => d.data() as MediaAsset);
    const messages = msgSnap.docs.map((d) => d.data() as ContactMessage);

    return {
      profile: profileSnap.exists() ? (profileSnap.data() as ProfileData) : DEFAULT_PROFILE,
      settings: settingsSnap.exists() ? (settingsSnap.data() as SiteSettings) : DEFAULT_SETTINGS,
      categories: categories.length ? categories : DEFAULT_CATEGORIES,
      skills: skills.length ? skills : DEFAULT_SKILLS,
      socialLinks: socialLinks.length ? socialLinks : DEFAULT_SOCIAL_LINKS,
      projects,
      media,
      messages,
      isSeeded: projSnap.size > 0 || catSnap.size > 0 || profileSnap.exists(),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'admin-dashboard');
  }
}

export async function saveProject(project: PortfolioProject, isNew: boolean): Promise<void> {
  const id = sanitizeId(project.id || project.slug || project.title);
  const path = `projects/${id}`;
  const payload = {
    id,
    title: project.title.trim().slice(0, 160),
    slug: project.slug.trim().toLowerCase().slice(0, 160),
    category: project.category.trim().slice(0, 80),
    year: project.year.trim().slice(0, 16),
    client: (project.client || '').trim().slice(0, 140),
    shortDescription: (project.shortDescription || '').trim().slice(0, 600),
    projectContext: (project.projectContext || '').trim().slice(0, 3000),
    creativeChallenge: (project.creativeChallenge || '').trim().slice(0, 3000),
    creativeDirection: (project.creativeDirection || '').trim().slice(0, 3000),
    myContribution: (project.myContribution || '').trim().slice(0, 2000),
    creativeProcess: (project.creativeProcess || '').trim().slice(0, 3000),
    deliverables: (project.deliverables || []).slice(0, 20),
    coverImage: (project.coverImage || '').trim().slice(0, 1200),
    coverAlt: (project.coverAlt || project.title).trim().slice(0, 240),
    layoutFormat: project.layoutFormat || 'square',
    accentColor: (project.accentColor || '#2E5BFF').slice(0, 32),
    isPlaceholder: Boolean(project.isPlaceholder),
    gallery: (project.gallery || []).slice(0, 20),
    videos: (project.videos || []).slice(0, 10),
    featured: Boolean(project.featured),
    sortOrder: Number.isFinite(project.sortOrder) ? project.sortOrder : 1,
    status: project.status,
  };

  try {
    if (isNew) {
      await setDoc(doc(db, 'projects', id), {
        ...payload,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      const ref = doc(db, 'projects', id);
      const snap = await getDoc(ref);
      if (!snap.exists()) {
        await setDoc(ref, {
          ...payload,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } else {
        await updateDoc(ref, {
          title: payload.title,
          slug: payload.slug,
          category: payload.category,
          year: payload.year,
          client: payload.client,
          shortDescription: payload.shortDescription,
          projectContext: payload.projectContext,
          creativeChallenge: payload.creativeChallenge,
          creativeDirection: payload.creativeDirection,
          myContribution: payload.myContribution,
          creativeProcess: payload.creativeProcess,
          deliverables: payload.deliverables,
          coverImage: payload.coverImage,
          coverAlt: payload.coverAlt,
          layoutFormat: payload.layoutFormat,
          accentColor: payload.accentColor,
          isPlaceholder: payload.isPlaceholder,
          gallery: payload.gallery,
          videos: payload.videos,
          featured: payload.featured,
          sortOrder: payload.sortOrder,
          status: payload.status,
          updatedAt: serverTimestamp(),
        });
      }
    }
  } catch (error) {
    handleFirestoreError(error, isNew ? OperationType.CREATE : OperationType.UPDATE, path);
  }
}

export async function removeProject(id: string): Promise<void> {
  const path = `projects/${id}`;
  try {
    await deleteDoc(doc(db, 'projects', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function saveCategory(cat: CategoryItem): Promise<void> {
  const id = sanitizeId(cat.id || cat.slug || cat.name);
  const path = `categories/${id}`;
  try {
    const ref = doc(db, 'categories', id);
    const snap = await getDoc(ref);
    const body = {
      code: (cat.code || '00').slice(0, 8),
      name: cat.name.trim().slice(0, 80),
      slug: cat.slug.trim().toLowerCase().slice(0, 80),
      filterLabel: (cat.filterLabel || cat.name.toUpperCase()).slice(0, 60),
      description: (cat.description || '').slice(0, 600),
      accentHex: (cat.accentHex || '#2E5BFF').slice(0, 16),
      sortOrder: Number.isFinite(cat.sortOrder) ? cat.sortOrder : 1,
      updatedAt: serverTimestamp(),
    };
    if (snap.exists()) {
      await updateDoc(ref, body);
    } else {
      await setDoc(ref, { id, ...body });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function removeCategory(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'categories', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `categories/${id}`);
  }
}

export async function saveSkill(skill: SkillItem): Promise<void> {
  const id = sanitizeId(skill.id || skill.name);
  const path = `skills/${id}`;
  try {
    const ref = doc(db, 'skills', id);
    const snap = await getDoc(ref);
    const body = {
      name: skill.name.trim().slice(0, 80),
      group: (skill.group || 'Creative Tool').slice(0, 80),
      shortCode: (skill.shortCode || skill.name.slice(0, 2)).slice(0, 8),
      description: (skill.description || '').slice(0, 240),
      iconColor: (skill.iconColor || '#2E5BFF').slice(0, 16),
      sortOrder: Number.isFinite(skill.sortOrder) ? skill.sortOrder : 1,
      updatedAt: serverTimestamp(),
    };
    if (snap.exists()) {
      await updateDoc(ref, body);
    } else {
      await setDoc(ref, { id, ...body });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function removeSkill(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'skills', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `skills/${id}`);
  }
}

export async function saveSocialLink(link: SocialLinkItem): Promise<void> {
  const id = sanitizeId(link.id || link.platform);
  const path = `socialLinks/${id}`;
  try {
    const ref = doc(db, 'socialLinks', id);
    const snap = await getDoc(ref);
    const body = {
      platform: link.platform.trim().slice(0, 60),
      label: link.label.trim().slice(0, 80),
      handle: (link.handle || '').slice(0, 120),
      url: link.url.trim().slice(0, 1000),
      sortOrder: Number.isFinite(link.sortOrder) ? link.sortOrder : 1,
      updatedAt: serverTimestamp(),
    };
    if (snap.exists()) {
      await updateDoc(ref, body);
    } else {
      await setDoc(ref, { id, ...body });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function removeSocialLink(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'socialLinks', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `socialLinks/${id}`);
  }
}

export async function saveProfile(profile: ProfileData): Promise<void> {
  try {
    await setDoc(doc(db, 'profile', 'main'), {
      displayName: profile.displayName.trim().slice(0, 100),
      roleTitle: profile.roleTitle.trim().slice(0, 120),
      portraitUrl: (profile.portraitUrl || '').trim().slice(0, 1000),
      portraitAlt: (profile.portraitAlt || '').trim().slice(0, 240),
      shortBio: (profile.shortBio || '').slice(0, 1500),
      philosophy: (profile.philosophy || '').slice(0, 1500),
      location: (profile.location || '').slice(0, 120),
      availability: (profile.availability || '').slice(0, 120),
      email: (profile.email || '').slice(0, 200),
      whatsapp: (profile.whatsapp || '').slice(0, 80),
      expertiseSummary: (profile.expertiseSummary || []).slice(0, 10),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'profile/main');
  }
}

export async function saveSiteSettings(settings: SiteSettings): Promise<void> {
  try {
    await setDoc(doc(db, 'settings', 'site'), {
      siteTitle: settings.siteTitle.trim().slice(0, 120),
      heroHeadlineLine1: (settings.heroHeadlineLine1 || 'VISUAL IDEAS.').slice(0, 60),
      heroHeadlineLine2: (settings.heroHeadlineLine2 || 'CREATIVE WORLDS.').slice(0, 60),
      heroSubtext: (settings.heroSubtext || '').slice(0, 300),
      introEnabled: Boolean(settings.introEnabled),
      contactHeadline: (settings.contactHeadline || "LET'S MAKE SOMETHING CREATIVE.").slice(0, 100),
      contactSubtext: (settings.contactSubtext || '').slice(0, 300),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'settings/site');
  }
}

export async function saveMediaAsset(asset: Omit<MediaAsset, 'createdAt'>): Promise<void> {
  const id = sanitizeId(asset.id || `media-${Date.now()}`);
  const path = `media/${id}`;
  try {
    await setDoc(doc(db, 'media', id), {
      id,
      url: asset.url.trim().slice(0, 1200),
      thumbnailUrl: (asset.thumbnailUrl || '').trim().slice(0, 1200),
      publicId: (asset.publicId || '').slice(0, 260),
      resourceType: asset.resourceType,
      alt: (asset.alt || '').slice(0, 240),
      title: (asset.title || '').slice(0, 160),
      source: asset.source,
      width: Number.isFinite(asset.width) ? asset.width : 0,
      height: Number.isFinite(asset.height) ? asset.height : 0,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function removeMediaAsset(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'media', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `media/${id}`);
  }
}

export async function updateMessageStatus(id: string, status: MessageStatus): Promise<void> {
  try {
    await updateDoc(doc(db, 'messages', id), { status });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `messages/${id}`);
  }
}

export async function removeMessage(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'messages', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `messages/${id}`);
  }
}
