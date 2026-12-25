import React from 'react';
import { Upload, RotateCcw } from 'lucide-react';
import { AURORA_PRESETS, PARTICLE_PRESETS, compressImageFile } from '../data/defaultState';
import { CardStepHeader } from './SpecialEffects';

function ToggleRow({ label, description, active, activeText = 'Aktif', inactiveText = 'Off', onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="w-full px-4 py-3 flex items-center justify-between gap-4 text-left hover:bg-[#1a1e28]/60 transition-colors focus:outline-none focus-visible:ring-1 focus-visible:ring-inset focus-visible:ring-[#f97316]"
    >
      <div className="min-w-0">
        <div className="text-[14px] font-medium text-[#eef0f5]">{label}</div>
        <div className="text-[12px] text-[#7a8296] mt-0.5">{description}</div>
      </div>
      <span
        className={`h-6 px-2.5 rounded-md text-[12px] font-medium border flex items-center shrink-0 transition-colors ${
          active
            ? 'bg-[#4cc38a]/10 text-[#4cc38a] border-[#4cc38a]/25'
            : 'bg-[#07080d] text-[#7a8296] border-[rgba(238,240,245,0.08)]'
        }`}
      >
        {active ? activeText : inactiveText}
      </span>
    </button>
  );
}

export default function AppearanceEditor({
  profile,
  setProfile,
  appearance,
  setAppearance,
  showToast,
}) {
  const handleAvatarUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    compressImageFile(file, 320, 0.85, (b64) => {
      setProfile({ ...profile, avatar: b64 });
      showToast('Foto profil diperbarui');
    });
    e.target.value = '';
  };

  const handleBgImageUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    compressImageFile(file, 1000, 0.75, (b64) => {
      setAppearance({
        ...appearance,
        bgMode: 'image',
        customImageData: b64,
      });
      showToast('Gambar latar diperbarui');
    });
    e.target.value = '';
  };

  const selectPreset = (preset) => {
    setAppearance({
      ...appearance,
      bgMode: 'aurora',
      auroraClass: preset.class,
      textColor: preset.textColor,
      cardBgColor: preset.cardBgColor,
      cardTextColor: preset.cardTextColor,
    });
    showToast(`Tema ${preset.name} dipilih`);
  };

  const resetToDefault = () => {
    setAppearance({
      ...appearance,
      bgMode: 'aurora',
      auroraClass: 'aurora-maghrib',
      showScenicLandscape: false,
      solidBgColor: '#0b0d14',
      textColor: '#eef0f5',
      cardBgColor: '#11141c',
      cardTextColor: '#eef0f5',
      buttonStyle: 'glass',
      particleEffect: 'none',
      enableTypewriter: true,
      enableKineticHeader: false,
      showTirakaPet: true,
    });
    showToast('Tampilan dikembalikan ke default');
  };

  const currentParticle = appearance.particleEffect || 'none';
  const isPillGhost = appearance.buttonStyle === 'pill-ghost';
  const isTypewriterOn = appearance.enableTypewriter !== false;
  const isKineticOn = Boolean(appearance.enableKineticHeader);
  const isTirakaPetOn = appearance.showTirakaPet !== false;
  const isScenicOn = Boolean(appearance.showScenicLandscape);

  return (
    <section className="space-y-6">
      {/* Page header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-[28px] leading-[1.15] font-medium tracking-[-0.02em] text-[#eef0f5]">
            Tampilan
          </h1>
          <p className="text-[14px] text-[#a3a9b8] mt-1">
            Profil, latar belakang, dan pengaturan halaman publik
          </p>
        </div>

        <button
          type="button"
          onClick={resetToDefault}
          className="h-9 px-3.5 rounded-lg ui-btn-secondary text-[13px] font-medium inline-flex items-center gap-2 self-start sm:self-auto shrink-0"
        >
          <RotateCcw className="w-3.5 h-3.5 text-[#a3a9b8]" strokeWidth={1.5} />
          <span>Reset default</span>
        </button>
      </div>

      {/* 01 Profile */}
      <div className="ui-panel rounded-xl p-5 sm:p-6 space-y-5">
        <CardStepHeader number="01" category="Profil" />

        <div className="flex items-center gap-4">
          <img
            src={profile.avatar}
            alt="Avatar"
            className="w-16 h-16 rounded-xl object-cover border border-[rgba(238,240,245,0.1)] bg-[#07080d] shrink-0"
          />
          <div className="space-y-2">
            <div className="flex flex-wrap gap-2">
              <label className="h-8 px-3 rounded-lg ui-btn-primary text-[13px] font-medium cursor-pointer inline-flex items-center gap-2">
                <Upload className="w-3.5 h-3.5" strokeWidth={1.5} />
                <span>Upload foto</span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleAvatarUpload}
                />
              </label>
              <button
                type="button"
                onClick={() => {
                  const seed = Math.random().toString(36).substring(7);
                  setProfile({
                    ...profile,
                    avatar: `https://api.dicebear.com/7.x/notionists/svg?seed=${seed}`,
                  });
                  showToast('Avatar diperbarui');
                }}
                className="h-8 px-3 rounded-lg ui-btn-secondary text-[13px] font-medium"
              >
                Acak avatar
              </button>
            </div>
            <p className="text-[12px] text-[#7a8296]">
              Rasio 1:1 JPG atau PNG, dikompresi otomatis
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-[13px] text-[#a3a9b8] mb-1.5">
              Nama
            </label>
            <input
              type="text"
              value={profile.name}
              onChange={(e) => setProfile({ ...profile, name: e.target.value })}
              className="w-full h-9 px-3 rounded-lg ui-input text-[14px]"
            />
          </div>
          <div>
            <label className="block text-[13px] text-[#a3a9b8] mb-1.5">
              Peran (pisahkan dengan |)
            </label>
            <input
              type="text"
              value={profile.role}
              placeholder="IT Project Manager | IT Cloud"
              onChange={(e) => setProfile({ ...profile, role: e.target.value })}
              className="w-full h-9 px-3 rounded-lg ui-input text-[14px]"
            />
          </div>
        </div>

        <div>
          <label className="block text-[13px] text-[#a3a9b8] mb-1.5">
            Bio
          </label>
          <textarea
            rows={2}
            value={profile.bio}
            onChange={(e) => setProfile({ ...profile, bio: e.target.value })}
            className="w-full px-3 py-2 rounded-lg ui-input text-[14px] resize-none"
          />
        </div>
      </div>

      {/* 02 Background */}
      <div className="ui-panel rounded-xl p-5 sm:p-6 space-y-5">
        <CardStepHeader number="02" category="Latar belakang" />

        {/* Mode segmented control */}
        <div className="inline-flex p-1 rounded-lg bg-[#07080d] border border-[rgba(238,240,245,0.08)] gap-1">
          {[
            { id: 'aurora', label: 'Tema' },
            { id: 'image', label: 'Gambar' },
            { id: 'solid', label: 'Solid' },
          ].map((mode) => (
            <button
              key={mode.id}
              type="button"
              onClick={() => setAppearance({ ...appearance, bgMode: mode.id })}
              className={`h-8 px-4 rounded-md text-[13px] font-medium transition-colors ${
                appearance.bgMode === mode.id
                  ? 'bg-[#1a1e28] text-[#eef0f5]'
                  : 'text-[#7a8296] hover:text-[#eef0f5]'
              }`}
            >
              {mode.label}
            </button>
          ))}
        </div>

        {appearance.bgMode === 'aurora' && (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {AURORA_PRESETS.map((preset) => {
              const active = appearance.auroraClass === preset.class;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => selectPreset(preset)}
                  style={{ background: preset.previewGradient }}
                  className={`h-20 rounded-lg p-3 flex flex-col justify-between text-left border transition-colors focus:outline-none focus-visible:ring-1 focus-visible:ring-[#f97316] ${
                    active
                      ? 'border-[#f97316]'
                      : 'border-[rgba(238,240,245,0.12)] hover:border-[rgba(238,240,245,0.28)]'
                  }`}
                >
                  <span
                    style={{ color: preset.textColor }}
                    className="text-[11px] font-mono opacity-75"
                  >
                    {preset.badge || (active ? 'Aktif' : '')}
                  </span>
                  <span
                    style={{ color: preset.textColor }}
                    className="text-[13px] font-medium"
                  >
                    {preset.name}
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {appearance.bgMode === 'image' && (
          <div className="space-y-4">
            <div className="border border-dashed border-[rgba(238,240,245,0.14)] rounded-lg p-6 text-center bg-[#07080d]">
              <label className="h-9 px-4 rounded-lg ui-btn-secondary text-[13px] font-medium cursor-pointer inline-flex items-center gap-2">
                <Upload className="w-4 h-4 text-[#a3a9b8]" strokeWidth={1.5} />
                <span>Pilih gambar latar</span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleBgImageUpload}
                />
              </label>
              <p className="text-[12px] text-[#7a8296] mt-2">
                Format JPG atau PNG
              </p>
            </div>

            {appearance.customImageData && (
              <div className="space-y-2">
                <div className="flex items-center justify-between text-[13px]">
                  <span className="text-[#a3a9b8]">Overlay gelap</span>
                  <span className="font-mono text-[#eef0f5] tabular-nums">
                    {appearance.imageOverlayOpacity ?? 55}%
                  </span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="90"
                  value={appearance.imageOverlayOpacity ?? 55}
                  onChange={(e) =>
                    setAppearance({
                      ...appearance,
                      imageOverlayOpacity: Number(e.target.value),
                    })
                  }
                  className="w-full accent-[#f97316]"
                />
              </div>
            )}
          </div>
        )}

        {appearance.bgMode === 'solid' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[13px] text-[#a3a9b8] mb-1.5">
                Warna latar
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={appearance.solidBgColor || '#0b0d14'}
                  onChange={(e) =>
                    setAppearance({ ...appearance, solidBgColor: e.target.value })
                  }
                  className="w-9 h-9 rounded-lg cursor-pointer border border-[rgba(238,240,245,0.1)] bg-[#07080d]"
                />
                <input
                  type="text"
                  value={appearance.solidBgColor || '#0b0d14'}
                  onChange={(e) =>
                    setAppearance({ ...appearance, solidBgColor: e.target.value })
                  }
                  className="flex-1 h-9 px-3 rounded-lg ui-input text-[13px] font-mono"
                />
              </div>
            </div>
            <div>
              <label className="block text-[13px] text-[#a3a9b8] mb-1.5">
                Warna teks
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={appearance.textColor || '#eef0f5'}
                  onChange={(e) =>
                    setAppearance({ ...appearance, textColor: e.target.value })
                  }
                  className="w-9 h-9 rounded-lg cursor-pointer border border-[rgba(238,240,245,0.1)] bg-[#07080d]"
                />
                <input
                  type="text"
                  value={appearance.textColor || '#eef0f5'}
                  onChange={(e) =>
                    setAppearance({ ...appearance, textColor: e.target.value })
                  }
                  className="flex-1 h-9 px-3 rounded-lg ui-input text-[13px] font-mono"
                />
              </div>
            </div>
          </div>
        )}
      </div>

      {/* 03 Elements & particles */}
      <div className="ui-panel rounded-xl overflow-hidden">
        <div className="p-5 sm:p-6 pb-4">
          <CardStepHeader number="03" category="Elemen halaman publik" />

          <div className="mt-5">
            <div className="text-[13px] text-[#a3a9b8] mb-2">Efek partikel</div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {PARTICLE_PRESETS.map((p) => {
                const active = currentParticle === p.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      setAppearance({ ...appearance, particleEffect: p.id });
                      showToast(`Partikel: ${p.name}`);
                    }}
                    className={`p-3 rounded-lg text-left border transition-colors ${
                      active
                        ? 'bg-[#1a1e28] border-[#f97316]'
                        : 'bg-[#07080d] border-[rgba(238,240,245,0.08)] hover:border-[rgba(238,240,245,0.16)]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[13px] font-medium text-[#eef0f5]">{p.name}</span>
                      <span className="text-[11px] font-mono text-[#7a8296]">{p.tag}</span>
                    </div>
                    <p className="text-[12px] text-[#7a8296] mt-1 leading-snug">{p.desc}</p>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="border-t border-[rgba(238,240,245,0.08)] divide-y divide-[rgba(238,240,245,0.08)]">
          <ToggleRow
            label="Ilustrasi pemandangan"
            description="Tampilkan siluet bulan, gunung, dan pepohonan pada tema latar"
            active={isScenicOn}
            onClick={() =>
              setAppearance({ ...appearance, showScenicLandscape: !isScenicOn })
            }
          />
          <ToggleRow
            label="Maskot interaktif"
            description="Sosok kingfisher tanpa bingkai yang bereaksi terhadap kursor"
            active={isTirakaPetOn}
            onClick={() =>
              setAppearance({ ...appearance, showTirakaPet: !isTirakaPetOn })
            }
          />
          <ToggleRow
            label="Animasi teks peran"
            description="Mengetik bergantian dari daftar peran yang dipisahkan tanda |"
            active={isTypewriterOn}
            onClick={() =>
              setAppearance({ ...appearance, enableTypewriter: !isTypewriterOn })
            }
          />
          <ToggleRow
            label="Sudut tombol tautan"
            description="Pilih bentuk rounded standar atau pill melingkar penuh"
            active={isPillGhost}
            activeText="Pill"
            inactiveText="Rounded"
            onClick={() =>
              setAppearance({
                ...appearance,
                buttonStyle: isPillGhost ? 'glass' : 'pill-ghost',
              })
            }
          />
          <ToggleRow
            label="Sub-label nama"
            description="Tampilkan bayangan teks mono tipis di bawah nama utama"
            active={isKineticOn}
            onClick={() =>
              setAppearance({ ...appearance, enableKineticHeader: !isKineticOn })
            }
          />
        </div>
      </div>
    </section>
  );
}
