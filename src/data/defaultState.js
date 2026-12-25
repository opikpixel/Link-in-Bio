export const AURORA_PRESETS = [
  {
    id: 'aurora-maghrib',
    name: 'Ink Dark',
    class: 'aurora-maghrib',
    textColor: '#eef0f5',
    cardBgColor: '#11141c',
    cardTextColor: '#eef0f5',
    previewGradient: '#0b0d14',
    badge: 'Default',
  },
  {
    id: 'aurora-northern',
    name: 'Pine Night',
    class: 'aurora-northern',
    textColor: '#eef0f5',
    cardBgColor: 'rgba(17, 26, 23, 0.92)',
    cardTextColor: '#eef0f5',
    previewGradient: 'linear-gradient(180deg, #0b0d14 0%, #0d1f1b 100%)',
  },
  {
    id: 'aurora-sunset',
    name: 'Dusk Slate',
    class: 'aurora-sunset',
    textColor: '#eef0f5',
    cardBgColor: 'rgba(26, 20, 24, 0.92)',
    cardTextColor: '#eef0f5',
    previewGradient: 'linear-gradient(180deg, #121017 0%, #1e1318 100%)',
  },
  {
    id: 'aurora-cyber',
    name: 'Deep Navy',
    class: 'aurora-cyber',
    textColor: '#eef0f5',
    cardBgColor: 'rgba(15, 22, 36, 0.92)',
    cardTextColor: '#eef0f5',
    previewGradient: 'linear-gradient(180deg, #0b0d14 0%, #0f1729 100%)',
  },
  {
    id: 'aurora-matcha',
    name: 'Warm Sage',
    class: 'aurora-matcha',
    textColor: '#1f2618',
    cardBgColor: '#ffffff',
    cardTextColor: '#1f2618',
    previewGradient: 'linear-gradient(180deg, #f4f6ee 0%, #e7ece0 100%)',
  },
  {
    id: 'aurora-cotton',
    name: 'Paper Mist',
    class: 'aurora-cotton',
    textColor: '#231f28',
    cardBgColor: '#ffffff',
    cardTextColor: '#231f28',
    previewGradient: 'linear-gradient(180deg, #f7f4f6 0%, #ede8f0 100%)',
  },
];

export const PARTICLE_PRESETS = [
  {
    id: 'none',
    name: 'Tanpa partikel',
    tag: 'Off',
    desc: 'Latar polos tanpa animasi melayang',
  },
  {
    id: 'starfield',
    name: 'Bintang halus',
    tag: 'Stars',
    desc: 'Titik bintang kecil berkecepatan rendah',
  },
  {
    id: 'cyber-fireflies',
    name: 'Kunang-kunang',
    tag: 'Glow',
    desc: 'Partikel amber dan biru langit lembut',
  },
  {
    id: 'neural-matrix',
    name: 'Konstelasi',
    tag: 'Nodes',
    desc: 'Titik konstelasi dengan garis penghubung tipis',
  },
];

export const DEFAULT_STATE = {
  slug: 'lutfi',
  profile: {
    name: 'Lutfi Alhamsyah',
    role: 'IT Project Manager | IT Cloud | Informatics Student',
    bio: 'Membangun aplikasi web, sistem AI, dan berbagi catatan seputar teknologi.',
    avatar: 'https://api.dicebear.com/7.x/notionists/svg?seed=Lutfi',
  },
  appearance: {
    bgMode: 'aurora', // 'aurora' | 'image' | 'solid'
    auroraClass: 'aurora-maghrib',
    showScenicLandscape: false,
    customImageData: '',
    imageOverlayOpacity: 55,
    imageBlurPx: 0,
    solidBgColor: '#0b0d14',
    textColor: '#eef0f5',
    cardBgColor: '#11141c',
    cardTextColor: '#eef0f5',
    buttonStyle: 'glass', // 'glass' (rounded-lg) | 'pill-ghost' (rounded-full)
    particleEffect: 'none', // 'none' | 'starfield' | 'cyber-fireflies' | 'neural-matrix'
    enableTypewriter: true,
    enableKineticHeader: false,
    showTirakaPet: true,
  },
  links: [
    {
      id: 'lnk-1',
      title: 'Portofolio GitHub',
      url: 'https://github.com/lutfi',
      iconType: 'preset',
      iconValue: 'github',
      enabled: true,
      clicks: 42,
    },
    {
      id: 'lnk-2',
      title: 'Follow Instagram',
      url: 'https://instagram.com/lutfi',
      iconType: 'preset',
      iconValue: 'instagram',
      enabled: true,
      clicks: 29,
    },
    {
      id: 'lnk-3',
      title: 'Kanal YouTube Tech',
      url: 'https://youtube.com/@lutfi',
      iconType: 'preset',
      iconValue: 'youtube',
      enabled: true,
      clicks: 18,
    },
    {
      id: 'lnk-4',
      title: 'Hubungi via WhatsApp',
      url: 'https://wa.me/6281234567890',
      iconType: 'preset',
      iconValue: 'whatsapp',
      enabled: true,
      clicks: 35,
    }
  ],
  analytics: {
    totalViews: 145,
  }
};

export function autoDetectIcon(url) {
  if (!url) return null;
  const u = url.toLowerCase();
  if (u.includes('instagram.com')) return 'instagram';
  if (u.includes('tiktok.com')) return 'tiktok';
  if (u.includes('threads.net')) return 'threads';
  if (u.includes('x.com') || u.includes('twitter.com')) return 'x';
  if (u.includes('youtube.com') || u.includes('youtu.be')) return 'youtube';
  if (u.includes('github.com')) return 'github';
  if (u.includes('discord.com') || u.includes('discord.gg')) return 'discord';
  if (u.includes('wa.me') || u.includes('whatsapp.com')) return 'whatsapp';
  if (u.includes('linkedin.com')) return 'linkedin';
  if (u.includes('medium.com')) return 'medium';
  if (u.includes('roblox.com')) return 'roblox';
  return null;
}

export function getSafeUrl(url) {
  if (!url || typeof url !== 'string') return '#';
  const trimmed = url.trim();
  if (!trimmed) return '#';
  if (/^(https?:|mailto:|tel:)/i.test(trimmed)) return trimmed;
  if (trimmed.startsWith('/')) return trimmed;
  return '#';
}

export function getSafeImageUrl(url) {
  if (!url || typeof url !== 'string') return '';
  const trimmed = url.trim();
  if (/^(https?:|data:image\/)/i.test(trimmed)) return trimmed;
  return '';
}

export function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function sanitizeCssColor(value, fallback = '#FFFFFF') {
  if (!value || typeof value !== 'string') return fallback;
  const trimmed = value.trim();
  if (/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/.test(trimmed)) return trimmed;
  if (/^(rgb|rgba|hsl|hsla)\(\s*[\d.,%\s/]+\)$/i.test(trimmed)) return trimmed;
  if (/^[a-zA-Z]+$/.test(trimmed)) return trimmed;
  return fallback;
}

export function compressImageFile(file, maxWidth, quality, cb) {
  const reader = new FileReader();
  reader.onload = (e) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      let w = img.width;
      let h = img.height;
      if (w > maxWidth) {
        h = Math.round((h * maxWidth) / w);
        w = maxWidth;
      }
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0, w, h);
      cb(canvas.toDataURL('image/jpeg', quality));
    };
    img.src = e.target.result;
  };
  reader.readAsDataURL(file);
}
