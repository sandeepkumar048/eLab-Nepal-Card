import { useEffect, useMemo, useState } from 'react';
import {
  Check,
  Contact,
  Download,
  ExternalLink,
  FolderKanban,
  Globe,
  Mail,
  MapPin,
  Pencil,
  Phone,
  Plus,
  Search,
  Send,
  Share2,
  SlidersHorizontal,
  Star,
  X,
} from 'lucide-react';
import {
  CardProfile,
  Category,
  CustomerReview,
  LinkFormInput,
  SortOption,
  StatusFilter,
  TrackedLink,
  WorkspaceBackup,
} from './types/links';
import {
  DEFAULT_CARD_PROFILE,
  DEFAULT_CATEGORIES,
  ELAB_APP_URLS,
  ELAB_GOOGLE_MAPS_URL,
  INITIAL_LINKS,
} from './data/presets';
import {
  buildSharePayload,
  computeAverageRating,
  computeDashboardStats,
  filterAndSortLinks,
  formatDisplayUrl,
  generateVCard,
  sharePageUrl,
  slugifyCategoryName,
} from './utils/linkLogic';
import {
  loadCardProfile,
  loadCategories,
  loadLinks,
  loadReviews,
  saveCardProfile,
  saveCategories,
  saveLinks,
  saveReviews,
} from './utils/storage';
import { ElabLogo } from './components/ElabLogo';
import { BrandAppTile } from './components/BrandAppTile';
import { ShowcaseCard } from './components/ShowcaseCard';
import { LinkModal } from './components/LinkModal';
import { CategoryModal } from './components/CategoryModal';
import { BackupModal } from './components/BackupModal';
import { MessageModal } from './components/MessageModal';
import { ReviewModal } from './components/ReviewModal';

interface ActivityNotice {
  message: string;
  href?: string;
}

const SHORT_NAV_LABELS: Record<string, string> = {
  'social-media': 'Social Media',
  'maps-reviews': 'Maps & Reviews',
  'websites-portals': 'Websites',
  'apps-messaging': 'Apps',
  'direct-contact': 'Contact',
};

const QUICK_ICON_IDS = new Set(['lnk-phone', 'lnk-email', 'lnk-save-contact', 'lnk-google-reviews']);

