import React, { useState } from 'react';
import { X, Download, Copy, Check, Upload } from 'lucide-react';
import { escapeHtml, getSafeUrl, getSafeImageUrl, sanitizeCssColor } from '../data/defaultState';
import { getSocialIconSvgMarkup } from './SocialIcon';

export default function ExportModal({
  isOpen,
  onClose,
  profile,
  appearance,
  links,
  slug,
  fullState,
  onImportConfig,
  showToast,
}) {
  const [copiedPublic, setCopiedPublic] = useState(false);
  const [copiedEditor, setCopiedEditor] = useState(false);

  if (!isOpen) return null;

  const publicUrl = window.location.origin + window.location.pathname;
  const editorUrl = publicUrl + (publicUrl.includes('?') ? '&' : '?') + 'edit=true';

  const handleCopyLink = (url, isPublic) => {
    navigator.clipboard.writeText(url);
    if (isPublic) {
      setCopiedPublic(true);
      setTimeout(() => setCopiedPublic(false), 2000);
    } else {
      setCopiedEditor(true);
      setTimeout(() => setCopiedEditor(false), 2000);
    }
    showToast('Tautan disalin');
  };

  const handleDownloadBackup = () => {
    const dataStr = JSON.stringify(fullState || { profile, appearance, links, slug }, null, 2);
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `opiklink-config-${slug || 'backup'}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast('Cadangan JSON diunduh');
  };

  const handleUploadBackup = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target.result);
        if (onImportConfig) {
          onImportConfig(parsed);
          onClose();
        }
      } catch (err) {
        showToast('Gagal membaca file JSON');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const downloadStandaloneHtml = () => {
    const activeLinks = links.filter((l) => l.enabled !== false);
    const safeName = escapeHtml(profile.name || 'Link in Bio');
    const safeRole = escapeHtml(profile.role || '');
    const safeBio = escapeHtml(profile.bio || '');
    const safeAvatar = escapeHtml(getSafeImageUrl(profile.avatar));
    const safeTextColor = sanitizeCssColor(appearance.textColor, '#eef0f5');
    const safeSolidBg = sanitizeCssColor(appearance.solidBgColor, '#0b0d14');
    const safeCustomBg = getSafeImageUrl(appearance.customImageData).replace(/[<>'"\\()\r\n]/g, (c) =>
      c === '<' ? '\\3c ' : c === '>' ? '\\3e ' : `\\${c}`
    );
    const overlayAlpha = (appearance.imageOverlayOpacity ?? 55) / 100;

    const bgStyle =
      appearance.bgMode === 'image' && safeCustomBg
        ? `background: linear-gradient(rgba(11,13,20,${overlayAlpha}), rgba(11,13,20,${overlayAlpha})), url("${safeCustomBg}"); background-size: cover; background-position: center; background-attachment: fixed;`
        : appearance.bgMode === 'solid'
        ? `background-color: ${safeSolidBg};`
        : `background-color: #0b0d14;`;

    const htmlStr = `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${safeName}</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet">
  <style>
    * { -webkit-tap-highlight-color: transparent; box-sizing: border-box; }
    body {
      font-family: 'Inter', system-ui, sans-serif;
      margin: 0;
      min-height: 100vh;
      color: ${safeTextColor};
      ${bgStyle}
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: space-between;
      padding: 48px 24px 32px;
      -webkit-font-smoothing: antialiased;
    }
    .container {
      width: 100%;
      max-width: 440px;
      text-align: center;
    }
    .avatar {
      width: 80px;
      height: 80px;
      border-radius: 12px;
      object-fit: cover;
      margin-bottom: 16px;
      border: 1px solid rgba(238,240,245,0.1);
      background: #11141c;
    }
    h1 {
      font-size: 24px;
      font-weight: 500;
      margin: 0 0 6px;
      letter-spacing: -0.02em;
    }
    .role {
      font-size: 13px;
      color: #a3a9b8;
      margin: 0 0 12px;
      font-family: 'JetBrains Mono', monospace;
    }
    .bio {
      font-size: 14px;
      color: #a3a9b8;
      margin: 0 auto 32px;
      max-width: 360px;
      line-height: 1.55;
    }
    .links-list {
      display: flex;
      flex-direction: column;
      gap: 8px;
      text-align: left;
    }
    .link-card {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      height: 48px;
      padding: 0 16px;
      border-radius: ${appearance.buttonStyle === 'pill-ghost' ? '9999px' : '10px'};
      background: #11141c;
      color: #eef0f5;
      border: 1px solid rgba(238,240,245,0.08);
      text-decoration: none;
      transition: background-color 150ms cubic-bezier(0.22,1,0.36,1), border-color 150ms cubic-bezier(0.22,1,0.36,1);
    }
    .link-card:hover {
      background: #1a1e28;
      border-color: rgba(238,240,245,0.18);
    }
    .left {
      display: flex;
      align-items: center;
      gap: 12px;
      min-width: 0;
      flex: 1;
    }
    .icon-box {
      width: 20px;
      height: 20px;
      color: #7a8296;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
      overflow: hidden;
      border-radius: 4px;
    }
    .icon-box img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
    .link-title {
      font-weight: 500;
      font-size: 14px;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .arrow {
      color: #7a8296;
      font-size: 14px;
      flex-shrink: 0;
    }
    footer {
      margin-top: 40px;
      font-size: 12px;
      color: #7a8296;
      text-align: center;
    }
  </style>
</head>
<body>
  <div class="container">
    ${safeAvatar ? `<img src="${safeAvatar}" alt="${safeName}" class="avatar">` : ''}
    <h1>${safeName}</h1>
    ${safeRole ? `<p class="role">${safeRole}</p>` : ''}
    ${safeBio ? `<p class="bio">${safeBio}</p>` : ''}
    <div class="links-list">
      ${activeLinks
        .map((l) => {
          const safeHref = escapeHtml(getSafeUrl(l.url));
          const safeTitle = escapeHtml(l.title || '');
          const safeCustomIcon = l.iconType === 'custom' ? escapeHtml(getSafeImageUrl(l.iconValue)) : '';
          const iconMarkup = safeCustomIcon
            ? `<img src="${safeCustomIcon}" alt="">`
            : getSocialIconSvgMarkup(l.iconValue);
          const targetAttr = safeHref === '#' ? '' : ' target="_blank" rel="noopener noreferrer"';
          return `
      <a href="${safeHref}"${targetAttr} class="link-card">
        <div class="left">
          <div class="icon-box">${iconMarkup}</div>
          <div class="link-title">${safeTitle}</div>
        </div>
        <span class="arrow">↗</span>
      </a>`;
        })
        .join('')}
    </div>
  </div>
  <footer>© ${new Date().getFullYear()} ${safeName}</footer>
</body>
</html>`;

    const blob = new Blob([htmlStr], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'index.html';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast('File index.html diunduh');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="ui-panel rounded-xl max-w-lg w-full p-6 space-y-5 max-h-[90vh] overflow-y-auto enter-rise">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h3 className="text-[16px] font-medium text-[#eef0f5]">
              Publikasi dan ekspor
            </h3>
            <p className="text-[13px] text-[#7a8296] mt-0.5">
              Salin tautan atau unduh cadangan konfigurasi
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup"
            className="h-8 w-8 rounded-lg flex items-center justify-center text-[#7a8296] hover:text-[#eef0f5] hover:bg-[#1a1e28] transition-colors"
          >
            <X className="w-4 h-4" strokeWidth={1.5} />
          </button>
        </div>

        <div className="space-y-3">
          <div>
            <label className="block text-[13px] text-[#a3a9b8] mb-1.5">
              Tautan halaman publik
            </label>
            <div className="flex items-center gap-2">
              <input
                type="text"
                readOnly
                value={publicUrl}
                className="flex-1 h-9 px-3 rounded-lg ui-input text-[12px] font-mono text-[#a3a9b8]"
              />
              <button
                type="button"
                onClick={() => handleCopyLink(publicUrl, true)}
                className="h-9 px-3.5 rounded-lg ui-btn-primary text-[13px] font-medium flex items-center gap-1.5 shrink-0"
              >
                {copiedPublic ? (
                  <Check className="w-3.5 h-3.5" strokeWidth={1.5} />
                ) : (
                  <Copy className="w-3.5 h-3.5" strokeWidth={1.5} />
                )}
                <span>{copiedPublic ? 'Tersalin' : 'Salin'}</span>
              </button>
            </div>
          </div>

          <div>
            <label className="block text-[13px] text-[#a3a9b8] mb-1.5">
              Tautan mode editor
            </label>
            <div className="flex items-center gap-2">
              <input
                type="text"
                readOnly
                value={editorUrl}
                className="flex-1 h-9 px-3 rounded-lg ui-input text-[12px] font-mono text-[#a3a9b8]"
              />
              <button
                type="button"
                onClick={() => handleCopyLink(editorUrl, false)}
                className="h-9 px-3.5 rounded-lg ui-btn-secondary text-[13px] font-medium flex items-center gap-1.5 shrink-0"
              >
                {copiedEditor ? (
                  <Check className="w-3.5 h-3.5 text-[#4cc38a]" strokeWidth={1.5} />
                ) : (
                  <Copy className="w-3.5 h-3.5" strokeWidth={1.5} />
                )}
                <span>{copiedEditor ? 'Tersalin' : 'Salin'}</span>
              </button>
            </div>
          </div>
        </div>

        <div className="pt-4 border-t border-[rgba(238,240,245,0.08)] space-y-3">
          <div className="text-[13px] font-medium text-[#eef0f5]">
            Cadangan konfigurasi
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={handleDownloadBackup}
              className="h-9 px-3 rounded-lg ui-btn-secondary text-[13px] font-medium flex items-center justify-center gap-2"
            >
              <Download className="w-4 h-4 text-[#a3a9b8]" strokeWidth={1.5} />
              <span>Unduh JSON</span>
            </button>

            <label className="h-9 px-3 rounded-lg ui-btn-secondary text-[13px] font-medium flex items-center justify-center gap-2 cursor-pointer">
              <Upload className="w-4 h-4 text-[#a3a9b8]" strokeWidth={1.5} />
              <span>Pulihkan JSON</span>
              <input
                type="file"
                accept=".json"
                className="hidden"
                onChange={handleUploadBackup}
              />
            </label>
          </div>
        </div>

        <div className="pt-4 border-t border-[rgba(238,240,245,0.08)] flex items-center justify-between gap-4">
          <div>
            <div className="text-[13px] font-medium text-[#eef0f5]">
              Standalone HTML
            </div>
            <div className="text-[12px] text-[#7a8296]">
              Satu file siap unggah ke hosting statis
            </div>
          </div>
          <button
            type="button"
            onClick={downloadStandaloneHtml}
            className="h-9 px-4 rounded-lg ui-btn-secondary text-[13px] font-medium shrink-0"
          >
            Unduh HTML
          </button>
        </div>
      </div>
    </div>
  );
}
