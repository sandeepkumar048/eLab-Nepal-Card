import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import {
  Category,
  LinkFormInput,
  LinkValidationErrors,
  PlatformPresetId,
  TrackedLink,
} from '../types/links';
import { PLATFORM_PRESETS, getPlatformPreset } from '../data/presets';
import { detectPlatformFromUrl, validateLinkInput } from '../utils/linkLogic';
import { PlatformIcon } from './PlatformIcon';

interface LinkModalProps {
  open: boolean;
  editingLink: TrackedLink | null;
  defaultCategoryId: string;
  categories: Category[];
  onClose: () => void;
  onSave: (data: LinkFormInput, normalizedUrl: string, existingId?: string) => void;
}

export function LinkModal({
  open,
  editingLink,
  defaultCategoryId,
  categories,
  onClose,
  onSave,
}: LinkModalProps) {
  const [form, setForm] = useState<LinkFormInput>({
    title: '',
    url: '',
    categoryId: defaultCategoryId,
    platform: 'website',
    handle: '',
    notes: '',
    status: 'active',
    pinned: false,
  });
  const [errors, setErrors] = useState<LinkValidationErrors>({});
  const [detectedNote, setDetectedNote] = useState<string | null>(null);
  const [titleEditedManually, setTitleEditedManually] = useState(false);

  useEffect(() => {
    if (!open) return;
    if (editingLink) {
      setForm({
        title: editingLink.title,
        url: editingLink.url,
        categoryId: editingLink.categoryId,
        platform: editingLink.platform,
        handle: editingLink.handle ?? '',
        notes: editingLink.notes ?? '',
        status: editingLink.status,
        pinned: editingLink.pinned,
      });
      setTitleEditedManually(true);
    } else {
      const initialPreset =
        PLATFORM_PRESETS.find((p) => p.defaultCategoryId === defaultCategoryId) ??
        PLATFORM_PRESETS[9];
      setForm({
        title: '',
        url: '',
        categoryId:
          categories.some((c) => c.id === defaultCategoryId)
            ? defaultCategoryId
            : categories[0]?.id ?? 'websites-portals',
        platform: initialPreset.id,
        handle: '',
        notes: '',
        status: 'active',
        pinned: false,
      });
      setTitleEditedManually(false);
    }
    setErrors({});
    setDetectedNote(null);
  }, [open, editingLink, defaultCategoryId, categories]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const activePreset = getPlatformPreset(form.platform);

  const handleSelectPreset = (presetId: PlatformPresetId) => {
    const preset = getPlatformPreset(presetId);
    const categoryExists = categories.some((c) => c.id === preset.defaultCategoryId);
    setForm((prev) => ({
      ...prev,
      platform: preset.id,
      categoryId: categoryExists ? preset.defaultCategoryId : prev.categoryId,
      title: !titleEditedManually && !prev.title.trim() ? preset.label : prev.title,
    }));
    setDetectedNote(null);
    setErrors((prev) => ({ ...prev, url: undefined }));
  };

  const handleUrlChange = (value: string) => {
    const detected = detectPlatformFromUrl(value);
    setForm((prev) => {
      const next = { ...prev, url: value };
      if (detected && !editingLink) {
        next.platform = detected.platform;
        if (categories.some((c) => c.id === detected.categoryId)) {
          next.categoryId = detected.categoryId;
        }
        if (!titleEditedManually && detected.suggestedTitle && !prev.title.trim()) {
          next.title = detected.suggestedTitle;
        }
      }
      return next;
    });

    if (detected && !editingLink) {
      const preset = getPlatformPreset(detected.platform);
      const cat = categories.find((c) => c.id === detected.categoryId);
      setDetectedNote(
        `Detected ${preset.label}${cat ? ` · ${cat.name}` : ''}`
      );
    } else {
      setDetectedNote(null);
    }

    if (errors.url) {
      setErrors((prev) => ({ ...prev, url: undefined }));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateLinkInput(form);
    if (!validation.valid) {
      setErrors(validation.errors);
      return;
    }
    onSave(
      {
        ...form,
        title: form.title.trim(),
        handle: form.handle.trim(),
        notes: form.notes.trim(),
      },
      validation.normalizedUrl,
      editingLink?.id
    );
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="link-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0F172A]/40 backdrop-blur-[2px]"
    >
      <div className="bg-white border border-[#E5ECF4] rounded-2xl w-full max-w-[600px] max-h-[90vh] flex flex-col shadow-xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#EDF2F7]">
          <h2 id="link-modal-title" className="font-display text-[18px] font-bold text-[#0F172A]">
            {editingLink ? 'Edit Link' : 'Add Link to Dashboard'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#64748B] hover:bg-[#F1F5F9] hover:text-[#0F172A] transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} noValidate className="overflow-y-auto px-6 py-5 space-y-5">
          {/* Quick Platform Selector */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-[12px] font-medium text-[#475569]">
                Platform Type
              </span>
              <span className="text-[12px] text-[#225184] font-medium">
                Selected: {activePreset.label}
              </span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-[196px] overflow-y-auto pr-1 pb-1">
              {PLATFORM_PRESETS.map((preset) => {
                const selected = form.platform === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => handleSelectPreset(preset.id)}
                    aria-pressed={selected}
                    className={`flex items-center gap-2.5 px-2.5 py-2 rounded-lg border text-left transition-colors ${
                      selected
                        ? 'border-[#1E3A5F] bg-[#F2F7FD] text-[#0F172A]'
                        : 'border-[#E5ECF4] bg-white text-[#475569] hover:border-[#CBD9E9]'
                    }`}
                  >
                    <PlatformIcon platform={preset.id} size="sm" className="h-7 w-7" />
                    <span className="text-[12.5px] font-medium truncate">
                      {preset.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Destination URL */}
          <div>
            <label htmlFor="link-url-input" className="block text-[13px] font-medium text-[#1E293B] mb-1.5">
              Destination URL or Contact Value
            </label>
            <input
              id="link-url-input"
              type="text"
              value={form.url}
              onChange={(e) => handleUrlChange(e.target.value)}
              placeholder={activePreset.placeholder}
              aria-invalid={Boolean(errors.url)}
              aria-describedby={errors.url ? 'link-url-error' : undefined}
              className={`w-full rounded-lg border px-3.5 py-2.5 text-[14px] font-mono text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none ${
                errors.url
                  ? 'border-[#DC2626] focus:border-[#DC2626]'
                  : 'border-[#CBD5E1] focus:border-[#1E3A5F]'
              }`}
            />
            {errors.url ? (
              <p id="link-url-error" className="mt-1.5 text-[12px] text-[#DC2626]">
                {errors.url}
              </p>
            ) : detectedNote ? (
              <p className="mt-1.5 text-[12px] text-[#225184]">
                {detectedNote}
              </p>
            ) : (
              <p className="mt-1.5 text-[12px] text-[#64748B]">
                Paste any social profile, Google Maps pin, app store link, email, or phone number to auto-categorize.
              </p>
            )}
          </div>

          {/* Title & Category */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="link-title-input" className="block text-[13px] font-medium text-[#1E293B] mb-1.5">
                Display Title
              </label>
              <input
                id="link-title-input"
                type="text"
                value={form.title}
                onChange={(e) => {
                  setTitleEditedManually(true);
                  setForm({ ...form, title: e.target.value });
                  if (errors.title) setErrors((prev) => ({ ...prev, title: undefined }));
                }}
                placeholder={activePreset.label}
                aria-invalid={Boolean(errors.title)}
                aria-describedby={errors.title ? 'link-title-error' : undefined}
                className={`w-full rounded-lg border px-3.5 py-2.5 text-[14px] text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none ${
                  errors.title
                    ? 'border-[#DC2626] focus:border-[#DC2626]'
                    : 'border-[#CBD5E1] focus:border-[#1E3A5F]'
                }`}
              />
              {errors.title && (
                <p id="link-title-error" className="mt-1.5 text-[12px] text-[#DC2626]">
                  {errors.title}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="link-category-select" className="block text-[13px] font-medium text-[#1E293B] mb-1.5">
                Platform Category
              </label>
              <select
                id="link-category-select"
                value={form.categoryId}
                onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
                className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-[14px] text-[#0F172A] focus:border-[#1E3A5F] focus:outline-none"
              >
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Handle / Subtitle & Notes */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="link-handle-input" className="block text-[13px] font-medium text-[#1E293B] mb-1.5">
                Short Label / Handle <span className="text-[#64748B] font-normal">(optional)</span>
              </label>
              <input
                id="link-handle-input"
                type="text"
                value={form.handle}
                onChange={(e) => setForm({ ...form, handle: e.target.value })}
                placeholder="@yourhandle or short label"
                className="w-full rounded-lg border border-[#CBD5E1] px-3.5 py-2.5 text-[14px] text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#1E3A5F] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="link-notes-input" className="block text-[13px] font-medium text-[#1E293B] mb-1.5">
                Management Note <span className="text-[#64748B] font-normal">(optional)</span>
              </label>
              <input
                id="link-notes-input"
                type="text"
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
                placeholder="Where this link is used"
                className="w-full rounded-lg border border-[#CBD5E1] px-3.5 py-2.5 text-[14px] text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#1E3A5F] focus:outline-none"
              />
            </div>
          </div>

          {/* Toggles */}
          <div className="flex flex-wrap items-center gap-6 pt-1">
            <label className="inline-flex items-center gap-2.5 cursor-pointer text-[13px] text-[#334155]">
              <input
                type="checkbox"
                checked={form.status === 'active'}
                onChange={(e) =>
                  setForm({ ...form, status: e.target.checked ? 'active' : 'paused' })
                }
                className="h-4 w-4 rounded border-[#CBD5E1] accent-[#1E3A5F]"
              />
              <span>Active on One Card</span>
            </label>

            <label className="inline-flex items-center gap-2.5 cursor-pointer text-[13px] text-[#334155]">
              <input
                type="checkbox"
                checked={form.pinned}
                onChange={(e) => setForm({ ...form, pinned: e.target.checked })}
                className="h-4 w-4 rounded border-[#CBD5E1] accent-[#1E3A5F]"
              />
              <span>Pin to top of category</span>
            </label>
          </div>

          {/* Footer actions */}
          <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-[#EDF2F7]">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg text-[13px] font-medium text-[#475569] hover:bg-[#F1F5F9] transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-lg text-[13px] font-medium text-white bg-[#2E357D] hover:bg-[#232964] transition-colors whitespace-nowrap"
            >
              {editingLink ? 'Save Changes' : 'Save Link'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
