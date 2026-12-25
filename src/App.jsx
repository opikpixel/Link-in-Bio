import React, { useState, useEffect, useRef, useMemo } from 'react';
import { DEFAULT_STATE } from './data/defaultState';
import Navbar from './components/Navbar';
import LinksEditor from './components/LinksEditor';
import AppearanceEditor from './components/AppearanceEditor';
import AnalyticsView from './components/AnalyticsView';
import PhonePreview from './components/PhonePreview';
import PublicBioPage from './components/PublicBioPage';
import MaghribLandscapeWallpaper from './components/MaghribLandscapeWallpaper';
import AuthModal from './components/AuthModal';
import ExportModal from './components/ExportModal';
import FirebaseModal from './components/FirebaseModal';
import Toast from './components/Toast';
import { Lock } from 'lucide-react';
import { isFirebaseConfigured } from './firebase/config';
import {
  saveBioToCloud,
  subscribeBioFromCloud,
  subscribeAnalyticsFromCloud,
  recordPublicView,
  recordPublicClick,
  resetCloudAnalytics,
  resetAnalyticsWriteStatus,
} from './firebase/bioService';
import { subscribeFirebaseUser } from './firebase/authService';

function getStorageKey(email) {
  return email
    ? `opiklink_state_${email.toLowerCase().trim()}`
    : 'opiklink_state_guest';
}

function readLocalState(key) {
  const saved = localStorage.getItem(key);
  if (saved) {
    try {
      return JSON.parse(saved);
    } catch (e) {
      console.error('Failed to parse saved state', e);
    }
  }
  return null;
}

