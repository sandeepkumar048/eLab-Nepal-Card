import {
  CardProfile,
  Category,
  CustomerReview,
  DashboardFilterState,
  DashboardStats,
  LinkFormInput,
  LinkValidationErrors,
  PlatformPresetId,
  ReviewFormInput,
  ReviewValidationErrors,
  TrackedLink,
  WorkspaceBackup,
} from '../types/links';

export interface PlatformDetectionResult {
  platform: PlatformPresetId;
  categoryId: string;
  suggestedTitle?: string;
}

/**
 * Automatically detects the platform preset and default category from a raw URL, phone, or email.
 */
export function detectPlatformFromUrl(rawInput: string): PlatformDetectionResult | null {
  const value = rawInput.trim();
  if (!value) return null;

  const lower = value.toLowerCase();

  if (lower.startsWith('vcard://')) {
    return { platform: 'save-contact', categoryId: 'direct-contact', suggestedTitle: 'Save contact' };
  }

  if (
    lower.startsWith('mailto:') ||
    (!lower.includes('://') && !lower.includes('/') && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value))
  ) {
    return { platform: 'email', categoryId: 'direct-contact', suggestedTitle: 'Email address' };
  }

  if (lower.startsWith('tel:') || /^\+?[\d\s().-]{7,20}$/.test(value)) {
    return { platform: 'phone', categoryId: 'direct-contact', suggestedTitle: 'Phone number' };
  }

  if (lower.includes('wa.me') || lower.includes('whatsapp.com')) {
    return { platform: 'whatsapp', categoryId: 'apps-messaging', suggestedTitle: 'WhatsApp chat' };
  }

  if (lower.includes('t.me/') || lower.includes('telegram.me')) {
    return { platform: 'telegram', categoryId: 'apps-messaging', suggestedTitle: 'Telegram' };
  }

  if (lower.includes('apps.apple.com')) {
    return { platform: 'ios-app', categoryId: 'apps-messaging', suggestedTitle: 'iOS App' };
  }

  if (lower.includes('play.google.com')) {
    return { platform: 'android-app', categoryId: 'apps-messaging', suggestedTitle: 'Android App' };
  }

  if (
    lower.includes('g.page/r/') ||
    (lower.includes('google.com') && lower.includes('review'))
  ) {
    return { platform: 'google-reviews', categoryId: 'maps-reviews', suggestedTitle: 'Google reviews' };
  }

  if (
    lower.includes('maps.google.') ||
    lower.includes('google.com/maps') ||
    lower.includes('goo.gl/maps') ||
    lower.includes('maps.app.goo.gl') ||
    lower.includes('maps.apple.com') ||
    lower.includes('waze.com')
  ) {
    return { platform: 'maps-directions', categoryId: 'maps-reviews', suggestedTitle: 'Maps directions' };
  }

  if (lower.includes('instagram.com') || lower.includes('instagr.am')) {
    return { platform: 'instagram', categoryId: 'social-media', suggestedTitle: 'Instagram' };
  }

  if (lower.includes('tiktok.com')) {
    return { platform: 'tiktok', categoryId: 'social-media', suggestedTitle: 'TikTok' };
  }

  if (lower.includes('facebook.com') || lower.includes('fb.com')) {
    return { platform: 'facebook', categoryId: 'social-media', suggestedTitle: 'Facebook page' };
  }

  if (lower.includes('youtube.com') || lower.includes('youtu.be')) {
    return { platform: 'youtube', categoryId: 'social-media', suggestedTitle: 'YouTube' };
  }

  if (lower.includes('linkedin.com')) {
    return { platform: 'linkedin', categoryId: 'social-media', suggestedTitle: 'LinkedIn' };
  }

  if (lower.includes('x.com/') || lower.includes('twitter.com')) {
    return { platform: 'x-twitter', categoryId: 'social-media', suggestedTitle: 'X (Twitter)' };
  }

  if (lower.includes('/menu')) {
    return { platform: 'digital-menu', categoryId: 'websites-portals', suggestedTitle: 'Digital menu' };
  }

  if (lower.includes('/gallery') || lower.includes('/photos')) {
    return { platform: 'photo-gallery', categoryId: 'websites-portals', suggestedTitle: 'Photo gallery' };
  }

  if (lower.startsWith('http://') || lower.startsWith('https://') || /^[\w-]+\.[a-z]{2,}/i.test(value)) {
    return { platform: 'website', categoryId: 'websites-portals' };
  }

  return null;
}

