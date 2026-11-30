import { useState } from 'react';
import { Check, Copy, Eye, EyeOff, Pencil, Trash2 } from 'lucide-react';
import { TrackedLink } from '../types/links';
import { formatDisplayUrl } from '../utils/linkLogic';
import { PlatformIcon } from './PlatformIcon';

interface ShowcaseCardProps {
  link: TrackedLink;
  manageMode: boolean;
  onTrackOpen: (link: TrackedLink) => void;
  onCopyUrl: (link: TrackedLink) => void;
  onToggleStatus: (id: string) => void;
  onEdit: (link: TrackedLink) => void;
  onDelete: (id: string) => void;
}

export function ShowcaseCard({
  link,
  manageMode,
  onTrackOpen,
  onCopyUrl,
  onToggleStatus,
  onEdit,
  onDelete,
}: ShowcaseCardProps) {
  const [copied, setCopied] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const displayDestination = link.handle?.trim() || formatDisplayUrl(link.url);

  const handleCopy = () => {
    onCopyUrl(link);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  };

  if (!manageMode) {
    return (
      <button
        type="button"
        data-testid={`showcase-tile-${link.id}`}
        onClick={() => onTrackOpen(link)}
        className="group flex items-center gap-3.5 w-full h-[68px] px-4 rounded-2xl bg-white/95 border border-[#DCEAF6] shadow-[0_2px_6px_rgba(46,53,125,0.04)] hover:border-[#F7A61C] hover:shadow-[0_8px_22px_-8px_rgba(46,53,125,0.16)] hover:-translate-y-[1px] transition-[border-color,box-shadow,transform] duration-150 text-left focus-visible:outline-2 focus-visible:outline-offset-2"
      >
        <PlatformIcon platform={link.platform} size="md" />
        <span className="font-display text-[15px] font-medium text-[#18223C] truncate group-hover:text-[#2E357D] transition-colors">
          {link.title}
        </span>
      </button>
    );
  }

  return (
    <article
      data-testid={`showcase-manage-${link.id}`}
      className={`rounded-2xl bg-white/95 border p-4 flex flex-col justify-between gap-3 transition-[border-color,opacity] duration-150 ${
        link.status === 'paused'
          ? 'border-[#DCEAF6] opacity-75'
          : 'border-[#D5E6F4]'
      }`}
    >
      <div className="flex items-center gap-3 min-w-0">
        <PlatformIcon platform={link.platform} size="md" />
        <div className="min-w-0 flex-1">
          <h3 className="font-display text-[14.5px] font-semibold text-[#18223C] truncate">
            {link.title}
          </h3>
          <p className="text-[12px] text-[#4C5F7A] font-mono truncate" title={link.url}>
            {displayDestination}
          </p>
        </div>
      </div>

      <div className="pt-2.5 border-t border-[#EDF3F9] flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 text-[12px] text-[#5B6F8A] whitespace-nowrap">
          <span className="font-mono tabular-nums font-medium text-[#2E357D]">
            {link.clicks.toLocaleString()}
          </span>
          <span>{link.clicks === 1 ? 'click' : 'clicks'}</span>
          <span aria-hidden="true">·</span>
          <span
            className={
              link.status === 'active'
                ? 'text-[#15803D] font-medium'
                : 'text-[#B45309] font-medium'
            }
          >
            {link.status === 'active' ? 'Active' : 'Paused'}
          </span>
        </div>

        {confirmDelete ? (
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => onDelete(link.id)}
              aria-label={`Confirm delete ${link.title}`}
              className="px-2 py-1 text-[11.5px] font-medium rounded-md bg-[#DC2626] text-white hover:bg-[#B91C1C]"
            >
              Remove
            </button>
            <button
              type="button"
              onClick={() => setConfirmDelete(false)}
              className="px-2 py-1 text-[11.5px] font-medium rounded-md text-[#475569] hover:bg-[#F1F5F9]"
            >
              Cancel
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-0.5 shrink-0">
            <button
              type="button"
              onClick={handleCopy}
              aria-label={`Copy link for ${link.title}`}
              title={copied ? 'Copied' : 'Copy link'}
              className="inline-flex h-7 w-7 items-center justify-center rounded-lg text-[#475569] hover:bg-[#EAF3FC] hover:text-[#2E357D] transition-colors"
            >
              {copied ? (
                <Check className="h-3.5 w-3.5 text-[#15803D]" />
              ) : (
                <Copy className="h-3.5 w-3.5" />
              )}
            </button>
            <button
              type="button"
              onClick={() => onToggleStatus(link.id)}
              aria-label={link.status === 'active' ? `Pause ${link.title}` : `Activate ${link.title}`}
              title={link.status === 'active' ? 'Hide from card' : 'Show on card'}
              className="inline-flex h-7 w-7 items-center justify-center rounded-lg text-[#5B6F8A] hover:bg-[#EAF3FC] hover:text-[#2E357D] transition-colors"
            >
              {link.status === 'active' ? (
                <Eye className="h-3.5 w-3.5" />
              ) : (
                <EyeOff className="h-3.5 w-3.5" />
              )}
            </button>
            <button
              type="button"
              onClick={() => onEdit(link)}
              aria-label={`Edit ${link.title}`}
              title="Edit link"
              className="inline-flex h-7 w-7 items-center justify-center rounded-lg text-[#5B6F8A] hover:bg-[#EAF3FC] hover:text-[#2E357D] transition-colors"
            >
              <Pencil className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setConfirmDelete(true)}
              aria-label={`Delete ${link.title}`}
              title="Delete link"
              className="inline-flex h-7 w-7 items-center justify-center rounded-lg text-[#5B6F8A] hover:bg-[#FEF2F2] hover:text-[#DC2626] transition-colors"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
      </div>
    </article>
  );
}
