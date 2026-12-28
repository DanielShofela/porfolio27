import test from 'node:test';
import assert from 'node:assert/strict';
import {
  filterAndSortProjects,
  getCaseStudyMode,
  getRelatedProjects,
  getVideoEmbedInfo,
  isValidSafeUrl,
  sanitizeId,
  slugify,
  validateContactForm,
  validateProjectDraft,
} from './portfolioLogic';
import type { PortfolioProject } from '../types';

const makeProject = (overrides: Partial<PortfolioProject>): PortfolioProject => ({
  id: 'proj-1',
  title: 'Test Project',
  slug: 'test-project',
  category: 'graphic-design',
  year: '2026',
  client: '',
  shortDescription: '',
  projectContext: '',
  creativeChallenge: '',
  creativeDirection: '',
  myContribution: '',
  creativeProcess: '',
  deliverables: [],
  coverImage: '',
  coverAlt: '',
  layoutFormat: 'square',
  accentColor: '#2E5BFF',
  isPlaceholder: true,
  gallery: [],
  videos: [],
  featured: false,
  sortOrder: 1,
  status: 'Published',
  ...overrides,
});

test('slugify and sanitizeId normalize arbitrary strings safely', () => {
  assert.equal(slugify('Visual System — 2026!'), 'visual-system-2026');
  assert.equal(sanitizeId('../../Hack ID!'), 'hack-id');
});

test('isValidSafeUrl blocks javascript and data URIs', () => {
  assert.equal(isValidSafeUrl('javascript:alert(1)'), false);
  assert.equal(isValidSafeUrl('data:text/html,hi'), false);
  assert.equal(isValidSafeUrl('https://res.cloudinary.com/demo/image.jpg'), true);
  assert.equal(isValidSafeUrl('/src/assets/images/test.jpg'), true);
  assert.equal(isValidSafeUrl('mailto:hello@shofela.studio', true), true);
  assert.equal(isValidSafeUrl('mailto:hello@shofela.studio', false), false);
});

test('filterAndSortProjects hides drafts from public and orders by sortOrder', () => {
  const items = [
    makeProject({ id: 'a', category: 'branding', sortOrder: 3, status: 'Published' }),
    makeProject({ id: 'b', category: 'branding', sortOrder: 1, status: 'Draft' }),
    makeProject({ id: 'c', category: 'branding', sortOrder: 2, status: 'Published' }),
    makeProject({ id: 'd', category: 'motion-design', sortOrder: 1, status: 'Published' }),
  ];

  const pubAll = filterAndSortProjects(items, 'all');
  assert.deepEqual(pubAll.map((p) => p.id), ['d', 'c', 'a']);

  const pubBrand = filterAndSortProjects(items, 'branding');
  assert.deepEqual(pubBrand.map((p) => p.id), ['c', 'a']);

  const adminBrand = filterAndSortProjects(items, 'branding', { includeDrafts: true });
  assert.deepEqual(adminBrand.map((p) => p.id), ['b', 'c', 'a']);
});

test('getCaseStudyMode selects adaptive layout per category', () => {
  assert.equal(getCaseStudyMode('branding'), 'branding');
  assert.equal(getCaseStudyMode('graphic-design'), 'poster');
  assert.equal(getCaseStudyMode('motion-design'), 'motion');
  assert.equal(getCaseStudyMode('video'), 'motion');
  assert.equal(getCaseStudyMode('illustration'), 'illustration');
  assert.equal(getCaseStudyMode('art-direction'), 'editorial');
});

test('getVideoEmbedInfo handles YouTube, Vimeo, direct MP4, and rejects unsafe links', () => {
  assert.deepEqual(getVideoEmbedInfo('https://www.youtube.com/watch?v=dQw4w9WgXcQ'), {
    kind: 'youtube',
    src: 'https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ',
  });
  assert.deepEqual(getVideoEmbedInfo('https://vimeo.com/12345678'), {
    kind: 'vimeo',
    src: 'https://player.vimeo.com/video/12345678',
  });
  assert.deepEqual(getVideoEmbedInfo('https://cdn.example.com/reel.mp4'), {
    kind: 'direct',
    src: 'https://cdn.example.com/reel.mp4',
  });
  assert.equal(getVideoEmbedInfo('javascript:evil()'), null);
});

test('validateContactForm rejects empty/invalid payloads and accepts valid message', () => {
  const bad = validateContactForm({
    name: '',
    email: 'invalid-email',
    subject: 'Hi',
    message: 'no',
  });
  assert.equal(bad.valid, false);
  assert.ok(bad.errors.name);
  assert.ok(bad.errors.email);
  assert.ok(bad.errors.message);

  const good = validateContactForm({
    name: 'Amira',
    email: 'amira@example.com',
    subject: 'Commission inquiry',
    message: 'Hello, I would like to discuss a visual identity project.',
  });
  assert.equal(good.valid, true);
});

test('validateProjectDraft checks slug format and safe cover URL', () => {
  const bad = validateProjectDraft({
    title: 'Poster',
    slug: 'BAD SLUG!',
    category: 'graphic-design',
    year: '2026',
    coverImage: 'javascript:alert(1)',
    status: 'Published',
  });
  assert.equal(bad.valid, false);
  assert.equal(bad.errors.length, 2);

  const ok = validateProjectDraft({
    title: 'Poster Series',
    slug: 'poster-series',
    category: 'graphic-design',
    year: '2026',
    coverImage: '/src/assets/images/hero_collage_editorial_1798486582432.jpg',
    status: 'Published',
  });
  assert.equal(ok.valid, true);
});

test('getRelatedProjects prioritizes same category and excludes current and drafts', () => {
  const current = makeProject({ id: '1', category: 'branding' });
  const list = [
    current,
    makeProject({ id: '2', category: 'motion-design' }),
    makeProject({ id: '3', category: 'branding' }),
    makeProject({ id: '4', category: 'branding', status: 'Draft' }),
    makeProject({ id: '5', category: 'illustration' }),
  ];
  assert.deepEqual(getRelatedProjects(list, current, 3).map((p) => p.id), ['3', '2', '5']);
});
