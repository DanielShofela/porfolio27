import type {
  CategoryItem,
  PortfolioProject,
  ProfileData,
  SiteSettings,
  SkillItem,
  SocialLinkItem,
} from '../types';

export const ASSETS = {
  introObject: '/src/assets/images/intro_sculptural_object_1798486581776.jpg',
  editorialPoster: '/src/assets/images/hero_collage_editorial_1798486582432.jpg',
  motionFrame: '/src/assets/images/hero_collage_motion_1798486583369.jpg',
  brandingFlatlay: '/src/assets/images/hero_collage_branding_1798486583306.jpg',
  portraitPlaceholder: '/src/assets/images/creator_portrait_placeholder_1798486583850.jpg',
  illustrationArch: '/src/assets/images/hero_collage_illustration_1798486583410.jpg',
} as const;

export const DEFAULT_SETTINGS: SiteSettings = {
  siteTitle: 'SHOFELA — Creative Portfolio',
  heroHeadlineLine1: 'VISUAL IDEAS.',
  heroHeadlineLine2: 'CREATIVE WORLDS.',
  heroSubtext:
    'Exploring ideas through graphic design, visual storytelling and digital creativity.',
  introEnabled: true,
  contactHeadline: "LET'S MAKE SOMETHING CREATIVE.",
  contactSubtext:
    'Available for selected graphic design, visual identity, art direction, motion, and digital illustration collaborations.',
};

export const DEFAULT_PROFILE: ProfileData = {
  displayName: 'SHOFELA',
  roleTitle: 'Graphic Designer / Visual Creator',
  portraitUrl: ASSETS.portraitPlaceholder,
  portraitAlt: 'Studio silhouette portrait placeholder for SHOFELA',
  shortBio:
    'Independent graphic designer and visual creator focused on expressive typography, disciplined composition, and image-led storytelling. This editable biography can be updated anytime from the private admin dashboard.',
  philosophy:
    'Every visual surface carries rhythm, tension, and intent. Good design strips away noise until form, color, and motion communicate effortlessly across print and screen.',
  location: 'Edit location in /admin',
  availability: 'Open to creative collaborations',
  email: 'hello@shofela.studio',
  whatsapp: '',
  expertiseSummary: [
    'Graphic Design',
    'Branding & Identity',
    'Art Direction',
    'Motion Design',
    'Video Editing',
    'Digital Illustration',
    'Social Media Design',
  ],
};

export const DEFAULT_CATEGORIES: CategoryItem[] = [
  {
    id: 'graphic-design',
    code: '01',
    name: 'Graphic Design',
    slug: 'graphic-design',
    filterLabel: 'GRAPHIC DESIGN',
    description:
      'Posters, flyers, advertising materials, editorial compositions, banners and promotional visuals.',
    accentHex: '#2E5BFF',
    sortOrder: 1,
  },
  {
    id: 'branding',
    code: '02',
    name: 'Branding & Identity',
    slug: 'branding',
    filterLabel: 'BRANDING',
    description:
      'Logos, brand systems, visual identities, brand applications and graphic guidelines.',
    accentHex: '#F5F7FB',
    sortOrder: 2,
  },
  {
    id: 'art-direction',
    code: '03',
    name: 'Art Direction',
    slug: 'art-direction',
    filterLabel: 'ART DIRECTION',
    description:
      'Creative concepts, campaign visual direction, design systems and visual storytelling.',
    accentHex: '#FF4D4D',
    sortOrder: 3,
  },
  {
    id: 'motion-design',
    code: '04',
    name: 'Motion Design',
    slug: 'motion-design',
    filterLabel: 'MOTION DESIGN',
    description:
      'Animated typography, motion graphics, kinetic visuals and After Effects compositions.',
    accentHex: '#4D74FF',
    sortOrder: 4,
  },
  {
    id: 'video',
    code: '05',
    name: 'Video Editing',
    slug: 'video',
    filterLabel: 'VIDEO',
    description:
      'Promotional videos, social media videos, event videos, short-form content and editing.',
    accentHex: '#60A5FA',
    sortOrder: 5,
  },
  {
    id: 'illustration',
    code: '06',
    name: 'Illustration',
    slug: 'illustration',
    filterLabel: 'ILLUSTRATION',
    description:
      'Digital illustrations, artistic compositions, character-based visuals and creative experimentation.',
    accentHex: '#FF6B57',
    sortOrder: 6,
  },
  {
    id: 'social-media',
    code: '07',
    name: 'Social Media Design',
    slug: 'social-media',
    filterLabel: 'SOCIAL MEDIA',
    description:
      'Carousels, social posts, promotional templates, stories and digital communication assets.',
    accentHex: '#38BDF8',
    sortOrder: 7,
  },
];

