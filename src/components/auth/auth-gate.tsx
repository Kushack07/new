'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useUser, useAuth } from '@/firebase';
import { signInAnonymously } from 'firebase/auth';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface AuthGateProps {
  children: React.ReactNode;
  requireAuth?: boolean;
}

export function AuthGate({ children, requireAuth = true }: AuthGateProps) {
  const { user, isUserLoading } = useUser();
  const auth = useAuth();
  const router = useRouter();
  const [isAuthenticating, setIsAuthenticating] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const handleAnonymousLogin = async () => {
    if (!auth) {
      setAuthError('Authentication service not available');
      return;
    }

    setIsAuthenticating(true);
    setAuthError(null);

    try {
      console.log('🔐 Attempting anonymous authentication...');
      const userCredential = await signInAnonymously(auth);
      console.log('✅ Anonymous authentication successful:', userCredential.user.uid);
    } catch (error: any) {
      console.error('❌ Authentication failed:', error);
      setAuthError(error.message || 'Authentication failed');
    } finally {
      setIsAuthenticating(false);
    }
  };

  // Show loading while checking auth status
  if (isUserLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p>Checking authentication...</p>
        </div>
      </div>
    );
  }

  // If auth is required but user is not authenticated, show login
  if (requireAuth && !user) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle className="text-center">Authentication Required</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-center text-gray-600">
              You need to be logged in to access this page.
            </p>
            
            {authError && (
              <div className="bg-red-50 border border-red-200 rounded p-3">
                <p className="text-red-600 text-sm">{authError}</p>
              </div>
            )}

            <div className="space-y-2">
              <Button 
                onClick={handleAnonymousLogin}
                disabled={isAuthenticating}
                className="w-full"
              >
                {isAuthenticating ? 'Logging in...' : 'Continue as Guest'}
              </Button>
              
              <Button 
                variant="outline"
                onClick={() => router.replace('/')}
                className="w-full"
              >
                Go to Home
              </Button>
            </div>

            <div className="text-xs text-gray-500 text-center">
              <p>This will create a temporary account for you to use the app.</p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // User is authenticated or auth not required, show children
  return <>{children}</>;
}
