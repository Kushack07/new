import * as admin from 'firebase-admin';
import { getApps, initializeApp, cert, App } from 'firebase-admin/app';
import { getAuth, Auth } from 'firebase-admin/auth';
import { getFirestore, Firestore } from 'firebase-admin/firestore';

interface FirebaseAdminServices {
  app: App;
  auth: Auth;
  firestore: Firestore;
}

// IMPORTANT: This file should not be used on the client.
// It is intended for server-side use only (e.g., API routes, server components).

const serviceAccount = process.env.FIREBASE_SERVICE_ACCOUNT_KEY
  ? JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_KEY)
  : null;

function getFirebaseAdmin(): FirebaseAdminServices {
  if (getApps().length > 0) {
    const app = getApps()[0];
    return {
      app,
      auth: getAuth(app),
      firestore: getFirestore(app),
    };
  }

  if (!serviceAccount) {
    throw new Error(
      'FIREBASE_SERVICE_ACCOUNT_KEY environment variable is not set. This is required for server-side admin access.'
    );
  }

  const app = initializeApp({
    credential: cert(serviceAccount),
  });

  return {
    app,
    auth: getAuth(app),
    firestore: getFirestore(app),
  };
}

export { getFirebaseAdmin };
