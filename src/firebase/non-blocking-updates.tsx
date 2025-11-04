'use client';
    
import {
  DatabaseReference,
  push,
  remove,
  set,
  update
} from 'firebase/database';
import { errorEmitter } from '@/firebase/error-emitter';
import {FirestorePermissionError} from '@/firebase/errors';

/**
 * Initiates a set operation for a database reference.
 * Does NOT await the write operation internally.
 */
export function setNonBlocking(ref: DatabaseReference, data: any) {
  const promise = set(ref, data).catch(error => {
    // This part is tricky as RTDB errors are less structured than Firestore's
    // For now, we'll create a generic permission error.
    console.error("RTDB set error:", error);
  });
  // Execution continues immediately
  return promise;
}


/**
 * Initiates a push operation for a database reference.
 * Does NOT await the write operation internally.
 * Returns the new reference's key.
 */
export function pushNonBlocking(ref: DatabaseReference, data: any) {
  const newRef = push(ref, data);
  newRef.catch(error => {
      console.error("RTDB push error:", error);
  });
  return newRef;
}


/**
 * Initiates an update operation for a database reference.
 * Does NOT await the write operation internally.
 */
export function updateNonBlocking(ref: DatabaseReference, data: any) {
  const promise = update(ref, data)
    .catch(error => {
      console.error("RTDB update error:", error);
    });
  return promise;
}


/**
 * Initiates a remove operation for a database reference.
 * Does NOT await the write operation internally.
 */
export function removeNonBlocking(ref: DatabaseReference) {
  const promise = remove(ref)
    .catch(error => {
      console.error("RTDB remove error:", error);
    });
  return promise;
}
