import React, { useState } from 'react';
import {
  Plus,
  GripVertical,
  Trash2,
  ArrowUp,
  ArrowDown,
} from 'lucide-react';
import SocialIcon from './SocialIcon';
import { autoDetectIcon, compressImageFile } from '../data/defaultState';

export default function LinksEditor({ links, setLinks, showToast }) {
  const [showAddForm, setShowAddForm] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newUrl, setNewUrl] = useState('');
  const [draggedIndex, setDraggedIndex] = useState(null);

  const handleAddNew = (e) => {
    e.preventDefault();
    if (!newTitle.trim() || !newUrl.trim()) {
      showToast('Harap isi judul dan URL tujuan');
      return;
    }

    let cleanUrl = newUrl.trim();
    if (!/^https?:\/\//i.test(cleanUrl)) {
      cleanUrl = 'https://' + cleanUrl;
    }

    const detected = autoDetectIcon(cleanUrl);

    const newLinkItem = {
      id: 'lnk-' + Date.now(),
      title: newTitle.trim(),
      url: cleanUrl,
      iconType: detected ? 'preset' : null,
      iconValue: detected || 'globe',
      enabled: true,
      clicks: 0,
    };

    setLinks([newLinkItem, ...links]);
    setNewTitle('');
    setNewUrl('');
    setShowAddForm(false);
    showToast('Tautan ditambahkan');
  };

  const handleCustomLogoUpload = (e, index) => {
    const file = e.target.files[0];
    if (!file) return;

    compressImageFile(file, 160, 0.85, (base64) => {
      const updated = [...links];
      updated[index] = {
        ...updated[index],
        iconType: 'custom',
        iconValue: base64,
      };
      setLinks(updated);
      showToast('Logo tautan diperbarui');
    });
    e.target.value = '';
  };

  const updateLink = (index, field, value) => {
    const updated = [...links];
    updated[index] = { ...updated[index], [field]: value };
    setLinks(updated);
  };

  const deleteLink = (index) => {
    const updated = links.filter((_, i) => i !== index);
    setLinks(updated);
    showToast('Tautan dihapus');
  };

  const moveLink = (fromIndex, toIndex) => {
    if (toIndex < 0 || toIndex >= links.length) return;
    const updated = [...links];
    const [moved] = updated.splice(fromIndex, 1);
    updated.splice(toIndex, 0, moved);
    setLinks(updated);
  };

  const onDragStart = (e, index) => {
    setDraggedIndex(index);
    e.dataTransfer.effectAllowed = 'move';
  };

  const onDragOver = (e) => {
    e.preventDefault();
  };

  const onDrop = (e, targetIndex) => {
    e.preventDefault();
    if (draggedIndex === null || draggedIndex === targetIndex) return;
    moveLink(draggedIndex, targetIndex);
    setDraggedIndex(null);
  };

  const activeCount = links.filter((l) => l.enabled !== false).length;

  return (
    <section className="space-y-6">
      {/* Page header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-[28px] leading-[1.15] font-medium tracking-[-0.02em] text-[#eef0f5]">
            Tautan
          </h1>
          <p className="text-[14px] text-[#a3a9b8] mt-1">
            Atur urutan dengan drag, klik ikon untuk mengganti logo
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowAddForm(!showAddForm)}
          className="h-9 px-4 rounded-lg ui-btn-primary text-[13px] font-medium flex items-center gap-2 self-start sm:self-auto shrink-0"
        >
          <Plus className="w-4 h-4" strokeWidth={1.5} />
          <span>Tambah tautan</span>
        </button>
      </div>

      {/* Add form */}
      {showAddForm && (
        <form
          onSubmit={handleAddNew}
          className="ui-panel rounded-xl p-5 space-y-4 enter-rise"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[13px] text-[#a3a9b8] mb-1.5">
                Judul
              </label>
              <input
                type="text"
                placeholder="Portofolio GitHub"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                className="w-full h-9 px-3 rounded-lg ui-input text-[14px]"
                autoFocus
              />
            </div>
            <div>
              <label className="block text-[13px] text-[#a3a9b8] mb-1.5">
                URL tujuan
              </label>
              <input
                type="text"
                placeholder="https://github.com/username"
                value={newUrl}
                onChange={(e) => setNewUrl(e.target.value)}
                className="w-full h-9 px-3 rounded-lg ui-input text-[13px] font-mono"
              />
            </div>
          </div>
          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="h-8 px-3 rounded-lg ui-btn-secondary text-[13px] font-medium"
            >
              Batal
            </button>
            <button
              type="submit"
              className="h-8 px-4 rounded-lg ui-btn-primary text-[13px] font-medium"
            >
              Simpan
            </button>
          </div>
        </form>
      )}

      {/* List panel */}
      <div className="ui-panel rounded-xl overflow-hidden">
        <div className="px-5 py-3 border-b border-[rgba(238,240,245,0.08)] flex items-center justify-between text-[12px] text-[#7a8296]">
          <span>Daftar tautan</span>
          <span className="font-mono tabular-nums">
            {activeCount} aktif dari {links.length}
          </span>
        </div>

        <div className="divide-y divide-[rgba(238,240,245,0.08)]">
          {links.length === 0 ? (
            <div className="py-12 px-5 text-center text-[13px] text-[#7a8296]">
              Belum ada tautan. Klik Tambah tautan untuk memulai
            </div>
          ) : (
            links.map((item, idx) => (
              <div
                key={item.id || idx}
                draggable
                onDragStart={(e) => onDragStart(e, idx)}
                onDragOver={onDragOver}
                onDrop={(e) => onDrop(e, idx)}
                className={`px-4 py-3 flex items-center gap-3 transition-colors hover:bg-[#1a1e28]/60 ${
                  draggedIndex === idx ? 'opacity-40 bg-[#1a1e28]' : ''
                }`}
              >
                {/* Drag handle & mobile move */}
                <div className="flex flex-col items-center text-[#7a8296] shrink-0">
                  <span
                    className="cursor-grab hover:text-[#eef0f5] transition-colors p-0.5"
                    title="Geser urutan"
                  >
                    <GripVertical className="w-4 h-4" strokeWidth={1.5} />
                  </span>
                  <div className="flex sm:hidden gap-1 mt-1">
                    <button
                      type="button"
                      onClick={() => moveLink(idx, idx - 1)}
                      disabled={idx === 0}
                      aria-label="Naikkan"
                      className="disabled:opacity-20 hover:text-[#eef0f5]"
                    >
                      <ArrowUp className="w-3.5 h-3.5" strokeWidth={1.5} />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveLink(idx, idx + 1)}
                      disabled={idx === links.length - 1}
                      aria-label="Turunkan"
                      className="disabled:opacity-20 hover:text-[#eef0f5]"
                    >
                      <ArrowDown className="w-3.5 h-3.5" strokeWidth={1.5} />
                    </button>
                  </div>
                </div>

                {/* Icon upload */}
                <label
                  className="w-9 h-9 rounded-lg bg-[#07080d] border border-[rgba(238,240,245,0.08)] hover:border-[rgba(238,240,245,0.2)] flex items-center justify-center cursor-pointer overflow-hidden shrink-0 transition-colors text-[#a3a9b8]"
                  title="Ganti ikon"
                >
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => handleCustomLogoUpload(e, idx)}
                  />
                  <SocialIcon
                    type={item.iconType}
                    value={item.iconValue}
                    className="w-4 h-4"
                  />
                </label>

                {/* Inputs */}
                <div className="flex-1 min-w-0">
                  <input
                    type="text"
                    value={item.title}
                    onChange={(e) => updateLink(idx, 'title', e.target.value)}
                    placeholder="Judul tautan"
                    className="w-full text-[14px] font-medium text-[#eef0f5] bg-transparent rounded px-1.5 -ml-1.5 py-0.5 focus:outline-none focus:bg-[#07080d] focus:ring-1 focus:ring-[#f97316]"
                  />
                  <input
                    type="url"
                    value={item.url}
                    onChange={(e) => {
                      const newUrl = e.target.value;
                      const detected = autoDetectIcon(newUrl);
                      const updated = [...links];
                      updated[idx] = {
                        ...updated[idx],
                        url: newUrl,
                        iconType:
                          detected && item.iconType !== 'custom'
                            ? 'preset'
                            : item.iconType,
                        iconValue:
                          detected && item.iconType !== 'custom'
                            ? detected
                            : item.iconValue,
                      };
                      setLinks(updated);
                    }}
                    placeholder="https://..."
                    className="w-full text-[12px] font-mono text-[#7a8296] bg-transparent rounded px-1.5 -ml-1.5 py-0.5 focus:outline-none focus:bg-[#07080d] focus:text-[#a3a9b8] focus:ring-1 focus:ring-[#f97316]"
                  />
                </div>

                {/* Clicks & actions */}
                <div className="flex items-center gap-2 shrink-0">
                  <span className="hidden sm:inline-block text-[12px] font-mono text-[#7a8296] tabular-nums w-16 text-right">
                    {item.clicks || 0} klik
                  </span>

                  <button
                    type="button"
                    onClick={() => updateLink(idx, 'enabled', !item.enabled)}
                    aria-label={item.enabled ? 'Nonaktifkan tautan' : 'Aktifkan tautan'}
                    className={`h-7 px-2.5 rounded-md text-[12px] font-medium border transition-colors ${
                      item.enabled
                        ? 'bg-[#4cc38a]/10 text-[#4cc38a] border-[#4cc38a]/25'
                        : 'bg-[#07080d] text-[#7a8296] border-[rgba(238,240,245,0.08)]'
                    }`}
                  >
                    {item.enabled ? 'Aktif' : 'Nonaktif'}
                  </button>

                  <button
                    type="button"
                    onClick={() => deleteLink(idx)}
                    aria-label="Hapus tautan"
                    className="h-7 w-7 rounded-md flex items-center justify-center text-[#7a8296] hover:text-[#e5484d] hover:bg-[#e5484d]/10 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" strokeWidth={1.5} />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </section>
  );
}