/**
 * Normalizes a valid destination string into a canonical href-ready URI.
 */
export function normalizeDestination(rawUrl: string, platform: PlatformPresetId): string {
  const trimmed = rawUrl.trim();
  if (!trimmed) return '';

  if (platform === 'save-contact') {
    return trimmed.toLowerCase().startsWith('vcard://')
      ? trimmed
      : `vcard://${trimmed.toLowerCase().replace(/[^a-z0-9-]+/g, '-')}`;
  }

  if (platform === 'phone') {
    if (trimmed.toLowerCase().startsWith('tel:')) return trimmed;
    const digits = trimmed.replace(/[^\d+]/g, '');
    return `tel:${digits}`;
  }

  if (platform === 'email') {
    return trimmed.toLowerCase().startsWith('mailto:') ? trimmed : `mailto:${trimmed}`;
  }

  if (/^https?:\/\//i.test(trimmed)) {
    return trimmed;
  }

  return `https://${trimmed}`;
}

/**
 * Validates link form inputs and returns field-level errors without mutating or inventing values.
 */
export function validateLinkInput(input: LinkFormInput): {
  valid: boolean;
  errors: LinkValidationErrors;
  normalizedUrl: string;
} {
  const errors: LinkValidationErrors = {};
  const title = input.title.trim();
  const rawUrl = input.url.trim();

  if (!title) {
    errors.title = 'Enter a display title for this link.';
  } else if (title.length > 60) {
    errors.title = 'Title must be 60 characters or fewer.';
  }

  if (!input.categoryId.trim()) {
    errors.categoryId = 'Choose a category.';
  }

  let normalizedUrl = '';

  if (!rawUrl) {
    errors.url =
      input.platform === 'phone'
        ? 'Enter a phone number.'
        : input.platform === 'email'
          ? 'Enter an email address.'
          : input.platform === 'save-contact'
            ? 'Enter a contact identifier (e.g. vcard://my-business).'
            : 'Enter a destination URL.';
  } else if (input.platform === 'phone') {
    const cleaned = rawUrl.replace(/^tel:/i, '').trim();
    const digitCount = cleaned.replace(/\D/g, '').length;
    if (digitCount < 7 || digitCount > 15 || !/^\+?[\d\s().-]+$/.test(cleaned)) {
      errors.url = 'Enter a valid phone number (7–15 digits).';
    } else {
      normalizedUrl = normalizeDestination(cleaned, 'phone');
    }
  } else if (input.platform === 'email') {
    const cleaned = rawUrl.replace(/^mailto:/i, '').trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleaned)) {
      errors.url = 'Enter a valid email address (e.g. name@domain.com).';
    } else {
      normalizedUrl = normalizeDestination(cleaned, 'email');
    }
  } else if (input.platform === 'save-contact') {
    normalizedUrl = normalizeDestination(rawUrl, 'save-contact');
  } else {
    const candidate = normalizeDestination(rawUrl, input.platform);
    try {
      const parsed = new URL(candidate);
      if (!['http:', 'https:'].includes(parsed.protocol) || !parsed.hostname.includes('.')) {
        errors.url = 'Enter a valid web address including domain (e.g. https://instagram.com/you).';
      } else {
        normalizedUrl = parsed.toString();
      }
    } catch {
      errors.url = 'Enter a valid web address (e.g. https://example.com).';
    }
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
    normalizedUrl,
  };
}

/**
 * Formats a destination URL into a concise readable display label.
 */
export function formatDisplayUrl(url: string): string {
  const trimmed = url.trim();
  if (trimmed.startsWith('tel:')) return trimmed.slice(4);
  if (trimmed.startsWith('mailto:')) return trimmed.slice(7);
  if (trimmed.startsWith('vcard://')) return 'Contact card (.vcf)';

  try {
    const parsed = new URL(trimmed);
    const host = parsed.hostname.replace(/^www\./, '');
    const path = parsed.pathname === '/' ? '' : parsed.pathname;
    const query = parsed.search ? parsed.search.slice(0, 28) : '';
    const combined = `${host}${path}${query}`;
    return combined.length > 42 ? `${combined.slice(0, 41)}…` : combined;
  } catch {
    return trimmed;
  }
}

/**
 * Filters and sorts tracked links according to active dashboard filters.
 */
