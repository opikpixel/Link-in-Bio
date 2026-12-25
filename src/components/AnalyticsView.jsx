import React from 'react';
import { RefreshCw } from 'lucide-react';

export default function AnalyticsView({ links, analytics, onResetStats }) {
  const totalClicks = links.reduce((acc, curr) => acc + (curr.clicks || 0), 0);
  const totalViews = analytics?.totalViews || 0;
  const ctr = totalViews > 0 ? ((totalClicks / totalViews) * 100).toFixed(1) : '0.0';
  const sortedLinks = [...links].sort((a, b) => (b.clicks || 0) - (a.clicks || 0));

  return (
    <section className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-[28px] leading-[1.15] font-medium tracking-[-0.02em] text-[#eef0f5]">
            Analitik
          </h1>
          <p className="text-[14px] text-[#a3a9b8] mt-1">
            Ringkasan kunjungan profil dan klik per tautan
          </p>
        </div>

        {onResetStats && (
          <button
            type="button"
            onClick={onResetStats}
            className="h-9 px-3.5 rounded-lg ui-btn-secondary text-[13px] font-medium flex items-center gap-2 self-start sm:self-auto shrink-0"
          >
            <RefreshCw className="w-3.5 h-3.5 text-[#a3a9b8]" strokeWidth={1.5} />
            <span>Reset angka</span>
          </button>
        )}
      </div>

      {/* Stat cards: numbers only (no decorative icons) */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="ui-panel rounded-xl p-5">
          <div className="text-[13px] text-[#a3a9b8]">Kunjungan</div>
          <div className="text-[32px] leading-none font-medium text-[#eef0f5] mt-3 tabular-nums tracking-[-0.02em]">
            {totalViews}
          </div>
          <div className="text-[12px] text-[#7a8296] mt-2">Total profil dilihat</div>
        </div>

        <div className="ui-panel rounded-xl p-5">
          <div className="text-[13px] text-[#a3a9b8]">Total klik</div>
          <div className="text-[32px] leading-none font-medium text-[#eef0f5] mt-3 tabular-nums tracking-[-0.02em]">
            {totalClicks}
          </div>
          <div className="text-[12px] text-[#7a8296] mt-2">Seluruh klik tautan</div>
        </div>

        <div className="ui-panel rounded-xl p-5">
          <div className="text-[13px] text-[#a3a9b8]">Rasio klik</div>
          <div className="text-[32px] leading-none font-medium text-[#eef0f5] mt-3 tabular-nums tracking-[-0.02em]">
            {ctr}%
          </div>
          <div className="text-[12px] text-[#7a8296] mt-2">Klik dibanding kunjungan</div>
        </div>
      </div>

      {/* Ranked list with thin bars (one accent for top item, neutrals for the rest) */}
      <div className="ui-panel rounded-xl overflow-hidden">
        <div className="px-5 py-3 border-b border-[rgba(238,240,245,0.08)] flex items-center justify-between text-[12px] text-[#7a8296]">
          <span>Performa tautan</span>
          <span className="font-mono tabular-nums">Urut tertinggi</span>
        </div>

        <div className="divide-y divide-[rgba(238,240,245,0.08)]">
          {sortedLinks.length === 0 ? (
            <div className="py-12 px-5 text-center text-[13px] text-[#7a8296]">
              Belum ada tautan untuk dianalisis
            </div>
          ) : (
            sortedLinks.map((link, idx) => {
              const linkClicks = link.clicks || 0;
              const percentage = totalClicks > 0 ? Math.round((linkClicks / totalClicks) * 100) : 0;
              const isTop = idx === 0 && linkClicks > 0;

              return (
                <div key={link.id || idx} className="px-5 py-4 space-y-2">
                  <div className="flex items-center justify-between gap-4 text-[14px]">
                    <span className="font-medium text-[#eef0f5] truncate">
                      {link.title}
                    </span>
                    <span className="font-mono text-[13px] text-[#a3a9b8] tabular-nums shrink-0">
                      {linkClicks} klik · {percentage}%
                    </span>
                  </div>

                  <div className="w-full h-1.5 rounded-full bg-[#07080d] overflow-hidden">
                    <div
                      style={{ width: `${percentage}%` }}
                      className={`h-full rounded-full transition-[width] duration-300 ${
                        isTop ? 'bg-[#f97316]' : 'bg-[#eef0f5]/35'
                      }`}
                    />
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </section>
  );
}
