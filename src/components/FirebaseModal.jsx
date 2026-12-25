import React, { useState, useEffect } from 'react';
import { X, Check, RefreshCw, ShieldCheck, AlertCircle } from 'lucide-react';
import {
  getStoredFirebaseConfig,
  saveStoredFirebaseConfig,
  clearStoredFirebaseConfig,
  setFirebaseDisconnected,
  hasDefaultFirebaseConfig,
} from '../firebase/config';
import { saveBioToCloud } from '../firebase/bioService';
import { getCurrentFirebaseUser } from '../firebase/authService';

export default function FirebaseModal({
  isOpen,
  onClose,
  currentState,
  currentUser,
  showToast,
  onConnected,
  onDisconnected,
  onOpenAuth,
}) {
  const [configText, setConfigText] = useState('');
  const [isConnected, setIsConnected] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (isOpen) {
      const stored = getStoredFirebaseConfig();
      if (stored) {
        setIsConnected(true);
        setConfigText(JSON.stringify(stored, null, 2));
      } else {
        setIsConnected(false);
        setConfigText('');
      }
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSaveConfig = async (e) => {
    e.preventDefault();
    if (!configText.trim()) return;

    try {
      let parsed = null;
      try {
        parsed = JSON.parse(configText);
      } catch (err) {
        const fields = ['apiKey', 'authDomain', 'projectId', 'storageBucket', 'messagingSenderId', 'appId', 'measurementId'];
        const extracted = {};
        for (const f of fields) {
          const regex = new RegExp(`['"]?${f}['"]?\\s*:\\s*['"]([^'"]+)['"]`);
          const m = configText.match(regex);
          if (m) extracted[f] = m[1];
        }
        if (extracted.apiKey && extracted.projectId) {
          parsed = extracted;
        }
      }

      if (!parsed || !parsed.apiKey || !parsed.projectId) {
        throw new Error('Config harus memiliki apiKey dan projectId');
      }

      saveStoredFirebaseConfig(parsed);
      setIsConnected(true);

      if (!getCurrentFirebaseUser()) {
        showToast('Konfigurasi disimpan. Silakan masuk admin untuk sinkronisasi');
        if (onConnected) onConnected();
        return;
      }

      setSaving(true);
      try {
        await saveBioToCloud(currentState, currentState.slug || 'lutfi');
        showToast('Data berhasil disinkronkan ke Firestore');
        if (onConnected) onConnected();
      } catch (cloudErr) {
        console.error(cloudErr);
        showToast('Koneksi tersimpan, periksa Rules Firestore untuk akun admin');
      } finally {
        setSaving(false);
      }
    } catch (err) {
      console.error(err);
      showToast('Format konfigurasi Firebase tidak valid');
    }
  };

  const handleDisconnect = () => {
    clearStoredFirebaseConfig();
    setIsConnected(false);
    setConfigText('');
    if (onDisconnected) onDisconnected();
    showToast('Koneksi Firebase diputuskan');
  };

  const handleUseDefault = () => {
    setFirebaseDisconnected(false);
    const defaultCfg = getStoredFirebaseConfig();
    if (defaultCfg) {
      setIsConnected(true);
      setConfigText(JSON.stringify(defaultCfg, null, 2));
      if (onConnected) onConnected();
      showToast('Terhubung ke konfigurasi default');
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="ui-panel rounded-xl max-w-lg w-full p-6 space-y-5 max-h-[90vh] overflow-y-auto enter-rise">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h3 className="text-[16px] font-medium text-[#eef0f5]">
              Cloud database
            </h3>
            <p className="text-[13px] text-[#7a8296] mt-0.5">
              Konfigurasi sinkronisasi Firebase Firestore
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

        {/* Status */}
        <div className="p-4 rounded-lg bg-[#07080d] border border-[rgba(238,240,245,0.08)] flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <span
              className={`w-2 h-2 rounded-full shrink-0 ${
                isConnected ? 'bg-[#4cc38a]' : 'bg-[#7a8296]'
              }`}
            />
            <div className="min-w-0">
              <p className="text-[13px] font-medium text-[#eef0f5]">
                {isConnected ? 'Terhubung ke Firestore' : 'Tidak terhubung'}
              </p>
              <p className="text-[12px] text-[#7a8296]">
                {isConnected
                  ? 'Siap menyinkronkan data profil'
                  : 'Menggunakan penyimpanan lokal'}
              </p>
            </div>
          </div>

          {isConnected ? (
            <button
              type="button"
              onClick={handleDisconnect}
              className="h-8 px-3 rounded-lg border border-[#e5484d]/30 bg-[#e5484d]/10 hover:bg-[#e5484d]/15 text-[#e5484d] text-[12px] font-medium transition-colors shrink-0"
            >
              Putuskan
            </button>
          ) : hasDefaultFirebaseConfig() ? (
            <button
              type="button"
              onClick={handleUseDefault}
              className="h-8 px-3 rounded-lg ui-btn-secondary text-[12px] font-medium shrink-0"
            >
              Gunakan default
            </button>
          ) : null}
        </div>

        {/* Admin auth status */}
        <div className="px-4 py-3 rounded-lg bg-[#07080d] border border-[rgba(238,240,245,0.08)] flex items-center justify-between gap-3 text-[13px]">
          <div className="flex items-center gap-2.5 min-w-0">
            {currentUser ? (
              <ShieldCheck className="w-4 h-4 text-[#4cc38a] shrink-0" strokeWidth={1.5} />
            ) : (
              <AlertCircle className="w-4 h-4 text-[#7a8296] shrink-0" strokeWidth={1.5} />
            )}
            <span className="text-[#a3a9b8] truncate">
              {currentUser ? currentUser.email : 'Belum masuk sebagai admin'}
            </span>
          </div>
          {!currentUser && onOpenAuth && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenAuth();
              }}
              className="h-7 px-3 rounded-md ui-btn-secondary text-[12px] font-medium shrink-0"
            >
              Masuk
            </button>
          )}
        </div>

        {/* Config JSON */}
        <form onSubmit={handleSaveConfig} className="space-y-4">
          <div>
            <label className="block text-[13px] text-[#a3a9b8] mb-1.5">
              Konfigurasi JSON
            </label>
            <textarea
              rows={7}
              value={configText}
              onChange={(e) => setConfigText(e.target.value)}
              placeholder={`{\n  "apiKey": "AIzaSy...",\n  "authDomain": "projek-anda.firebaseapp.com",\n  "projectId": "projek-anda"\n}`}
              className="w-full p-3 rounded-lg ui-input text-[12px] font-mono resize-none"
            />
          </div>

          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="h-9 px-4 rounded-lg ui-btn-secondary text-[13px] font-medium"
            >
              Tutup
            </button>
            <button
              type="submit"
              disabled={saving}
              className="h-9 px-4 rounded-lg ui-btn-primary text-[13px] font-medium flex items-center gap-2 disabled:opacity-50"
            >
              {saving ? (
                <RefreshCw className="w-3.5 h-3.5 animate-spin" strokeWidth={1.5} />
              ) : (
                <Check className="w-3.5 h-3.5" strokeWidth={1.5} />
              )}
              <span>{saving ? 'Menyimpan' : 'Simpan & sinkron'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
