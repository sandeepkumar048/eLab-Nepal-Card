import { useRef, useState } from 'react';
import { Download, RotateCcw, Upload, X } from 'lucide-react';
import { WorkspaceBackup } from '../types/links';
import { parseWorkspaceBackup } from '../utils/linkLogic';

interface BackupModalProps {
  open: boolean;
  onClose: () => void;
  onExportJson: () => void;
  onImportBackup: (backup: WorkspaceBackup) => void;
  onResetDefaults: () => void;
}

export function BackupModal({
  open,
  onClose,
  onExportJson,
  onImportBackup,
  onResetDefaults,
}: BackupModalProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [importError, setImportError] = useState<string | null>(null);
  const [importSuccess, setImportSuccess] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  if (!open) return null;

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      const result = parseWorkspaceBackup(String(reader.result ?? ''));
      if (!result.ok) {
        setImportError(result.error);
        setImportSuccess(null);
      } else {
        onImportBackup(result.data);
        setImportError(null);
        setImportSuccess(`Restored ${result.data.links.length} links and ${result.data.categories.length} categories.`);
      }
      if (fileInputRef.current) fileInputRef.current.value = '';
    };
    reader.readAsText(file);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="backup-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0F172A]/40 backdrop-blur-[2px]"
    >
      <div className="bg-white border border-[#E5ECF4] rounded-2xl w-full max-w-[480px] shadow-xl overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#EDF2F7]">
          <h2 id="backup-modal-title" className="font-display text-[18px] font-bold text-[#0F172A]">
            Backup &amp; Restore
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close backup modal"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#64748B] hover:bg-[#F1F5F9] hover:text-[#0F172A]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="px-6 py-5 space-y-5">
          <div>
            <h3 className="text-[14px] font-semibold text-[#0F172A]">
              Export Workspace
            </h3>
            <p className="mt-1 text-[13px] text-[#64748B]">
              Download all your categorized links, click counts, custom categories, and card header as a JSON file.
            </p>
            <button
              type="button"
              onClick={onExportJson}
              className="mt-3 inline-flex items-center gap-2 px-4 py-2 rounded-lg text-[13px] font-medium text-white bg-[#2E357D] hover:bg-[#232964] transition-colors"
            >
              <Download className="h-4 w-4" />
              <span>Export JSON Backup</span>
            </button>
          </div>

          <div className="pt-4 border-t border-[#EDF2F7]">
            <h3 className="text-[14px] font-semibold text-[#0F172A]">
              Import Backup
            </h3>
            <p className="mt-1 text-[13px] text-[#64748B]">
              Restore links and categories from a previously exported OneCard Hub JSON file.
            </p>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              onChange={handleFileChange}
              className="sr-only"
              id="backup-file-upload"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="mt-3 inline-flex items-center gap-2 px-4 py-2 rounded-lg text-[13px] font-medium text-[#1E293B] bg-white border border-[#CBD5E1] hover:bg-[#F8FAFC] transition-colors"
            >
              <Upload className="h-4 w-4" />
              <span>Choose JSON File</span>
            </button>
            {importError && (
              <p className="mt-2 text-[12px] text-[#DC2626]">{importError}</p>
            )}
            {importSuccess && (
              <p className="mt-2 text-[12px] text-[#15803D]">{importSuccess}</p>
            )}
          </div>

          <div className="pt-4 border-t border-[#EDF2F7]">
            <h3 className="text-[14px] font-semibold text-[#0F172A]">
              Reset Sample Links
            </h3>
            <p className="mt-1 text-[13px] text-[#64748B]">
              Restore the default 12 platform links and categories.
            </p>
            {confirmReset ? (
              <div className="mt-3 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onResetDefaults();
                    setConfirmReset(false);
                    onClose();
                  }}
                  className="px-3.5 py-2 rounded-lg text-[13px] font-medium text-white bg-[#DC2626] hover:bg-[#B91C1C]"
                >
                  Confirm Reset
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="px-3.5 py-2 rounded-lg text-[13px] font-medium text-[#475569] hover:bg-[#F1F5F9]"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="mt-3 inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-[13px] font-medium text-[#475569] hover:bg-[#F1F5F9] transition-colors"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Reset to Default Workspace</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
