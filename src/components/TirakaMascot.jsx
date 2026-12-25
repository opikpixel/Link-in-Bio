import React, { useState, useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import tirakaKingfisher from '../assets/tiraka-kingfisher.png';

const TIRAKA_MESSAGES = [
  'Selamat datang di profil Lutfi',
  'Pilih salah satu tautan di atas untuk terhubung',
  'Terima kasih sudah mampir',
];

export default function TirakaMascot({ compact = false, customName = 'Lutfi' }) {
  const birdRef = useRef(null);
  const diveTimerRef = useRef(null);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [isDiving, setIsDiving] = useState(false);
  const [msgIndex, setMsgIndex] = useState(0);
  const [showBubble, setShowBubble] = useState(false);

  // Subtle pointer tilt following cursor/touch
  useEffect(() => {
    const handleMove = (clientX, clientY) => {
      if (!birdRef.current) return;
      const rect = birdRef.current.getBoundingClientRect();
      const dx = clientX - (rect.left + rect.width / 2);
      const dy = clientY - (rect.top + rect.height / 2);
      const clamp = (v) => Math.max(-1, Math.min(1, v));
      setTilt({
        x: clamp(dx / 280),
        y: clamp(dy / 280),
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

  useEffect(() => {
    return () => {
      if (diveTimerRef.current) clearTimeout(diveTimerRef.current);
    };
  }, []);

  const handleInteract = () => {
    setIsDiving(true);
    setShowBubble(true);
    setMsgIndex((prev) => (prev + 1) % TIRAKA_MESSAGES.length);
    if (diveTimerRef.current) clearTimeout(diveTimerRef.current);
    diveTimerRef.current = setTimeout(() => setIsDiving(false), 320);
  };

  const currentMessage = TIRAKA_MESSAGES[msgIndex].replaceAll('Lutfi', customName || 'Lutfi');

  const birdTransform = isDiving
    ? 'perspective(500px) translateY(4px) rotate(-6deg) scale(0.98)'
    : `perspective(500px) rotateY(${tilt.x * 12}deg) rotateX(${-tilt.y * 8}deg)`;

  return (
    <div
      className={`relative inline-flex flex-col items-center select-none ${
        compact ? 'mt-4' : 'mt-6'
      }`}
    >
      {showBubble && (
        <div
          className={`mb-2 flex items-center gap-2 rounded-lg bg-[#11141c] border border-[rgba(238,240,245,0.1)] text-[#eef0f5] px-3 py-2 ${
            compact ? 'max-w-[220px] text-[12px]' : 'max-w-[280px] text-[13px]'
          }`}
        >
          <p className="leading-snug text-[#a3a9b8] font-normal">{currentMessage}</p>
          <button
            type="button"
            onClick={() => setShowBubble(false)}
            aria-label="Tutup pesan"
            className="text-[#7a8296] hover:text-[#eef0f5] transition-colors shrink-0 p-0.5 rounded focus:outline-none focus-visible:ring-1 focus-visible:ring-[#f97316]"
          >
            <X className="w-3.5 h-3.5" strokeWidth={1.5} />
          </button>
        </div>
      )}

      <button
        type="button"
        onClick={handleInteract}
        aria-label="Sapa"
        className="group relative flex flex-col items-center focus:outline-none focus-visible:ring-1 focus-visible:ring-[#f97316] rounded-lg"
      >
        <div
          ref={birdRef}
          className={`relative flex items-center justify-center ${
            compact ? 'w-20 h-20' : 'w-32 h-32'
          }`}
          style={{
            transform: birdTransform,
            transition: 'transform 220ms cubic-bezier(0.22, 1, 0.36, 1)',
          }}
        >
          <img
            src={tirakaKingfisher}
            alt=""
            draggable={false}
            className="w-full h-full object-contain pointer-events-none"
          />
        </div>
      </button>
    </div>
  );
}
