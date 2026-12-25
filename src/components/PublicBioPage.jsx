import React, { useState } from 'react';
import { Share2, Check, SlidersHorizontal } from 'lucide-react';
import TirakaMascot from './TirakaMascot';
import {
  TypewriterRole,
  KineticHeader,
} from './SpecialEffects';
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
      className={`min-h-screen w-full relative flex flex-col justify-between items-center px-4 py-10 transition-all overflow-hidden ${bg.className}`}
      style={bg.style}
    >
      <BioBackgroundLayer appearance={appearance} compact={false} />

      {/* FLOATING TOP ACTION (Studio Mode & Share) */}
      <div className="relative z-20 w-full max-w-md flex items-center justify-between mb-4">
        {onBackToEditor ? (
          <button
            onClick={onBackToEditor}
            className="ghost-pill-btn px-3.5 py-1.5 text-xs font-semibold text-[#cbd5e1] hover:text-white flex items-center gap-1.5"
            title="Masuk ke Mode Studio Editor"
          >
            <SlidersHorizontal className="w-3.5 h-3.5 text-[#facc15]" />
            <span>Studio</span>
          </button>
        ) : (
          <div></div>
        )}

        <button
          onClick={handleShare}
          className="ghost-pill-btn p-2.5 text-white hover:text-[#facc15]"
          title="Bagikan Tautan Profil"
        >
          {copied ? (
            <Check className="w-4 h-4 text-emerald-400" />
          ) : (
            <Share2 className="w-4 h-4 text-[#cbd5e1]" />
          )}
        </button>
      </div>

      {/* MAIN CONTAINER (Hero-Centric & Minimalis) */}
      <main className="relative z-10 w-full max-w-md mx-auto flex flex-col items-center text-center">
        {/* Avatar Bersih */}
        <div className="relative mb-4">
          <img
            src={profile.avatar}
            alt={profile.name}
            className="w-24 h-24 rounded-3xl object-cover shadow-xl border-2 border-[#facc15] bg-[#070a14]"
          />
        </div>

        {/* Nama */}
        <KineticHeader
          text={profile.name}
          enabled={isKineticOn}
          size="md"
        />

        {/* Role (Typewriter Role Indicator) */}
        {profile.role && (
          <div className="mt-1">
            <TypewriterRole
              roleText={profile.role}
              enabled={isTypewriterOn}
              className="text-xs sm:text-sm font-medium text-[#cbd5e1]"
            />
          </div>
        )}

        {/* Bio */}
        {profile.bio && (
          <p className="text-xs sm:text-sm opacity-85 mt-2.5 max-w-sm leading-relaxed px-2">
            {profile.bio}
          </p>
        )}

        {/* Links List */}
        <div className="w-full mt-7 space-y-3 text-left">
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

        {/* INTERACTIVE PET TIRAKA THE TACTICAL KINGFISHER DI HALAMAN PUBLIK */}
        {isTirakaPetOn && (
          <TirakaMascot compact={false} customName={profile.name?.split(' ')[0]} />
        )}
      </main>

      {/* FOOTER */}
      <footer className="relative z-10 mt-10 text-center text-xs opacity-55 space-y-0.5">
        <p className="font-medium">© {new Date().getFullYear()} {profile.name}</p>
      </footer>
    </div>
  );
}
