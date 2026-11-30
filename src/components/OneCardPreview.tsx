import { useState } from 'react';
import { Check, Copy, Download, Pencil, Plus } from 'lucide-react';
import { CardProfile, Category, TrackedLink } from '../types/links';
import { PlatformIcon } from './PlatformIcon';

interface OneCardPreviewProps {
  profile: CardProfile;
  links: TrackedLink[];
  categories: Category[];
  onUpdateProfile: (profile: CardProfile) => void;
  onTrackOpen: (link: TrackedLink) => void;
  onDownloadVCard: () => void;
  onAddLink: () => void;
}

export function OneCardPreview({
  profile,
  links,
  categories,
  onUpdateProfile,
  onTrackOpen,
  onDownloadVCard,
  onAddLink,
}: OneCardPreviewProps) {
  const [editingProfile, setEditingProfile] = useState(false);
  const [draft, setDraft] = useState<CardProfile>(profile);
  const [filterCat, setFilterCat] = useState<string>('all');
  const [copiedSummary, setCopiedSummary] = useState(false);

  const activeLinks = links
    .filter((l) => l.status === 'active')
    .sort((a, b) => a.order - b.order);

  const visibleLinks =
    filterCat === 'all'
      ? activeLinks
      : activeLinks.filter((l) => l.categoryId === filterCat);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.headline.trim()) return;
    onUpdateProfile({
      headline: draft.headline.trim(),
      subtitle: draft.subtitle.trim(),
      brandName: draft.brandName.trim() || profile.brandName,
      roleOrTagline: draft.roleOrTagline.trim(),
      location: draft.location.trim(),
    });
    setEditingProfile(false);
  };

  const handleCopyDirectory = () => {
    const summaryLines = [
      `${profile.brandName}${profile.location ? ` · ${profile.location}` : ''}`,
      profile.subtitle,
      '',
      ...activeLinks.map((item) => `${item.title}: ${item.url}`),
    ];
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(summaryLines.join('\n')).catch(() => {});
    }
    setCopiedSummary(true);
    window.setTimeout(() => setCopiedSummary(false), 1800);
  };

  return (
    <section aria-label="One Card live preview" className="space-y-8">
      {/* Action strip */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-[#E5ECF4]">
        <div className="text-[13px] text-[#526981]">
          Showing{' '}
          <span className="font-mono tabular-nums font-semibold text-[#0F172A]">
            {activeLinks.length}
          </span>{' '}
          active links on your public card
          {profile.brandName && (
            <>
              <span aria-hidden="true"> · </span>
              <span className="text-[#334155] font-medium">{profile.brandName}</span>
            </>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setDraft(profile);
              setEditingProfile((prev) => !prev);
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-[13px] font-medium text-[#334155] bg-white border border-[#DCE5F0] hover:bg-[#F8FAFC] transition-colors whitespace-nowrap"
          >
            <Pencil className="h-3.5 w-3.5" />
            <span>{editingProfile ? 'Close Editor' : 'Edit Card Header'}</span>
          </button>

          <button
            type="button"
            onClick={handleCopyDirectory}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-[13px] font-medium text-[#334155] bg-white border border-[#DCE5F0] hover:bg-[#F8FAFC] transition-colors whitespace-nowrap"
          >
            {copiedSummary ? (
              <>
                <Check className="h-3.5 w-3.5 text-[#15803D]" />
                <span>Copied Links</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                <span>Copy All Links</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onDownloadVCard}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-[13px] font-medium text-white bg-[#1E3A5F] hover:bg-[#172E4C] transition-colors whitespace-nowrap"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Download vCard</span>
          </button>
        </div>
      </div>

      {/* Inline Card Profile Editor */}
      {editingProfile && (
        <form
          onSubmit={handleSaveProfile}
          className="bg-white border border-[#E5ECF4] rounded-xl p-5 grid grid-cols-1 md:grid-cols-2 gap-4"
        >
          <div>
            <label htmlFor="card-headline" className="block text-[12px] font-medium text-[#475569] mb-1.5">
              Card Headline
            </label>
            <input
              id="card-headline"
              type="text"
              value={draft.headline}
              onChange={(e) => setDraft({ ...draft, headline: e.target.value })}
              className="w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-[14px] text-[#0F172A] focus:border-[#1E3A5F] focus:outline-none"
              required
            />
          </div>

          <div>
            <label htmlFor="card-brand" className="block text-[12px] font-medium text-[#475569] mb-1.5">
              Brand / Profile Name (for vCard)
            </label>
            <input
              id="card-brand"
              type="text"
              value={draft.brandName}
              onChange={(e) => setDraft({ ...draft, brandName: e.target.value })}
              className="w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-[14px] text-[#0F172A] focus:border-[#1E3A5F] focus:outline-none"
            />
          </div>

          <div className="md:col-span-2">
            <label htmlFor="card-subtitle" className="block text-[12px] font-medium text-[#475569] mb-1.5">
              Card Subtitle
            </label>
            <input
              id="card-subtitle"
              type="text"
              value={draft.subtitle}
              onChange={(e) => setDraft({ ...draft, subtitle: e.target.value })}
              className="w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-[14px] text-[#0F172A] focus:border-[#1E3A5F] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="card-role" className="block text-[12px] font-medium text-[#475569] mb-1.5">
              Role or Tagline
            </label>
            <input
              id="card-role"
              type="text"
              value={draft.roleOrTagline}
              onChange={(e) => setDraft({ ...draft, roleOrTagline: e.target.value })}
              className="w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-[14px] text-[#0F172A] focus:border-[#1E3A5F] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="card-location" className="block text-[12px] font-medium text-[#475569] mb-1.5">
              Location
            </label>
            <input
              id="card-location"
              type="text"
              value={draft.location}
              onChange={(e) => setDraft({ ...draft, location: e.target.value })}
              className="w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-[14px] text-[#0F172A] focus:border-[#1E3A5F] focus:outline-none"
            />
          </div>

          <div className="md:col-span-2 flex items-center justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={() => setEditingProfile(false)}
              className="px-3.5 py-2 rounded-lg text-[13px] font-medium text-[#475569] hover:bg-[#F1F5F9] transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg text-[13px] font-medium text-white bg-[#1E3A5F] hover:bg-[#172E4C] transition-colors"
            >
              Save Header
            </button>
          </div>
        </form>
      )}

      {/* Centered "Everything on One Card" Showcase Surface */}
      <div className="py-10 px-4 sm:px-8 rounded-2xl bg-[#F7FAFC] border border-[#E5ECF4]">
        <div className="max-w-[980px] mx-auto">
          <div className="text-center max-w-2xl mx-auto">
            <h2 className="font-display text-[32px] sm:text-[40px] font-bold tracking-tight text-[#0A0F1A] leading-tight">
              {profile.headline}
            </h2>
            <p className="mt-3 text-[15px] sm:text-[16px] text-[#4E6478] leading-relaxed">
              {profile.subtitle}
            </p>
            {(profile.roleOrTagline || profile.location) && (
              <p className="mt-3 text-[13px] text-[#64748B]">
                {[profile.brandName, profile.roleOrTagline, profile.location]
                  .filter(Boolean)
                  .join(' · ')}
              </p>
            )}
          </div>

          {/* Interactive Category Filter Segmented Bar */}
          <div className="mt-8 flex flex-wrap items-center justify-center gap-1.5">
            <button
              type="button"
              onClick={() => setFilterCat('all')}
              className={`px-3 py-1.5 rounded-lg text-[13px] font-medium transition-colors whitespace-nowrap ${
                filterCat === 'all'
                  ? 'bg-[#1E3A5F] text-white'
                  : 'text-[#4E6478] hover:bg-white hover:text-[#0F172A]'
              }`}
            >
              All ({activeLinks.length})
            </button>
            {categories.map((cat) => {
              const catCount = activeLinks.filter((l) => l.categoryId === cat.id).length;
              if (catCount === 0) return null;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setFilterCat(cat.id)}
                  className={`px-3 py-1.5 rounded-lg text-[13px] font-medium transition-colors whitespace-nowrap ${
                    filterCat === cat.id
                      ? 'bg-[#1E3A5F] text-white'
                      : 'text-[#4E6478] hover:bg-white hover:text-[#0F172A]'
                  }`}
                >
                  {cat.name} ({catCount})
                </button>
              );
            })}
          </div>

          {/* Crisp 4-Column White Card Grid matching the reference */}
          {visibleLinks.length === 0 ? (
            <div className="mt-10 text-center py-12 bg-white border border-[#E5ECF4] rounded-xl">
              <p className="text-[15px] font-medium text-[#0F172A]">
                No active links on your card yet
              </p>
              <p className="mt-1 text-[13px] text-[#64748B]">
                Activate a paused link or add a new link to display it here.
              </p>
              <button
                type="button"
                onClick={onAddLink}
                className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-[13px] font-medium text-white bg-[#1E3A5F] hover:bg-[#172E4C] transition-colors"
              >
                <Plus className="h-4 w-4" />
                <span>Add Link</span>
              </button>
            </div>
          ) : (
            <div
              data-testid="one-card-grid"
              className="mt-9 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
            >
              {visibleLinks.map((link) => (
                <button
                  key={link.id}
                  type="button"
                  onClick={() => onTrackOpen(link)}
                  className="group flex items-center gap-3.5 px-4 py-3.5 rounded-xl bg-white border border-[#E8EEF5] shadow-[0_1px_2px_rgba(15,23,42,0.03)] hover:border-[#C7D9EE] hover:shadow-[0_6px_18px_-8px_rgba(30,58,95,0.14)] hover:-translate-y-[1px] transition-[border-color,box-shadow,transform] duration-150 text-left w-full"
                >
                  <PlatformIcon platform={link.platform} size="md" />
                  <span className="min-w-0 flex-1">
                    <span className="block font-display text-[14.5px] font-medium text-[#111827] truncate group-hover:text-[#173558]">
                      {link.title}
                    </span>
                    {link.handle && (
                      <span className="block text-[12px] text-[#64748B] truncate mt-0.5">
                        {link.handle}
                      </span>
                    )}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
