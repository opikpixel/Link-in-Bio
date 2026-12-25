import React from 'react';
import TirakaMascot from './TirakaMascot';
import {
  TypewriterRole,
  KineticHeader,
  SectionPillTag,
} from './SpecialEffects';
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
    <div className="flex flex-col items-center">
      <div className="mb-3">
        <SectionPillTag code="LIVE" label="MOBILE PREVIEW" />
      </div>

      {/* PHONE FRAME */}
      <div className="w-[345px] h-[690px] rounded-[48px] p-3 bg-[#070a14] border-2 border-slate-700/80 shadow-[6px_6px_0px_#04060e] relative select-none">
        {/* DYNAMIC SCREEN */}
        <div
          className={`w-full h-full rounded-[38px] overflow-y-auto relative flex flex-col justify-between transition-all ${bg.className}`}
          style={bg.style}
        >
          <BioBackgroundLayer appearance={appearance} compact={true} />

          {/* SCREEN CONTENT */}
          <div className="relative z-10 px-4 pt-7 pb-6 flex-1 flex flex-col items-center text-center">
            {/* Phone Speaker Notch */}
            <div className="w-20 h-3.5 bg-[#070a14]/80 border border-slate-700/70 rounded-full mb-5 flex items-center justify-center">
              <div className="w-8 h-1 bg-slate-600 rounded-full"></div>
            </div>

            {/* Avatar (Bersih tanpa badge tempelan) */}
            <div className="relative mb-3">
              <img
                src={profile.avatar}
                alt={profile.name}
                className="w-20 h-20 rounded-2xl object-cover shadow-lg border-2 border-[#facc15] bg-[#070a14]"
              />
            </div>

            {/* Nama */}
            <KineticHeader
              text={profile.name || 'Lutfi Alhamsyah'}
              enabled={isKineticOn}
              size="sm"
            />

            {/* Role (Typewriter Indicator) */}
            {profile.role && (
              <div className="mt-1">
                <TypewriterRole
                  roleText={profile.role}
                  enabled={isTypewriterOn}
                  className="text-[11px] font-medium text-[#cbd5e1]"
                />
              </div>
            )}

            {/* Bio */}
            {profile.bio && (
              <p className="text-xs opacity-80 mt-2 max-w-[255px] leading-relaxed">
                {profile.bio}
              </p>
            )}

            {/* Links List */}
            <div className="w-full mt-5 space-y-2.5 text-left">
              {activeLinks.length === 0 ? (
                <div className="text-xs opacity-50 py-8 text-center">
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

            {/* INTERACTIVE PET TIRAKA DI DALAM PREVIEW */}
            {isTirakaPetOn && (
              <TirakaMascot compact={true} customName={profile.name?.split(' ')[0]} />
            )}
          </div>

          {/* Footer in phone */}
          <div className="relative z-10 pb-4 text-center text-[10px] font-mono opacity-45">
            © {profile.name}
          </div>
        </div>
      </div>
    </div>
  );
}
