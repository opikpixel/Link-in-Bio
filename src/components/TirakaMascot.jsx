import React, { useState, useEffect, useRef } from 'react';
import tirakaKingfisher from '../assets/tiraka-kingfisher.png';

const TIRAKA_MESSAGES = [
  'Halo, aku Tiraka si Tactical Kingfisher! Selamat datang di profil Lutfi ⚡',
  'Map the chaos, strike with clarity. 🎯',
  'Pilih tautan di atas — aku siap menukik 45° ke tujuanmu! 🚀',
  'Terima kasih sudah mampir & menyapaku! Semoga harimu presisi ✨',
  'Radar Tiraka aktif! Semua tautan siap dieksekusi dengan akurasi mutlak 🔷',
];

/**
 * INTERACTIVE TIRAKA THE TACTICAL KINGFISHER
 * Maskot / Virtual Pet interaktif di tampilan publik:
 * - Badan Tiraka condong (tilt 3D) mengikuti arah kursor/sentuhan
 * - Melayang halus (hover idle) & menukik 45° saat diklik/disapa
 * - Memunculkan balon sapaan interaktif & percikan energi Ember/Cyan
 */
export default function TirakaMascot({ compact = false, customName = 'Lutfi' }) {
  const birdRef = useRef(null);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [isDiving, setIsDiving] = useState(false);
  const [msgIndex, setMsgIndex] = useState(0);
  const [showBubble, setShowBubble] = useState(false);
  const [petCount, setPetCount] = useState(0);

  // Tilt 3D mengikuti posisi kursor / sentuhan
  useEffect(() => {
    const handleMove = (clientX, clientY) => {
      if (!birdRef.current) return;
      const rect = birdRef.current.getBoundingClientRect();
      const dx = clientX - (rect.left + rect.width / 2);
      const dy = clientY - (rect.top + rect.height / 2);
      const clamp = (v) => Math.max(-1, Math.min(1, v));
      setTilt({
        x: clamp(dx / 260), // -1..1 horizontal
        y: clamp(dy / 260), // -1..1 vertikal
      });
    };
    const onMouse = (e) => handleMove(e.clientX, e.clientY);
    const onTouch = (e) => {
      const t = e.touches?.[0];
      if (t) handleMove(t.clientX, t.clientY);
    };

    window.addEventListener('mousemove', onMouse);
    window.addEventListener('touchmove', onTouch, { passive: true });
    return () => {
      window.removeEventListener('mousemove', onMouse);
      window.removeEventListener('touchmove', onTouch);
    };
  }, []);

  // Sapaan awal singkat saat halaman dimuat
  useEffect(() => {
    if (compact) return;
    const initTimer = setTimeout(() => setShowBubble(true), 1200);
    const hideTimer = setTimeout(() => setShowBubble(false), 6500);
    return () => {
      clearTimeout(initTimer);
      clearTimeout(hideTimer);
    };
  }, [compact]);

  const handleInteract = () => {
    setIsDiving(true);
    setPetCount((prev) => prev + 1);
    setShowBubble(true);
    setMsgIndex((prev) => (prev + 1) % TIRAKA_MESSAGES.length);
    setTimeout(() => setIsDiving(false), 700);
  };

  const currentMessage = TIRAKA_MESSAGES[msgIndex].replaceAll('Lutfi', customName || 'Lutfi');

  const birdTransform = isDiving
    ? 'perspective(500px) translate(6px, 10px) rotate(-12deg) scale(1.1)'
    : `perspective(500px) rotateY(${tilt.x * 16}deg) rotateX(${-tilt.y * 12}deg) translate(${tilt.x * 4}px, ${tilt.y * 3}px)`;

  return (
    <div
      className={`relative inline-flex flex-col items-center select-none ${
        compact ? 'mt-3' : 'mt-5'
      }`}
    >
      <style>{`
        @keyframes tiraka-float {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-6px); }
        }
        @keyframes tiraka-glow {
          0%, 100% { opacity: 0.55; transform: scale(1); }
          50% { opacity: 0.9; transform: scale(1.08); }
        }
        @keyframes tiraka-spark {
          0% { opacity: 1; transform: translate(0, 0) scale(1); }
          100% { opacity: 0; transform: translate(var(--sx), var(--sy)) scale(0.3); }
        }
      `}</style>

      {/* BALON DIALOG INTERAKTIF (SPEECH BUBBLE) */}
      {showBubble && (
        <div
          onClick={() => setShowBubble(false)}
          className={`mb-2 px-3.5 py-2 rounded-2xl bg-[#0A253D]/90 backdrop-blur-md border border-[#06B6D4]/70 text-white shadow-[0_0_18px_rgba(6,182,212,0.25)] cursor-pointer transition-all animate-bounce ${
            compact ? 'max-w-[220px] text-[10px]' : 'max-w-[260px] text-xs'
          }`}
        >
          <div className="flex items-center justify-between gap-2 mb-0.5">
            <span className="text-[10px] font-mono font-bold text-[#06B6D4] uppercase tracking-wider">
              TIRAKA // TACTICAL KINGFISHER{' '}
              {petCount > 0 ? <span className="text-[#F97316]">• ♥ {petCount}</span> : ''}
            </span>
            <span className="text-[10px] text-slate-400">×</span>
          </div>
          <p className="leading-snug text-[#CBD5E1] font-medium">{currentMessage}</p>
        </div>
      )}

      {/* TOMBOL / KARAKTER TIRAKA THE TACTICAL KINGFISHER */}
      <button
        type="button"
        onClick={handleInteract}
        title="Klik untuk menyapa Tiraka The Tactical Kingfisher!"
        className="group relative flex flex-col items-center focus:outline-none"
      >
        <div
          ref={birdRef}
          className={`relative ${compact ? 'w-20 h-20' : 'w-28 h-28'}`}
          style={{ animation: 'tiraka-float 3.2s ease-in-out infinite' }}
        >
          {/* Ambient Glow Cyan/Azure di belakang Tiraka */}
          <div
            className="absolute -inset-2 rounded-full bg-[radial-gradient(circle,rgba(6,182,212,0.45)_0%,rgba(2,132,199,0.2)_45%,transparent_72%)] blur-md pointer-events-none"
            style={{ animation: 'tiraka-glow 3.2s ease-in-out infinite' }}
          />

          {/* Gambar Maskot */}
          <div
            className="relative w-full h-full rounded-full overflow-hidden border-2 border-[#0284C7]/60 group-hover:border-[#06B6D4] shadow-[0_0_20px_rgba(2,132,199,0.45)] group-hover:shadow-[0_0_28px_rgba(6,182,212,0.7)] transition-[border-color,box-shadow] duration-300"
            style={{
              transform: birdTransform,
              transition: isDiving
                ? 'transform 0.25s cubic-bezier(.3,1.6,.5,1)'
                : 'transform 0.35s ease-out',
            }}
          >
            <img
              src={tirakaKingfisher}
              alt="Tiraka The Tactical Kingfisher"
              draggable={false}
              className="w-full h-full object-cover scale-110 group-hover:scale-[1.18] transition-transform duration-500"
            />
          </div>

          {/* Percikan energi Ember & Cyan saat disapa */}
          {isDiving && (
            <div className="absolute inset-0 pointer-events-none">
              {[
                { sx: '-34px', sy: '-30px', c: '#F97316' },
                { sx: '36px', sy: '-26px', c: '#06B6D4' },
                { sx: '-38px', sy: '18px', c: '#06B6D4' },
                { sx: '34px', sy: '26px', c: '#F97316' },
                { sx: '0px', sy: '-44px', c: '#F97316' },
                { sx: '4px', sy: '42px', c: '#0284C7' },
              ].map((s, i) => (
                <span
                  key={i}
                  className="absolute left-1/2 top-1/2 w-1.5 h-1.5 -ml-[3px] -mt-[3px] rotate-45"
                  style={{
                    background: s.c,
                    boxShadow: `0 0 8px ${s.c}`,
                    '--sx': s.sx,
                    '--sy': s.sy,
                    animation: 'tiraka-spark 0.65s ease-out forwards',
                  }}
                />
              ))}
            </div>
          )}
        </div>

        {/* Label Interaktif Kecil */}
        <span className="mt-2 px-2.5 py-0.5 rounded-full bg-[#0A253D]/90 border border-[#0284C7]/40 group-hover:border-[#F97316] text-[10px] font-mono text-[#CBD5E1] group-hover:text-[#F97316] transition shadow-xs">
          🐦 Tiraka • Klik untuk sapa
        </span>
      </button>
    </div>
  );
}
