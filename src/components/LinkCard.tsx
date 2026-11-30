import { useState } from 'react';
import {
  Check,
  Copy,
  ExternalLink,
  Eye,
  EyeOff,
  Pencil,
  Pin,
  Trash2,
} from 'lucide-react';
import { TrackedLink } from '../types/links';
import { formatDisplayUrl } from '../utils/linkLogic';
import { PlatformIcon } from './PlatformIcon';

interface LinkCardProps {
  link: TrackedLink;
  onTrackOpen: (link: TrackedLink) => void;
  onCopyUrl: (link: TrackedLink) => void;
  onToggleStatus: (id: string) => void;
  onTogglePin: (id: string) => void;
  onEdit: (link: TrackedLink) => void;
  onDelete: (id: string) => void;
}

export function LinkCard({
  link,
  onTrackOpen,
  onCopyUrl,
  onToggleStatus,
  onTogglePin,
  onEdit,
  onDelete,
}: LinkCardProps) {
  const [copied, setCopied] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const displayDestination = link.handle?.trim() || formatDisplayUrl(link.url);

  const handleCopy = () => {
    onCopyUrl(link);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  };

  return (
    <article
      data-testid={`link-card-${link.id}`}
      className={`group rounded-xl bg-white border transition-[border-color,box-shadow,opacity] duration-150 p-4 flex flex-col justify-between gap-3.5 ${
        link.status === 'paused'
          ? 'border-[#E6EDF5] opacity-75'
          : 'border-[#E5ECF4] hover:border-[#CBD9E9] hover:shadow-[0_4px_16px_-6px_rgba(15,23,42,0.08)]'
      }`}
    >
      {/* Top Row: Icon tile + Title + Destination */}
      <div className="flex items-start gap-3.5 min-w-0">
        <PlatformIcon platform={link.platform} size="md" />

        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-display text-[15px] font-semibold text-[#0F172A] truncate">
              {link.title}
            </h3>
            {link.pinned && (
              <span className="text-[11px] font-medium text-[#225184] shrink-0">
                Pinned
              </span>
            )}
          </div>

          <p
            className="mt-0.5 text-[13px] text-[#526981] truncate font-mono"
            title={link.url}
          >
            {displayDestination}
          </p>

          {link.notes && (
            <p className="mt-1.5 text-[12px] text-[#64748B] line-clamp-1">
              {link.notes}
            </p>
          )}
        </div>
      </div>

      {/* Metadata + Action Row */}
      <div className="pt-3 border-t border-[#F1F5F9] flex items-center justify-between gap-2">
        {/* Zero-pill quiet metadata */}
        <div className="flex items-center gap-1.5 text-[12px] text-[#64748B] min-w-0 whitespace-nowrap">
          <span className="font-mono tabular-nums font-medium text-[#334155]">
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

        {/* Inline controls */}
        {confirmDelete ? (
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => onDelete(link.id)}
              aria-label={`Confirm delete ${link.title}`}
              className="px-2.5 py-1 text-[12px] font-medium rounded-md bg-[#DC2626] text-white hover:bg-[#B91C1C] transition-colors whitespace-nowrap"
            >
              Remove
            </button>
            <button
              type="button"
              onClick={() => setConfirmDelete(false)}
              className="px-2 py-1 text-[12px] font-medium rounded-md text-[#475569] hover:bg-[#F1F5F9] transition-colors whitespace-nowrap"
            >
              Cancel
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-0.5 shrink-0">
            <button
              type="button"
              onClick={() => onTrackOpen(link)}
              aria-label={`Open ${link.title}`}
              title={link.platform === 'save-contact' ? 'Download vCard (.vcf)' : 'Open link and record click'}
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#334155] hover:bg-[#EBF3FC] hover:text-[#173558] transition-colors"
            >
              <ExternalLink className="h-3.5 w-3.5" />
            </button>

            <button
              type="button"
              onClick={handleCopy}
              aria-label={`Copy link for ${link.title}`}
              title={copied ? 'Copied' : 'Copy destination'}
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#475569] hover:bg-[#F1F5F9] hover:text-[#0F172A] transition-colors"
            >
              {copied ? (
                <Check className="h-3.5 w-3.5 text-[#15803D]" />
              ) : (
                <Copy className="h-3.5 w-3.5" />
              )}
            </button>

            <button
              type="button"
              onClick={() => onTogglePin(link.id)}
              aria-label={link.pinned ? `Unpin ${link.title}` : `Pin ${link.title}`}
              title={link.pinned ? 'Unpin' : 'Pin to top'}
              className={`inline-flex h-8 w-8 items-center justify-center rounded-lg transition-colors ${
                link.pinned
                  ? 'text-[#1D4ED8] bg-[#EFF6FF] hover:bg-[#DBEAFE]'
                  : 'text-[#64748B] hover:bg-[#F1F5F9] hover:text-[#0F172A]'
              }`}
            >
              <Pin className="h-3.5 w-3.5" />
            </button>

            <button
              type="button"
              onClick={() => onToggleStatus(link.id)}
              aria-label={
                link.status === 'active'
                  ? `Pause ${link.title}`
                  : `Activate ${link.title}`
              }
              title={
                link.status === 'active'
                  ? 'Pause (hide from One Card)'
                  : 'Activate (show on One Card)'
              }
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#64748B] hover:bg-[#F1F5F9] hover:text-[#0F172A] transition-colors"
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
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#64748B] hover:bg-[#F1F5F9] hover:text-[#0F172A] transition-colors"
            >
              <Pencil className="h-3.5 w-3.5" />
            </button>

            <button
              type="button"
              onClick={() => setConfirmDelete(true)}
              aria-label={`Delete ${link.title}`}
              title="Delete link"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#64748B] hover:bg-[#FEF2F2] hover:text-[#DC2626] transition-colors"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
      </div>
    </article>
  );
}
