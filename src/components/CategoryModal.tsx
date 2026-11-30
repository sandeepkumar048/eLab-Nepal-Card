import { useState } from 'react';
import { Plus, Trash2, X } from 'lucide-react';
import { Category } from '../types/links';

interface CategoryModalProps {
  open: boolean;
  categories: Category[];
  countsByCategory: Record<string, number>;
  onClose: () => void;
  onAddCategory: (name: string, description: string) => void;
  onDeleteCategory: (id: string) => void;
}

export function CategoryModal({
  open,
  categories,
  countsByCategory,
  onClose,
  onAddCategory,
  onDeleteCategory,
}: CategoryModalProps) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState<string | null>(null);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      setError('Enter a category name.');
      return;
    }
    if (categories.some((c) => c.name.toLowerCase() === trimmed.toLowerCase())) {
      setError('A category with that name already exists.');
      return;
    }
    onAddCategory(trimmed, description.trim() || 'Custom link collection.');
    setName('');
    setDescription('');
    setError(null);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="category-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0F172A]/40 backdrop-blur-[2px]"
    >
      <div className="bg-white border border-[#E5ECF4] rounded-2xl w-full max-w-[520px] max-h-[85vh] flex flex-col shadow-xl overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#EDF2F7]">
          <h2 id="category-modal-title" className="font-display text-[18px] font-bold text-[#0F172A]">
            Manage Categories
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close categories modal"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#64748B] hover:bg-[#F1F5F9] hover:text-[#0F172A]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="overflow-y-auto px-6 py-5 space-y-6">
          <form onSubmit={handleSubmit} noValidate className="space-y-3">
            <div>
              <label htmlFor="new-category-name" className="block text-[13px] font-medium text-[#1E293B] mb-1">
                New Category Name
              </label>
              <input
                id="new-category-name"
                type="text"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (error) setError(null);
                }}
                placeholder="e.g. Storefronts, Podcasts, Booking Tools"
                className="w-full rounded-lg border border-[#CBD5E1] px-3.5 py-2 text-[14px] text-[#0F172A] focus:border-[#1E3A5F] focus:outline-none"
              />
              {error && <p className="mt-1 text-[12px] text-[#DC2626]">{error}</p>}
            </div>

            <div>
              <label htmlFor="new-category-desc" className="block text-[13px] font-medium text-[#1E293B] mb-1">
                Short Description <span className="text-[#64748B] font-normal">(optional)</span>
              </label>
              <input
                id="new-category-desc"
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="What kinds of platforms belong here"
                className="w-full rounded-lg border border-[#CBD5E1] px-3.5 py-2 text-[14px] text-[#0F172A] focus:border-[#1E3A5F] focus:outline-none"
              />
            </div>

            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-[13px] font-medium text-white bg-[#2E357D] hover:bg-[#232964] transition-colors"
            >
              <Plus className="h-4 w-4" />
              <span>Add Category</span>
            </button>
          </form>

          <div className="border-t border-[#EDF2F7] pt-4">
            <h3 className="text-[12px] font-medium text-[#64748B] mb-3">
              Existing Categories ({categories.length})
            </h3>
            <ul className="divide-y divide-[#F1F5F9]">
              {categories.map((cat) => {
                const count = countsByCategory[cat.id] ?? 0;
                return (
                  <li key={cat.id} className="py-3 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-[14px] font-medium text-[#0F172A] truncate">
                        {cat.name}
                      </p>
                      <p className="text-[12px] text-[#64748B] truncate">
                        <span className="font-mono tabular-nums">{count}</span>{' '}
                        {count === 1 ? 'link' : 'links'} · {cat.description}
                      </p>
                    </div>
                    {!cat.isDefault ? (
                      <button
                        type="button"
                        onClick={() => onDeleteCategory(cat.id)}
                        aria-label={`Delete category ${cat.name}`}
                        title={
                          count > 0
                            ? 'Delete category (links will move to Websites & Portals)'
                            : 'Delete custom category'
                        }
                        className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[#64748B] hover:bg-[#FEF2F2] hover:text-[#DC2626] transition-colors"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    ) : (
                      <span className="text-[11px] text-[#94A3B8] shrink-0">Default</span>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
