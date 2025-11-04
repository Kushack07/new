'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/firebase';
import { signInAnonymously } from 'firebase/auth';
import { Loader2, AlertCircle, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';

interface AutoAuthProps {
  children: React.ReactNode;
}

export function AutoAuth({ children }: AutoAuthProps) {
  const auth = useAuth();
  const [isAuthenticating, setIsAuthenticating] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    const authenticate = async () => {
      if (!auth) {
        setAuthError('Authentication service unavailable');
        setIsAuthenticating(false);
        return;
      }

      try {
        // Check if user is already authenticated
        if (auth.currentUser) {
          setIsAuthenticating(false);
          return;
        }

        // Attempt anonymous sign-in with timeout
        const signInPromise = signInAnonymously(auth);
        const timeoutPromise = new Promise((_, reject) => 
          setTimeout(() => reject(new Error('Authentication timeout')), 8000)
        );

        await Promise.race([signInPromise, timeoutPromise]);
        setIsAuthenticating(false);
        setAuthError(null);
      } catch (error: any) {
        setAuthError(`Authentication failed: ${error.message}`);
        setIsAuthenticating(false);
      }
    };

    authenticate();
  }, [auth, retryCount]);

  const handleRetry = () => {
    if (retryCount < 3) {
      setIsAuthenticating(true);
      setAuthError(null);
      setRetryCount(prev => prev + 1);
    }
  };

  if (isAuthenticating) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center space-y-4">
          <Loader2 className="w-12 h-12 animate-spin mx-auto text-primary" />
          <p className="text-lg font-medium">Setting up your experience...</p>
          <p className="text-sm text-muted-foreground">Please wait while we authenticate your session</p>
        </div>
      </div>
    );
  }

  if (authError) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background p-4">
        <div className="max-w-md w-full space-y-6">
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              {authError}
            </AlertDescription>
          </Alert>
          <Button 
            onClick={handleRetry} 
            className="w-full"
            disabled={retryCount >= 3}
          >
            <RefreshCw className="w-4 h-4 mr-2" />
            {retryCount >= 3 ? 'Maximum retries reached' : 'Try Again'}
          </Button>
          {retryCount >= 3 && (
            <p className="text-sm text-muted-foreground text-center">
              Please refresh the page or check your internet connection.
            </p>
          )}
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
