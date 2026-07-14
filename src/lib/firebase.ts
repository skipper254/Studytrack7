/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore, doc, getDocFromServer, enableIndexedDbPersistence } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyBRy14g7tw7PIml3DaZhVWt_ISzExvZ1nk",
  authDomain: "glowing-chain-q2t1j.firebaseapp.com",
  projectId: "glowing-chain-q2t1j",
  storageBucket: "glowing-chain-q2t1j.firebasestorage.app",
  messagingSenderId: "76499203684",
  appId: "1:76499203684:web:e0860077095fadbdab5171"
};

export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app, "ai-studio-54ebe963-ad24-40f6-9cad-135223e766b3");

// Enable Firestore Local Cache Persistence
enableIndexedDbPersistence(db)
  .then(() => {
    console.log("Firestore offline persistence enabled successfully! 💾");
  })
  .catch((err) => {
    if (err.code === 'failed-precondition') {
      // Multiple tabs open, persistence can only be enabled in one tab at a time.
      console.warn("Firestore offline persistence failed: Multiple tabs open.");
    } else if (err.code === 'unimplemented') {
      // The current browser does not support all of the features required to enable persistence.
      console.warn("Firestore offline persistence not supported by this browser.");
    }
  });

// Test Connection as per SDK guidelines
async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
    console.log("Firebase Connection verified.");
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.log("Firebase client is operating in offline-cached mode.");
    } else {
      console.warn("Connection test completed (may be empty but alive).");
    }
  }
}
testConnection();