export const DEFAULT_SKILLS: SkillItem[] = [
  {
    id: 'photoshop',
    name: 'Adobe Photoshop',
    group: 'Image & Compositing',
    shortCode: 'Ps',
    description: 'Photo manipulation, art direction mockups, texture work, and visual composites.',
    iconColor: '#31A8FF',
    sortOrder: 1,
  },
  {
    id: 'illustrator',
    name: 'Adobe Illustrator',
    group: 'Vector & Identity',
    shortCode: 'Ai',
    description: 'Logotypes, geometric systems, iconography, and scalable print graphics.',
    iconColor: '#FF9A00',
    sortOrder: 2,
  },
  {
    id: 'after-effects',
    name: 'Adobe After Effects',
    group: 'Motion Graphics',
    shortCode: 'Ae',
    description: 'Kinetic typography, title sequences, compositing, and animated visual assets.',
    iconColor: '#9999FF',
    sortOrder: 3,
  },
  {
    id: 'premiere-pro',
    name: 'Adobe Premiere Pro',
    group: 'Video Editing',
    shortCode: 'Pr',
    description: 'Rhythmic cutting, short-form edits, promotional reels, and audio sync.',
    iconColor: '#EA77FF',
    sortOrder: 4,
  },
  {
    id: 'indesign',
    name: 'Adobe InDesign',
    group: 'Editorial Layout',
    shortCode: 'Id',
    description: 'Multi-page brand guidelines, publications, posters, and typographic grids.',
    iconColor: '#FF3366',
    sortOrder: 5,
  },
  {
    id: 'figma',
    name: 'Figma',
    group: 'Digital Systems',
    shortCode: 'Fg',
    description: 'Social templates, modular campaign layouts, and collaborative review boards.',
    iconColor: '#2E5BFF',
    sortOrder: 6,
  },
];

export const DEFAULT_SOCIAL_LINKS: SocialLinkItem[] = [
  {
    id: 'email',
    platform: 'Email',
    label: 'Email',
    handle: 'hello@shofela.studio',
    url: 'mailto:hello@shofela.studio',
    sortOrder: 1,
  },
  {
    id: 'behance',
    platform: 'Behance',
    label: 'Behance',
    handle: 'Configure in /admin',
    url: 'https://www.behance.net',
    sortOrder: 2,
  },
  {
    id: 'linkedin',
    platform: 'LinkedIn',
    label: 'LinkedIn',
    handle: 'Configure in /admin',
    url: 'https://www.linkedin.com',
    sortOrder: 3,
  },
  {
    id: 'instagram',
    platform: 'Instagram',
    label: 'Instagram',
    handle: 'Configure in /admin',
    url: 'https://www.instagram.com',
    sortOrder: 4,
  },
  {
    id: 'whatsapp',
    platform: 'WhatsApp',
    label: 'WhatsApp',
    handle: 'Configure number in /admin',
    url: 'https://wa.me/',
    sortOrder: 5,
  },
];

/**
 * Exhibition Placeholder Projects.
 * Clearly flagged `isPlaceholder: true` so visitors and the designer know these
 * are studio layout slots ready to be replaced with real works inside /admin.
 */
