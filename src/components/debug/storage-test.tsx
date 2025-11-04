'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { useUser } from '@/firebase';

export function StorageTest() {
  const { user } = useUser();
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [result, setResult] = useState('');
  const [storageHealth, setStorageHealth] = useState<any>(null);

  const checkStorageHealth = async () => {
    try {
      const response = await fetch('/api/storage/health');
      const health = await response.json();
      setStorageHealth(health);
      setResult(prev => prev + `✅ Storage Health: ${JSON.stringify(health, null, 2)}\n`);
    } catch (error) {
      setResult(prev => prev + `❌ Health Check Error: ${error}\n`);
    }
  };

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      setResult(prev => prev + `📁 Selected: ${file.name} (${(file.size / 1024).toFixed(1)} KB)\n`);
    }
  };

  const uploadFile = async () => {
    if (!selectedFile || !user) {
      setResult(prev => prev + `❌ No file selected or user not authenticated\n`);
      return;
    }

    setUploading(true);
    setResult(prev => prev + `⬆️ Uploading ${selectedFile.name}...\n`);

    try {
      const formData = new FormData();
      formData.append('file', selectedFile);
      formData.append('userId', user.uid);
      formData.append('type', 'test-upload');

      const response = await fetch('/api/storage/upload', {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();

      if (data.success) {
        setResult(prev => prev + `✅ Upload Success!\n`);
        setResult(prev => prev + `📄 File Info: ${JSON.stringify(data.fileInfo, null, 2)}\n`);
        setResult(prev => prev + `🔗 Signed URL: ${data.signedUrl}\n`);
      } else {
        setResult(prev => prev + `❌ Upload Failed: ${data.error}\n`);
      }

    } catch (error) {
      setResult(prev => prev + `❌ Upload Error: ${error}\n`);
    } finally {
      setUploading(false);
    }
  };

  const testAllOperations = async () => {
    setResult('🧪 Testing Google Cloud Storage Integration...\n');
    await checkStorageHealth();
    
    if (selectedFile && user) {
      await uploadFile();
    } else {
      setResult(prev => prev + `ℹ️ Select a file and ensure you're logged in to test upload\n`);
    }
  };

  if (process.env.NODE_ENV !== 'development') {
    return null;
  }

  return (
    <Card className="fixed bottom-4 left-4 w-96 z-50 bg-orange-50 border-orange-200 max-h-96 overflow-y-auto">
      <CardHeader className="pb-2">
        <CardTitle className="text-sm text-orange-800">Google Cloud Storage Test</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="space-y-2">
          <Input
            type="file"
            onChange={handleFileSelect}
            className="text-sm"
            accept="image/*,audio/*,.pdf,.txt,.json"
          />
          
          {selectedFile && (
            <div className="text-xs text-gray-600">
              Selected: {selectedFile.name} ({(selectedFile.size / 1024).toFixed(1)} KB)
            </div>
          )}
        </div>
        
        <div className="flex gap-2">
          <Button 
            onClick={checkStorageHealth} 
            size="sm"
            variant="outline"
            className="flex-1"
          >
            Health Check
          </Button>
          
          <Button 
            onClick={uploadFile} 
            disabled={!selectedFile || !user || uploading}
            size="sm"
            className="flex-1"
          >
            {uploading ? 'Uploading...' : 'Upload'}
          </Button>
        </div>

        <Button 
          onClick={testAllOperations} 
          size="sm"
          className="w-full"
          variant="default"
        >
          Test All Operations
        </Button>

        {storageHealth && (
          <div className="text-xs bg-white p-2 rounded border">
            <strong>Storage Status:</strong>
            <div>Connected: {storageHealth.connected ? '✅' : '❌'}</div>
            <div>Bucket Exists: {storageHealth.bucketExists ? '✅' : '❌'}</div>
            {storageHealth.error && <div className="text-red-600">Error: {storageHealth.error}</div>}
          </div>
        )}
        
        {result && (
          <pre className="text-xs bg-white p-2 rounded border whitespace-pre-wrap max-h-48 overflow-y-auto">
            {result}
          </pre>
        )}
      </CardContent>
    </Card>
  );
}
