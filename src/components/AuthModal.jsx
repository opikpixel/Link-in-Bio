import React, { useState } from 'react';
import { X, Lock, Mail, LogOut, Eye, EyeOff, Loader2, ShieldCheck, AlertCircle } from 'lucide-react';
import { loginWithFirebase, logoutFromFirebase } from '../firebase/authService';

export default function AuthModal({ isOpen, onClose, currentUser, showToast }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  if (!isOpen) return null;

  const handleLogin = async (e) => {
    e.preventDefault();
    setErrorMessage('');

    if (!email.trim() || !password.trim()) {
      setErrorMessage('Harap isi email dan kata sandi');
      return;
    }

    setLoading(true);
    try {
      await loginWithFirebase(email.trim(), password);
      showToast?.(`Masuk sebagai ${email.trim()}`);
      setEmail('');
      setPassword('');
      onClose();
    } catch (err) {
      console.error('Login error:', err);
      const code = err.code || '';
      if (code === 'auth/invalid-credential' || code === 'auth/wrong-password' || code === 'auth/user-not-found') {
        setErrorMessage('Email atau kata sandi salah');
      } else if (code === 'auth/invalid-email') {
        setErrorMessage('Format alamat email tidak valid');
      } else if (code === 'auth/too-many-requests') {
        setErrorMessage('Terlalu banyak percobaan. Tunggu beberapa saat');
      } else {
        setErrorMessage(err.message || 'Gagal masuk. Periksa koneksi internet');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await logoutFromFirebase();
      showToast?.('Berhasil keluar dari akun admin');
      onClose();
    } catch (err) {
      console.error('Logout error:', err);
      showToast?.('Gagal keluar');
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="ui-panel rounded-xl max-w-md w-full p-6 space-y-5 enter-rise">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h3 className="text-[16px] font-medium text-[#eef0f5]">
              {currentUser ? 'Akun admin' : 'Masuk admin'}
            </h3>
            <p className="text-[13px] text-[#7a8296] mt-0.5">
              {currentUser
                ? 'Sesi aktif untuk menyimpan perubahan ke cloud'
                : 'Gunakan email dan kata sandi Firebase Auth'}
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

        {currentUser ? (
          <div className="space-y-4">
            <div className="p-4 rounded-lg bg-[#07080d] border border-[rgba(238,240,245,0.08)] flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-[#4cc38a]/10 border border-[#4cc38a]/25 flex items-center justify-center shrink-0">
                <ShieldCheck className="w-4 h-4 text-[#4cc38a]" strokeWidth={1.5} />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-[14px] font-medium text-[#eef0f5] truncate">
                  {currentUser.email}
                </p>
                <p className="text-[12px] font-mono text-[#7a8296] truncate">
                  UID {currentUser.uid.slice(0, 12)}
                </p>
              </div>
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
                type="button"
                onClick={handleLogout}
                className="h-9 px-4 rounded-lg border border-[#e5484d]/30 bg-[#e5484d]/10 hover:bg-[#e5484d]/15 text-[#e5484d] text-[13px] font-medium flex items-center gap-2 transition-colors"
              >
                <LogOut className="w-4 h-4" strokeWidth={1.5} />
                <span>Keluar</span>
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleLogin} className="space-y-4">
            {errorMessage && (
              <div className="p-3 rounded-lg bg-[#e5484d]/10 border border-[#e5484d]/25 text-[#eef0f5] text-[13px] flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-[#e5484d] shrink-0" strokeWidth={1.5} />
                <span>{errorMessage}</span>
              </div>
            )}

            <div className="space-y-3">
              <div>
                <label className="block text-[13px] text-[#a3a9b8] mb-1.5">
                  Email
                </label>
                <div className="relative">
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="nama@email.com"
                    required
                    className="w-full h-9 pl-9 pr-3 rounded-lg ui-input text-[14px]"
                    autoFocus
                  />
                  <Mail className="w-4 h-4 text-[#7a8296] absolute left-3 top-2.5" strokeWidth={1.5} />
                </div>
              </div>

              <div>
                <label className="block text-[13px] text-[#a3a9b8] mb-1.5">
                  Kata sandi
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Kata sandi"
                    required
                    className="w-full h-9 pl-9 pr-10 rounded-lg ui-input text-[14px]"
                  />
                  <Lock className="w-4 h-4 text-[#7a8296] absolute left-3 top-2.5" strokeWidth={1.5} />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? 'Sembunyikan sandi' : 'Lihat sandi'}
                    className="absolute right-2.5 top-2.5 text-[#7a8296] hover:text-[#eef0f5] transition-colors"
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" strokeWidth={1.5} />
                    ) : (
                      <Eye className="w-4 h-4" strokeWidth={1.5} />
                    )}
                  </button>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={onClose}
                className="h-9 px-4 rounded-lg ui-btn-secondary text-[13px] font-medium"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={loading}
                className="h-9 px-4 rounded-lg ui-btn-primary text-[13px] font-medium flex items-center gap-2 disabled:opacity-50"
              >
                {loading && <Loader2 className="w-4 h-4 animate-spin" strokeWidth={1.5} />}
                <span>{loading ? 'Memverifikasi' : 'Masuk'}</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
