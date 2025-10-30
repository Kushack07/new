'use client';

import './globals.css';
import { Toaster } from '@/components/ui/toaster';
import { cn } from '@/lib/utils';
import { Analytics } from '@vercel/analytics/react';
import { FirebaseClientProvider, useAuth, useUser } from '@/firebase';
import { useEffect } from 'react';
import { initiateAnonymousSignIn } from '@/firebase/non-blocking-login';
import { FloatingRaccu } from '@/components/features/floating-raccu';
import { FirebaseErrorListener } from '@/components/FirebaseErrorListener';

function AuthWrapper({ children }: { children: React.ReactNode }) {
  const auth = useAuth();
  const { user, isUserLoading } = useUser();

  useEffect(() => {
    if (!isUserLoading && auth) {
      // If the user state has been loaded, handle auth state
      if (user) {
        // User is signed in (anonymous or full account)
        // Refresh the session cookie
        user.getIdToken(true).then(idToken => {
          fetch('/api/login', {
            method: 'POST',
            headers: {
              'Authorization': `Bearer ${idToken}`,
            },
          });
        });
      } else {
         // No user, sign them in anonymously
        initiateAnonymousSignIn(auth);
      }
    }
  }, [user, isUserLoading, auth]);

  useEffect(() => {
    if (auth) {
      const unsubscribe = auth.onIdTokenChanged(async (user) => {
        if (user) {
          const idToken = await user.getIdToken();
          fetch('/api/login', {
            method: 'POST',
            headers: {
              'Authorization': `Bearer ${idToken}`,
            },
          });
        } else {
          fetch('/api/logout', { method: 'POST' });
        }
      });
      return () => unsubscribe();
    }
  }, [auth]);


  return <>{children}</>;
}


export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=PT+Sans:ital,wght@0,400;0,700;1,400;1,700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body
        className={cn(
          'font-body antialiased min-h-screen bg-background'
        )}
      >
        <FirebaseClientProvider>
          <AuthWrapper>
            {children}
            <FloatingRaccu />
            <FirebaseErrorListener />
          </AuthWrapper>
        </FirebaseClientProvider>
        <Toaster />
        <Analytics />
      </body>
    </html>
  );
}
