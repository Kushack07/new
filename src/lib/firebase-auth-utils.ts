'use client';

import { Auth, User, signInAnonymously } from 'firebase/auth';

/**
 * Ensures user is authenticated, attempts anonymous sign-in if not
 */
export async function ensureAuthenticated(auth: Auth): Promise<User> {
  return new Promise((resolve, reject) => {
    // Check if user is already authenticated and token is valid
    if (auth.currentUser) {
      // Verify the token is still valid
      auth.currentUser.getIdToken(true)
        .then(() => {
          resolve(auth.currentUser!);
        })
        .catch(() => {
          // Token invalid, need to re-authenticate
          proceedWithSignIn();
        });
      return;
    }

    proceedWithSignIn();

    function proceedWithSignIn() {
      // Listen for auth state change
      const unsubscribe = auth.onAuthStateChanged((user) => {
        if (user) {
          unsubscribe();
          resolve(user);
        }
      });

      // Attempt anonymous sign-in
      signInAnonymously(auth)
        .then(() => {
          // The onAuthStateChanged listener will handle the resolve
        })
        .catch((error) => {
          unsubscribe();
          reject(error);
        });

      // Timeout after 10 seconds
      setTimeout(() => {
        unsubscribe();
        reject(new Error('Authentication timeout'));
      }, 10000);
    }
  });
}

/**
 * Safely executes a Firebase operation with authentication check
 */
export async function withAuth<T>(
  auth: Auth,
  operation: (user: User) => Promise<T>
): Promise<T> {
  try {
    const user = await ensureAuthenticated(auth);
    return await operation(user);
  } catch (error: any) {
    // Log error in development only
    if (process.env.NODE_ENV === 'development') {
      console.error('Firebase operation failed:', error);
    }
    throw error;
  }
}

/**
 * Checks if the current user has permission to access a resource
 */
export function hasPermission(user: User | null, resourceUserId?: string): boolean {
  if (!user) return false;
  if (!resourceUserId) return true; // No specific user requirement
  return user.uid === resourceUserId;
}

/**
 * Creates a safe database path for the current user
 */
export function createUserPath(user: User, path: string): string {
  return `users/${user.uid}/${path}`;
}

/**
 * Validates that a user owns a resource
 */
export function validateUserOwnership(user: User | null, resourceUserId: string): void {
  if (!user) {
    throw new Error('User not authenticated');
  }
  if (user.uid !== resourceUserId) {
    throw new Error('Permission denied: User does not own this resource');
  }
}