export default function App() {
  const [links, setLinks] = useState<TrackedLink[]>(() => loadLinks());
  const [categories, setCategories] = useState<Category[]>(() => loadCategories());
  const [profile, setProfile] = useState<CardProfile>(() => loadCardProfile());
  const [reviews, setReviews] = useState<CustomerReview[]>(() => loadReviews());

  const [selectedCategoryId, setSelectedCategoryId] = useState<string | 'all'>('all');
  const [manageMode, setManageMode] = useState(false);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('order');

  const [selectedStars, setSelectedStars] = useState<number>(5);
  const [hoverStars, setHoverStars] = useState<number | null>(null);
  const [reviewModalOpen, setReviewModalOpen] = useState(false);
  const [reviewModalTab, setReviewModalTab] = useState<'write' | 'list'>('write');

  const [editingHeader, setEditingHeader] = useState(false);
  const [headerDraft, setHeaderDraft] = useState<CardProfile>(profile);

  const [linkModalOpen, setLinkModalOpen] = useState(false);
  const [linkModalCategory, setLinkModalCategory] = useState<string>('social-media');
  const [editingLink, setEditingLink] = useState<TrackedLink | null>(null);
  const [categoryModalOpen, setCategoryModalOpen] = useState(false);
  const [backupModalOpen, setBackupModalOpen] = useState(false);
  const [messageModalOpen, setMessageModalOpen] = useState(false);
  const [shareFeedback, setShareFeedback] = useState<'idle' | 'shared' | 'copied'>('idle');
  const [notice, setNotice] = useState<ActivityNotice | null>(null);

  useEffect(() => {
    saveLinks(links);
  }, [links]);

  useEffect(() => {
    saveCategories(categories);
  }, [categories]);

  useEffect(() => {
    saveCardProfile(profile);
  }, [profile]);

  useEffect(() => {
    saveReviews(reviews);
  }, [reviews]);

  const showNotice = (message: string, href?: string) => {
    setNotice({ message, href });
  };

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(null), 4200);
    return () => window.clearTimeout(timer);
  }, [notice]);

  const stats = useMemo(
    () => computeDashboardStats(links, categories),
    [links, categories]
  );

  // Key links wired into the digital profile card's dedicated quick actions & review hero
  const phoneLink = useMemo(() => links.find((l) => l.platform === 'phone'), [links]);
  const whatsappLink = useMemo(() => links.find((l) => l.platform === 'whatsapp'), [links]);
  const emailLink = useMemo(() => links.find((l) => l.platform === 'email'), [links]);
  const mapsLink = useMemo(() => links.find((l) => l.platform === 'maps-directions'), [links]);
  const reviewsLink = useMemo(() => links.find((l) => l.platform === 'google-reviews'), [links]);
  const websiteLink = useMemo(() => links.find((l) => l.platform === 'website'), [links]);
  const androidAppLink = useMemo(() => links.find((l) => l.platform === 'android-app'), [links]);
  const iosAppLink = useMemo(() => links.find((l) => l.platform === 'ios-app'), [links]);
  const saveContactLink = useMemo(() => links.find((l) => l.platform === 'save-contact'), [links]);

  // Showcase vibrant icon grid items
  const cardIconLinks = useMemo(() => {
    const active = links.filter((l) => l.status === 'active');
    if (selectedCategoryId !== 'all') {
      return active
        .filter((l) => l.categoryId === selectedCategoryId)
        .sort((a, b) => a.order - b.order);
    }
    // In "All" showcase view, feature the vibrant app/social/maps/web/app-store icons cleanly in 4-column rows
    // (Phone, Email, Google Reviews, and Save Contact already have dedicated featured placements in the card)
    return active
      .filter((l) => !QUICK_ICON_IDS.has(l.id))
      .sort((a, b) => a.order - b.order);
  }, [links, selectedCategoryId]);

  const managedLinks = useMemo(
    () =>
      filterAndSortLinks(links, {
        categoryId: selectedCategoryId,
        status: statusFilter,
        query: searchQuery,
        sortBy,
      }),
    [links, selectedCategoryId, statusFilter, searchQuery, sortBy]
  );

  const triggerDownload = (filename: string, content: string, mimeType: string) => {
    const blob = new Blob([content], { type: mimeType });
    const objectUrl = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = objectUrl;
    anchor.download = filename;
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    URL.revokeObjectURL(objectUrl);
  };

  const handleDownloadVCard = () => {
    const vcf = generateVCard(profile, links);
    const slug = slugifyCategoryName(profile.brandName || 'elab-nepal');
    triggerDownload(`${slug}.vcf`, vcf, 'text/vcard;charset=utf-8');
    if (saveContactLink) {
      setLinks((prev) =>
        prev.map((item) =>
          item.id === saveContactLink.id
            ? { ...item, clicks: item.clicks + 1, lastClickedAt: new Date().toISOString() }
            : item
        )
      );
    }
    showNotice(`Saved ${profile.brandName || 'elab Nepal'} contact (.vcf)`);
  };

  const handleTrackOpen = (link: TrackedLink) => {
    const now = new Date().toISOString();
    const updatedClicks = link.clicks + 1;

    setLinks((prev) =>
      prev.map((item) =>
        item.id === link.id
          ? { ...item, clicks: item.clicks + 1, lastClickedAt: now }
          : item
      )
    );

    if (link.platform === 'save-contact') {
      const vcf = generateVCard(profile, links);
      const slug = slugifyCategoryName(profile.brandName || 'elab-nepal');
      triggerDownload(`${slug}.vcf`, vcf, 'text/vcard;charset=utf-8');
      showNotice(`Saved ${profile.brandName || 'elab Nepal'} contact (.vcf)`);
      return;
    }

    const isWeb = /^https?:\/\//i.test(link.url);
    showNotice(
      `Opened ${link.title} · ${updatedClicks.toLocaleString()} clicks`,
      isWeb ? link.url : undefined
    );
  };

  const handleCopyUrl = (link: TrackedLink) => {
    const textToCopy =
      link.url.startsWith('tel:')
        ? link.url.slice(4)
        : link.url.startsWith('mailto:')
          ? link.url.slice(7)
          : link.url;
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(textToCopy).catch(() => {});
    }
    showNotice(`Copied ${formatDisplayUrl(link.url)}`);
  };

  const handleToggleStatus = (id: string) => {
    setLinks((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, status: item.status === 'active' ? 'paused' : 'active' }
          : item
      )
    );
  };

  const handleDeleteLink = (id: string) => {
    const target = links.find((l) => l.id === id);
    setLinks((prev) => prev.filter((item) => item.id !== id));
    if (target) {
      showNotice(`Removed "${target.title}"`);
    }
  };

  const handleOpenAddModal = (categoryId?: string) => {
    setEditingLink(null);
    setLinkModalCategory(
      categoryId ??
        (selectedCategoryId !== 'all' ? selectedCategoryId : categories[0]?.id ?? 'social-media')
    );
    setLinkModalOpen(true);
  };

  const handleOpenEditModal = (link: TrackedLink) => {
    setEditingLink(link);
    setLinkModalCategory(link.categoryId);
    setLinkModalOpen(true);
  };

  const handleSaveLink = (
    formData: LinkFormInput,
    normalizedUrl: string,
    existingId?: string
  ) => {
    if (existingId) {
      setLinks((prev) =>
        prev.map((item) =>
          item.id === existingId
            ? {
                ...item,
                title: formData.title,
                url: normalizedUrl,
                categoryId: formData.categoryId,
                platform: formData.platform,
                handle: formData.handle || undefined,
                notes: formData.notes || undefined,
                status: formData.status,
                pinned: formData.pinned,
              }
            : item
        )
      );
      showNotice(`Updated "${formData.title}"`);
    } else {
      const nextOrder =
        links.length > 0 ? Math.max(...links.map((l) => l.order)) + 1 : 0;
      const created: TrackedLink = {
        id: `lnk-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        title: formData.title,
        url: normalizedUrl,
        categoryId: formData.categoryId,
        platform: formData.platform,
        handle: formData.handle || undefined,
        notes: formData.notes || undefined,
        status: formData.status,
        pinned: formData.pinned,
        clicks: 0,
        lastClickedAt: null,
        createdAt: new Date().toISOString(),
        order: nextOrder,
      };
      setLinks((prev) => [...prev, created]);
      showNotice(`Added "${formData.title}"`);
    }
    setLinkModalOpen(false);
    setEditingLink(null);
  };

  const handleAddCategory = (name: string, description: string) => {
    const baseId = slugifyCategoryName(name);
    const id = categories.some((c) => c.id === baseId)
      ? `${baseId}-${Date.now().toString(36).slice(-4)}`
      : baseId;
    setCategories((prev) => [...prev, { id, name, description, isDefault: false }]);
    showNotice(`Created category "${name}"`);
  };

  const handleDeleteCategory = (id: string) => {
    const fallbackCategoryId =
      categories.find((c) => c.id === 'websites-portals')?.id ?? categories[0]?.id;
    setCategories((prev) => prev.filter((c) => c.id !== id));
    if (fallbackCategoryId) {
      setLinks((prev) =>
        prev.map((l) =>
          l.categoryId === id ? { ...l, categoryId: fallbackCategoryId } : l
        )
      );
    }
    if (selectedCategoryId === id) {
      setSelectedCategoryId('all');
    }
    showNotice('Deleted custom category');
  };

  const handleExportJson = () => {
    const backup: WorkspaceBackup = {
      version: 1,
      exportedAt: new Date().toISOString(),
      profile,
      categories,
      links,
    };
    triggerDownload(
      `elab-nepal-onecard-backup-${new Date().toISOString().slice(0, 10)}.json`,
      JSON.stringify(backup, null, 2),
      'application/json;charset=utf-8'
    );
    showNotice('Exported JSON backup');
  };

  const handleImportBackup = (backup: WorkspaceBackup) => {
    setProfile(backup.profile);
    setCategories(backup.categories);
    setLinks(backup.links);
    setSelectedCategoryId('all');
    showNotice(`Imported ${backup.links.length} links`);
  };

  const handleResetDefaults = () => {
    setProfile(DEFAULT_CARD_PROFILE);
    setCategories(DEFAULT_CATEGORIES);
    setLinks(INITIAL_LINKS);
    setSelectedCategoryId('all');
    setStatusFilter('all');
    setSearchQuery('');
    showNotice('Restored default elab Nepal links');
  };

  const handleSaveHeader = (e: React.FormEvent) => {
    e.preventDefault();
    if (!headerDraft.brandName.trim()) return;
    setProfile({
      headline: headerDraft.headline.trim() || profile.headline,
      subtitle: headerDraft.subtitle.trim(),
      brandName: headerDraft.brandName.trim(),
      roleOrTagline: headerDraft.roleOrTagline.trim(),
      location: headerDraft.location.trim(),
    });
    setEditingHeader(false);
    showNotice('Updated card profile');
  };

  const handleSendQuickMessage = (
    senderName: string,
    message: string,
    channel: 'whatsapp' | 'email'
  ) => {
    const encoded = encodeURIComponent(`Hi ${profile.brandName}, I'm ${senderName}: ${message}`);
    if (channel === 'whatsapp') {
      const targetUrl = `https://wa.me/9779851358000?text=${encoded}`;
      if (whatsappLink) {
        setLinks((prev) =>
          prev.map((l) =>
            l.id === whatsappLink.id
              ? { ...l, clicks: l.clicks + 1, lastClickedAt: new Date().toISOString() }
              : l
          )
        );
      }
      showNotice('Message ready for WhatsApp', targetUrl);
    } else {
      const mailHref = `mailto:elaboratorynepal@gmail.com?subject=${encodeURIComponent(
        `Inquiry from ${senderName}`
      )}&body=${encoded}`;
      if (emailLink) {
        setLinks((prev) =>
          prev.map((l) =>
            l.id === emailLink.id
              ? { ...l, clicks: l.clicks + 1, lastClickedAt: new Date().toISOString() }
              : l
          )
        );
      }
      showNotice('Email draft ready for elaboratorynepal@gmail.com', mailHref);
    }
  };

  const handleSubmitReview = (
    authorName: string,
    rating: number,
    comment: string
  ): CustomerReview => {
    const created: CustomerReview = {
      id: `rev-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      authorName,
      rating,
      comment,
      createdAt: new Date().toISOString(),
    };
    setReviews((prev) => [created, ...prev]);
    setSelectedStars(rating);
    if (reviewsLink) {
      setLinks((prev) =>
        prev.map((item) =>
          item.id === reviewsLink.id
            ? { ...item, clicks: item.clicks + 1, lastClickedAt: created.createdAt }
            : item
        )
      );
    }
    showNotice(`Review submitted (${rating}★) & copied for Google Maps`);
    return created;
  };

  const handleSharePage = async () => {
    const payload = buildSharePayload(profile, window.location.href);
    const outcome = await sharePageUrl(payload, {
      share:
        typeof navigator.share === 'function'
          ? (data) => navigator.share(data)
          : undefined,
      copyText:
        navigator.clipboard?.writeText
          ? (text) => navigator.clipboard.writeText(text)
          : undefined,
    });

    if (outcome === 'shared') {
      setShareFeedback('shared');
      showNotice(`Shared ${profile.brandName || 'elab Nepal'} card`);
      window.setTimeout(() => setShareFeedback('idle'), 2200);
    } else if (outcome === 'copied') {
      setShareFeedback('copied');
      showNotice('Card link copied to clipboard');
      window.setTimeout(() => setShareFeedback('idle'), 2200);
    } else if (outcome === 'unsupported') {
      showNotice(`Share URL: ${window.location.href}`);
    }
  };

  const averageRating = useMemo(() => computeAverageRating(reviews), [reviews]);

  const displayedStars = hoverStars ?? selectedStars;

  return (
    <div className="min-h-screen flex flex-col elab-canvas-bg text-[#111827] relative overflow-x-clip">
      {/* Subtle topographic contour backdrop matching elab Nepal brand sheet */}
      <svg
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 w-full h-full opacity-[0.35]"
        viewBox="0 0 1440 900"
        fill="none"
        preserveAspectRatio="xMidYMid slice"
      >
        <path
          d="M-80 240 C 180 120, 420 340, 760 220 C 1060 110, 1260 280, 1540 160"
          stroke="#B9D7EC"
          strokeWidth="1.2"
        />
        <path
          d="M-60 460 C 240 310, 510 560, 840 420 C 1120 300, 1300 480, 1520 390"
          stroke="#B9D7EC"
          strokeWidth="1.2"
        />
        <path
          d="M-40 690 C 260 560, 560 760, 920 620 C 1180 520, 1340 670, 1520 600"
          stroke="#B3D3EA"
          strokeWidth="1.2"
        />
        <ellipse cx="1180" cy="250" rx="260" ry="165" stroke="#C2DDF0" strokeWidth="1.1" />
        <ellipse cx="260" cy="620" rx="310" ry="190" stroke="#BCD8ED" strokeWidth="1.1" />
      </svg>

      {/* Minimal Top Header / Nav Bar with Web Share Action */}
      <header className="relative z-20 w-full">
        <nav
          aria-label="Top navigation"
          className={`mx-auto px-4 sm:px-6 pt-4 sm:pt-6 flex items-center justify-end transition-[max-width] duration-200 ${
            manageMode ? 'max-w-[960px]' : 'max-w-[540px]'
          }`}
        >
          <button
            type="button"
            data-testid="share-page-button"
            onClick={handleSharePage}
            aria-label="Share this page"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/95 border border-[#DCEAF6] text-[13px] font-semibold text-[#162042] shadow-[0_4px_14px_rgba(46,53,125,0.08)] hover:border-[#2E357D] hover:text-[#2E357D] hover:-translate-y-[1px] transition-[border-color,color,transform] duration-150 whitespace-nowrap"
          >
            {shareFeedback === 'idle' ? (
              <>
                <Share2 className="h-3.5 w-3.5" strokeWidth={2.2} aria-hidden="true" />
                <span>Share</span>
              </>
            ) : (
              <>
                <Check className="h-3.5 w-3.5 text-[#15803D]" strokeWidth={2.4} aria-hidden="true" />
                <span className="text-[#15803D]">
                  {shareFeedback === 'shared' ? 'Shared' : 'Link Copied'}
                </span>
              </>
            )}
          </button>
        </nav>
      </header>

      {/* Main Single-Page Digital Tap Card Showcase */}
      <main
        className={`relative z-10 flex-1 w-full mx-auto px-4 sm:px-6 pt-3 pb-8 sm:pt-4 sm:pb-12 flex flex-col items-center justify-center transition-[max-width] duration-200 ${
          manageMode ? 'max-w-[960px]' : 'max-w-[540px]'
        }`}
      >
        {manageMode ? (
          /* Inline Management Mode (stays on the exact same single page) */
          <section aria-label="Manage links workspace" className="w-full space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h1 className="font-display text-[24px] font-bold text-[#162042]">
                  Manage {profile.brandName} Links
                </h1>
                <p className="text-[13.5px] text-[#4B5F7A]">
                  Organize by category, edit, hide, copy, or remove links shown on your card.
                </p>
              </div>
              <div className="flex items-center gap-2 self-start sm:self-auto">
                <button
                  type="button"
                  onClick={() => handleOpenAddModal()}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-[13px] font-semibold text-white bg-[#2E357D] hover:bg-[#232964] transition-colors whitespace-nowrap"
                >
                  <Plus className="h-4 w-4" />
                  <span>Add Link</span>
                </button>
                <button
                  type="button"
                  onClick={() => setManageMode(false)}
                  className="px-4 py-2 rounded-full text-[13px] font-semibold text-[#162042] bg-white border border-[#D4E4F2] hover:bg-[#F5FAFE] transition-colors whitespace-nowrap"
                >
                  Back to Card
                </button>
              </div>
            </div>

            {/* Category filter tabs inside Manage Links */}
            <nav
              aria-label="Filter by category"
              className="flex flex-wrap items-center gap-1.5"
            >
              <button
                type="button"
                onClick={() => setSelectedCategoryId('all')}
                aria-pressed={selectedCategoryId === 'all'}
                className={`px-3 py-1.5 rounded-lg text-[12.5px] font-medium transition-colors whitespace-nowrap ${
                  selectedCategoryId === 'all'
                    ? 'bg-[#2E357D] text-white'
                    : 'bg-white/90 border border-[#D8E8F4] text-[#4B5F7A] hover:text-[#2E357D]'
                }`}
              >
                All ({stats.totalLinks})
              </button>
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCategoryId(cat.id)}
                  aria-pressed={selectedCategoryId === cat.id}
                  className={`px-3 py-1.5 rounded-lg text-[12.5px] font-medium transition-colors whitespace-nowrap ${
                    selectedCategoryId === cat.id
                      ? 'bg-[#2E357D] text-white'
                      : 'bg-white/90 border border-[#D8E8F4] text-[#4B5F7A] hover:text-[#2E357D]'
                  }`}
                >
                  {SHORT_NAV_LABELS[cat.id] ?? cat.name} ({stats.countsByCategory[cat.id] ?? 0})
                </button>
              ))}
            </nav>

            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 bg-white/95 border border-[#D8E8F4] rounded-2xl p-3.5">
              <div className="relative flex-1 max-w-sm">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#64748B]"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  aria-label="Search links"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search links or URLs..."
                  className="w-full rounded-lg bg-[#F5FAFE] border border-[#D4E4F2] pl-9 pr-8 py-1.5 text-[13.5px] text-[#0F172A] placeholder:text-[#94A3B8] focus:bg-white focus:border-[#2E357D] focus:outline-none"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="Clear search"
                    className="absolute right-2 top-1/2 -translate-y-1/2 inline-flex h-6 w-6 items-center justify-center rounded-md text-[#64748B] hover:text-[#0F172A]"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div
                  role="group"
                  aria-label="Filter by status"
                  className="inline-flex items-center p-1 rounded-lg bg-[#EAF3FB]"
                >
                  {(['all', 'active', 'paused'] as StatusFilter[]).map((status) => (
                    <button
                      key={status}
                      type="button"
                      onClick={() => setStatusFilter(status)}
                      aria-pressed={statusFilter === status}
                      className={`px-2.5 py-1 rounded-md text-[12px] font-medium capitalize transition-colors whitespace-nowrap ${
                        statusFilter === status
                          ? 'bg-white text-[#2E357D] shadow-xs'
                          : 'text-[#4B5F7A] hover:text-[#2E357D]'
                      }`}
                    >
                      {status}
                    </button>
                  ))}
                </div>

                <label className="sr-only" htmlFor="manage-sort-select">
                  Sort links
                </label>
                <select
                  id="manage-sort-select"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as SortOption)}
                  className="rounded-lg bg-white border border-[#D4E4F2] pl-3 pr-8 py-1.5 text-[12.5px] font-medium text-[#334155] focus:border-[#2E357D] focus:outline-none"
                >
                  <option value="order">Order: Default</option>
                  <option value="clicks">Order: Most clicked</option>
                  <option value="recent">Order: Newest</option>
                  <option value="alpha">Order: A to Z</option>
                </select>
              </div>
            </div>

            {managedLinks.length === 0 ? (
              <div className="bg-white/95 border border-[#D8E8F4] rounded-2xl py-12 px-6 text-center">
                <p className="font-display text-[16px] font-semibold text-[#162042]">
                  No links match your filter
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCategoryId('all');
                    setSearchQuery('');
                    setStatusFilter('all');
                  }}
                  className="mt-3 px-4 py-2 rounded-lg text-[13px] font-medium text-[#2E357D] bg-[#EAF3FB] hover:bg-[#DCEBF8]"
                >
                  Reset filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {managedLinks.map((link) => (
                  <ShowcaseCard
                    key={link.id}
                    link={link}
                    manageMode={true}
                    onTrackOpen={handleTrackOpen}
                    onCopyUrl={handleCopyUrl}
                    onToggleStatus={handleToggleStatus}
                    onEdit={handleOpenEditModal}
                    onDelete={handleDeleteLink}
                  />
                ))}
              </div>
            )}
          </section>
        ) : (
          /* Authentic Digital Business Card Profile matching card_elab_8d9d1aae.jpeg */
          <section
            aria-label="elab Nepal digital card profile"
            data-testid="digital-profile-card"
            className="w-full bg-white rounded-[32px] border border-[#DCEAF6] shadow-[0_18px_48px_-20px_rgba(46,53,125,0.16)] px-6 sm:px-9 pt-9 pb-7 flex flex-col items-center"
          >
            {/* 1. Circular Brand Logo Medallion */}
            <div className="h-[132px] w-[132px] sm:h-[144px] sm:w-[144px] rounded-full border-[2px] border-[#2E357D] bg-white shadow-[0_6px_20px_-8px_rgba(46,53,125,0.2)] flex items-center justify-center overflow-hidden">
              <ElabLogo
                size="md"
                className="-translate-y-[5.5px] sm:-translate-y-[6.5px] -translate-x-[1px]"
              />
            </div>

            {/* 2. Brand Title & Subtle Tagline */}
            <h1 className="mt-5 font-display text-[26px] sm:text-[30px] font-extrabold tracking-tight text-[#111827] text-center">
              {profile.brandName}
            </h1>
            <p className="mt-1 text-[13.5px] text-[#5B6F8A] text-center">
              {[profile.roleOrTagline, profile.location].filter(Boolean).join(' · ')}
            </p>

            {/* Inline Header Editor */}
            {editingHeader && (
              <form
                onSubmit={handleSaveHeader}
                className="mt-5 w-full bg-[#F7FAFE] border border-[#D8E8F4] rounded-2xl p-4 space-y-3"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="header-brand" className="block text-[12px] font-medium text-[#475569] mb-1">
                      Brand Name
                    </label>
                    <input
                      id="header-brand"
                      type="text"
                      value={headerDraft.brandName}
                      onChange={(e) => setHeaderDraft({ ...headerDraft, brandName: e.target.value })}
                      className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-[13.5px] text-[#0F172A] focus:border-[#2E357D] focus:outline-none"
                      required
                    />
                  </div>
                  <div>
                    <label htmlFor="header-role" className="block text-[12px] font-medium text-[#475569] mb-1">
                      Tagline
                    </label>
                    <input
                      id="header-role"
                      type="text"
                      value={headerDraft.roleOrTagline}
                      onChange={(e) => setHeaderDraft({ ...headerDraft, roleOrTagline: e.target.value })}
                      className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-[13.5px] text-[#0F172A] focus:border-[#2E357D] focus:outline-none"
                    />
                  </div>
                </div>
                <div>
                  <label htmlFor="header-location" className="block text-[12px] font-medium text-[#475569] mb-1">
                    Location
                  </label>
                  <input
                    id="header-location"
                    type="text"
                    value={headerDraft.location}
                    onChange={(e) => setHeaderDraft({ ...headerDraft, location: e.target.value })}
                    className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-[13.5px] text-[#0F172A] focus:border-[#2E357D] focus:outline-none"
                  />
                </div>
                <div className="flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setEditingHeader(false)}
                    className="px-3 py-1.5 rounded-lg text-[12.5px] font-medium text-[#475569] hover:bg-[#EBF3FC]"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-3.5 py-1.5 rounded-lg text-[12.5px] font-semibold text-white bg-[#2E357D] hover:bg-[#232964]"
                  >
                    Save
                  </button>
                </div>
              </form>
            )}

            {/* 3. Direct Quick-Action Circular Icons (Phone, WhatsApp, Email, Maps) */}
            <div
              aria-label="Direct contact shortcuts"
              className="mt-5 flex items-center justify-center gap-4"
            >
              <button
                type="button"
                onClick={() => phoneLink && handleTrackOpen(phoneLink)}
                aria-label="Call elab Nepal"
                title="01-5911122, 9851358000"
                className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-white border border-[#E5EEF6] text-[#111827] shadow-[0_4px_14px_rgba(15,23,42,0.08)] hover:border-[#2E357D] hover:text-[#2E357D] hover:-translate-y-[1px] transition-[border-color,color,transform] duration-150"
              >
                <Phone className="h-[20px] w-[20px]" strokeWidth={2} />
              </button>

              <button
                type="button"
                onClick={() => whatsappLink && handleTrackOpen(whatsappLink)}
                aria-label="WhatsApp elab Nepal"
                title="WhatsApp 9851358000"
                className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-white border border-[#E5EEF6] text-[#111827] shadow-[0_4px_14px_rgba(15,23,42,0.08)] hover:border-[#25D366] hover:text-[#16A34A] hover:-translate-y-[1px] transition-[border-color,color,transform] duration-150"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-[21px] w-[21px]" aria-hidden="true">
                  <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5Z" />
                  <path d="M9.6 9.5c.2 1.3 1.4 3.2 3.2 4.3.7.4 1.4.6 1.8.5.4-.1.9-.6 1-.9.1-.3 0-.5-.2-.6l-1.1-.5c-.2-.1-.4-.1-.6.1l-.4.5c-.1.1-.3.2-.5.1-.7-.3-1.7-1.2-2-1.9-.1-.2 0-.4.1-.5l.4-.4c.2-.2.2-.4.1-.6l-.4-1.1c-.1-.2-.3-.3-.6-.2-.4.1-.9.5-.8 1.4Z" />
                </svg>
              </button>

              <button
                type="button"
                onClick={() => emailLink && handleTrackOpen(emailLink)}
                aria-label="Email elab Nepal"
                title="elaboratorynepal@gmail.com"
                className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-white border border-[#E5EEF6] text-[#111827] shadow-[0_4px_14px_rgba(15,23,42,0.08)] hover:border-[#2E357D] hover:text-[#2E357D] hover:-translate-y-[1px] transition-[border-color,color,transform] duration-150"
              >
                <Mail className="h-[20px] w-[20px]" strokeWidth={2} />
              </button>

              <a
                href={mapsLink?.url || ELAB_GOOGLE_MAPS_URL}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => mapsLink && handleTrackOpen(mapsLink)}
                aria-label="Directions to Sukedhara, Kathmandu"
                title="Open eLab Nepal on Google Maps"
                className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-white border border-[#E5EEF6] text-[#111827] shadow-[0_4px_14px_rgba(15,23,42,0.08)] hover:border-[#F7A61C] hover:text-[#2E357D] hover:-translate-y-[1px] transition-[border-color,color,transform] duration-150"
              >
                <MapPin className="h-[20px] w-[20px]" strokeWidth={2} />
              </a>
            </div>

            {/* 4. Featured 5-Star "Review us on Google" Card Block */}
            <div
              data-testid="google-review-card"
              className="mt-7 w-full rounded-[24px] bg-[#F7FAFE] border border-[#E8F1F8] px-5 py-6 text-center"
            >
              <div
                role="group"
                aria-label="Select star rating"
                className="flex items-center justify-center gap-2"
                onMouseLeave={() => setHoverStars(null)}
              >
                {[1, 2, 3, 4, 5].map((starValue) => {
                  const filled = starValue <= displayedStars;
                  return (
                    <button
                      key={starValue}
                      type="button"
                      onMouseEnter={() => setHoverStars(starValue)}
                      onClick={() => setSelectedStars(starValue)}
                      aria-label={`Rate ${starValue} out of 5 stars`}
                      className="p-0.5 transition-transform duration-150 hover:scale-110 focus-visible:outline-2 rounded-md"
                    >
                      <Star
                        className={`h-7 w-7 sm:h-8 sm:w-8 ${
                          filled
                            ? 'text-[#F7B500] fill-[#F7B500]'
                            : 'text-[#CBD5E1] fill-[#E2E8F0]'
                        }`}
                        strokeWidth={1.6}
                      />
                    </button>
                  );
                })}
              </div>

              <p className="mt-3.5 text-[14.5px] font-medium text-[#5A6778]">
                Give us your valuable rating....
              </p>

              <button
                type="button"
                onClick={() => {
                  setReviewModalTab('write');
                  setReviewModalOpen(true);
                }}
                className="mt-4 inline-flex items-center justify-center gap-2.5 px-7 py-3 rounded-full bg-white border-[1.75px] border-[#162042] text-[14.5px] font-semibold text-[#162042] hover:bg-[#2E357D] hover:text-white hover:border-[#2E357D] transition-colors whitespace-nowrap"
              >
                <span className="font-display text-[17px] font-extrabold leading-none" aria-hidden="true">
                  G
                </span>
                <span>Review us on Google</span>
              </button>

              <div className="mt-3 flex items-center justify-center">
                <button
                  type="button"
                  data-testid="view-reviews-trigger"
                  onClick={() => {
                    setReviewModalTab(reviews.length > 0 ? 'list' : 'write');
                    setReviewModalOpen(true);
                  }}
                  className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[#5B6F8A] hover:text-[#2E357D] transition-colors"
                >
                  {reviews.length > 0 ? (
                    <>
                      <span className="font-semibold text-[#162042] tabular-nums">
                        {averageRating.toFixed(1)} ★
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>
                        {reviews.length} {reviews.length === 1 ? 'review' : 'reviews'}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="underline underline-offset-2">View</span>
                    </>
                  ) : (
                    <span className="underline underline-offset-2">Be the first to review</span>
                  )}
                </button>
              </div>
            </div>

            {/* 5. Vibrant Full-Color Rounded-Square Platform Icons Grid */}
            <div className="mt-8 w-full">
              {selectedCategoryId !== 'all' && (
                <div className="mb-4 flex items-center justify-between text-[12.5px] text-[#5B6F8A]">
                  <span>
                    Showing{' '}
                    <strong className="font-semibold text-[#2E357D]">
                      {categories.find((c) => c.id === selectedCategoryId)?.name}
                    </strong>
                  </span>
                  <button
                    type="button"
                    onClick={() => setSelectedCategoryId('all')}
                    className="font-medium text-[#2E357D] hover:underline underline-offset-2"
                  >
                    Show all
                  </button>
                </div>
              )}

              {cardIconLinks.length === 0 ? (
                <div className="py-8 text-center">
                  <p className="text-[14px] text-[#5B6F8A]">
                    No active links in this category yet.
                  </p>
                  <button
                    type="button"
                    onClick={() => handleOpenAddModal()}
                    className="mt-3 inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-[13px] font-semibold text-white bg-[#2E357D] hover:bg-[#232964]"
                  >
                    <Plus className="h-4 w-4" />
                    <span>Add Link</span>
                  </button>
                </div>
              ) : (
                <div
                  data-testid="showcase-grid"
                  className="flex flex-wrap justify-center gap-x-3 gap-y-5 sm:gap-x-5"
                >
                  {cardIconLinks.map((link) => {
                    const isWeb = /^https?:\/\//i.test(link.url);
                    const isDirectHref =
                      isWeb ||
                      link.url.startsWith('tel:') ||
                      link.url.startsWith('mailto:');
                    const tileMotionClass =
                      'transition-[transform,translate,scale,box-shadow] duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] will-change-transform group-hover:-translate-y-1.5 group-hover:scale-110 group-hover:shadow-[0_14px_24px_-8px_rgba(46,53,125,0.3)] group-focus-visible:-translate-y-1.5 group-focus-visible:scale-110 group-active:translate-y-0 group-active:scale-95 motion-reduce:transition-none motion-reduce:group-hover:translate-y-0 motion-reduce:group-hover:scale-100';

                    if (isDirectHref) {
                      return (
                        <a
                          key={link.id}
                          href={link.url}
                          target={isWeb ? '_blank' : undefined}
                          rel={isWeb ? 'noopener noreferrer' : undefined}
                          data-testid={`showcase-tile-${link.id}`}
                          onClick={() => handleTrackOpen(link)}
                          className="group flex flex-col items-center gap-2 w-[68px] sm:w-[82px] focus-visible:outline-2 focus-visible:outline-offset-2 rounded-2xl"
                        >
                          <BrandAppTile
                            platform={link.platform}
                            size="lg"
                            className={tileMotionClass}
                          />
                          <span className="text-[12px] font-medium text-[#334155] group-hover:text-[#2E357D] truncate w-full text-center transition-colors duration-200">
                            {link.title}
                          </span>
                        </a>
                      );
                    }

                    return (
                      <button
                        key={link.id}
                        type="button"
                        data-testid={`showcase-tile-${link.id}`}
                        onClick={() => handleTrackOpen(link)}
                        className="group flex flex-col items-center gap-2 w-[68px] sm:w-[82px] focus-visible:outline-2 focus-visible:outline-offset-2 rounded-2xl"
                      >
                        <BrandAppTile
                          platform={link.platform}
                          size="lg"
                          className={tileMotionClass}
                        />
                        <span className="text-[12px] font-medium text-[#334155] group-hover:text-[#2E357D] truncate w-full text-center transition-colors duration-200">
                          {link.title}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* 6. Bottom Card Action Row: "Say Something" Pill + "Save Contact" Circle */}
            <div className="mt-9 pt-6 border-t border-[#EDF3F9] w-full flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setMessageModalOpen(true)}
                className="inline-flex items-center gap-2.5 px-6 py-3 rounded-full bg-[#111827] text-white text-[14px] font-semibold shadow-[0_8px_20px_-8px_rgba(17,24,39,0.55)] hover:bg-[#2E357D] transition-colors whitespace-nowrap"
              >
                <Send className="h-4 w-4" />
                <span>Say Something</span>
              </button>

              <button
                type="button"
                onClick={handleDownloadVCard}
                aria-label="Save Contact"
                title="Save elab Nepal Contact (.vcf)"
                className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-[#111827] text-white shadow-[0_8px_20px_-8px_rgba(17,24,39,0.55)] hover:bg-[#2E357D] transition-colors shrink-0"
              >
                <Contact className="h-5 w-5" />
              </button>
            </div>
          </section>
        )}

        {/* Quiet Single-Page Management Bar Below Card */}
        <div className="mt-6 w-full flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-[12.5px] text-[#4A5E78] px-1">
          <div data-testid="showcase-stats" className="flex items-center gap-1.5">
            <span className="font-mono tabular-nums font-semibold text-[#2E357D]">
              {stats.activeLinks}
            </span>
            <span>active links</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums font-semibold text-[#2E357D]">
              {stats.totalClicks.toLocaleString()}
            </span>
            <span>clicks</span>
          </div>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <button
              type="button"
              onClick={() => handleOpenAddModal()}
              className="inline-flex items-center gap-1 font-semibold text-[#2E357D] hover:text-[#162042] transition-colors whitespace-nowrap"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add Link</span>
            </button>

            <button
              type="button"
              onClick={() => setManageMode((prev) => !prev)}
              aria-pressed={manageMode}
              className={`inline-flex items-center gap-1.5 font-medium transition-colors whitespace-nowrap ${
                manageMode
                  ? 'text-[#2E357D] underline underline-offset-4 decoration-[#F7A61C] decoration-2'
                  : 'text-[#334155] hover:text-[#2E357D]'
              }`}
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              <span>{manageMode ? 'Done Managing' : 'Manage'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setHeaderDraft(profile);
                setManageMode(false);
                setEditingHeader((prev) => !prev);
              }}
              className="inline-flex items-center gap-1.5 text-[#334155] hover:text-[#2E357D] transition-colors whitespace-nowrap"
            >
              <Pencil className="h-3.5 w-3.5" />
              <span>Edit Profile</span>
            </button>

            <button
              type="button"
              onClick={() => setCategoryModalOpen(true)}
              className="inline-flex items-center gap-1.5 text-[#334155] hover:text-[#2E357D] transition-colors whitespace-nowrap"
            >
              <FolderKanban className="h-3.5 w-3.5" />
              <span>Categories</span>
            </button>

            <button
              type="button"
              onClick={() => setBackupModalOpen(true)}
              className="inline-flex items-center gap-1.5 text-[#334155] hover:text-[#2E357D] transition-colors whitespace-nowrap"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Backup</span>
            </button>
          </div>
        </div>
      </main>

      {/* Signature eLab Nepal Warm Golden-Amber Brand Contact Footer */}
      <footer
        aria-label="elab Nepal contact details"
        className="relative z-10 bg-[#F7A61C] text-[#111827] border-t border-[#E69710]"
      >
        <div className="max-w-[1120px] mx-auto px-4 sm:px-8 py-5 grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
          <div className="md:col-span-5 space-y-1.5">
            <h2 className="font-display text-[19px] font-extrabold tracking-tight text-[#0F172A]">
              {profile.brandName}
            </h2>
            <div className="space-y-1 text-[13.5px] font-medium text-[#111827]">
              <button
                type="button"
                onClick={() => websiteLink && handleTrackOpen(websiteLink)}
                className="flex items-center gap-2 hover:underline underline-offset-2 text-left"
              >
                <Globe className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>www.elabnepal.com</span>
              </button>
              <button
                type="button"
                onClick={() => emailLink && handleTrackOpen(emailLink)}
                className="flex items-center gap-2 hover:underline underline-offset-2 text-left"
              >
                <Mail className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>elaboratorynepal@gmail.com</span>
              </button>
            </div>
          </div>

          <div className="md:col-span-4 space-y-1.5 text-[13.5px] font-medium text-[#111827]">
            <a
              href={mapsLink?.url || ELAB_GOOGLE_MAPS_URL}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => mapsLink && handleTrackOpen(mapsLink)}
              className="flex items-center gap-2 hover:underline underline-offset-2 text-left"
            >
              <MapPin className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{profile.location || 'Sukedhara, Kathmandu'}</span>
            </a>
            <button
              type="button"
              onClick={() => phoneLink && handleTrackOpen(phoneLink)}
              className="flex items-center gap-2 hover:underline underline-offset-2 text-left font-mono tabular-nums text-[13px]"
            >
              <Phone className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>01-5911122, 9851358000</span>
            </button>
          </div>

          <div className="md:col-span-3 md:border-l md:border-[#DF9414] md:pl-6 flex flex-col md:items-end gap-2">
            <span className="text-[12px] font-semibold text-[#111827]">
              Download elab App on
            </span>
            <div className="flex items-center gap-2">
              <a
                href={androidAppLink?.url || ELAB_APP_URLS.android}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => androidAppLink && handleTrackOpen(androidAppLink)}
                aria-label="Download elab App on Google Play"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white text-[#111827] hover:bg-[#F8FAFC] shadow-xs transition-colors text-[12px] font-semibold whitespace-nowrap"
              >
                <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" aria-hidden="true">
                  <path d="M3.6 2.4c-.3.3-.5.8-.5 1.4v16.4c0 .6.2 1.1.5 1.4l.1.1 9.2-9.2v-.2L3.7 2.3l-.1.1Z" fill="#00C4FF" />
                  <path d="M16 15.6l-3.1-3.1v-.2L16 9.2l.1.1 3.7 2.1c1 .6 1 1.6 0 2.2l-3.7 2.1-.1-.1Z" fill="#FFB900" />
                  <path d="M16.1 15.5 12.9 12.3 3.6 21.6c.4.4 1 .4 1.7 0l10.8-6.1Z" fill="#FF3A44" />
                  <path d="M16.1 9.3 5.3 3.2c-.7-.4-1.3-.4-1.7 0l9.3 9.3 3.2-3.2Z" fill="#00E676" />
                </svg>
                <span>Google Play</span>
              </a>

              <a
                href={iosAppLink?.url || ELAB_APP_URLS.ios}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => iosAppLink && handleTrackOpen(iosAppLink)}
                aria-label="Download elab App on App Store"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#1C85E8] text-white hover:bg-[#1674CD] shadow-xs transition-colors text-[12px] font-semibold whitespace-nowrap"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4 shrink-0" aria-hidden="true">
                  <path d="M12 4.5 5.5 17.5M12 4.5l6.5 13M4.5 15h15" />
                </svg>
                <span>App Store</span>
              </a>
            </div>
          </div>
        </div>
      </footer>

      {/* Subtle Toast Notification */}
      {notice && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-40 max-w-sm bg-[#162042] text-white rounded-xl px-4 py-3 shadow-lg flex items-center gap-3 text-[13px]"
        >
          <Check className="h-4 w-4 text-[#F7A61C] shrink-0" />
          <span className="leading-snug">{notice.message}</span>
          {notice.href && (
            <a
              href={notice.href}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-[#F9C76B] hover:text-white font-medium whitespace-nowrap shrink-0 underline underline-offset-2"
            >
              <span>Open</span>
              <ExternalLink className="h-3 w-3" />
            </a>
          )}
          <button
            type="button"
            onClick={() => setNotice(null)}
            aria-label="Dismiss notification"
            className="text-[#94A3B8] hover:text-white shrink-0"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Modals */}
      <ReviewModal
        open={reviewModalOpen}
        initialTab={reviewModalTab}
        initialRating={selectedStars}
        brandName={profile.brandName}
        googleMapsUrl={reviewsLink?.url || ELAB_GOOGLE_MAPS_URL}
        reviews={reviews}
        onClose={() => setReviewModalOpen(false)}
        onSubmitReview={handleSubmitReview}
        onTrackGooglePost={() => {
          if (reviewsLink) {
            handleTrackOpen(reviewsLink);
          }
        }}
      />

      <MessageModal
        open={messageModalOpen}
        brandName={profile.brandName}
        onClose={() => setMessageModalOpen(false)}
        onSubmitMessage={handleSendQuickMessage}
      />

      <LinkModal
        open={linkModalOpen}
        editingLink={editingLink}
        defaultCategoryId={linkModalCategory}
        categories={categories}
        onClose={() => {
          setLinkModalOpen(false);
          setEditingLink(null);
        }}
        onSave={handleSaveLink}
      />

      <CategoryModal
        open={categoryModalOpen}
        categories={categories}
        countsByCategory={stats.countsByCategory}
        onClose={() => setCategoryModalOpen(false)}
        onAddCategory={handleAddCategory}
        onDeleteCategory={handleDeleteCategory}
      />

      <BackupModal
        open={backupModalOpen}
        onClose={() => setBackupModalOpen(false)}
        onExportJson={handleExportJson}
        onImportBackup={handleImportBackup}
        onResetDefaults={handleResetDefaults}
      />
    </div>
  );
}
