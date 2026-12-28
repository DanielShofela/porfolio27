import React, { useCallback, useEffect, useState } from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  ArrowLeft,
  Check,
  Copy,
  Database,
  FolderKanban,
  Image as ImageIcon,
  Layers,
  LayoutDashboard,
  Link2,
  LogOut,
  Mail,
  Menu,
  Plus,
  Settings as SettingsIcon,
  ShieldAlert,
  Trash2,
  Upload,
  User as UserIcon,
  Wrench,
  X,
} from 'lucide-react';
import {
  fetchCloudinaryStatus,
  uploadToCloudinarySigned,
} from '../../lib/cloudinaryClient';
import { auth, googleProvider } from '../../lib/firebase';
import {
  checkAdminDocExists,
  fetchAllAdminData,
  removeCategory,
  removeMediaAsset,
  removeMessage,
  removeProject,
  removeSkill,
  removeSocialLink,
  saveCategory,
  saveMediaAsset,
  saveProfile,
  saveProject,
  saveSiteSettings,
  saveSkill,
  saveSocialLink,
  seedStarterContent,
  updateMessageStatus,
} from '../../lib/firestoreService';
import type {
  AdminSection,
  CategoryItem,
  ContactMessage,
  MediaAsset,
  PortfolioProject,
  ProfileData,
  SiteSettings,
  SkillItem,
  SocialLinkItem,
} from '../../types';
import {
  AUTHORIZED_ADMIN_EMAIL,
  sanitizeId,
  slugify,
} from '../../utils/portfolioLogic';
import { ProjectEditorModal } from './ProjectEditorModal';

interface Props {
  onBackToSite: () => void;
  onDataChanged: () => void;
}

const NAV_ITEMS: { id: AdminSection; label: string; icon: React.FC<{ className?: string }> }[] = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'projects', label: 'Projects', icon: FolderKanban },
  { id: 'categories', label: 'Categories', icon: Layers },
  { id: 'media', label: 'Media Library', icon: ImageIcon },
  { id: 'profile', label: 'About / Profile', icon: UserIcon },
  { id: 'skills', label: 'Skills & Tools', icon: Wrench },
  { id: 'social', label: 'Social Links', icon: Link2 },
  { id: 'messages', label: 'Messages', icon: Mail },
  { id: 'settings', label: 'Settings', icon: SettingsIcon },
];

