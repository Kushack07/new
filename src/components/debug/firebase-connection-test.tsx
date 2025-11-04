'use client';

import { useState, useEffect } from 'react';
import { useDatabase, useUser, useAuth } from '@/firebase';
import { ref, set, get, push } from 'firebase/database';
import { signInAnonymously, signOut } from 'firebase/auth';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export function FirebaseConnectionTest() {
  const { user } = useUser();
  const database = useDatabase();
  const auth = useAuth();
  const [testResults, setTestResults] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState<string>('Checking...');

  useEffect(() => {
    checkFirebaseStatus();
  }, [user, database, auth]);

  const checkFirebaseStatus = () => {
    let status = '';
    
    if (!auth) {
      status += '❌ Auth not initialized\n';
    } else {
      status += '✅ Auth initialized\n';
    }
    
    if (!database) {
      status += '❌ Database not initialized\n';
    } else {
      status += '✅ Database initialized\n';
    }
    
    if (!user) {
      status += '⚠️ User not authenticated\n';
    } else {
      status += `✅ User authenticated: ${user.uid}\n`;
    }
    
    setConnectionStatus(status);
  };

  const testAnonymousLogin = async () => {
    if (!auth) {
      setTestResults('❌ Auth not available');
      return;
    }

    setIsLoading(true);
    setTestResults('🔐 Testing anonymous login...\n');

    try {
      const userCredential = await signInAnonymously(auth);
      setTestResults(prev => prev + `✅ Anonymous login successful: ${userCredential.user.uid}\n`);
    } catch (error) {
      setTestResults(prev => prev + `❌ Anonymous login failed: ${error}\n`);
    } finally {
      setIsLoading(false);
    }
  };

  const testDatabaseConnection = async () => {
    if (!database) {
      setTestResults('❌ Database not available');
      return;
    }

    if (!user) {
      setTestResults('❌ User not authenticated. Please login first.');
      return;
    }

    setIsLoading(true);
    setTestResults('📊 Testing database connection...\n');

    try {
      // Test 1: Write to database
      const testRef = ref(database, `test/${user.uid}/connection_test`);
      const testData = {
        timestamp: Date.now(),
        message: 'Firebase connection test',
        userId: user.uid
      };
      
      await set(testRef, testData);
      setTestResults(prev => prev + '✅ Database write successful\n');

      // Test 2: Read from database
      const snapshot = await get(testRef);
      if (snapshot.exists()) {
        setTestResults(prev => prev + '✅ Database read successful\n');
        setTestResults(prev => prev + `📄 Data: ${JSON.stringify(snapshot.val(), null, 2)}\n`);
      } else {
        setTestResults(prev => prev + '⚠️ No data found after write\n');
      }

      // Test 3: Push to database (auto-generated key)
      const pushRef = ref(database, `test/${user.uid}/push_test`);
      const pushResult = await push(pushRef, {
        timestamp: Date.now(),
        type: 'push_test'
      });
      setTestResults(prev => prev + `✅ Database push successful: ${pushResult.key}\n`);

    } catch (error) {
      setTestResults(prev => prev + `❌ Database test failed: ${error}\n`);
    } finally {
      setIsLoading(false);
    }
  };

  const testUserPreferences = async () => {
    if (!database || !user) {
      setTestResults('❌ Database or user not available');
      return;
    }

    setIsLoading(true);
    setTestResults('👤 Testing user preferences...\n');

    try {
      // Test reading user preferences
      const prefsRef = ref(database, `users/${user.uid}/preferences/main`);
      const snapshot = await get(prefsRef);
      
      if (snapshot.exists()) {
        setTestResults(prev => prev + '✅ User preferences found\n');
        const prefs = snapshot.val();
        setTestResults(prev => prev + `📄 Preferences: ${JSON.stringify(prefs, null, 2)}\n`);
      } else {
        setTestResults(prev => prev + '⚠️ No user preferences found\n');
        
        // Create default preferences
        const defaultPrefs = {
          goals: ['test goal'],
          currentFeeling: ['testing'],
          createdAt: Date.now(),
          testMode: true
        };
        
        await set(prefsRef, defaultPrefs);
        setTestResults(prev => prev + '✅ Created default preferences\n');
      }

    } catch (error) {
      setTestResults(prev => prev + `❌ User preferences test failed: ${error}\n`);
    } finally {
      setIsLoading(false);
    }
  };

  const testFullWorkflow = async () => {
    setIsLoading(true);
    setTestResults('🔄 Running full Firebase workflow test...\n');

    try {
      // Step 1: Check authentication
      if (!user) {
        setTestResults(prev => prev + '1️⃣ Authenticating anonymously...\n');
        await testAnonymousLogin();
        // Wait a moment for auth state to update
        await new Promise(resolve => setTimeout(resolve, 1000));
      } else {
        setTestResults(prev => prev + '1️⃣ ✅ Already authenticated\n');
      }

      // Step 2: Test database
      setTestResults(prev => prev + '2️⃣ Testing database operations...\n');
      await testDatabaseConnection();

      // Step 3: Test user preferences
      setTestResults(prev => prev + '3️⃣ Testing user preferences...\n');
      await testUserPreferences();

      setTestResults(prev => prev + '\n🎉 Full workflow test completed!\n');

    } catch (error) {
      setTestResults(prev => prev + `❌ Workflow test failed: ${error}\n`);
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async () => {
    if (!auth) return;
    
    try {
      await signOut(auth);
      setTestResults('👋 Logged out successfully\n');
    } catch (error) {
      setTestResults(`❌ Logout failed: ${error}\n`);
    }
  };

  const clearResults = () => {
    setTestResults('');
  };

  if (process.env.NODE_ENV !== 'development') {
    return null;
  }

  return (
    <Card className="fixed bottom-4 right-4 w-96 z-50 bg-green-50 border-green-200 max-h-96 overflow-y-auto">
      <CardHeader className="pb-2">
        <CardTitle className="text-sm text-green-800">Firebase Connection Test</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="text-xs bg-white p-2 rounded border">
          <strong>Firebase Status:</strong>
          <pre className="whitespace-pre-wrap">{connectionStatus}</pre>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <Button 
            onClick={testAnonymousLogin} 
            disabled={isLoading || !!user}
            size="sm"
            variant="outline"
          >
            {user ? 'Logged In' : 'Login'}
          </Button>
          
          <Button 
            onClick={logout} 
            disabled={isLoading || !user}
            size="sm"
            variant="outline"
          >
            Logout
          </Button>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <Button 
            onClick={testDatabaseConnection} 
            disabled={isLoading || !user}
            size="sm"
            variant="outline"
          >
            Test DB
          </Button>
          
          <Button 
            onClick={testUserPreferences} 
            disabled={isLoading || !user}
            size="sm"
            variant="outline"
          >
            Test Prefs
          </Button>
        </div>

        <Button 
          onClick={testFullWorkflow} 
          disabled={isLoading}
          size="sm"
          className="w-full"
        >
          {isLoading ? 'Testing...' : 'Full Test'}
        </Button>

        <Button 
          onClick={clearResults} 
          size="sm"
          variant="ghost"
          className="w-full"
        >
          Clear Results
        </Button>
        
        {testResults && (
          <pre className="text-xs bg-white p-2 rounded border whitespace-pre-wrap max-h-48 overflow-y-auto">
            {testResults}
          </pre>
        )}
      </CardContent>
    </Card>
  );
}
