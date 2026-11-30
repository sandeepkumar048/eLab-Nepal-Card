import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildSharePayload,
  computeAverageRating,
  computeDashboardStats,
  detectPlatformFromUrl,
  filterAndSortLinks,
  formatDisplayUrl,
  generateVCard,
  parseWorkspaceBackup,
  sharePageUrl,
  validateLinkInput,
  validateReviewInput,
} from './linkLogic';
import {
  DEFAULT_CARD_PROFILE,
  DEFAULT_CATEGORIES,
  ELAB_APP_URLS,
  ELAB_GOOGLE_MAPS_URL,
  ELAB_SOCIAL_URLS,
  INITIAL_LINKS,
  INITIAL_REVIEWS,
} from '../data/presets';

test('detectPlatformFromUrl identifies social, maps, apps, and contact destinations', () => {
  assert.deepEqual(detectPlatformFromUrl(ELAB_SOCIAL_URLS.facebook), {
    platform: 'facebook',
    categoryId: 'social-media',
    suggestedTitle: 'Facebook page',
  });
  assert.deepEqual(detectPlatformFromUrl(ELAB_SOCIAL_URLS.instagram), {
    platform: 'instagram',
    categoryId: 'social-media',
    suggestedTitle: 'Instagram',
  });
  assert.deepEqual(detectPlatformFromUrl(ELAB_SOCIAL_URLS.tiktok), {
    platform: 'tiktok',
    categoryId: 'social-media',
    suggestedTitle: 'TikTok',
  });
  assert.deepEqual(detectPlatformFromUrl(ELAB_SOCIAL_URLS.linkedin), {
    platform: 'linkedin',
    categoryId: 'social-media',
    suggestedTitle: 'LinkedIn',
  });
  assert.deepEqual(detectPlatformFromUrl(ELAB_GOOGLE_MAPS_URL), {
    platform: 'maps-directions',
    categoryId: 'maps-reviews',
    suggestedTitle: 'Maps directions',
  });
  assert.equal(INITIAL_LINKS.find((l) => l.id === 'lnk-facebook')?.url, ELAB_SOCIAL_URLS.facebook);
  assert.equal(INITIAL_LINKS.find((l) => l.id === 'lnk-instagram')?.url, ELAB_SOCIAL_URLS.instagram);
  assert.equal(INITIAL_LINKS.find((l) => l.id === 'lnk-tiktok')?.url, ELAB_SOCIAL_URLS.tiktok);
  assert.equal(INITIAL_LINKS.find((l) => l.id === 'lnk-linkedin')?.url, ELAB_SOCIAL_URLS.linkedin);
  assert.deepEqual(detectPlatformFromUrl(ELAB_APP_URLS.ios), {
    platform: 'ios-app',
    categoryId: 'apps-messaging',
    suggestedTitle: 'iOS App',
  });
  assert.equal(INITIAL_LINKS.find((l) => l.id === 'lnk-ios-app')?.url, ELAB_APP_URLS.ios);
  assert.equal(INITIAL_LINKS.find((l) => l.id === 'lnk-google-reviews')?.url, ELAB_GOOGLE_MAPS_URL);
  assert.equal(INITIAL_LINKS.find((l) => l.id === 'lnk-maps-directions')?.url, ELAB_GOOGLE_MAPS_URL);
  assert.deepEqual(detectPlatformFromUrl('https://g.page/r/elabnepal/review'), {
    platform: 'google-reviews',
    categoryId: 'maps-reviews',
    suggestedTitle: 'Google reviews',
  });
  assert.deepEqual(detectPlatformFromUrl('https://wa.me/9779851358000'), {
    platform: 'whatsapp',
    categoryId: 'apps-messaging',
    suggestedTitle: 'WhatsApp chat',
  });
  assert.deepEqual(detectPlatformFromUrl('https://youtube.com/@elabnepal'), {
    platform: 'youtube',
    categoryId: 'social-media',
    suggestedTitle: 'YouTube',
  });
  assert.deepEqual(detectPlatformFromUrl('elaboratorynepal@gmail.com'), {
    platform: 'email',
    categoryId: 'direct-contact',
    suggestedTitle: 'Email address',
  });
  assert.deepEqual(detectPlatformFromUrl('+977 1-5911122'), {
    platform: 'phone',
    categoryId: 'direct-contact',
    suggestedTitle: 'Phone number',
  });
});

