import React, { useEffect, useRef, useState } from 'react';

export function ParticleEffectLayer({ mode = 'none', compact = false }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    if (!mode || mode === 'none') return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animId;

    const resize = () => {
      const parent = canvas.parentElement;
      if (parent) {
        canvas.width = parent.clientWidth || 360;
        canvas.height = parent.clientHeight || 680;
      }
    };
    resize();
    window.addEventListener('resize', resize);

    const count = compact ? 16 : 30;
    const colors = mode === 'cyber-fireflies' ? ['#f97316', '#38bdf8', '#eef0f5'] : ['#a3a9b8', '#eef0f5'];

    const particles = Array.from({ length: count }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      r: Math.random() * 1.4 + 0.6,
      vx: (Math.random() - 0.5) * (mode === 'starfield' ? 0.08 : 0.25),
      vy: mode === 'cyber-fireflies' ? -(Math.random() * 0.3 + 0.08) : (Math.random() - 0.5) * 0.25,
      color: colors[Math.floor(Math.random() * colors.length)],
      alpha: Math.random() * 0.45 + 0.15,
      pulse: Math.random() * 0.01 + 0.004,
    }));

    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.alpha += p.pulse;
        if (p.alpha > 0.65 || p.alpha < 0.1) p.pulse = -p.pulse;

        if (p.x < 0) p.x = canvas.width;
        if (p.x > canvas.width) p.x = 0;
        if (p.y < 0) p.y = canvas.height;
        if (p.y > canvas.height) p.y = 0;

        ctx.save();
        ctx.globalAlpha = Math.max(0.08, Math.min(0.65, p.alpha));
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        if (mode === 'neural-matrix') {
          for (let j = i + 1; j < particles.length; j++) {
            const p2 = particles[j];
            const dx = p.x - p2.x;
            const dy = p.y - p2.y;
            const dist = Math.sqrt(dx * dx + dy * dy);
            const maxDist = compact ? 56 : 84;
            if (dist < maxDist) {
              ctx.save();
              ctx.strokeStyle = '#a3a9b8';
              ctx.globalAlpha = (1 - dist / maxDist) * 0.12;
              ctx.lineWidth = 0.6;
              ctx.beginPath();
              ctx.moveTo(p.x, p.y);
              ctx.lineTo(p2.x, p2.y);
              ctx.stroke();
              ctx.restore();
            }
          }
        }
      }

      animId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
    };
  }, [mode, compact]);

  if (!mode || mode === 'none') return null;

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full pointer-events-none z-0"
    />
  );
}

export function TypewriterRole({ roleText = '', enabled = true, className = '' }) {
  const [displayText, setDisplayText] = useState('');
  const [roleIndex, setRoleIndex] = useState(0);
  const [isDeleting, setIsDeleting] = useState(false);

  const roles = React.useMemo(() => {
    if (!roleText || !roleText.trim()) {
      return ['IT Project Manager', 'IT Cloud', 'Informatics Student'];
    }
    if (roleText.includes('|')) {
      return roleText.split('|').map((s) => s.trim()).filter(Boolean);
    }
    if (roleText.includes(',')) {
      return roleText.split(',').map((s) => s.trim()).filter(Boolean);
    }
    return [roleText.trim()];
  }, [roleText]);

  useEffect(() => {
    setDisplayText('');
    setRoleIndex(0);
    setIsDeleting(false);
  }, [roleText]);

  useEffect(() => {
    if (!enabled) return;

    const currentFullText = roles[roleIndex % roles.length] || '';
    const typeSpeed = isDeleting ? 35 : 70;
    let isCancelled = false;
    let pauseTimer;

    const timer = setTimeout(() => {
      if (isCancelled) return;
      if (!isDeleting) {
        const next = currentFullText.slice(0, displayText.length + 1);
        setDisplayText(next);
        if (next === currentFullText) {
          pauseTimer = setTimeout(() => {
            if (!isCancelled) setIsDeleting(true);
          }, roles.length > 1 ? 1800 : 3500);
        }
      } else {
        const next = currentFullText.slice(0, displayText.length - 1);
        setDisplayText(next);
        if (next === '') {
          setIsDeleting(false);
          setRoleIndex((prev) => (prev + 1) % roles.length);
        }
      }
    }, typeSpeed);

    return () => {
      isCancelled = true;
      clearTimeout(timer);
      clearTimeout(pauseTimer);
    };
  }, [displayText, isDeleting, roleIndex, roles, enabled]);

  if (!enabled) {
    return <p className={className}>{roleText}</p>;
  }

  return (
    <p className={`inline-flex items-center justify-center font-mono ${className}`}>
      <span>{displayText}</span>
      <span className="typewriter-cursor" aria-hidden="true" />
    </p>
  );
}

export function KineticHeader({ text, enabled = false, size = 'md' }) {
  const sizeClass =
    size === 'sm'
      ? 'text-[18px] leading-[1.2] font-medium tracking-[-0.01em]'
      : 'text-[22px] sm:text-[24px] leading-[1.2] font-medium tracking-[-0.02em]';

  if (!enabled) {
    return <h1 className={sizeClass}>{text}</h1>;
  }

  return (
    <div className="relative inline-flex flex-col items-center justify-center select-none">
      <h1 className={`${sizeClass} relative z-10`}>{text}</h1>
      <span
        aria-hidden="true"
        className="text-[12px] font-mono text-[#7a8296] mt-0.5 tracking-normal"
      >
        {text}
      </span>
    </div>
  );
}

export function SectionPillTag({ code = '01', label = 'Section' }) {
  return (
    <span className="inline-flex items-center gap-2 text-[12px] font-mono text-[#7a8296] tabular-nums">
      <span className="w-1.5 h-1.5 rounded-full bg-[#f97316]" aria-hidden="true" />
      <span>{code}</span>
      <span className="text-[#eef0f5]/20">/</span>
      <span className="font-sans text-[#a3a9b8]">{label}</span>
    </span>
  );
}

export function CardStepHeader({ number = '01', category = 'Module', status = '' }) {
  return (
    <div className="flex items-center justify-between gap-2 pb-4 border-b border-[rgba(238,240,245,0.08)]">
      <div className="flex items-center gap-2.5">
        <span className="text-[12px] font-mono text-[#7a8296] tabular-nums">
          {number}
        </span>
        <span className="text-[14px] font-medium text-[#eef0f5]">
          {category}
        </span>
      </div>
      {status && (
        <span className="text-[12px] font-mono text-[#7a8296]">
          {status}
        </span>
      )}
    </div>
  );
}
