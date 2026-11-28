import { getFirestore, initializeFirestore, type Firestore } from 'firebase/firestore';
import { app } from './firebase';

// Long-polling transport avoids WebChannel fetch aborts ("signal is aborted
// without reason") that crash Next.js dev overlay on unmount/navigation.
let db: Firestore;
try {
  db = initializeFirestore(app, { experimentalForceLongPolling: true });
} catch {
  // Already initialized (HMR / double import) — reuse the existing instance.
  db = getFirestore(app);
}

export { db };
