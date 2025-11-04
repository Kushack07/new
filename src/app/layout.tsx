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
import { BackgroundMusicProvider } from '@/contexts/background-music-context';
import { BackgroundMusicControl } from '@/components/features/background-music-control';
import { ErrorBoundary } from '@/components/error-boundary';
import { GoogleAnalyticsProvider } from '@/components/providers/google-analytics-provider';
import { registerServiceWorker } from '@/lib/service-worker';
import { usePerformance, useMemoryMonitoring } from '@/hooks/use-performance';
import { AutoAuth } from '@/components/auth/auto-auth';
import { FirebaseErrorBoundary } from '@/components/auth/firebase-error-boundary';
import StarsCanvas from '@/components/StarsCanvas';

function AuthWrapper({ children }: { children: React.ReactNode }) {
  const auth = useAuth();
  const { user, isUserLoading } = useUser();
  
  // Initialize performance monitoring
  usePerformance('app_layout');
  useMemoryMonitoring();

  useEffect(() => {
    // Register service worker for offline functionality
    if (process.env.NODE_ENV === 'production') {
      registerServiceWorker();
    }
    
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

  return (
    <html lang="en" className="h-full dark">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Nunito:ital,wght@0,300;0,400;0,500;0,600;0,700;0,800;1,400;1,600&family=PT+Sans:ital,wght@0,400;0,700;1,400;1,700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body
        className={cn(
          'font-body antialiased min-h-screen bg-background'
        )}
      >
        <ErrorBoundary>
          <FirebaseClientProvider>
            <BackgroundMusicProvider>
              <AuthWrapper>
                <FirebaseErrorBoundary>
                  <AutoAuth>
                    {/* Global background layers */}
                    <div aria-hidden className="fixed inset-0 -z-10 night-gradient" />
                    <StarsCanvas />
                    <div
                      aria-hidden
                      className="foliage-top-left"
                      style={{
                        backgroundImage:
                          "url('https://storage.googleapis.com/static.aiforge.studio/dev/sentiheal/palm-leaf-silhouette.png')",
                      }}
                    />
                    <div
                      aria-hidden
                      className="foliage-top-right"
                      style={{
                        backgroundImage:
                          "url('https://storage.googleapis.com/static.aiforge.studio/dev/sentiheal/palm-leaf-silhouette.png')",
                      }}
                    />

                    <div className="pb-20 relative z-10">
                      {children}
                    </div>
                    <FloatingRaccu />
                    <FirebaseErrorListener />
                    <BottomNavBar />
                    <BackgroundMusicControl />
                  </AutoAuth>
                </FirebaseErrorBoundary>
              </AuthWrapper>
            </BackgroundMusicProvider>
          </FirebaseClientProvider>
        </ErrorBoundary>
        <Toaster />
        <Analytics />
      </body>
    </html>
  );
}