export function filterAndSortLinks(
  links: TrackedLink[],
  filters: DashboardFilterState
): TrackedLink[] {
  const q = filters.query.trim().toLowerCase();

  const filtered = links.filter((link) => {
    if (filters.categoryId !== 'all' && link.categoryId !== filters.categoryId) {
      return false;
    }

    if (filters.status === 'active' && link.status !== 'active') return false;
    if (filters.status === 'paused' && link.status !== 'paused') return false;
    if (filters.status === 'pinned' && !link.pinned) return false;

    if (q) {
      const haystack = [
        link.title,
        link.url,
        link.handle ?? '',
        link.notes ?? '',
        link.platform,
      ]
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(q)) return false;
    }

    return true;
  });

  return [...filtered].sort((a, b) => {
    switch (filters.sortBy) {
      case 'clicks':
        return b.clicks - a.clicks || a.order - b.order;
      case 'recent':
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      case 'alpha':
        return a.title.localeCompare(b.title);
      case 'order':
      default:
        if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
        return a.order - b.order;
    }
  });
}

/**
 * Computes summary statistics across all links and categories.
 */
export function computeDashboardStats(
  links: TrackedLink[],
  categories: Category[]
): DashboardStats {
  const countsByCategory: Record<string, number> = {};
  const clicksByCategory: Record<string, number> = {};

  for (const cat of categories) {
    countsByCategory[cat.id] = 0;
    clicksByCategory[cat.id] = 0;
  }

  let activeLinks = 0;
  let pausedLinks = 0;
  let pinnedLinks = 0;
  let totalClicks = 0;

  for (const link of links) {
    if (link.status === 'active') activeLinks += 1;
    else pausedLinks += 1;

    if (link.pinned) pinnedLinks += 1;
    totalClicks += link.clicks;

    countsByCategory[link.categoryId] = (countsByCategory[link.categoryId] ?? 0) + 1;
    clicksByCategory[link.categoryId] = (clicksByCategory[link.categoryId] ?? 0) + link.clicks;
  }

  const activeCategories = Object.values(countsByCategory).filter((count) => count > 0).length;

  return {
    totalLinks: links.length,
    activeLinks,
    pausedLinks,
    pinnedLinks,
    totalClicks,
    activeCategories,
    countsByCategory,
    clicksByCategory,
  };
}

/**
 * Generates an RFC 6350 vCard (.vcf) string from the card profile and active contact links.
 */
export function generateVCard(profile: CardProfile, links: TrackedLink[]): string {
  const active = links.filter((l) => l.status === 'active');
  const phone = active.find((l) => l.platform === 'phone');
  const email = active.find((l) => l.platform === 'email');
  const website = active.find((l) => l.platform === 'website');

  const lines = [
    'BEGIN:VCARD',
    'VERSION:3.0',
    `FN:${profile.brandName || profile.headline}`,
    `ORG:${profile.brandName || profile.headline}`,
  ];

  if (profile.roleOrTagline) {
    lines.push(`TITLE:${profile.roleOrTagline}`);
  }
  if (phone) {
    lines.push(`TEL;TYPE=WORK,VOICE:${phone.url.replace(/^tel:/i, '')}`);
  }
  if (email) {
    lines.push(`EMAIL;TYPE=PREF,INTERNET:${email.url.replace(/^mailto:/i, '')}`);
  }
  if (website) {
    lines.push(`URL:${website.url}`);
  }
  if (profile.location) {
    lines.push(`ADR;TYPE=WORK:;;${profile.location};;;;`);
  }

  lines.push('END:VCARD');
  return lines.join('\r\n');
}

/**
 * Parses and validates an imported JSON workspace backup string.
 */