export const AdminDashboard: React.FC<Props> = ({
  onBackToSite,
  onDataChanged,
}) => {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState('');

  const [activeTab, setActiveTab] = useState<AdminSection>('overview');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [loadingData, setLoadingData] = useState(false);
  const [cloudinaryConfigured, setCloudinaryConfigured] = useState(false);
  const [isSeeded, setIsSeeded] = useState(true);
  const [seeding, setSeeding] = useState(false);

  const [projects, setProjects] = useState<PortfolioProject[]>([]);
  const [categories, setCategories] = useState<CategoryItem[]>([]);
  const [skills, setSkills] = useState<SkillItem[]>([]);
  const [socialLinks, setSocialLinks] = useState<SocialLinkItem[]>([]);
  const [media, setMedia] = useState<MediaAsset[]>([]);
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [settings, setSettings] = useState<SiteSettings | null>(null);

  // Project editor
  const [editingProject, setEditingProject] = useState<PortfolioProject | null>(null);
  const [isCreatingProject, setIsCreatingProject] = useState(false);

  // Confirm delete dialog
  const [confirmDelete, setConfirmDelete] = useState<{
    label: string;
    onConfirm: () => Promise<void>;
  } | null>(null);

  // Notification toast
  const [toast, setToast] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  // Inline quick-add forms
  const [mediaUrlInput, setMediaUrlInput] = useState('');
  const [mediaAltInput, setMediaAltInput] = useState('');
  const [mediaTypeInput, setMediaTypeInput] = useState<'image' | 'video'>('image');
  const [mediaUploadPct, setMediaUploadPct] = useState<number | null>(null);

  const [newCatName, setNewCatName] = useState('');
  const [newCatCode, setNewCatCode] = useState('');
  const [newCatDesc, setNewCatDesc] = useState('');

  const [newSkillName, setNewSkillName] = useState('');
  const [newSkillGroup, setNewSkillGroup] = useState('');
  const [newSkillCode, setNewSkillCode] = useState('');
  const [newSkillDesc, setNewSkillDesc] = useState('');

  const [newSocialPlatform, setNewSocialPlatform] = useState('');
  const [newSocialLabel, setNewSocialLabel] = useState('');
  const [newSocialHandle, setNewSocialHandle] = useState('');
  const [newSocialUrl, setNewSocialUrl] = useState('');

  const notify = useCallback((text: string, type: 'success' | 'error' = 'success') => {
    setToast({ text, type });
    window.setTimeout(() => {
      setToast((prev) => (prev?.text === text ? null : prev));
    }, 3600);
  }, []);

  const loadAll = useCallback(async () => {
    setLoadingData(true);
    try {
      const [data, cloud] = await Promise.all([
        fetchAllAdminData(),
        fetchCloudinaryStatus(),
      ]);
      setProjects(data.projects);
      setCategories(data.categories);
      setSkills(data.skills);
      setSocialLinks(data.socialLinks);
      setMedia(data.media);
      setMessages(data.messages);
      setProfile(data.profile);
      setSettings(data.settings);
      setIsSeeded(data.isSeeded);
      setCloudinaryConfigured(cloud.configured);
    } catch (err) {
      notify(
        err instanceof Error ? err.message : 'Could not load admin data.',
        'error'
      );
    } finally {
      setLoadingData(false);
    }
  }, [notify]);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (currentUser && currentUser.emailVerified) {
        const emailMatch =
          (currentUser.email || '').toLowerCase() === AUTHORIZED_ADMIN_EMAIL;
        const docMatch = emailMatch ? true : await checkAdminDocExists(currentUser.uid);
        setIsAuthorized(emailMatch || docMatch);
      } else {
        setIsAuthorized(false);
      }
      setAuthReady(true);
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    if (authReady && isAuthorized) {
      void loadAll();
    }
  }, [authReady, isAuthorized, loadAll]);

  const handleGoogleLogin = async () => {
    setAuthError('');
    setAuthLoading(true);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      setAuthError(
        err instanceof Error ? err.message : 'Google Sign-In was cancelled or failed.'
      );
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSeed = async () => {
    setSeeding(true);
    try {
      await seedStarterContent();
      await loadAll();
      onDataChanged();
      notify('Starter studio structure initialized in Firestore.', 'success');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Seeding failed.', 'error');
    } finally {
      setSeeding(false);
    }
  };

  const handleSaveProject = async (proj: PortfolioProject, isNew: boolean) => {
    await saveProject(proj, isNew);
    await loadAll();
    onDataChanged();
    notify(
      proj.status === 'Published'
        ? `"${proj.title}" published.`
        : `"${proj.title}" saved as draft.`,
      'success'
    );
  };

  const handleToggleStatus = async (proj: PortfolioProject) => {
    const nextStatus = proj.status === 'Published' ? 'Draft' : 'Published';
    await saveProject({ ...proj, status: nextStatus }, false);
    await loadAll();
    onDataChanged();
    notify(`"${proj.title}" moved to ${nextStatus}.`, 'success');
  };

  const handleToggleFeatured = async (proj: PortfolioProject) => {
    await saveProject({ ...proj, featured: !proj.featured }, false);
    await loadAll();
    onDataChanged();
  };

  const handleMediaFileUpload = async (file: File) => {
    setMediaUploadPct(0);
    try {
      const result = await uploadToCloudinarySigned(file, (p) => setMediaUploadPct(p));
      await saveMediaAsset({
        id: sanitizeId(`media-${Date.now()}`),
        url: result.url,
        thumbnailUrl: result.thumbnailUrl,
        publicId: result.publicId,
        resourceType: result.resourceType,
        alt: mediaAltInput || file.name,
        title: file.name,
        source: 'cloudinary',
        width: result.width,
        height: result.height,
      });
      setMediaAltInput('');
      await loadAll();
      notify('Uploaded to Cloudinary and saved to media library.', 'success');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Upload failed.', 'error');
    } finally {
      setMediaUploadPct(null);
    }
  };

  const handleAddMediaUrl = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!mediaUrlInput.trim()) return;
    try {
      await saveMediaAsset({
        id: sanitizeId(`media-${Date.now()}`),
        url: mediaUrlInput.trim(),
        thumbnailUrl: mediaTypeInput === 'image' ? mediaUrlInput.trim() : '',
        resourceType: mediaTypeInput,
        alt: mediaAltInput.trim() || 'Studio asset',
        title: mediaAltInput.trim() || 'Linked Media',
        source: 'url',
      });
      setMediaUrlInput('');
      setMediaAltInput('');
      await loadAll();
      notify('Media link added to library.', 'success');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Invalid media URL.', 'error');
    }
  };

  if (!authReady) {
    return (
      <div className="min-h-screen bg-[#06070B] text-white flex items-center justify-center">
        <p className="text-sm text-slate-400">Checking administrator session...</p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-[#06070B] text-[#F5F7FB] flex items-center justify-center p-6">
        <div className="max-w-md w-full border border-white/15 bg-[#0B1224] p-8 md:p-10">
          <div className="mb-8">
            <p className="font-display font-bold text-xl text-white">SHOFELA</p>
            <h1 className="font-display text-3xl font-bold text-white mt-4 tracking-tight">
              Studio Admin
            </h1>
            <p className="text-sm text-slate-400 mt-2 leading-relaxed">
              Private content management dashboard. Sign in with the authorized Google account to manage projects, media, and studio details.
            </p>
          </div>

          {authError && (
            <div className="mb-5 p-3.5 border border-[#FF4D4D]/50 bg-[#FF4D4D]/10 text-xs text-red-200">
              {authError}
            </div>
          )}

          <button
            type="button"
            disabled={authLoading}
            onClick={() => void handleGoogleLogin()}
            className="w-full py-3.5 px-5 bg-[#2E5BFF] hover:bg-[#4D74FF] disabled:opacity-60 text-white text-sm font-semibold tracking-wide transition-colors cursor-pointer"
          >
            {authLoading ? 'Opening Google Sign-In...' : 'Sign in with Google'}
          </button>

          <p className="text-xs text-slate-500 mt-4">
            Public registration is disabled. Only explicitly authorized administrator accounts can access this panel.
          </p>

          <button
            type="button"
            onClick={onBackToSite}
            className="mt-8 inline-flex items-center gap-2 text-xs text-slate-300 hover:text-white cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to public portfolio</span>
          </button>
        </div>
      </div>
    );
  }

  if (!isAuthorized) {
    return (
      <div className="min-h-screen bg-[#06070B] text-[#F5F7FB] flex items-center justify-center p-6">
        <div className="max-w-md w-full border border-[#FF4D4D]/40 bg-[#0B1224] p-8">
          <ShieldAlert className="w-8 h-8 text-[#FF4D4D] mb-4" />
          <h1 className="font-display text-2xl font-bold text-white">
            Access Restricted
          </h1>
          <p className="text-sm text-slate-300 mt-3 leading-relaxed">
            Signed in as <span className="text-white">{user.email}</span>, which is not authorized to manage the SHOFELA portfolio.
          </p>
          <div className="mt-6 flex items-center gap-3">
            <button
              type="button"
              onClick={() => void signOut(auth)}
              className="px-4 py-2.5 bg-white/10 hover:bg-white/20 text-white text-xs font-semibold cursor-pointer"
            >
              Sign out
            </button>
            <button
              type="button"
              onClick={onBackToSite}
              className="px-4 py-2.5 text-xs text-slate-300 hover:text-white cursor-pointer"
            >
              Return to site
            </button>
          </div>
        </div>
      </div>
    );
  }

  const publishedCount = projects.filter((p) => p.status === 'Published').length;
  const draftCount = projects.filter((p) => p.status === 'Draft').length;
  const unreadMessages = messages.filter((m) => m.status === 'Unread').length;

  return (
    <div className="min-h-screen bg-[#06070B] text-[#F5F7FB] flex flex-col lg:flex-row">
      {/* Sidebar */}
      <aside className="lg:w-64 lg:shrink-0 bg-[#080C17] border-b lg:border-b-0 lg:border-r border-white/10 flex flex-col">
        <div className="h-16 px-5 border-b border-white/10 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onBackToSite}
            className="font-display font-bold text-base text-white hover:text-[#4D74FF] transition-colors cursor-pointer"
          >
            SHOFELA Admin
          </button>
          <button
            type="button"
            aria-label="Toggle admin menu"
            onClick={() => setMobileNavOpen((p) => !p)}
            className="lg:hidden p-2 border border-white/15 text-white cursor-pointer"
          >
            {mobileNavOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>

        <nav
          aria-label="Admin sections"
          className={`${mobileNavOpen ? 'flex' : 'hidden'} lg:flex flex-col flex-1 p-3 gap-1`}
        >
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveTab(item.id);
                  setMobileNavOpen(false);
                }}
                className={`w-full px-3.5 py-2.5 text-left text-sm flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#2E5BFF] text-white font-medium'
                    : 'text-slate-300 hover:bg-white/5 hover:text-white'
                }`}
              >
                <span className="inline-flex items-center gap-3">
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </span>
                {item.id === 'messages' && unreadMessages > 0 && (
                  <span className="text-xs tabular-nums font-semibold">
                    {unreadMessages}
                  </span>
                )}
              </button>
            );
          })}

          <div className="mt-auto pt-4 border-t border-white/10 space-y-2">
            <p className="px-3 text-[11px] text-slate-400 truncate">{user.email}</p>
            <button
              type="button"
              onClick={onBackToSite}
              className="w-full px-3.5 py-2 text-left text-xs text-slate-300 hover:text-white flex items-center gap-2 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>View public site</span>
            </button>
            <button
              type="button"
              onClick={() => void signOut(auth)}
              className="w-full px-3.5 py-2 text-left text-xs text-[#FF6B57] hover:text-[#FF4D4D] flex items-center gap-2 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign out</span>
            </button>
          </div>
        </nav>
      </aside>

      {/* Main Panel */}
      <main className="flex-1 min-w-0 p-5 md:p-8 lg:p-10">
        {toast && (
          <div
            role="status"
            className={`fixed bottom-6 right-6 z-50 px-5 py-3 border text-sm flex items-center gap-2.5 shadow-xl ${
              toast.type === 'success'
                ? 'bg-[#0B1224] border-[#2E5BFF] text-white'
                : 'bg-[#1F0A0E] border-[#FF4D4D] text-red-100'
            }`}
          >
            {toast.type === 'success' && <Check className="w-4 h-4 text-[#4D74FF]" />}
            <span>{toast.text}</span>
          </div>
        )}

        {loadingData ? (
          <p className="text-sm text-slate-400">Loading Firestore records...</p>
        ) : (
          <div className="max-w-5xl mx-auto space-y-8">
            {/* Seed Banner if DB is empty */}
            {!isSeeded && (
              <div className="p-6 border border-[#2E5BFF]/50 bg-[#0B1224] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="font-display text-lg font-bold text-white flex items-center gap-2">
                    <Database className="w-4 h-4 text-[#4D74FF]" />
                    Initialize Firestore Studio Content
                  </h2>
                  <p className="text-xs text-slate-300 mt-1">
                    Save the default profile, 7 expertise categories, toolkit items, social links, and clearly marked placeholder slots into Firestore so you can edit them directly.
                  </p>
                </div>
                <button
                  type="button"
                  disabled={seeding}
                  onClick={() => void handleSeed()}
                  className="px-5 py-2.5 bg-[#2E5BFF] hover:bg-[#4D74FF] text-white text-xs font-semibold shrink-0 cursor-pointer disabled:opacity-50"
                >
                  {seeding ? 'Initializing...' : 'Initialize Starter Data'}
                </button>
              </div>
            )}

            {/* OVERVIEW */}
            {activeTab === 'overview' && (
              <div className="space-y-8">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <h1 className="font-display text-3xl font-bold text-white">Overview</h1>
                    <p className="text-sm text-slate-400 mt-1">
                      Manage all SHOFELA exhibition content, media assets, and inquiries.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingProject(null);
                      setIsCreatingProject(true);
                    }}
                    className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#2E5BFF] hover:bg-[#4D74FF] text-white text-xs font-semibold cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>New Project</span>
                  </button>
                </div>

                <div className="grid grid-cols-2 lg:grid-cols-4 border-t border-l border-white/10">
                  <StatCell label="Published Works" value={publishedCount} />
                  <StatCell label="Drafts" value={draftCount} />
                  <StatCell label="Media Assets" value={media.length} />
                  <StatCell label="Unread Messages" value={unreadMessages} />
                </div>

                <div className="border border-white/10 bg-[#0B1224] p-6">
                  <h2 className="font-display text-lg font-bold text-white mb-2">
                    Media Upload Storage (Cloudinary)
                  </h2>
                  <p className="text-sm text-slate-300">
                    {cloudinaryConfigured
                      ? 'Cloudinary signed uploads are active via your server environment variables.'
                      : 'Cloudinary credentials are not yet configured in Secrets. You can still manage every project and media slot using the built-in direct URL fallback.'}
                  </p>
                </div>
              </div>
            )}

            {/* PROJECTS */}
            {activeTab === 'projects' && (
              <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <h1 className="font-display text-3xl font-bold text-white">
                    Projects ({projects.length})
                  </h1>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingProject(null);
                      setIsCreatingProject(true);
                    }}
                    className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#2E5BFF] hover:bg-[#4D74FF] text-white text-xs font-semibold cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Create Project</span>
                  </button>
                </div>

                {projects.length === 0 ? (
                  <div className="p-10 border border-white/10 bg-[#0B1224] text-center">
                    <p className="text-sm text-slate-400">
                      No projects stored in Firestore yet. Click Create Project or Initialize Starter Data.
                    </p>
                  </div>
                ) : (
                  <div className="border border-white/10 overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead className="bg-[#0B1224] border-b border-white/10 text-xs text-slate-400">
                        <tr>
                          <th className="p-4">Order</th>
                          <th className="p-4">Title</th>
                          <th className="p-4">Category</th>
                          <th className="p-4">Year</th>
                          <th className="p-4">Status</th>
                          <th className="p-4">Hero</th>
                          <th className="p-4 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/10">
                        {projects.map((p) => (
                          <tr key={p.id} className="hover:bg-white/[0.02]">
                            <td className="p-4 tabular-nums text-slate-400">{p.sortOrder}</td>
                            <td className="p-4 font-medium text-white">
                              {p.title}
                              {p.isPlaceholder && (
                                <span className="ml-2 text-xs text-[#FF6B57]">Placeholder</span>
                              )}
                            </td>
                            <td className="p-4 text-slate-300">{p.category}</td>
                            <td className="p-4 tabular-nums text-slate-300">{p.year}</td>
                            <td className="p-4">
                              <button
                                type="button"
                                onClick={() => void handleToggleStatus(p)}
                                className={`text-xs font-semibold cursor-pointer underline underline-offset-4 ${
                                  p.status === 'Published'
                                    ? 'text-[#4D74FF]'
                                    : 'text-slate-400'
                                }`}
                              >
                                {p.status}
                              </button>
                            </td>
                            <td className="p-4">
                              <button
                                type="button"
                                onClick={() => void handleToggleFeatured(p)}
                                className="text-xs text-slate-300 hover:text-white cursor-pointer"
                              >
                                {p.featured ? 'Featured' : 'Standard'}
                              </button>
                            </td>
                            <td className="p-4 text-right space-x-3 whitespace-nowrap">
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingProject(p);
                                  setIsCreatingProject(false);
                                }}
                                className="text-xs text-[#4D74FF] hover:text-white cursor-pointer"
                              >
                                Edit
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  setConfirmDelete({
                                    label: p.title,
                                    onConfirm: async () => {
                                      await removeProject(p.id);
                                      await loadAll();
                                      onDataChanged();
                                      notify(`Deleted "${p.title}".`, 'success');
                                    },
                                  })
                                }
                                className="text-xs text-[#FF6B57] hover:text-[#FF4D4D] cursor-pointer"
                              >
                                Delete
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

            {/* CATEGORIES */}
            {activeTab === 'categories' && (
              <div className="space-y-6">
                <h1 className="font-display text-3xl font-bold text-white">Categories</h1>
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    if (!newCatName.trim()) return;
                    const slug = slugify(newCatName);
                    await saveCategory({
                      id: sanitizeId(slug),
                      code: newCatCode || String(categories.length + 1).padStart(2, '0'),
                      name: newCatName.trim(),
                      slug,
                      filterLabel: newCatName.trim().toUpperCase(),
                      description: newCatDesc.trim(),
                      accentHex: '#2E5BFF',
                      sortOrder: categories.length + 1,
                    });
                    setNewCatName('');
                    setNewCatCode('');
                    setNewCatDesc('');
                    await loadAll();
                    onDataChanged();
                    notify('Category saved.', 'success');
                  }}
                  className="p-6 border border-white/10 bg-[#0B1224] grid grid-cols-1 md:grid-cols-4 gap-3"
                >
                  <input
                    type="text"
                    placeholder="Code (e.g. 08)"
                    value={newCatCode}
                    onChange={(e) => setNewCatCode(e.target.value)}
                    className="px-3 py-2 bg-[#06070B] border border-white/15 text-white text-sm"
                  />
                  <input
                    type="text"
                    required
                    placeholder="Category name"
                    value={newCatName}
                    onChange={(e) => setNewCatName(e.target.value)}
                    className="px-3 py-2 bg-[#06070B] border border-white/15 text-white text-sm"
                  />
                  <input
                    type="text"
                    placeholder="Short description"
                    value={newCatDesc}
                    onChange={(e) => setNewCatDesc(e.target.value)}
                    className="px-3 py-2 bg-[#06070B] border border-white/15 text-white text-sm"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2 bg-[#2E5BFF] hover:bg-[#4D74FF] text-white text-xs font-semibold cursor-pointer"
                  >
                    Add Category
                  </button>
                </form>

                <div className="border-t border-white/10 divide-y divide-white/10">
                  {categories.map((cat) => (
                    <div
                      key={cat.id}
                      className="py-4 flex items-center justify-between gap-4"
                    >
                      <div>
                        <p className="font-medium text-white">
                          <span className="text-[#4D74FF] tabular-nums mr-3">{cat.code}</span>
                          {cat.name}
                        </p>
                        <p className="text-xs text-slate-400 mt-1">{cat.description}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          setConfirmDelete({
                            label: cat.name,
                            onConfirm: async () => {
                              await removeCategory(cat.id);
                              await loadAll();
                              onDataChanged();
                              notify(`Removed "${cat.name}".`, 'success');
                            },
                          })
                        }
                        className="text-xs text-[#FF6B57] cursor-pointer"
                      >
                        Delete
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* MEDIA LIBRARY */}
            {activeTab === 'media' && (
              <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <h1 className="font-display text-3xl font-bold text-white">
                    Media Library ({media.length})
                  </h1>
                  {cloudinaryConfigured && (
                    <label className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#2E5BFF] hover:bg-[#4D74FF] text-white text-xs font-semibold cursor-pointer">
                      <Upload className="w-4 h-4" />
                      <span>Upload Image / Video</span>
                      <input
                        type="file"
                        accept="image/*,video/*"
                        className="hidden"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f) void handleMediaFileUpload(f);
                        }}
                      />
                    </label>
                  )}
                </div>

                {mediaUploadPct !== null && (
                  <div className="p-3 border border-[#2E5BFF] bg-[#0B1224]">
                    <p className="text-xs text-white mb-1 tabular-nums">
                      Uploading... {mediaUploadPct}%
                    </p>
                    <div className="h-1.5 bg-white/10">
                      <div
                        className="h-full bg-[#2E5BFF]"
                        style={{ width: `${mediaUploadPct}%` }}
                      />
                    </div>
                  </div>
                )}

                <form
                  onSubmit={handleAddMediaUrl}
                  className="p-6 border border-white/10 bg-[#0B1224] grid grid-cols-1 md:grid-cols-4 gap-3"
                >
                  <input
                    type="url"
                    required
                    placeholder="Direct image or video URL"
                    value={mediaUrlInput}
                    onChange={(e) => setMediaUrlInput(e.target.value)}
                    className="md:col-span-2 px-3 py-2 bg-[#06070B] border border-white/15 text-white text-sm"
                  />
                  <input
                    type="text"
                    placeholder="Alt text / label"
                    value={mediaAltInput}
                    onChange={(e) => setMediaAltInput(e.target.value)}
                    className="px-3 py-2 bg-[#06070B] border border-white/15 text-white text-sm"
                  />
                  <div className="flex gap-2">
                    <select
                      value={mediaTypeInput}
                      onChange={(e) =>
                        setMediaTypeInput(e.target.value as 'image' | 'video')
                      }
                      className="px-2 py-2 bg-[#06070B] border border-white/15 text-white text-xs"
                    >
                      <option value="image">Image</option>
                      <option value="video">Video</option>
                    </select>
                    <button
                      type="submit"
                      className="flex-1 px-4 py-2 bg-white/15 hover:bg-white/25 text-white text-xs font-semibold cursor-pointer"
                    >
                      Save URL
                    </button>
                  </div>
                </form>

                {media.length === 0 ? (
                  <p className="text-sm text-slate-400">
                    No media assets recorded yet. Upload via Cloudinary or add a direct URL above.
                  </p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                    {media.map((m) => (
                      <div key={m.id} className="border border-white/10 bg-[#0B1224] overflow-hidden">
                        <div className="aspect-[4/3] bg-[#06070B] overflow-hidden">
                          {m.resourceType === 'image' ? (
                            <img
                              src={m.url}
                              alt={m.alt}
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-xs text-slate-400">
                              Video Asset
                            </div>
                          )}
                        </div>
                        <div className="p-3.5 space-y-2">
                          <p className="text-xs font-medium text-white truncate">
                            {m.title || m.alt}
                          </p>
                          <div className="flex items-center justify-between text-[11px] text-slate-400">
                            <span>{m.source}</span>
                            <div className="flex items-center gap-3">
                              <button
                                type="button"
                                onClick={() => {
                                  void navigator.clipboard.writeText(m.url);
                                  notify('URL copied to clipboard.', 'success');
                                }}
                                className="inline-flex items-center gap-1 hover:text-white cursor-pointer"
                              >
                                <Copy className="w-3 h-3" />
                                Copy
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  setConfirmDelete({
                                    label: m.title || 'media item',
                                    onConfirm: async () => {
                                      await removeMediaAsset(m.id);
                                      await loadAll();
                                      notify('Media record removed.', 'success');
                                    },
                                  })
                                }
                                className="text-[#FF6B57] cursor-pointer"
                              >
                                Delete
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* PROFILE */}
            {activeTab === 'profile' && profile && (
              <div className="space-y-6">
                <h1 className="font-display text-3xl font-bold text-white">
                  About / Profile
                </h1>
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    await saveProfile(profile);
                    onDataChanged();
                    notify('Profile saved and published.', 'success');
                  }}
                  className="p-6 md:p-8 border border-white/10 bg-[#0B1224] space-y-5"
                >
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <Field
                      label="Display Name"
                      value={profile.displayName}
                      onChange={(v) => setProfile({ ...profile, displayName: v })}
                    />
                    <Field
                      label="Role Title"
                      value={profile.roleTitle}
                      onChange={(v) => setProfile({ ...profile, roleTitle: v })}
                    />
                    <Field
                      label="Portrait URL"
                      value={profile.portraitUrl}
                      onChange={(v) => setProfile({ ...profile, portraitUrl: v })}
                    />
                    <Field
                      label="Portrait Alt Text"
                      value={profile.portraitAlt}
                      onChange={(v) => setProfile({ ...profile, portraitAlt: v })}
                    />
                    <Field
                      label="Public Email"
                      value={profile.email}
                      onChange={(v) => setProfile({ ...profile, email: v })}
                    />
                    <Field
                      label="WhatsApp Number"
                      value={profile.whatsapp}
                      onChange={(v) => setProfile({ ...profile, whatsapp: v })}
                    />
                    <Field
                      label="Location"
                      value={profile.location}
                      onChange={(v) => setProfile({ ...profile, location: v })}
                    />
                    <Field
                      label="Availability"
                      value={profile.availability}
                      onChange={(v) => setProfile({ ...profile, availability: v })}
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-300 mb-1.5">Short Biography</label>
                    <textarea
                      rows={4}
                      value={profile.shortBio}
                      onChange={(e) => setProfile({ ...profile, shortBio: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-[#06070B] border border-white/15 text-white text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-300 mb-1.5">Creative Philosophy</label>
                    <textarea
                      rows={3}
                      value={profile.philosophy}
                      onChange={(e) => setProfile({ ...profile, philosophy: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-[#06070B] border border-white/15 text-white text-sm"
                    />
                  </div>
                  <button
                    type="submit"
                    className="px-6 py-3 bg-[#2E5BFF] hover:bg-[#4D74FF] text-white text-xs font-semibold uppercase tracking-wide cursor-pointer"
                  >
                    Save Profile
                  </button>
                </form>
              </div>
            )}

            {/* SKILLS */}
            {activeTab === 'skills' && (
              <div className="space-y-6">
                <h1 className="font-display text-3xl font-bold text-white">
                  Creative Toolkit
                </h1>
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    if (!newSkillName.trim()) return;
                    await saveSkill({
                      id: sanitizeId(newSkillName),
                      name: newSkillName.trim(),
                      group: newSkillGroup.trim() || 'Creative Tool',
                      shortCode: newSkillCode.trim() || newSkillName.slice(0, 2),
                      description: newSkillDesc.trim(),
                      iconColor: '#2E5BFF',
                      sortOrder: skills.length + 1,
                    });
                    setNewSkillName('');
                    setNewSkillGroup('');
                    setNewSkillCode('');
                    setNewSkillDesc('');
                    await loadAll();
                    onDataChanged();
                    notify('Tool saved.', 'success');
                  }}
                  className="p-6 border border-white/10 bg-[#0B1224] grid grid-cols-1 md:grid-cols-5 gap-3"
                >
                  <input
                    required
                    placeholder="Software name"
                    value={newSkillName}
                    onChange={(e) => setNewSkillName(e.target.value)}
                    className="px-3 py-2 bg-[#06070B] border border-white/15 text-white text-sm"
                  />
                  <input
                    placeholder="Code (e.g. Ps)"
                    value={newSkillCode}
                    onChange={(e) => setNewSkillCode(e.target.value)}
                    className="px-3 py-2 bg-[#06070B] border border-white/15 text-white text-sm"
                  />
                  <input
                    placeholder="Group"
                    value={newSkillGroup}
                    onChange={(e) => setNewSkillGroup(e.target.value)}
                    className="px-3 py-2 bg-[#06070B] border border-white/15 text-white text-sm"
                  />
                  <input
                    placeholder="Description"
                    value={newSkillDesc}
                    onChange={(e) => setNewSkillDesc(e.target.value)}
                    className="px-3 py-2 bg-[#06070B] border border-white/15 text-white text-sm"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2 bg-[#2E5BFF] text-white text-xs font-semibold cursor-pointer"
                  >
                    Add Tool
                  </button>
                </form>

                <div className="border-t border-white/10 divide-y divide-white/10">
                  {skills.map((s) => (
                    <div key={s.id} className="py-4 flex items-center justify-between gap-4">
                      <div>
                        <p className="text-white font-medium">
                          <span className="text-[#4D74FF] mr-2">{s.shortCode}</span>
                          {s.name}
                        </p>
                        <p className="text-xs text-slate-400 mt-1">{s.description}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          setConfirmDelete({
                            label: s.name,
                            onConfirm: async () => {
                              await removeSkill(s.id);
                              await loadAll();
                              onDataChanged();
                              notify(`Removed "${s.name}".`, 'success');
                            },
                          })
                        }
                        className="text-xs text-[#FF6B57] cursor-pointer"
                      >
                        Delete
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* SOCIAL LINKS */}
            {activeTab === 'social' && (
              <div className="space-y-6">
                <h1 className="font-display text-3xl font-bold text-white">
                  Social Links
                </h1>
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    if (!newSocialLabel.trim() || !newSocialUrl.trim()) return;
                    await saveSocialLink({
                      id: sanitizeId(newSocialPlatform || newSocialLabel),
                      platform: newSocialPlatform.trim() || newSocialLabel.trim(),
                      label: newSocialLabel.trim(),
                      handle: newSocialHandle.trim(),
                      url: newSocialUrl.trim(),
                      sortOrder: socialLinks.length + 1,
                    });
                    setNewSocialPlatform('');
                    setNewSocialLabel('');
                    setNewSocialHandle('');
                    setNewSocialUrl('');
                    await loadAll();
                    onDataChanged();
                    notify('Social link saved.', 'success');
                  }}
                  className="p-6 border border-white/10 bg-[#0B1224] grid grid-cols-1 md:grid-cols-5 gap-3"
                >
                  <input
                    placeholder="Platform"
                    value={newSocialPlatform}
                    onChange={(e) => setNewSocialPlatform(e.target.value)}
                    className="px-3 py-2 bg-[#06070B] border border-white/15 text-white text-sm"
                  />
                  <input
                    required
                    placeholder="Display Label"
                    value={newSocialLabel}
                    onChange={(e) => setNewSocialLabel(e.target.value)}
                    className="px-3 py-2 bg-[#06070B] border border-white/15 text-white text-sm"
                  />
                  <input
                    placeholder="Handle (optional)"
                    value={newSocialHandle}
                    onChange={(e) => setNewSocialHandle(e.target.value)}
                    className="px-3 py-2 bg-[#06070B] border border-white/15 text-white text-sm"
                  />
                  <input
                    required
                    placeholder="https://... or mailto:..."
                    value={newSocialUrl}
                    onChange={(e) => setNewSocialUrl(e.target.value)}
                    className="px-3 py-2 bg-[#06070B] border border-white/15 text-white text-sm"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2 bg-[#2E5BFF] text-white text-xs font-semibold cursor-pointer"
                  >
                    Save Link
                  </button>
                </form>

                <div className="border-t border-white/10 divide-y divide-white/10">
                  {socialLinks.map((l) => (
                    <div key={l.id} className="py-4 flex items-center justify-between gap-4">
                      <div className="min-w-0">
                        <p className="text-white font-medium">
                          {l.label}{' '}
                          {l.handle && <span className="text-xs text-slate-400">· {l.handle}</span>}
                        </p>
                        <p className="text-xs text-slate-400 truncate">{l.url}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          setConfirmDelete({
                            label: l.label,
                            onConfirm: async () => {
                              await removeSocialLink(l.id);
                              await loadAll();
                              onDataChanged();
                              notify(`Removed "${l.label}".`, 'success');
                            },
                          })
                        }
                        className="text-xs text-[#FF6B57] cursor-pointer"
                      >
                        Delete
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* MESSAGES */}
            {activeTab === 'messages' && (
              <div className="space-y-6">
                <h1 className="font-display text-3xl font-bold text-white">
                  Contact Messages ({messages.length})
                </h1>
                {messages.length === 0 ? (
                  <p className="text-sm text-slate-400">No messages received yet.</p>
                ) : (
                  <div className="space-y-4">
                    {messages.map((m) => (
                      <div
                        key={m.id}
                        className="p-6 border border-white/10 bg-[#0B1224] space-y-3"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-4">
                          <div>
                            <p className="font-display text-lg font-bold text-white">
                              {m.subject || 'Portfolio Inquiry'}
                            </p>
                            <p className="text-xs text-slate-400 mt-0.5">
                              {m.name} · {m.email} · {m.status}
                            </p>
                          </div>
                          <div className="flex items-center gap-3 text-xs">
                            <button
                              type="button"
                              onClick={async () => {
                                const next = m.status === 'Unread' ? 'Read' : 'Unread';
                                await updateMessageStatus(m.id, next);
                                await loadAll();
                              }}
                              className="text-[#4D74FF] cursor-pointer"
                            >
                              Mark {m.status === 'Unread' ? 'Read' : 'Unread'}
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setConfirmDelete({
                                  label: `message from ${m.name}`,
                                  onConfirm: async () => {
                                    await removeMessage(m.id);
                                    await loadAll();
                                    notify('Message deleted.', 'success');
                                  },
                                })
                              }
                              className="text-[#FF6B57] inline-flex items-center gap-1 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              Delete
                            </button>
                          </div>
                        </div>
                        <p className="text-sm text-slate-200 leading-relaxed whitespace-pre-line">
                          {m.message}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* SETTINGS */}
            {activeTab === 'settings' && settings && (
              <div className="space-y-6">
                <h1 className="font-display text-3xl font-bold text-white">
                  Site Settings
                </h1>
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    await saveSiteSettings(settings);
                    onDataChanged();
                    notify('Settings updated.', 'success');
                  }}
                  className="p-6 md:p-8 border border-white/10 bg-[#0B1224] space-y-5"
                >
                  <Field
                    label="Site Title"
                    value={settings.siteTitle}
                    onChange={(v) => setSettings({ ...settings, siteTitle: v })}
                  />
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <Field
                      label="Hero Headline Line 1"
                      value={settings.heroHeadlineLine1}
                      onChange={(v) => setSettings({ ...settings, heroHeadlineLine1: v })}
                    />
                    <Field
                      label="Hero Headline Line 2"
                      value={settings.heroHeadlineLine2}
                      onChange={(v) => setSettings({ ...settings, heroHeadlineLine2: v })}
                    />
                  </div>
                  <Field
                    label="Hero Supporting Text"
                    value={settings.heroSubtext}
                    onChange={(v) => setSettings({ ...settings, heroSubtext: v })}
                  />
                  <Field
                    label="Contact Headline"
                    value={settings.contactHeadline}
                    onChange={(v) => setSettings({ ...settings, contactHeadline: v })}
                  />
                  <Field
                    label="Contact Supporting Text"
                    value={settings.contactSubtext}
                    onChange={(v) => setSettings({ ...settings, contactSubtext: v })}
                  />
                  <label className="inline-flex items-center gap-2 text-sm text-slate-200 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={settings.introEnabled}
                      onChange={(e) =>
                        setSettings({ ...settings, introEnabled: e.target.checked })
                      }
                    />
                    <span>Show cinematic introduction cover on first visit</span>
                  </label>
                  <div>
                    <button
                      type="submit"
                      className="px-6 py-3 bg-[#2E5BFF] hover:bg-[#4D74FF] text-white text-xs font-semibold uppercase tracking-wide cursor-pointer"
                    >
                      Save Settings
                    </button>
                  </div>
                </form>
              </div>
            )}
          </div>
        )}
      </main>

      {/* Project Editor Modal */}
      {(isCreatingProject || editingProject) && (
        <ProjectEditorModal
          initialProject={editingProject}
          isNew={isCreatingProject}
          categories={categories}
          cloudinaryConfigured={cloudinaryConfigured}
          onSave={handleSaveProject}
          onClose={() => {
            setEditingProject(null);
            setIsCreatingProject(false);
          }}
          onNotify={notify}
        />
      )}

      {/* Delete Confirmation Dialog */}
      {confirmDelete && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Confirm deletion"
          className="fixed inset-0 z-[70] bg-black/80 flex items-center justify-center p-4"
        >
          <div className="max-w-sm w-full border border-white/15 bg-[#0B1224] p-6">
            <h2 className="font-display text-lg font-bold text-white mb-2">
              Confirm Delete
            </h2>
            <p className="text-sm text-slate-300 mb-6">
              Are you sure you want to permanently remove “{confirmDelete.label}”?
            </p>
            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setConfirmDelete(null)}
                className="px-4 py-2 text-xs text-slate-300 hover:text-white cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={async () => {
                  const fn = confirmDelete.onConfirm;
                  setConfirmDelete(null);
                  await fn();
                }}
                className="px-4 py-2 bg-[#FF4D4D] hover:bg-red-500 text-white text-xs font-semibold cursor-pointer"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

function StatCell({ label, value }: { label: string; value: number }) {
  return (
    <div className="p-6 border-r border-b border-white/10 bg-[#0B1224]">
      <p className="text-xs text-slate-400">{label}</p>
      <p className="font-display text-3xl font-bold text-white tabular-nums mt-2">
        {value}
      </p>
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (val: string) => void;
}) {
  return (
    <div>
      <label className="block text-xs text-slate-300 mb-1.5">{label}</label>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full px-3.5 py-2.5 bg-[#06070B] border border-white/15 text-white text-sm"
      />
    </div>
  );
}
