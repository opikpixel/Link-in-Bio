import React from 'react';
import TirakaMascot from './TirakaMascot';
import { TypewriterRole, KineticHeader } from './SpecialEffects';
import {
  getAppearanceFlags,
  getBioBackgroundProps,
  BioBackgroundLayer,
  BioLinkItem,
} from './BioShared';

export default function PhonePreview({
  profile,
  appearance,
  links,
  onLinkClick,
}) {
  const activeLinks = links.filter((l) => l.enabled !== false);
  const { isPillGhost, isTypewriterOn, isKineticOn, isTirakaPetOn } = getAppearanceFlags(appearance);
  const bg = getBioBackgroundProps(appearance);

  return (
    <div className="flex flex-col items-center w-full">
      <div className="w-full max-w-[336px] flex items-center justify-between mb-3 px-1">
        <span className="text-[12px] font-medium text-[#a3a9b8]">Pratinjau langsung</span>
        <span className="inline-flex items-center gap-1.5 text-[12px] font-mono text-[#7a8296]">
          <span className="w-1.5 h-1.5 rounded-full bg-[#4cc38a]" aria-hidden="true" />
          Mobile
        </span>
      </div>

      {/* Outer device frame (surface step + hairline, no hard offset shadow) */}
      <div className="w-full max-w-[336px] h-[640px] rounded-[20px] p-2 bg-[#07080d] border border-[rgba(238,240,245,0.1)] relative select-none">
        <div
          className={`w-full h-full rounded-[12px] overflow-y-auto relative flex flex-col justify-between ${bg.className}`}
          style={bg.style}
        >
          <BioBackgroundLayer appearance={appearance} compact={true} />

          <div className="relative z-10 px-4 pt-8 pb-6 flex-1 flex flex-col items-center text-center">
            <img
              src={profile.avatar}
              alt={profile.name}
              className="w-16 h-16 rounded-xl object-cover bg-[#11141c] border border-[rgba(238,240,245,0.1)] mb-3"
            />

            <KineticHeader
              text={profile.name || 'Lutfi Alhamsyah'}
              enabled={isKineticOn}
              size="sm"
            />

            {profile.role && (
              <div className="mt-1">
                <TypewriterRole
                  roleText={profile.role}
                  enabled={isTypewriterOn}
                  className="text-[12px] text-[#a3a9b8]"
                />
              </div>
            )}

            {profile.bio && (
              <p className="text-[12px] opacity-75 mt-2 max-w-[248px] leading-[1.5]">
                {profile.bio}
              </p>
            )}

            <div className="w-full mt-6 flex flex-col gap-2 text-left">
              {activeLinks.length === 0 ? (
                <div className="text-[12px] text-[#7a8296] py-8 text-center">
                  Belum ada tautan aktif
                </div>
              ) : (
                activeLinks.map((item, idx) => (
                  <BioLinkItem
                    key={item.id || idx}
                    item={item}
                    appearance={appearance}
                    isPillGhost={isPillGhost}
                    compact={true}
                    onLinkClick={onLinkClick}
                  />
                ))
              )}
            </div>

            {isTirakaPetOn && (
              <TirakaMascot compact={true} customName={profile.name?.split(' ')[0]} />
            )}
          </div>

          <div className="relative z-10 pb-4 text-center text-[11px] font-mono text-[#7a8296] tabular-nums">
            © {new Date().getFullYear()} {profile.name}
          </div>
        </div>
      </div>
    </div>
  );
}
