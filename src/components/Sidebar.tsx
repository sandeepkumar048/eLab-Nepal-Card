import {
  CreditCard,
  Download,
  FolderKanban,
  Globe,
  LayoutGrid,
  MapPin,
  Phone,
  Share2,
  Smartphone,
  X,
} from 'lucide-react';
import { ActiveWorkspaceView, Category, DashboardStats } from '../types/links';

interface SidebarProps {
  categories: Category[];
  stats: DashboardStats;
  activeView: ActiveWorkspaceView;
  selectedCategoryId: string | 'all';
  onSelectAllLinks: () => void;
  onSelectCategory: (categoryId: string) => void;
  onSelectOneCard: () => void;
  onOpenCategoriesModal: () => void;
  onOpenBackupModal: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

function getCategoryNavIcon(categoryId: string) {
  switch (categoryId) {
    case 'social-media':
      return Share2;
    case 'maps-reviews':
      return MapPin;
    case 'websites-portals':
      return Globe;
    case 'apps-messaging':
      return Smartphone;
    case 'direct-contact':
      return Phone;
    default:
      return FolderKanban;
  }
}

export function Sidebar({
  categories,
  stats,
  activeView,
  selectedCategoryId,
  onSelectAllLinks,
  onSelectCategory,
  onSelectOneCard,
  onOpenCategoriesModal,
  onOpenBackupModal,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  const sidebarBody = (
    <div className="flex h-full flex-col bg-white border-r border-[#E5ECF4]">
      {/* Brand header */}
      <div className="flex h-16 items-center justify-between px-5 border-b border-[#EDF2F7]">
        <button
          type="button"
          onClick={() => {
            onSelectAllLinks();
            onCloseMobile();
          }}
          className="flex items-center gap-2.5 text-left focus-visible:outline-2 focus-visible:outline-offset-2 rounded-lg"
        >
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#1E3A5F] text-white shrink-0">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" className="h-4 w-4" aria-hidden="true">
              <rect x="3" y="4" width="18" height="16" rx="3" />
              <path d="M7 9h4M7 13h10M7 16h6" strokeLinecap="round" />
            </svg>
          </span>
          <span className="font-display text-[16px] font-bold tracking-tight text-[#0F172A] whitespace-nowrap">
            OneCard Hub
          </span>
        </button>

        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close navigation menu"
          className="lg:hidden inline-flex h-9 w-9 items-center justify-center rounded-lg text-[#4B6075] hover:bg-[#F1F5F9] hover:text-[#0F172A] transition-colors"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Primary Workspace Views */}
      <nav aria-label="Workspace navigation" className="flex-1 overflow-y-auto px-3 py-5 space-y-6">
        <div className="space-y-1">
          <p className="px-3 pb-1.5 text-[12px] font-medium text-[#64748B]">
            Workspace
          </p>
          <button
            type="button"
            onClick={() => {
              onSelectAllLinks();
              onCloseMobile();
            }}
            aria-current={activeView === 'dashboard' && selectedCategoryId === 'all' ? 'page' : undefined}
            className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-lg text-[14px] font-medium transition-colors whitespace-nowrap ${
              activeView === 'dashboard' && selectedCategoryId === 'all'
                ? 'bg-[#EBF3FC] text-[#173558]'
                : 'text-[#334155] hover:bg-[#F7FAFC] hover:text-[#0F172A]'
            }`}
          >
            <span className="flex items-center gap-2.5 min-w-0">
              <LayoutGrid className="h-4 w-4 shrink-0" />
              <span className="truncate">All Links</span>
            </span>
            <span className="text-[12px] font-mono tabular-nums text-[#526981]">
              {stats.totalLinks}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              onSelectOneCard();
              onCloseMobile();
            }}
            aria-current={activeView === 'one-card' ? 'page' : undefined}
            className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-lg text-[14px] font-medium transition-colors whitespace-nowrap ${
              activeView === 'one-card'
                ? 'bg-[#EBF3FC] text-[#173558]'
                : 'text-[#334155] hover:bg-[#F7FAFC] hover:text-[#0F172A]'
            }`}
          >
            <span className="flex items-center gap-2.5 min-w-0">
              <CreditCard className="h-4 w-4 shrink-0" />
              <span className="truncate">One Card Preview</span>
            </span>
            <span className="text-[12px] font-mono tabular-nums text-[#526981]">
              {stats.activeLinks}
            </span>
          </button>
        </div>

        {/* Platform Categories */}
        <div className="space-y-1">
          <div className="flex items-center justify-between px-3 pb-1.5">
            <p className="text-[12px] font-medium text-[#64748B]">
              Platform Categories
            </p>
            <button
              type="button"
              onClick={() => {
                onOpenCategoriesModal();
                onCloseMobile();
              }}
              className="text-[12px] font-medium text-[#225184] hover:text-[#173558] transition-colors whitespace-nowrap"
            >
              Manage
            </button>
          </div>

          {categories.map((category) => {
            const Icon = getCategoryNavIcon(category.id);
            const isSelected = activeView === 'dashboard' && selectedCategoryId === category.id;
            const count = stats.countsByCategory[category.id] ?? 0;

            return (
              <button
                key={category.id}
                type="button"
                onClick={() => {
                  onSelectCategory(category.id);
                  onCloseMobile();
                }}
                aria-current={isSelected ? 'page' : undefined}
                className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-lg text-[14px] font-medium transition-colors ${
                  isSelected
                    ? 'bg-[#EBF3FC] text-[#173558]'
                    : 'text-[#334155] hover:bg-[#F7FAFC] hover:text-[#0F172A]'
                }`}
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <Icon className="h-4 w-4 shrink-0 text-[#4B6075]" />
                  <span className="truncate">{category.name}</span>
                </span>
                <span className="text-[12px] font-mono tabular-nums text-[#526981] shrink-0">
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Quiet bottom utility */}
      <div className="p-3 border-t border-[#EDF2F7] space-y-1">
        <button
          type="button"
          onClick={() => {
            onOpenBackupModal();
            onCloseMobile();
          }}
          className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-[13px] font-medium text-[#475569] hover:bg-[#F7FAFC] hover:text-[#0F172A] transition-colors whitespace-nowrap"
        >
          <Download className="h-4 w-4 shrink-0" />
          <span>Backup &amp; Restore</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop persistent sidebar */}
      <aside className="hidden lg:block w-[260px] shrink-0 sticky top-0 h-screen">
        {sidebarBody}
      </aside>

      {/* Mobile slide-over drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#0F172A]/35 backdrop-blur-[1px]"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-[280px] max-w-[85vw] h-full shadow-xl">
            {sidebarBody}
          </aside>
        </div>
      )}
    </>
  );
}