test('validateLinkInput rejects missing or malformed inputs and normalizes valid ones', () => {
  const emptyResult = validateLinkInput({
    title: '',
    url: '',
    categoryId: 'social-media',
    platform: 'instagram',
    handle: '',
    notes: '',
    status: 'active',
    pinned: false,
  });
  assert.equal(emptyResult.valid, false);
  assert.ok(emptyResult.errors.title);
  assert.ok(emptyResult.errors.url);

  const badUrlResult = validateLinkInput({
    title: 'My Site',
    url: 'not-a-domain',
    categoryId: 'websites-portals',
    platform: 'website',
    handle: '',
    notes: '',
    status: 'active',
    pinned: false,
  });
  assert.equal(badUrlResult.valid, false);
  assert.ok(badUrlResult.errors.url);

  const validWebResult = validateLinkInput({
    title: 'Website',
    url: 'www.elabnepal.com',
    categoryId: 'websites-portals',
    platform: 'website',
    handle: '',
    notes: '',
    status: 'active',
    pinned: false,
  });
  assert.equal(validWebResult.valid, true);
  assert.equal(validWebResult.normalizedUrl, 'https://www.elabnepal.com/');

  const validPhoneResult = validateLinkInput({
    title: 'Reception',
    url: '+977 1-5911122',
    categoryId: 'direct-contact',
    platform: 'phone',
    handle: '',
    notes: '',
    status: 'active',
    pinned: false,
  });
  assert.equal(validPhoneResult.valid, true);
  assert.equal(validPhoneResult.normalizedUrl, 'tel:+97715911122');
});

test('filterAndSortLinks filters by category, query, status, and sorts accurately', () => {
  const mapsOnly = filterAndSortLinks(INITIAL_LINKS, {
    categoryId: 'maps-reviews',
    status: 'all',
    query: '',
    sortBy: 'order',
  });
  assert.equal(mapsOnly.length, 2);
  assert.ok(mapsOnly.every((l) => l.categoryId === 'maps-reviews'));

  const searchTikTok = filterAndSortLinks(INITIAL_LINKS, {
    categoryId: 'all',
    status: 'all',
    query: 'tiktok',
    sortBy: 'order',
  });
  assert.equal(searchTikTok.length, 1);
  assert.equal(searchTikTok[0].id, 'lnk-tiktok');

  const withRealClicks = INITIAL_LINKS.map((item) =>
    item.id === 'lnk-website' ? { ...item, clicks: 12 } : item.id === 'lnk-facebook' ? { ...item, clicks: 5 } : item
  );
  const sortedByClicks = filterAndSortLinks(withRealClicks, {
    categoryId: 'all',
    status: 'all',
    query: '',
    sortBy: 'clicks',
  });
  assert.equal(sortedByClicks[0].id, 'lnk-website');
  assert.equal(sortedByClicks[1].id, 'lnk-facebook');
  assert.ok(sortedByClicks[0].clicks >= sortedByClicks[1].clicks);
});

test('computeDashboardStats tallies counts and clicks accurately', () => {
  const stats = computeDashboardStats(INITIAL_LINKS, DEFAULT_CATEGORIES);
  assert.equal(stats.totalLinks, 13);
  assert.equal(stats.activeLinks, 13);
  assert.equal(stats.pausedLinks, 0);
  assert.equal(stats.activeCategories, 5);
  assert.equal(stats.countsByCategory['social-media'], 4);
  assert.equal(stats.countsByCategory['maps-reviews'], 2);
  assert.equal(stats.totalClicks, 0);
  assert.equal(INITIAL_REVIEWS.length, 0);
});

