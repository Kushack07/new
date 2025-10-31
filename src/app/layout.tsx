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
import { BottomNavBar } from '@/components/layout/bottom-nav-bar';
import { usePathname } from 'next/navigation';

function AuthWrapper({ children }: { children: React.ReactNode }) {
  const auth = useAuth();
  const { user, isUserLoading } = useUser();

  useEffect(() => {
    // This effect ensures a user is always signed in, creating an anonymous
    // user if no one is logged in.
    if (!isUserLoading && !user && auth) {
      // No user is signed in, and we are done checking.
      // Let's create an anonymous user in the background.
      initiateAnonymousSignIn(auth);
    }
  }, [user, isUserLoading, auth]);

  useEffect(() => {
    // This effect manages the session cookie for server-side authentication.
    if (auth) {
      const unsubscribe = auth.onIdTokenChanged(async (currentUser) => {
        if (currentUser) {
          // User is signed in (anonymous or full account), get their token.
          const idToken = await currentUser.getIdToken();
          // Send the token to a server-side endpoint to set a secure, httpOnly cookie.
          fetch('/api/login', {
            method: 'POST',
            headers: {
              'Authorization': `Bearer ${idToken}`,
            },
          });
        } else {
          // User signed out, clear the session cookie.
          fetch('/api/logout', { method: 'POST' });
        }
      });

      // Cleanup subscription on unmount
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
  const pathname = usePathname();
  const isBreathPage = pathname === '/breath';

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
          'font-body antialiased min-h-screen',
           isBreathPage ? 'bg-[#0b192f]' : 'bg-background'
        )}
      >
        <FirebaseClientProvider>
          <AuthWrapper>
            <div className={!isBreathPage ? "pb-20" : ""}>
              {children}
            </div>
            {!isBreathPage && <FloatingRaccu />}
            <FirebaseErrorListener />
            <BottomNavBar />
          </AuthWrapper>
        </FirebaseClientProvider>
        <Toaster />
        <Analytics />
      </body>
    </html>
  );
}
