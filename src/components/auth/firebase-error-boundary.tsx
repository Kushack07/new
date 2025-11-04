'use client';

import React from 'react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { AlertTriangle, RefreshCw } from 'lucide-react';

interface FirebaseErrorBoundaryProps {
  children: React.ReactNode;
  fallback?: React.ComponentType<{ error: Error; reset: () => void }>;
}

interface FirebaseErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
}

export class FirebaseErrorBoundary extends React.Component<
  FirebaseErrorBoundaryProps,
  FirebaseErrorBoundaryState
> {
  constructor(props: FirebaseErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): FirebaseErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    // Only log in development
    if (process.env.NODE_ENV === 'development') {
      console.error('Firebase Error Boundary caught an error:', error, errorInfo);
    }
  }

  reset = () => {
    this.setState({ hasError: false, error: null });
  };

  render() {
    if (this.state.hasError && this.state.error) {
      // Check if it's a Firebase permission error
      const isPermissionError = this.state.error.message.includes('Permission denied');
      const isAuthError = this.state.error.message.includes('authentication') || 
                         this.state.error.message.includes('auth');

      if (this.props.fallback) {
        return <this.props.fallback error={this.state.error} reset={this.reset} />;
      }

      return (
        <div className="min-h-screen flex items-center justify-center bg-background p-4">
          <div className="max-w-md w-full space-y-6">
            <Alert variant="destructive">
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>
                {isPermissionError && (
                  "We're having trouble accessing your data. Please try refreshing the page."
                )}
                {isAuthError && (
                  "Authentication issue detected. Please try signing in again."
                )}
                {!isPermissionError && !isAuthError && (
                  "Something went wrong. Please try again."
                )}
              </AlertDescription>
            </Alert>
            
            <div className="space-y-3">
              <Button onClick={this.reset} className="w-full">
                <RefreshCw className="w-4 h-4 mr-2" />
                Try Again
              </Button>
              
              <Button 
                variant="outline" 
                onClick={() => window.location.reload()} 
                className="w-full"
              >
                Refresh Page
              </Button>
            </div>

            {process.env.NODE_ENV === 'development' && (
              <details className="text-xs text-muted-foreground">
                <summary>Error Details (Development Only)</summary>
                <pre className="mt-2 p-2 bg-muted rounded text-xs overflow-auto">
                  {this.state.error.stack}
                </pre>
              </details>
            )}
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

// Hook for functional components to handle Firebase errors
export function useFirebaseErrorHandler() {
  return (error: Error, context?: string) => {
    if (process.env.NODE_ENV === 'development') {
      console.error(`Firebase Error${context ? ` in ${context}` : ''}:`, error);
    }
    
    // You could also send errors to a monitoring service here
    // Example: Sentry.captureException(error, { tags: { context } });
  };
}
