'use client';

import { useAuth, useUser } from '@/firebase';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export function AuthDebug() {
  const auth = useAuth();
  const { user, isUserLoading } = useUser();

  if (process.env.NODE_ENV !== 'development') {
    return null;
  }

  return (
    <Card className="fixed bottom-4 right-4 w-80 z-50 bg-red-50 border-red-200">
      <CardHeader className="pb-2">
        <CardTitle className="text-sm text-red-800">Auth Debug Info</CardTitle>
      </CardHeader>
      <CardContent className="text-xs space-y-1">
        <div><strong>Loading:</strong> {isUserLoading ? 'Yes' : 'No'}</div>
        <div><strong>User:</strong> {user ? 'Authenticated' : 'Not authenticated'}</div>
        <div><strong>User ID:</strong> {user?.uid || 'None'}</div>
        <div><strong>Email:</strong> {user?.email || 'None'}</div>
        <div><strong>Anonymous:</strong> {user?.isAnonymous ? 'Yes' : 'No'}</div>
        <div><strong>Provider:</strong> {user?.providerData?.[0]?.providerId || 'None'}</div>
        <div><strong>Auth State:</strong> {auth ? 'Connected' : 'Not connected'}</div>
      </CardContent>
    </Card>
  );
}
