import { useState } from 'react';
import { Check, Copy, ExternalLink, Eye, EyeOff, Pencil, Trash2 } from 'lucide-react';
import { Category, TrackedLink } from '../types/links';
import { formatDisplayUrl, formatShortDate } from '../utils/linkLogic';
import { PlatformIcon } from './PlatformIcon';

interface LinkTableProps {
  links: TrackedLink[];
  categories: Category[];
  onTrackOpen: (link: TrackedLink) => void;
  onCopyUrl: (link: TrackedLink) => void;
  onToggleStatus: (id: string) => void;
  onEdit: (link: TrackedLink) => void;
  onDelete: (id: string) => void;
}

export function LinkTable({
  links,
  categories,
  onTrackOpen,
  onCopyUrl,
  onToggleStatus,
  onEdit,
  onDelete,
}: LinkTableProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const categoryMap = new Map(categories.map((c) => [c.id, c.name]));

  const handleCopy = (link: TrackedLink) => {
    onCopyUrl(link);
    setCopiedId(link.id);
    window.setTimeout(() => setCopiedId((prev) => (prev === link.id ? null : prev)), 1500);
  };

  return (
    <div className="bg-white border border-[#E5ECF4] rounded-xl overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-[#E5ECF4] bg-[#F8FAFC] text-[12px] font-medium text-[#526981]">
              <th className="py-3 pl-4 pr-3 whitespace-nowrap">Platform &amp; Title</th>
              <th className="py-3 px-3 whitespace-nowrap">Category</th>
              <th className="py-3 px-3 whitespace-nowrap">Destination</th>
              <th className="py-3 px-3 whitespace-nowrap">Status</th>
              <th className="py-3 px-3 text-right whitespace-nowrap">Clicks</th>
              <th className="py-3 px-3 text-right whitespace-nowrap hidden md:table-cell">Last Activity</th>
              <th className="py-3 pl-3 pr-4 text-right whitespace-nowrap">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EDF2F7] text-[13px]">
            {links.map((link) => {
              const isConfirming = confirmDeleteId === link.id;
              return (
                <tr
                  key={link.id}
                  className="hover:bg-[#F8FBFF] transition-colors"
                >
                  <td className="py-2.5 pl-4 pr-3">
                    <div className="flex items-center gap-3 min-w-[160px]">
                      <PlatformIcon platform={link.platform} size="sm" />
                      <div className="min-w-0">
                        <div className="font-medium text-[#0F172A] truncate">
                          {link.title}
                        </div>
                        {link.pinned && (
                          <div className="text-[11px] text-[#225184]">Pinned</div>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="py-2.5 px-3 text-[#475569] whitespace-nowrap">
                    {categoryMap.get(link.categoryId) ?? 'Uncategorized'}
                  </td>
                  <td className="py-2.5 px-3 font-mono text-[12px] text-[#526981] max-w-[240px] truncate" title={link.url}>
                    {formatDisplayUrl(link.url)}
                  </td>
                  <td className="py-2.5 px-3 whitespace-nowrap">
                    <span
                      className={
                        link.status === 'active'
                          ? 'text-[#15803D] font-medium'
                          : 'text-[#B45309] font-medium'
                      }
                    >
                      {link.status === 'active' ? 'Active' : 'Paused'}
                    </span>
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono tabular-nums font-medium text-[#0F172A] whitespace-nowrap">
                    {link.clicks.toLocaleString()}
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono tabular-nums text-[12px] text-[#64748B] whitespace-nowrap hidden md:table-cell">
                    {formatShortDate(link.lastClickedAt)}
                  </td>
                  <td className="py-2.5 pl-3 pr-4 text-right whitespace-nowrap">
                    {isConfirming ? (
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            onDelete(link.id);
                            setConfirmDeleteId(null);
                          }}
                          aria-label={`Confirm delete ${link.title}`}
                          className="px-2 py-1 text-[12px] font-medium rounded-md bg-[#DC2626] text-white hover:bg-[#B91C1C]"
                        >
                          Remove
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="px-2 py-1 text-[12px] font-medium rounded-md text-[#475569] hover:bg-[#F1F5F9]"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <div className="inline-flex items-center justify-end gap-0.5">
                        <button
                          type="button"
                          onClick={() => onTrackOpen(link)}
                          aria-label={`Open ${link.title}`}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#334155] hover:bg-[#EBF3FC] hover:text-[#173558]"
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleCopy(link)}
                          aria-label={`Copy link for ${link.title}`}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#475569] hover:bg-[#F1F5F9]"
                        >
                          {copiedId === link.id ? (
                            <Check className="h-3.5 w-3.5 text-[#15803D]" />
                          ) : (
                            <Copy className="h-3.5 w-3.5" />
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => onToggleStatus(link.id)}
                          aria-label={link.status === 'active' ? `Pause ${link.title}` : `Activate ${link.title}`}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#64748B] hover:bg-[#F1F5F9]"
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
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#64748B] hover:bg-[#F1F5F9]"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(link.id)}
                          aria-label={`Delete ${link.title}`}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#64748B] hover:bg-[#FEF2F2] hover:text-[#DC2626]"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