export function parseWorkspaceBackup(rawJson: string): {
  ok: true;
  data: WorkspaceBackup;
} | {
  ok: false;
  error: string;
} {
  try {
    const parsed = JSON.parse(rawJson) as Partial<WorkspaceBackup>;
    if (
      !parsed ||
      typeof parsed !== 'object' ||
      !Array.isArray(parsed.links) ||
      !Array.isArray(parsed.categories) ||
      !parsed.profile ||
      typeof parsed.profile !== 'object'
    ) {
      return {
        ok: false,
        error: 'Backup file is missing required profile, categories, or links data.',
      };
    }

    const validLinks = parsed.links.every(
      (item) =>
        item &&
        typeof item.id === 'string' &&
        typeof item.title === 'string' &&
        typeof item.url === 'string' &&
        typeof item.categoryId === 'string'
    );

    if (!validLinks) {
      return {
        ok: false,
        error: 'One or more links in the backup file have an invalid structure.',
      };
    }

    return {
      ok: true,
      data: {
        version: 1,
        exportedAt: typeof parsed.exportedAt === 'string' ? parsed.exportedAt : new Date().toISOString(),
        profile: {
          headline: String(parsed.profile.headline ?? 'Everything on One Card'),
          subtitle: String(
            parsed.profile.subtitle ??
              'Put as much or as little on your profile as you want — change it whenever'
          ),
          brandName: String(parsed.profile.brandName ?? 'My Hub'),
          roleOrTagline: String(parsed.profile.roleOrTagline ?? ''),
          location: String(parsed.profile.location ?? ''),
        },
        categories: parsed.categories,
        links: parsed.links,
      },
    };
  } catch {
    return {
      ok: false,
      error: 'Could not parse JSON. Make sure you selected a valid OneCard Hub backup file.',
    };
  }
}

/**
 * Formats an ISO timestamp into a short human-readable label.
 */
export function formatShortDate(iso: string | null): string {
  if (!iso) return 'Never';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return 'Never';
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
}

/**
 * Creates a clean URL-safe slug for new custom categories.
 */
export function slugifyCategoryName(name: string): string {
  const base = name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return base || `category-${Date.now()}`;
}

/**
 * Validates an in-page customer review submission without inventing fallback text.
 */
export function validateReviewInput(input: ReviewFormInput): {
  valid: boolean;
  errors: ReviewValidationErrors;
} {
  const errors: ReviewValidationErrors = {};
  const name = input.authorName.trim();
  const comment = input.comment.trim();

  if (!Number.isInteger(input.rating) || input.rating < 1 || input.rating > 5) {
    errors.rating = 'Select a star rating between 1 and 5.';
  }

  if (!name) {
    errors.authorName = 'Enter your name.';
  } else if (name.length > 60) {
    errors.authorName = 'Name must be 60 characters or fewer.';
  }

  if (!comment) {
    errors.comment = 'Write a short review before submitting.';
  } else if (comment.length < 3) {
    errors.comment = 'Please write at least 3 characters.';
  } else if (comment.length > 600) {
    errors.comment = 'Review must be 600 characters or fewer.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

/**
 * Computes the average star rating (rounded to 1 decimal place) across submitted reviews.
 */
export function computeAverageRating(reviews: CustomerReview[]): number {
  if (reviews.length === 0) return 0;
  const total = reviews.reduce((sum, item) => sum + item.rating, 0);
  return Math.round((total / reviews.length) * 10) / 10;
}

export interface SharePayload {
  title: string;
  text: string;
  url: string;
}

export type ShareOutcome = 'shared' | 'copied' | 'cancelled' | 'unsupported';

export interface ShareCapabilities {
  share?: (data: SharePayload) => Promise<void>;
  copyText?: (text: string) => Promise<void>;
}

/**
 * Builds the Web Share API payload for the current card profile and page URL.
 */
export function buildSharePayload(profile: CardProfile, currentUrl: string): SharePayload {
  const brand = profile.brandName.trim() || 'elab Nepal';
  const tagline = profile.roleOrTagline.trim();
  const location = profile.location.trim();
  const title = tagline ? `${brand} — ${tagline}` : brand;
  const text = location
    ? `Connect with ${brand} (${location})`
    : `Connect with ${brand}`;
  return {
    title,
    text,
    url: currentUrl,
  };
}

/**
 * Invokes the Web Share API when available, falling back to clipboard copy when unavailable or blocked.
 */
export async function sharePageUrl(
  payload: SharePayload,
  capabilities: ShareCapabilities
): Promise<ShareOutcome> {
  if (typeof capabilities.share === 'function') {
    try {
      await capabilities.share(payload);
      return 'shared';
    } catch (err) {
      if (err instanceof Error && err.name === 'AbortError') {
        return 'cancelled';
      }
      // Fall through to clipboard copy if Web Share fails (e.g. iframe policy or unsupported OS handler)
    }
  }

  if (typeof capabilities.copyText === 'function') {
    try {
      await capabilities.copyText(payload.url);
      return 'copied';
    } catch {
      return 'unsupported';
    }
  }

  return 'unsupported';
}