export default function App() {
  const [currentUser, setCurrentUser] = useState(null);
  const [userEmail, setUserEmail] = useState(() => {
    return localStorage.getItem('opiklink_active_user') || '';
  });

  const [state, setState] = useState(() => {
    const initialEmail = localStorage.getItem('opiklink_active_user') || '';
    return readLocalState(getStorageKey(initialEmail)) || JSON.parse(JSON.stringify(DEFAULT_STATE));
  });

  const [cloudAnalytics, setCloudAnalytics] = useState({ totalViews: 0, clicks: {} });
  const [activeTab, setActiveTab] = useState('links');
  const [viewMode, setViewMode] = useState(() => {
    const params = new URLSearchParams(window.location.search);
    const hash = window.location.hash;
    if (
      params.get('edit') === 'true' ||
      params.get('mode') === 'editor' ||
      hash === '#edit' ||
      hash === '#editor'
    ) {
      return 'editor';
    }
    return 'preview';
  });

  const [toastMessage, setToastMessage] = useState('');
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [isExportOpen, setIsExportOpen] = useState(false);
  const [isFirebaseOpen, setIsFirebaseOpen] = useState(false);
  const [isCloudConnected, setIsCloudConnected] = useState(() => isFirebaseConfigured());
  const [firebaseRevision, setFirebaseRevision] = useState(0);

  const isInitialCloudSyncDone = useRef(false);
  const skipNextCloudSaveRef = useRef(false);
  const loadedStorageKeyRef = useRef(getStorageKey(userEmail));
  const toastTimerRef = useRef(null);

  // Bersihkan timer toast saat unmount
  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  // Listener status login Firebase Auth
  useEffect(() => {
    if (!isCloudConnected) {
      setCurrentUser(null);
      const guestKey = getStorageKey('');
      if (guestKey !== loadedStorageKeyRef.current) {
        if (!isInitialCloudSyncDone.current) {
          const savedGuest = readLocalState(guestKey);
          if (savedGuest) setState(savedGuest);
        }
        loadedStorageKeyRef.current = guestKey;
      }
      setUserEmail('');
      localStorage.removeItem('opiklink_active_user');
      return;
    }

    const unsubscribeAuth = subscribeFirebaseUser((user) => {
      const nextEmail = user?.email || '';
      const nextKey = getStorageKey(nextEmail);

      // Cegah auto-save menimpa data akun baru dengan state akun sebelumnya
      if (nextKey !== loadedStorageKeyRef.current) {
        if (!isInitialCloudSyncDone.current) {
          const savedNext = readLocalState(nextKey);
          if (savedNext) {
            setState(savedNext);
          }
        }
        loadedStorageKeyRef.current = nextKey;
      }

      setCurrentUser(user);
      setUserEmail(nextEmail);
      if (user) {
        localStorage.setItem('opiklink_active_user', nextEmail);
      } else {
        localStorage.removeItem('opiklink_active_user');
      }
    });

    return () => unsubscribeAuth();
  }, [isCloudConnected, firebaseRevision]);

  // Ambil data bio & analitik dari Firebase Firestore
  useEffect(() => {
    if (!isCloudConnected || !isFirebaseConfigured()) {
      setCloudAnalytics({ totalViews: 0, clicks: {} });
      return;
    }

    const slug = state.slug || 'lutfi';
    const unsubscribeCloud = subscribeBioFromCloud(slug, (cloudData) => {
      if (cloudData && cloudData.profile && cloudData.links) {
        skipNextCloudSaveRef.current = true;
        setState((prev) => ({
          ...prev,
          ...cloudData,
          appearance: {
            ...DEFAULT_STATE.appearance,
            ...(prev.appearance || {}),
            ...(cloudData.appearance || {}),
          },
        }));
        isInitialCloudSyncDone.current = true;
      }
    });

    const unsubscribeAnalytics = subscribeAnalyticsFromCloud(slug, (stats) => {
      setCloudAnalytics(stats);
    });

    return () => {
      unsubscribeCloud();
      unsubscribeAnalytics();
    };
  }, [state.slug, isCloudConnected, firebaseRevision]);

  // Sinkronkan editan ke Cloud Firestore secara otomatis (Debounced 1.5s)
  useEffect(() => {
    if (!isCloudConnected || !isFirebaseConfigured() || !isInitialCloudSyncDone.current) return;
    if (!currentUser) return;

    if (skipNextCloudSaveRef.current) {
      skipNextCloudSaveRef.current = false;
      return;
    }

    const timer = setTimeout(() => {
      saveBioToCloud(state, state.slug || 'lutfi')
        .then(() => {
          console.log('Perubahan berhasil diunggah otomatis ke Cloud Firestore');
        })
        .catch((err) => {
          console.error('Gagal auto-save ke cloud:', err);
        });
    }, 1500);

    return () => clearTimeout(timer);
  }, [state, currentUser, isCloudConnected]);

  // Auto-save to localStorage (hanya jika key sesuai dengan state yang sudah dimuat)
  useEffect(() => {
    const key = getStorageKey(userEmail);
    if (key !== loadedStorageKeyRef.current) return;
    localStorage.setItem(key, JSON.stringify(state));
  }, [state, userEmail]);

  // Track page view once per session saat halaman publik dibuka
  useEffect(() => {
    if (viewMode !== 'preview') return;
    const hasCounted = sessionStorage.getItem('opiklink_view_counted');
    if (hasCounted) return;
    sessionStorage.setItem('opiklink_view_counted', 'true');

    const slug = state.slug || 'lutfi';
    const incrementLocalView = () => {
      setState((prev) => ({
        ...prev,
        analytics: {
          ...prev.analytics,
          totalViews: (prev.analytics?.totalViews || 0) + 1,
        },
      }));
    };

    if (isCloudConnected && isFirebaseConfigured()) {
      recordPublicView(slug).then((savedToCloud) => {
        if (!savedToCloud) incrementLocalView();
      });
    } else {
      incrementLocalView();
    }
  }, [viewMode, isCloudConnected, state.slug]);

  const showToast = (msg) => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToastMessage(msg);
    toastTimerRef.current = setTimeout(() => {
      setToastMessage('');
    }, 2500);
  };

  const handleLinkClick = (linkId) => {
    const incrementLocalClick = () => {
      setState((prev) => ({
        ...prev,
        links: prev.links.map((link) =>
          link.id === linkId
            ? { ...link, clicks: (link.clicks || 0) + 1 }
            : link
        ),
      }));
    };

    if (isCloudConnected && isFirebaseConfigured()) {
      recordPublicClick(state.slug || 'lutfi', linkId).then((savedToCloud) => {
        if (!savedToCloud) incrementLocalClick();
      });
    } else {
      incrementLocalClick();
    }
  };

  const handleResetStats = async () => {
    setState((prev) => ({
      ...prev,
      analytics: { totalViews: 1 },
      links: prev.links.map((l) => ({ ...l, clicks: 0 })),
    }));
    setCloudAnalytics({ totalViews: 0, clicks: {} });
    if (isCloudConnected && currentUser) {
      await resetCloudAnalytics(state.slug || 'lutfi');
    }
    showToast('Statistik analitik telah di-reset');
  };

  const handleImportConfig = (newConfig) => {
    if (!newConfig || !newConfig.profile || !newConfig.links) {
      showToast('Format file JSON tidak valid!');
      return;
    }
    setState(newConfig);
    showToast('Konfigurasi berhasil dipulihkan!');
  };

  const handleFirebaseConnected = () => {
    resetAnalyticsWriteStatus();
    isInitialCloudSyncDone.current = false;
    setIsCloudConnected(true);
    setFirebaseRevision((prev) => prev + 1);
  };

  const handleFirebaseDisconnected = () => {
    resetAnalyticsWriteStatus();
    isInitialCloudSyncDone.current = false;
    skipNextCloudSaveRef.current = false;
    setIsCloudConnected(false);
    setCurrentUser(null);
    setCloudAnalytics({ totalViews: 0, clicks: {} });
    setFirebaseRevision((prev) => prev + 1);
  };

  // Gabungkan angka baseline (dokumen utama) + delta publik (linkinbio_analytics)
  const analyticsLinks = useMemo(() => {
    return state.links.map((link) => {
      const safeKey = String(link.id || '').replace(/\./g, '_');
      const cloudClicks = cloudAnalytics.clicks?.[safeKey] || 0;
      return {
        ...link,
        clicks: (link.clicks || 0) + cloudClicks,
      };
    });
  }, [state.links, cloudAnalytics.clicks]);

  const combinedAnalytics = useMemo(() => {
    return {
      ...state.analytics,
      totalViews: (state.analytics?.totalViews || 0) + (cloudAnalytics.totalViews || 0),
    };
  }, [state.analytics, cloudAnalytics.totalViews]);

  // MODE PUBLIK (DEFAULT HALAMAN PROFIL BIO)
  if (viewMode === 'preview') {
    return (
      <PublicBioPage
        profile={state.profile}
        appearance={state.appearance}
        links={state.links}
        onLinkClick={handleLinkClick}
        onBackToEditor={() => setViewMode('editor')}
      />
    );
  }

  // MODE STUDIO EDITOR (WALLPAPER SENJA POHON & BULAN + TAMPILAN MINIMALIS)
  return (
    <div className="min-h-screen relative flex flex-col bg-[#070a14] text-white selection:bg-[#facc15] selection:text-[#070a14]">
      {/* WALLPAPER PEMANDANGAN SENJA MAGHRIB (POHON, BULAN, GUNUNG) */}
      <MaghribLandscapeWallpaper className="fixed inset-0 pointer-events-none z-0" />

      {/* NAVBAR */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        currentUser={currentUser}
        onOpenAuth={() => setIsAuthOpen(true)}
        onOpenExport={() => setIsExportOpen(true)}
        onOpenFirebase={() => setIsFirebaseOpen(true)}
        isCloudConnected={isCloudConnected}
        slug={state.slug || 'lutfi'}
        viewMode={viewMode}
        setViewMode={setViewMode}
      />

      {/* WORKSPACE (2-Kolom Desktop Bersih & Terstruktur) */}
      <main className="relative z-10 flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-7 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* LEFT COLUMN: EDITORS */}
        <div className="lg:col-span-7 space-y-6">
          {/* BANNER KEAMANAN: Jika belum login sebagai Admin */}
          {!currentUser && (
            <div className="maghrib-card p-4 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-[#facc15]/15 text-[#facc15] border border-[#facc15]/40 flex items-center justify-center shrink-0">
                  <Lock className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-xs font-bold text-white">
                    Mode Pratinjau Editor (Tamu / Belum Login)
                  </p>
                  <p className="text-[11px] text-[#cbd5e1] leading-tight mt-0.5">
                    Login dengan akun Firebase Admin untuk menyimpan perubahan ke halaman publik.
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsAuthOpen(true)}
                className="px-4 py-1.5 rounded-full bg-[#facc15] hover:bg-[#fde047] text-[#070a14] border-2 border-[#070a14] shadow-[2px_2px_0px_#04060e] text-xs font-bold transition shrink-0 self-end sm:self-auto"
              >
                Login Admin
              </button>
            </div>
          )}

          {activeTab === 'links' && (
            <LinksEditor
              links={state.links}
              setLinks={(newLinks) =>
                setState((prev) => ({ ...prev, links: newLinks }))
              }
              showToast={showToast}
            />
          )}

          {activeTab === 'appearance' && (
            <AppearanceEditor
              profile={state.profile}
              setProfile={(newProfile) =>
                setState((prev) => ({ ...prev, profile: newProfile }))
              }
              appearance={state.appearance}
              setAppearance={(newAppearance) =>
                setState((prev) => ({ ...prev, appearance: newAppearance }))
              }
              showToast={showToast}
            />
          )}

          {activeTab === 'analytics' && (
            <AnalyticsView
              links={analyticsLinks}
              analytics={combinedAnalytics}
              onResetStats={handleResetStats}
            />
          )}
        </div>

        {/* RIGHT COLUMN: LIVE PHONE PREVIEW */}
        <div className="lg:col-span-5 lg:sticky lg:top-24 flex justify-center">
          <PhonePreview
            profile={state.profile}
            appearance={state.appearance}
            links={state.links}
            onLinkClick={handleLinkClick}
          />
        </div>
      </main>

      {/* MODALS & NOTIFICATIONS */}
      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
        currentUser={currentUser}
        showToast={showToast}
      />

      <ExportModal
        isOpen={isExportOpen}
        onClose={() => setIsExportOpen(false)}
        profile={state.profile}
        appearance={state.appearance}
        links={state.links}
        slug={state.slug || 'lutfi'}
        fullState={state}
        onImportConfig={handleImportConfig}
        showToast={showToast}
      />

      <FirebaseModal
        isOpen={isFirebaseOpen}
        onClose={() => setIsFirebaseOpen(false)}
        currentState={state}
        currentUser={currentUser}
        showToast={showToast}
        onConnected={handleFirebaseConnected}
        onDisconnected={handleFirebaseDisconnected}
        onOpenAuth={() => setIsAuthOpen(true)}
      />

      <Toast message={toastMessage} />
    </div>
  );
}
