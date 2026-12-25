import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import SocialIcon from './SocialIcon';
import MaghribLandscapeWallpaper from './MaghribLandscapeWallpaper';
import { ParticleEffectLayer } from './SpecialEffects';
import { getSafeImageUrl, getSafeUrl } from '../data/defaultState';

export function getAppearanceFlags(appearance = {}) {
  return {
    particleMode: appearance.particleEffect || 'none',
    isPillGhost: appearance.buttonStyle === 'pill-ghost',
    isTypewriterOn: appearance.enableTypewriter !== false,
    isKineticOn: Boolean(appearance.enableKineticHeader),
    isTirakaPetOn: appearance.showTirakaPet !== false,
    isScenicOn: Boolean(appearance.showScenicLandscape),
  };
}

export function getBioBackgroundProps(appearance = {}) {
  const className =
    appearance.bgMode === 'aurora'
      ? `aurora-bg ${appearance.auroraClass || 'aurora-maghrib'}`
      : '';

  const style = {
    ...(appearance.bgMode === 'solid'
      ? { backgroundColor: appearance.solidBgColor || '#0b0d14' }
      : {}),
    color: appearance.textColor || '#eef0f5',
  };

  return { className, style };
}

export function BioBackgroundLayer({ appearance = {}, compact = false }) {
  const { particleMode, isScenicOn } = getAppearanceFlags(appearance);
  const positionClass = compact ? 'absolute' : 'fixed';
  const safeCustomImage = getSafeImageUrl(appearance.customImageData);
  const escapedImageUrl = safeCustomImage.replace(/['"\\()\r\n]/g, (c) => `\\${c}`);
  const overlayAlpha = (appearance.imageOverlayOpacity ?? 55) / 100;

  return (
    <>
      {appearance.bgMode === 'aurora' && isScenicOn && (
        <MaghribLandscapeWallpaper
          className={`${positionClass} inset-0 pointer-events-none z-0 ${
            compact ? 'opacity-70' : 'opacity-80'
          }`}
        />
      )}

      <ParticleEffectLayer mode={particleMode} compact={compact} />

      {appearance.bgMode === 'image' && safeCustomImage && (
        <div
          className={`${positionClass} inset-0 bg-cover bg-center z-0 pointer-events-none`}
          style={{
            backgroundImage: `linear-gradient(rgba(11,13,20,${overlayAlpha}), rgba(11,13,20,${overlayAlpha})), url("${escapedImageUrl}")`,
          }}
        />
      )}
    </>
  );
}

export function BioLinkItem({ item, appearance = {}, isPillGhost, compact = false, onLinkClick }) {
  const safeHref = getSafeUrl(item.url);

  const linkStyle = {
    backgroundColor: appearance.cardBgColor || '#11141c',
    color: appearance.cardTextColor || '#eef0f5',
    borderColor: 'rgba(238, 240, 245, 0.08)',
  };

  const containerClass = compact
    ? `glass-btn flex items-center gap-3 w-full h-11 px-3 border hover:border-[rgba(238,240,245,0.18)] focus:outline-none focus-visible:ring-1 focus-visible:ring-[#f97316] group ${
        isPillGhost ? 'rounded-full' : 'rounded-lg'
      }`
    : `glass-btn flex items-center justify-between gap-3 w-full h-12 px-4 border hover:border-[rgba(238,240,245,0.18)] focus:outline-none focus-visible:ring-1 focus-visible:ring-[#f97316] group ${
        isPillGhost ? 'rounded-full' : 'rounded-[10px]'
      }`;

  const iconBoxClass = compact
    ? 'w-5 h-5 flex items-center justify-center shrink-0 text-[#7a8296] group-hover:text-[#eef0f5] transition-colors overflow-hidden rounded'
    : 'w-5 h-5 flex items-center justify-center shrink-0 text-[#7a8296] group-hover:text-[#eef0f5] transition-colors overflow-hidden rounded';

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
      <div className="flex items-center gap-3 min-w-0 flex-1">
        <div className={iconBoxClass}>
          <SocialIcon
            type={item.iconType}
            value={item.iconValue}
            className="w-4 h-4"
          />
        </div>
        <span
          className={`font-medium truncate ${
            compact ? 'text-[13px]' : 'text-[14px]'
          }`}
        >
          {item.title}
        </span>
      </div>

      <ArrowUpRight
        strokeWidth={1.5}
        className="w-4 h-4 text-[#7a8296] group-hover:text-[#f97316] transition-colors shrink-0"
      />
    </a>
  );
}
