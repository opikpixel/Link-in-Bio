import React, { useState } from 'react';
import { Share2, Check, SlidersHorizontal } from 'lucide-react';
import TirakaMascot from './TirakaMascot';
import { TypewriterRole, KineticHeader } from './SpecialEffects';
import {
  getAppearanceFlags,
  getBioBackgroundProps,
  BioBackgroundLayer,
  BioLinkItem,
} from './BioShared';

export default function PublicBioPage({
  profile,
  appearance,
  links,
  onLinkClick,
  onBackToEditor,
}) {
  const [copied, setCopied] = useState(false);
  const activeLinks = links.filter((l) => l.enabled !== false);
  const { isPillGhost, isTypewriterOn, isKineticOn, isTirakaPetOn } = getAppearanceFlags(appearance);
  const bg = getBioBackgroundProps(appearance);

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: profile.name,
          text: profile.bio,
          url: window.location.href,
        });
      } catch (err) {
        // User cancelled
      }
    } else {
      navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div
      className={`min-h-screen w-full relative flex flex-col justify-between items-center px-6 py-8 overflow-x-hidden ${bg.className}`}
      style={bg.style}
    >
      <BioBackgroundLayer appearance={appearance} compact={false} />

      {/* Top minimal utility bar */}
      <header className="relative z-20 w-full max-w-[440px] flex items-center justify-between">
        {onBackToEditor ? (
          <button
            type="button"
            onClick={onBackToEditor}
            className="h-8 px-3 rounded-lg ui-btn-secondary text-[13px] font-medium text-[#a3a9b8] hover:text-[#eef0f5] flex items-center gap-2 focus:outline-none focus-visible:ring-1 focus-visible:ring-[#f97316]"
            title="Buka editor"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" strokeWidth={1.5} />
            <span>Editor</span>
          </button>
        ) : (
          <div />
        )}

        <button
          type="button"
          onClick={handleShare}
          aria-label="Bagikan tautan"
          className="h-8 w-8 rounded-lg ui-btn-secondary flex items-center justify-center text-[#a3a9b8] hover:text-[#eef0f5] focus:outline-none focus-visible:ring-1 focus-visible:ring-[#f97316]"
        >
          {copied ? (
            <Check className="w-4 h-4 text-[#4cc38a]" strokeWidth={1.5} />
          ) : (
            <Share2 className="w-4 h-4" strokeWidth={1.5} />
          )}
        </button>
      </header>

      {/* Main profile column */}
      <main className="relative z-10 w-full max-w-[440px] mx-auto my-8 flex flex-col items-center text-center enter-rise">
        <img
          src={profile.avatar}
          alt={profile.name}
          className="w-20 h-20 rounded-xl object-cover bg-[#11141c] border border-[rgba(238,240,245,0.1)] mb-4"
        />

        <KineticHeader text={profile.name} enabled={isKineticOn} size="md" />

        {profile.role && (
          <div className="mt-1.5">
            <TypewriterRole
              roleText={profile.role}
              enabled={isTypewriterOn}
              className="text-[13px] text-[#a3a9b8]"
            />
          </div>
        )}

        {profile.bio && (
          <p className="text-[14px] leading-[1.55] opacity-75 mt-3 max-w-[360px]">
            {profile.bio}
          </p>
        )}

        {/* Links stack */}
        <div className="w-full mt-8 flex flex-col gap-2 text-left">
          {activeLinks.map((item, idx) => (
            <BioLinkItem
              key={item.id || idx}
              item={item}
              appearance={appearance}
              isPillGhost={isPillGhost}
              compact={false}
              onLinkClick={onLinkClick}
            />
          ))}
        </div>

        {/* Floating Tiraka kingfisher (no circle, no label) */}
        {isTirakaPetOn && (
          <TirakaMascot compact={false} customName={profile.name?.split(' ')[0]} />
        )}
      </main>

      {/* Quiet footer */}
      <footer className="relative z-10 text-center text-[12px] text-[#7a8296] tabular-nums">
        © {new Date().getFullYear()} {profile.name}
      </footer>
    </div>
  );
}
