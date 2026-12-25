import { doc, setDoc, onSnapshot, increment } from 'firebase/firestore';
import { getFirebaseDb, getFirebaseAuth } from './config';

const COLLECTION_NAME = 'linkinbio';
const ANALYTICS_COLLECTION = 'linkinbio_analytics';

let analyticsWriteDenied = false;

/**
 * Reset flag izin analitik saat konfigurasi Firebase berubah
 */
export function resetAnalyticsWriteStatus() {
  analyticsWriteDenied = false;
}

/**
 * Menyimpan data bio ke Firebase Firestore
 * Dibatasi HANYA untuk Admin yang sudah terautentikasi (Logged in)
 */
export async function saveBioToCloud(data, slug = 'lutfi') {
  const db = getFirebaseDb();
  if (!db) {
    throw new Error('Firebase belum dikonfigurasi!');
  }

  const auth = getFirebaseAuth();
  if (!auth || !auth.currentUser) {
    throw new Error('Akses ditolak: Anda harus login sebagai Admin untuk mengubah data!');
  }

  const cleanSlug = (slug || 'lutfi').toLowerCase().trim();
  const docRef = doc(db, COLLECTION_NAME, cleanSlug);

  const payload = {
    ...data,
    updatedAt: new Date().toISOString(),
    updatedBy: auth.currentUser.email || 'admin',
  };

  await setDoc(docRef, payload, { merge: true });
  return payload;
}

/**
 * Listener real-time agar halaman publik otomatis terupdate saat ada perubahan di editor
 */
export function subscribeBioFromCloud(slug = 'lutfi', onUpdate) {
  const db = getFirebaseDb();
  if (!db) return () => {};

  try {
    const cleanSlug = (slug || 'lutfi').toLowerCase().trim();
    const docRef = doc(db, COLLECTION_NAME, cleanSlug);

    const unsubscribe = onSnapshot(docRef, (docSnap) => {
      if (docSnap.exists()) {
        onUpdate(docSnap.data());
      }
    }, (error) => {
      console.warn('Firestore onSnapshot listener error:', error);
    });

    return unsubscribe;
  } catch (err) {
    console.error('Failed to subscribe to Firestore:', err);
    return () => {};
  }
}

/**
 * Listener real-time untuk metrik publik (koleksi terpisah agar dokumen utama tetap khusus Admin)
 */
export function subscribeAnalyticsFromCloud(slug = 'lutfi', onUpdate) {
  const db = getFirebaseDb();
  if (!db) return () => {};

  try {
    const cleanSlug = (slug || 'lutfi').toLowerCase().trim();
    const docRef = doc(db, ANALYTICS_COLLECTION, cleanSlug);

    return onSnapshot(docRef, (docSnap) => {
      if (docSnap.exists()) {
        const data = docSnap.data() || {};
        onUpdate({
          totalViews: typeof data.totalViews === 'number' ? data.totalViews : 0,
          clicks: data.clicks && typeof data.clicks === 'object' ? data.clicks : {},
        });
      } else {
        onUpdate({ totalViews: 0, clicks: {} });
      }
    }, (error) => {
      if (error?.code !== 'permission-denied') {
        console.warn('Firestore analytics listener error:', error);
      }
    });
  } catch (err) {
    console.error('Failed to subscribe to analytics:', err);
    return () => {};
  }
}

/**
 * Mencatat 1 kunjungan halaman publik ke koleksi linkinbio_analytics.
 * Mengembalikan true jika berhasil tersimpan ke cloud.
 */
export async function recordPublicView(slug = 'lutfi') {
  if (analyticsWriteDenied) return false;
  const db = getFirebaseDb();
  if (!db) return false;

  try {
    const cleanSlug = (slug || 'lutfi').toLowerCase().trim();
    const docRef = doc(db, ANALYTICS_COLLECTION, cleanSlug);
    await setDoc(docRef, { totalViews: increment(1) }, { merge: true });
    return true;
  } catch (err) {
    if (err?.code === 'permission-denied') {
      analyticsWriteDenied = true;
    } else {
      console.warn('Failed to record public view:', err);
    }
    return false;
  }
}

/**
 * Mencatat 1 klik tautan publik ke koleksi linkinbio_analytics.
 * Mengembalikan true jika berhasil tersimpan ke cloud.
 */
export async function recordPublicClick(slug = 'lutfi', linkId) {
  if (analyticsWriteDenied || !linkId) return false;
  const db = getFirebaseDb();
  if (!db) return false;

  try {
    const cleanSlug = (slug || 'lutfi').toLowerCase().trim();
    const safeKey = String(linkId).replace(/\./g, '_');
    const docRef = doc(db, ANALYTICS_COLLECTION, cleanSlug);
    await setDoc(docRef, { clicks: { [safeKey]: increment(1) } }, { merge: true });
    return true;
  } catch (err) {
    if (err?.code === 'permission-denied') {
      analyticsWriteDenied = true;
    } else {
      console.warn('Failed to record public click:', err);
    }
    return false;
  }
}

/**
 * Reset counter analitik publik di Cloud (dipanggil Admin saat Reset Angka)
 */
export async function resetCloudAnalytics(slug = 'lutfi') {
  const db = getFirebaseDb();
  const auth = getFirebaseAuth();
  if (!db || !auth || !auth.currentUser) return false;

  try {
    const cleanSlug = (slug || 'lutfi').toLowerCase().trim();
    const docRef = doc(db, ANALYTICS_COLLECTION, cleanSlug);
    await setDoc(docRef, { totalViews: 0, clicks: {} });
    return true;
  } catch (err) {
    if (err?.code !== 'permission-denied') {
      console.warn('Failed to reset cloud analytics:', err);
    }
    return false;
  }
}
