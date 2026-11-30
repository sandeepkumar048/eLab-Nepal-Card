export type PlatformPresetId =
  | 'phone'
  | 'email'
  | 'whatsapp'
  | 'facebook'
  | 'instagram'
  | 'tiktok'
  | 'google-reviews'
  | 'maps-directions'
  | 'digital-menu'
  | 'website'
  | 'photo-gallery'
  | 'save-contact'
  | 'youtube'
  | 'linkedin'
  | 'x-twitter'
  | 'ios-app'
  | 'android-app'
  | 'telegram'
  | 'custom';

export type LinkStatus = 'active' | 'paused';

export type SortOption = 'order' | 'clicks' | 'recent' | 'alpha';

export type StatusFilter = 'all' | 'active' | 'paused' | 'pinned';

export type ViewMode = 'grid' | 'table';

export type ActiveWorkspaceView = 'dashboard' | 'one-card';

export interface Category {
  id: string;
  name: string;
  description: string;
  isDefault: boolean;
}

export interface TrackedLink {
  id: string;
  title: string;
  url: string;
  categoryId: string;
  platform: PlatformPresetId;
  handle?: string;
  notes?: string;
  status: LinkStatus;
  pinned: boolean;
  clicks: number;
  lastClickedAt: string | null;
  createdAt: string;
  order: number;
}

export interface CardProfile {
  headline: string;
  subtitle: string;
  brandName: string;
  roleOrTagline: string;
  location: string;
}

export interface PlatformPreset {
  id: PlatformPresetId;
  label: string;
  defaultCategoryId: string;
  placeholder: string;
  urlPrefixHint: string;
  inputType: 'url' | 'phone' | 'email' | 'vcard';
}

export interface LinkFormInput {
  title: string;
  url: string;
  categoryId: string;
  platform: PlatformPresetId;
  handle: string;
  notes: string;
  status: LinkStatus;
  pinned: boolean;
}

export interface LinkValidationErrors {
  title?: string;
  url?: string;
  categoryId?: string;
}

export interface DashboardFilterState {
  categoryId: string | 'all';
  status: StatusFilter;
  query: string;
  sortBy: SortOption;
}

export interface DashboardStats {
  totalLinks: number;
  activeLinks: number;
  pausedLinks: number;
  pinnedLinks: number;
  totalClicks: number;
  activeCategories: number;
  countsByCategory: Record<string, number>;
  clicksByCategory: Record<string, number>;
}

export interface WorkspaceBackup {
  version: 1;
  exportedAt: string;
  profile: CardProfile;
  categories: Category[];
  links: TrackedLink[];
}

export interface CustomerReview {
  id: string;
  authorName: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface ReviewFormInput {
  authorName: string;
  rating: number;
  comment: string;
}

export interface ReviewValidationErrors {
  authorName?: string;
  rating?: string;
  comment?: string;
}