export const PLACEHOLDER_PROJECTS: PortfolioProject[] = [
  {
    id: 'placeholder-exhibition-poster',
    title: 'Exhibition Poster Slot 01',
    slug: 'exhibition-poster-slot-01',
    category: 'graphic-design',
    year: '2026',
    client: 'Placeholder Entry',
    shortDescription:
      'Vertical poster exhibition slot demonstrating Swiss grid geometry, typography scale, and high-contrast print presentation.',
    projectContext:
      'This slot is an exhibition placeholder reserved for a real graphic design project. Sign in to /admin to replace imagery, narrative, and client details.',
    creativeChallenge:
      'Demonstrate how oversized vertical poster artwork anchors an asymmetric gallery layout with clear breathing room.',
    creativeDirection:
      'Archival off-white paper contrasts with electric cobalt planes and a single diagonal coral accent to establish immediate directional tension.',
    myContribution: 'Replace with your exact project role in /admin.',
    creativeProcess:
      'Grid exploration → Paper & ink study → Print mock composition → Final exhibition plate.',
    deliverables: ['Poster Series', 'Print Ready Layout', 'Digital Adaptation'],
    coverImage: ASSETS.editorialPoster,
    coverAlt: 'Abstract geometric exhibition poster placeholder in cobalt blue, black, and coral',
    layoutFormat: 'tall',
    accentColor: '#2E5BFF',
    isPlaceholder: true,
    gallery: [
      {
        id: 'g1',
        url: ASSETS.editorialPoster,
        alt: 'Primary vertical poster composition placeholder',
        caption: 'Plate 01 — Primary exhibition format (placeholder)',
        aspect: 'portrait',
      },
      {
        id: 'g2',
        url: ASSETS.introObject,
        alt: 'Sculptural refraction study placeholder',
        caption: 'Plate 02 — Color and optical study (placeholder)',
        aspect: 'portrait',
      },
    ],
    videos: [],
    featured: true,
    sortOrder: 1,
    status: 'Published',
  },
  {
    id: 'placeholder-identity-system',
    title: 'Visual Identity Slot 02',
    slug: 'visual-identity-slot-02',
    category: 'branding',
    year: '2026',
    client: 'Placeholder Entry',
    shortDescription:
      'Branding and identity case study template showcasing stationery flat-lays, tactile materials, and system guidelines.',
    projectContext:
      'Placeholder case study slot built specifically for logo systems, typography specimens, color tokens, and real-world brand applications.',
    creativeChallenge:
      'Present a multi-surface visual identity with calm editorial pacing rather than rigid corporate slides.',
    creativeDirection:
      'Matte obsidian stock paired with midnight blue linen textures and brushed metallic details under directional window light.',
    myContribution: 'Replace with your exact identity contribution in /admin.',
    creativeProcess:
      'Discovery notes → Mark exploration → Material pairing → Application rules.',
    deliverables: ['Logo System', 'Color & Type Rules', 'Stationery Applications'],
    coverImage: ASSETS.brandingFlatlay,
    coverAlt: 'Minimalist obsidian black and midnight blue stationery mockup placeholder',
    layoutFormat: 'featured',
    accentColor: '#F5F7FB',
    isPlaceholder: true,
    gallery: [
      {
        id: 'b1',
        url: ASSETS.brandingFlatlay,
        alt: 'Stationery material board placeholder',
        caption: 'Application Study — Tactile stationery & linen binding (placeholder)',
        aspect: 'landscape',
      },
      {
        id: 'b2',
        url: ASSETS.editorialPoster,
        alt: 'Geometric graphic element study placeholder',
        caption: 'System Geometry — Color proportion plate (placeholder)',
        aspect: 'portrait',
      },
    ],
    videos: [],
    featured: true,
    sortOrder: 2,
    status: 'Published',
  },
  {
    id: 'placeholder-kinetic-reel',
    title: 'Motion Composition Slot 03',
    slug: 'motion-composition-slot-03',
    category: 'motion-design',
    year: '2026',
    client: 'Placeholder Entry',
    shortDescription:
      'Wide cinematic frame reserved for kinetic typography, title sequences, and After Effects motion design reels.',
    projectContext:
      'Placeholder slot configured for video embeds (YouTube, Vimeo, or direct Cloudinary MP4) alongside storyboard stills.',
    creativeChallenge:
      'Keep motion frames luminous and legible on dark obsidian surfaces while highlighting pacing and optical depth.',
    creativeDirection:
      'Curved optical glass forms refracting satin cobalt light trails with a restrained coral rim highlight.',
    myContribution: 'Replace with your motion design role in /admin.',
    creativeProcess:
      'Styleframes → Timing animatic → Optical lighting pass → Sound & export.',
    deliverables: ['Motion Reel', 'Styleframes', 'Looping Social Cutdowns'],
    coverImage: ASSETS.motionFrame,
    coverAlt: 'Cinematic abstract glass arcs and electric blue light ribbon motion still placeholder',
    layoutFormat: 'wide',
    accentColor: '#4D74FF',
    isPlaceholder: true,
    gallery: [
      {
        id: 'm1',
        url: ASSETS.motionFrame,
        alt: 'Optical ribbon styleframe placeholder',
        caption: 'Styleframe 01 — Refraction & speed sweep (placeholder)',
        aspect: 'wide',
      },
    ],
    videos: [],
    featured: true,
    sortOrder: 3,
    status: 'Published',
  },
  {
    id: 'placeholder-risograph-series',
    title: 'Digital Illustration Slot 04',
    slug: 'digital-illustration-slot-04',
    category: 'illustration',
    year: '2026',
    client: 'Placeholder Entry',
    shortDescription:
      'Square gallery illustration slot showcasing generous artwork space, print texture, and surreal architectural geometry.',
    projectContext:
      'Placeholder slot tailored for standalone illustrations, character visuals, and experimental art editions.',
    creativeChallenge:
      'Give illustration work uninterrupted viewing space with minimal interface distraction.',
    creativeDirection:
      'Tactile risograph grain framing an architectural concrete archway, crisp white spheres, and a single coral horizon block.',
    myContribution: 'Replace with your illustration role in /admin.',
    creativeProcess:
      'Thumbnail sketches → Value blocking → Texture layering → Color proofing.',
    deliverables: ['Edition Print Artwork', 'High-Res Digital Master'],
    coverImage: ASSETS.illustrationArch,
    coverAlt: 'Surreal architectural archway risograph illustration placeholder in midnight blue and coral',
    layoutFormat: 'square',
    accentColor: '#FF4D4D',
    isPlaceholder: true,
    gallery: [
      {
        id: 'i1',
        url: ASSETS.illustrationArch,
        alt: 'Full artwork print view placeholder',
        caption: 'Final Illustration Plate — Full bleed print view (placeholder)',
        aspect: 'square',
      },
    ],
    videos: [],
    featured: true,
    sortOrder: 4,
    status: 'Published',
  },
  {
    id: 'placeholder-campaign-direction',
    title: 'Art Direction Slot 05',
    slug: 'art-direction-slot-05',
    category: 'art-direction',
    year: '2026',
    client: 'Placeholder Entry',
    shortDescription:
      'Sculptural visual direction study combining object framing, directional studio light, and minimal editorial hierarchy.',
    projectContext:
      'Placeholder entry for campaign visual direction, lookbooks, set moodboards, and cohesive creative concepts.',
    creativeChallenge:
      'Establish unmistakable mood and lighting continuity across varied media touchpoints.',
    creativeDirection:
      'Suspended anodized obsidian structure enclosing cobalt optical glass prisms with hairline coral edge refraction.',
    myContribution: 'Replace with your art direction role in /admin.',
    creativeProcess:
      'Concept treatment → Visual research → Lighting direction → Campaign rollout.',
    deliverables: ['Creative Treatment', 'Art Direction Deck', 'Hero Key Visuals'],
    coverImage: ASSETS.introObject,
    coverAlt: 'Sculptural dark metal and cobalt glass prism art direction placeholder',
    layoutFormat: 'compact',
    accentColor: '#2E5BFF',
    isPlaceholder: true,
    gallery: [
      {
        id: 'a1',
        url: ASSETS.introObject,
        alt: 'Hero sculptural key visual placeholder',
        caption: 'Key Visual — Directional rim lighting (placeholder)',
        aspect: 'portrait',
      },
    ],
    videos: [],
    featured: false,
    sortOrder: 5,
    status: 'Published',
  },
  {
    id: 'placeholder-social-campaign',
    title: 'Social Media System Slot 06',
    slug: 'social-media-system-slot-06',
    category: 'social-media',
    year: '2026',
    client: 'Placeholder Entry',
    shortDescription:
      'Modular carousel and story layout slot designed for consistent, expressive digital communication assets.',
    projectContext:
      'Placeholder slot for social carousels, launch teasers, stories, and reusable campaign templates. Rendered as a typographic specimen card until artwork is uploaded in /admin.',
    creativeChallenge:
      'Translate an experimental studio aesthetic into rapid, legible mobile-first frames.',
    creativeDirection:
      'Crisp grid proportions, alternating midnight and electric blue slides, and bold editorial headlines.',
    myContribution: 'Replace with your social media design role in /admin.',
    creativeProcess:
      'Format matrix → Typography hierarchy → Modular templates → Export specs.',
    deliverables: ['Carousel Frames', 'Story Templates', 'Motion Adaptations'],
    coverImage: '',
    coverAlt: 'Typographic social media grid placeholder composition',
    layoutFormat: 'compact',
    accentColor: '#38BDF8',
    isPlaceholder: true,
    gallery: [],
    videos: [],
    featured: false,
    sortOrder: 6,
    status: 'Published',
  },
  {
    id: 'placeholder-video-edit-reel',
    title: 'Video Editing Slot 07',
    slug: 'video-editing-slot-07',
    category: 'video',
    year: '2026',
    client: 'Placeholder Entry',
    shortDescription:
      'Full-width showreel placeholder slot built for promotional edits, event recaps, and short-form vertical cuts.',
    projectContext:
      'Placeholder slot ready to receive a YouTube, Vimeo, or direct Cloudinary video URL inside /admin.',
    creativeChallenge:
      'Balance fast-paced editorial cuts with clean sound-led pauses and visual cohesion.',
    creativeDirection:
      'High-contrast grading anchored in deep shadows and crisp electric blue highlights.',
    myContribution: 'Replace with your editing role in /admin.',
    creativeProcess:
      'Assembly cut → Rhythm & pacing → Color pass → Audio mix & delivery.',
    deliverables: ['Hero Cut (16:9)', 'Social Cutdowns (9:16)', 'Thumbnail Suite'],
    coverImage: '',
    coverAlt: 'Typographic video editing timeline placeholder composition',
    layoutFormat: 'full',
    accentColor: '#FF4D4D',
    isPlaceholder: true,
    gallery: [],
    videos: [],
    featured: false,
    sortOrder: 7,
    status: 'Published',
  },
];
