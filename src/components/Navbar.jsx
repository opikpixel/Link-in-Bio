import React from 'react';
import {
  Layers,
  Sliders,
  BarChart2,
  Share2,
  Eye,
  Database,
  Lock,
  User,
} from 'lucide-react';

const NAV_ITEMS = [
  { id: 'links', label: 'Tautan', icon: Layers },
  { id: 'appearance', label: 'Tampilan', icon: Sliders },
  { id: 'analytics', label: 'Analitik', icon: BarChart2 },
];

export default function Navbar({
  activeTab,
  setActiveTab,
  currentUser,
  onOpenAuth,
  onOpenExport,
  onOpenFirebase,
  isCloudConnected,
  slug,
  setViewMode,
}) {
  return (
    <>
      {/* Desktop Sidebar (240px) */}
      <aside className="hidden lg:flex lg:flex-col lg:w-60 lg:shrink-0 lg:fixed lg:inset-y-0 lg:left-0 bg-[#07080d] border-r border-[rgba(238,240,245,0.08)] z-30">
        {/* Brand */}
        <div className="h-16 px-4 flex items-center justify-between border-b border-[rgba(238,240,245,0.08)]">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="w-2 h-2 rounded-full bg-[#f97316] shrink-0" aria-hidden="true" />
            <div className="min-w-0">
              <div className="text-[15px] font-medium text-[#eef0f5] leading-none tracking-[-0.01em] truncate">
                OpikLink
              </div>
              <div className="text-[12px] font-mono text-[#7a8296] leading-none mt-1 truncate">
                /{slug}
              </div>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <div className="flex-1 px-3 py-6 flex flex-col gap-6 overflow-y-auto">
          <div>
            <div className="px-2.5 mb-2 text-[12px] text-[#7a8296]">
              Workspace
            </div>
            <nav className="flex flex-col gap-1">
              {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
                const active = activeTab === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setActiveTab(id)}
                    className={`h-9 px-2.5 rounded-lg flex items-center gap-2.5 text-[14px] font-medium transition-colors text-left focus:outline-none focus-visible:ring-1 focus-visible:ring-[#f97316] ${
                      active
                        ? 'bg-[#1a1e28] text-[#eef0f5] shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]'
                        : 'text-[#a3a9b8] hover:text-[#eef0f5] hover:bg-[#11141c]'
                    }`}
                  >
                    <Icon
                      strokeWidth={1.5}
                      className={`w-4 h-4 shrink-0 ${
                        active ? 'text-[#f97316]' : 'text-[#7a8296]'
                      }`}
                    />
                    <span className="truncate">{label}</span>
                  </button>
                );
              })}
            </nav>
          </div>

          <div>
            <div className="px-2.5 mb-2 text-[12px] text-[#7a8296]">
              Sistem
            </div>
            <div className="flex flex-col gap-1">
              <button
                type="button"
                onClick={() => setViewMode('preview')}
                className="h-9 px-2.5 rounded-lg flex items-center gap-2.5 text-[14px] text-[#a3a9b8] hover:text-[#eef0f5] hover:bg-[#11141c] transition-colors text-left focus:outline-none focus-visible:ring-1 focus-visible:ring-[#f97316]"
              >
                <Eye strokeWidth={1.5} className="w-4 h-4 text-[#7a8296] shrink-0" />
                <span className="truncate">Halaman publik</span>
              </button>

              <button
                type="button"
                onClick={onOpenFirebase}
                className="h-9 px-2.5 rounded-lg flex items-center justify-between gap-2 text-[14px] text-[#a3a9b8] hover:text-[#eef0f5] hover:bg-[#11141c] transition-colors text-left focus:outline-none focus-visible:ring-1 focus-visible:ring-[#f97316]"
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <Database strokeWidth={1.5} className="w-4 h-4 text-[#7a8296] shrink-0" />
                  <span className="truncate">Cloud database</span>
                </span>
                <span
                  className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                    isCloudConnected ? 'bg-[#4cc38a]' : 'bg-[#7a8296]'
                  }`}
                  aria-label={isCloudConnected ? 'Terhubung' : 'Terputus'}
                />
              </button>

              <button
                type="button"
                onClick={onOpenExport}
                className="h-9 px-2.5 rounded-lg flex items-center gap-2.5 text-[14px] text-[#a3a9b8] hover:text-[#eef0f5] hover:bg-[#11141c] transition-colors text-left focus:outline-none focus-visible:ring-1 focus-visible:ring-[#f97316]"
              >
                <Share2 strokeWidth={1.5} className="w-4 h-4 text-[#7a8296] shrink-0" />
                <span className="truncate">Publikasi</span>
              </button>
            </div>
          </div>
        </div>

        {/* Account footer */}
        <div className="p-3 border-t border-[rgba(238,240,245,0.08)]">
          <button
            type="button"
            onClick={onOpenAuth}
            className="w-full h-10 px-2.5 rounded-lg flex items-center gap-2.5 text-left hover:bg-[#11141c] transition-colors focus:outline-none focus-visible:ring-1 focus-visible:ring-[#f97316]"
          >
            {currentUser ? (
              <>
                <div className="w-6 h-6 rounded-md bg-[#1a1e28] border border-[rgba(238,240,245,0.08)] flex items-center justify-center shrink-0">
                  <User className="w-3.5 h-3.5 text-[#a3a9b8]" strokeWidth={1.5} />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-[13px] font-medium text-[#eef0f5] truncate leading-tight">
                    {currentUser.email.split('@')[0]}
                  </div>
                  <div className="text-[11px] text-[#7a8296] leading-tight">Admin</div>
                </div>
              </>
            ) : (
              <>
                <Lock className="w-4 h-4 text-[#7a8296] shrink-0" strokeWidth={1.5} />
                <span className="text-[13px] font-medium text-[#a3a9b8]">Masuk admin</span>
              </>
            )}
          </button>
        </div>
      </aside>

      {/* Mobile / Tablet Top Header */}
      <header className="lg:hidden sticky top-0 z-30 h-14 px-4 bg-[#07080d]/95 backdrop-blur-sm border-b border-[rgba(238,240,245,0.08)] flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 min-w-0">
          <span className="w-2 h-2 rounded-full bg-[#f97316] shrink-0" aria-hidden="true" />
          <span className="text-[15px] font-medium text-[#eef0f5] truncate">OpikLink</span>
        </div>

        <nav className="flex items-center gap-1">
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setActiveTab(id)}
                className={`h-8 px-2.5 rounded-lg text-[13px] font-medium flex items-center gap-1.5 transition-colors ${
                  active
                    ? 'bg-[#1a1e28] text-[#eef0f5]'
                    : 'text-[#a3a9b8] hover:text-[#eef0f5]'
                }`}
              >
                <Icon
                  strokeWidth={1.5}
                  className={`w-4 h-4 ${active ? 'text-[#f97316]' : 'text-[#7a8296]'}`}
                />
                <span className="hidden sm:inline">{label}</span>
              </button>
            );
          })}
        </nav>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setViewMode('preview')}
            aria-label="Halaman publik"
            className="h-8 w-8 rounded-lg ui-btn-secondary flex items-center justify-center text-[#a3a9b8]"
          >
            <Eye className="w-4 h-4" strokeWidth={1.5} />
          </button>
          <button
            type="button"
            onClick={onOpenAuth}
            aria-label="Akun admin"
            className="h-8 w-8 rounded-lg ui-btn-secondary flex items-center justify-center text-[#a3a9b8]"
          >
            {currentUser ? (
              <User className="w-4 h-4 text-[#4cc38a]" strokeWidth={1.5} />
            ) : (
              <Lock className="w-4 h-4" strokeWidth={1.5} />
            )}
          </button>
          <button
            type="button"
            onClick={onOpenExport}
            aria-label="Publikasi"
            className="h-8 px-3 rounded-lg ui-btn-primary text-[13px] font-medium flex items-center gap-1.5"
          >
            <Share2 className="w-3.5 h-3.5" strokeWidth={1.5} />
            <span className="hidden sm:inline">Publikasi</span>
          </button>
        </div>
      </header>
    </>
  );
}
