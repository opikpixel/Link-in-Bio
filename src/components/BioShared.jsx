import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import SocialIcon from './SocialIcon';
import MaghribLandscapeWallpaper from './MaghribLandscapeWallpaper';
import { ParticleEffectLayer } from './SpecialEffects';
import { getSafeImageUrl, getSafeUrl } from '../data/defaultState';

export function getAppearanceFlags(appearance = {}) {
  return {
    particleMode: appearance.particleEffect || 'cyber-fireflies',
    isPillGhost: (appearance.buttonStyle || 'pill-ghost') === 'pill-ghost',
    isTypewriterOn: appearance.enableTypewriter !== false,
    isKineticOn: Boolean(appearance.enableKineticHeader),
    isTirakaPetOn: appearance.showTirakaPet !== false,
    isScenicOn: appearance.showScenicLandscape !== false,
  };
}

export function getBioBackgroundProps(appearance = {}) {
  const className =
    appearance.bgMode === 'aurora'
      ? `aurora-bg ${appearance.auroraClass || 'aurora-maghrib'}`
      : '';

  const style = {
    ...(appearance.bgMode === 'solid'
      ? { backgroundColor: appearance.solidBgColor || '#070a14' }
      : {}),
    color: appearance.textColor || '#FFFFFF',
  };

  return { className, style };
}

export function BioBackgroundLayer({ appearance = {}, compact = false }) {
  const { particleMode, isScenicOn } = getAppearanceFlags(appearance);
  const positionClass = compact ? 'absolute' : 'fixed';
  const safeCustomImage = getSafeImageUrl(appearance.customImageData);
  const escapedImageUrl = safeCustomImage.replace(/['"\\()\r\n]/g, (c) => `\\${c}`);
  const overlayAlpha = (appearance.imageOverlayOpacity ?? 45) / 100;

  return (
    <>
      {/* Scenic Landscape (Moon, Trees & Mountains) */}
      {appearance.bgMode === 'aurora' && isScenicOn && (
        <MaghribLandscapeWallpaper
          className={`${positionClass} inset-0 pointer-events-none z-0 ${
            compact ? 'opacity-90' : ''
          }`}
        />
      )}

      {/* Particle Effect Layer */}
      <ParticleEffectLayer mode={particleMode} compact={compact} />

      {/* Custom Image Wallpaper Layer */}
      {appearance.bgMode === 'image' && safeCustomImage && (
        <div
          className={`${positionClass} inset-0 bg-cover bg-center z-0 pointer-events-none`}
          style={{
            backgroundImage: `linear-gradient(rgba(7,10,20,${overlayAlpha}), rgba(31,20,48,${overlayAlpha})), url("${escapedImageUrl}")`,
          }}
        />
      )}
    </>
  );
}

export function BioLinkItem({ item, appearance = {}, isPillGhost, compact = false, onLinkClick }) {
  const safeHref = getSafeUrl(item.url);

  const linkStyle = isPillGhost
    ? {
        background: 'rgba(15, 23, 42, 0.82)',
        color: appearance.cardTextColor || '#FFFFFF',
      }
    : {
        background: appearance.cardBgColor || 'rgba(15, 23, 42, 0.80)',
        color: appearance.cardTextColor || '#FFFFFF',
        border: '1.5px solid rgba(148, 163, 184, 0.28)',
      };

  const containerClass = compact
    ? `glass-btn flex items-center gap-3 w-full py-2.5 px-3.5 transition-all duration-200 active:scale-[0.98] group ${
        isPillGhost ? 'ghost-pill-btn rounded-full' : 'rounded-2xl hover:border-[#facc15]'
      }`
    : `glass-btn flex items-center justify-between gap-3 w-full p-3.5 sm:p-4 transition-all duration-200 active:scale-[0.98] group ${
        isPillGhost
          ? 'ghost-pill-btn rounded-full'
          : 'rounded-2xl hover:-translate-y-0.5 hover:border-[#facc15]'
      }`;

  const iconBoxClass = compact
    ? `w-8 h-8 flex items-center justify-center shrink-0 overflow-hidden border border-slate-700 bg-[#070a14]/80 text-[#38bdf8] group-hover:text-[#facc15] group-hover:border-[#facc15]/60 transition ${
        isPillGhost ? 'rounded-full' : 'rounded-xl'
      }`
    : `w-10 h-10 bg-[#070a14]/80 flex items-center justify-center shrink-0 overflow-hidden border border-slate-700 text-[#38bdf8] group-hover:text-[#facc15] group-hover:border-[#facc15]/60 transition ${
        isPillGhost ? 'rounded-full' : 'rounded-xl'
      }`;

  return (
    <a
      href={safeHref}
      target={safeHref === '#' ? undefined : '_blank'}
      rel={safeHref === '#' ? undefined : 'noopener noreferrer'}
      onClick={() => {
        if (onLinkClick) onLinkClick(item.id);
      }}
      style={linkStyle}
      className={containerClass}
    >
      <div className={compact ? 'flex items-center gap-3 min-w-0 flex-1' : 'flex items-center gap-3.5 min-w-0'}>
        <div className={iconBoxClass}>
          <SocialIcon
            type={item.iconType}
            value={item.iconValue}
            className={compact ? 'w-4 h-4' : 'w-5 h-5'}
          />
        </div>
        {compact ? (
          <div className="font-semibold text-xs sm:text-sm truncate flex-1 group-hover:text-[#facc15] transition">
            {item.title}
          </div>
        ) : (
          <div className="min-w-0">
            <h2 className="font-bold text-sm sm:text-base truncate group-hover:text-[#facc15] transition">
              {item.title}
            </h2>
          </div>
        )}
      </div>

      <ArrowUpRight
        className={
          compact
            ? 'w-4 h-4 opacity-50 group-hover:opacity-100 group-hover:text-[#facc15] transition shrink-0'
            : 'w-5 h-5 opacity-55 group-hover:opacity-100 group-hover:text-[#facc15] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition shrink-0'
        }
      />
    </a>
  );
}