test('generateVCard formats valid elab Nepal vCard output and formatDisplayUrl strips schemes', () => {
  const vcf = generateVCard(DEFAULT_CARD_PROFILE, INITIAL_LINKS);
  assert.ok(vcf.includes('BEGIN:VCARD'));
  assert.ok(vcf.includes('FN:elab Nepal'));
  assert.ok(vcf.includes('TEL;TYPE=WORK,VOICE:+97715911122'));
  assert.ok(vcf.includes('EMAIL;TYPE=PREF,INTERNET:elaboratorynepal@gmail.com'));
  assert.ok(vcf.includes('Sukedhara, Kathmandu'));
  assert.ok(vcf.includes('END:VCARD'));

  assert.equal(formatDisplayUrl('https://www.elabnepal.com'), 'elabnepal.com');
  assert.equal(formatDisplayUrl('tel:+97715911122'), '+97715911122');
  assert.equal(formatDisplayUrl('mailto:elaboratorynepal@gmail.com'), 'elaboratorynepal@gmail.com');
});

test('parseWorkspaceBackup accepts valid backups and rejects malformed JSON', () => {
  const validJson = JSON.stringify({
    version: 1,
    exportedAt: '2026-11-29T00:00:00.000Z',
    profile: DEFAULT_CARD_PROFILE,
    categories: DEFAULT_CATEGORIES,
    links: INITIAL_LINKS,
  });
  const ok = parseWorkspaceBackup(validJson);
  assert.equal(ok.ok, true);

  const bad = parseWorkspaceBackup('{"broken": true}');
  assert.equal(bad.ok, false);
});

test('validateReviewInput validates required fields and computeAverageRating rounds accurately', () => {
  const emptyReview = validateReviewInput({ authorName: '', rating: 0, comment: '' });
  assert.equal(emptyReview.valid, false);
  assert.ok(emptyReview.errors.authorName);
  assert.ok(emptyReview.errors.rating);
  assert.ok(emptyReview.errors.comment);

  const validReview = validateReviewInput({
    authorName: 'Sandeep',
    rating: 5,
    comment: 'Prompt home lab collection.',
  });
  assert.equal(validReview.valid, true);

  assert.equal(computeAverageRating([]), 0);
  assert.equal(
    computeAverageRating([
      { id: '1', authorName: 'A', rating: 5, comment: 'Great', createdAt: '2026-11-30T00:00:00Z' },
      { id: '2', authorName: 'B', rating: 4, comment: 'Good', createdAt: '2026-11-30T00:00:00Z' },
    ]),
    4.5
  );
});

test('sharePageUrl uses Web Share API when supported, handles cancel, and falls back to clipboard', async () => {
  const payload = buildSharePayload(DEFAULT_CARD_PROFILE, 'https://example.com/elab');
  assert.equal(payload.title, 'elab Nepal — Lab Service at Home');
  assert.equal(payload.url, 'https://example.com/elab');

  let sharedData: unknown = null;
  const nativeResult = await sharePageUrl(payload, {
    share: async (data) => {
      sharedData = data;
    },
  });
  assert.equal(nativeResult, 'shared');
  assert.deepEqual(sharedData, payload);

  const cancelledResult = await sharePageUrl(payload, {
    share: async () => {
      const err = new Error('User dismissed share sheet');
      err.name = 'AbortError';
      throw err;
    },
  });
  assert.equal(cancelledResult, 'cancelled');

  let copiedUrl = '';
  const fallbackResult = await sharePageUrl(payload, {
    copyText: async (text) => {
      copiedUrl = text;
    },
  });
  assert.equal(fallbackResult, 'copied');
  assert.equal(copiedUrl, 'https://example.com/elab');
});
