import { CardProfile, Category, CustomerReview, TrackedLink } from '../types/links';
import {
  DEFAULT_CARD_PROFILE,
  DEFAULT_CATEGORIES,
  ELAB_APP_URLS,
  ELAB_GOOGLE_MAPS_URL,
  ELAB_SOCIAL_URLS,
  INITIAL_LINKS,
  INITIAL_REVIEWS,
} from '../data/presets';

const STORAGE_KEYS = {
  links: 'elab_onecard_links_v2',
  categories: 'elab_onecard_categories_v2',
  profile: 'elab_onecard_profile_v2',
  reviews: 'elab_onecard_reviews_v1',
  realClicksMigrated: 'elab_onecard_real_clicks_v1',
};

const LEGACY_SEEDED_CLICKS: Record<string, number> = {
  'lnk-phone': 342,
  'lnk-email': 164,
  'lnk-facebook': 286,
  'lnk-instagram': 412,
  'lnk-tiktok': 319,
  'lnk-linkedin': 184,
  'lnk-whatsapp': 498,
  'lnk-google-reviews': 274,
  'lnk-maps-directions': 528,
  'lnk-website': 618,
  'lnk-android-app': 385,
  'lnk-ios-app': 247,
  'lnk-save-contact': 192,
};

const LEGACY_DUMMY_REVIEW_IDS = new Set(['rev-1', 'rev-2']);

const LEGACY_PLACEHOLDER_MAP_URLS = new Set([
  'https://g.page/r/elabnepal/review',
  'https://maps.google.com/?q=Sukedhara,+Kathmandu',
]);

const LEGACY_SOCIAL_MIGRATIONS: Record<string, { url: string; handle: string }> = {
  'https://facebook.com/elabnepal': {
    url: ELAB_SOCIAL_URLS.facebook,
    handle: '/elabnepal',
  },
  'https://instagram.com/elabnepal': {
    url: ELAB_SOCIAL_URLS.instagram,
    handle: '@elabcare',
  },
  'https://tiktok.com/@elabnepal': {
    url: ELAB_SOCIAL_URLS.tiktok,
    handle: '@elabnepalpvtltd',
  },
  'https://apps.apple.com/app/elab-nepal': {
    url: ELAB_APP_URLS.ios,
    handle: 'e-Lab Nepal · iOS',
  },
};

export function loadLinks(): TrackedLink[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.links);
    if (!raw) {
      try {
        localStorage.setItem(STORAGE_KEYS.realClicksMigrated, '1');
      } catch {
        // Ignore storage quota errors
      }
      return INITIAL_LINKS;
    }
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      const migrated = (parsed as TrackedLink[]).map((link) => {
        if (
          (link.platform === 'google-reviews' || link.platform === 'maps-directions') &&
          LEGACY_PLACEHOLDER_MAP_URLS.has(link.url)
        ) {
          return { ...link, url: ELAB_GOOGLE_MAPS_URL };
        }
        const socialMigration = LEGACY_SOCIAL_MIGRATIONS[link.url];
        if (socialMigration) {
          return { ...link, url: socialMigration.url, handle: socialMigration.handle };
        }
        return link;
      });

      const hasLinkedIn = migrated.some((l) => l.platform === 'linkedin');
      if (!hasLinkedIn) {
        const defaultLinkedIn = INITIAL_LINKS.find((l) => l.id === 'lnk-linkedin');
        if (defaultLinkedIn) {
          migrated.push(defaultLinkedIn);
        }
      }

      const needsRealClicksMigration = !localStorage.getItem(STORAGE_KEYS.realClicksMigrated);
      const finalLinks = needsRealClicksMigration
        ? migrated.map((link) => {
            const fakeBase = LEGACY_SEEDED_CLICKS[link.id];
            if (typeof fakeBase === 'number') {
              const realClicks = Math.max(0, link.clicks - fakeBase);
              return {
                ...link,
                clicks: realClicks,
                lastClickedAt: realClicks > 0 ? link.lastClickedAt : null,
              };
            }
            return link;
          })
        : migrated;

      if (needsRealClicksMigration) {
        try {
          localStorage.setItem(STORAGE_KEYS.realClicksMigrated, '1');
        } catch {
          // Ignore storage quota errors
        }
      }

      return finalLinks;
    }
    return INITIAL_LINKS;
  } catch {
    return INITIAL_LINKS;
  }
}

export function saveLinks(links: TrackedLink[]): void {
  try {
    localStorage.setItem(STORAGE_KEYS.links, JSON.stringify(links));
  } catch {
    // Ignore storage quota errors in restricted browser contexts
  }
}

export function loadCategories(): Category[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.categories);
    if (!raw) return DEFAULT_CATEGORIES;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) return parsed as Category[];
    return DEFAULT_CATEGORIES;
  } catch {
    return DEFAULT_CATEGORIES;
  }
}

export function saveCategories(categories: Category[]): void {
  try {
    localStorage.setItem(STORAGE_KEYS.categories, JSON.stringify(categories));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadCardProfile(): CardProfile {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.profile);
    if (!raw) return DEFAULT_CARD_PROFILE;
    const parsed = JSON.parse(raw) as Partial<CardProfile>;
    return {
      headline: parsed.headline || DEFAULT_CARD_PROFILE.headline,
      subtitle: parsed.subtitle || DEFAULT_CARD_PROFILE.subtitle,
      brandName: parsed.brandName || DEFAULT_CARD_PROFILE.brandName,
      roleOrTagline: parsed.roleOrTagline ?? DEFAULT_CARD_PROFILE.roleOrTagline,
      location: parsed.location ?? DEFAULT_CARD_PROFILE.location,
    };
  } catch {
    return DEFAULT_CARD_PROFILE;
  }
}

export function saveCardProfile(profile: CardProfile): void {
  try {
    localStorage.setItem(STORAGE_KEYS.profile, JSON.stringify(profile));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadReviews(): CustomerReview[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.reviews);
    if (!raw) return INITIAL_REVIEWS;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return (parsed as CustomerReview[]).filter(
        (review) =>
          !(
            LEGACY_DUMMY_REVIEW_IDS.has(review.id) &&
            (review.authorName === 'Prakash Shrestha' || review.authorName === 'Sunita Karki')
          )
      );
    }
    return INITIAL_REVIEWS;
  } catch {
    return INITIAL_REVIEWS;
  }
}

export function saveReviews(reviews: CustomerReview[]): void {
  try {
    localStorage.setItem(STORAGE_KEYS.reviews, JSON.stringify(reviews));
  } catch {
    // Ignore storage quota errors
  }
}
