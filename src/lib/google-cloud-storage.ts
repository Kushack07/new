/**
 * Google Cloud Storage Integration
 * Handles file uploads, downloads, and storage management
 */

// Conditional import for Google Cloud Storage to avoid server-side issues
let Storage: any;
if (typeof window === 'undefined') {
  try {
    Storage = require('@google-cloud/storage').Storage;
  } catch (error) {
    console.warn('Google Cloud Storage not available:', error);
  }
}

export interface StorageConfig {
  bucketName: string;
  projectId: string;
  keyFilename?: string;
  credentials?: object;
}

export interface UploadOptions {
  destination?: string;
  metadata?: Record<string, string>;
  makePublic?: boolean;
  resumable?: boolean;
}

export interface FileInfo {
  name: string;
  bucket: string;
  size: number;
  timeCreated: string;
  updated: string;
  contentType: string;
  publicUrl?: string;
}

export class GoogleCloudStorageManager {
  private storage?: any;
  private bucketName: string;
  private bucket?: any;

  constructor(config: StorageConfig) {
    this.bucketName = config.bucketName;
    
    if (!Storage) {
      console.warn('Google Cloud Storage not available, storage operations will be disabled');
      return;
    }
    
    // Initialize Google Cloud Storage with multiple authentication methods
    try {
      this.storage = this.initializeStorageWithAuth(config);
      if (this.storage) {
        this.bucket = this.storage.bucket(this.bucketName);
        console.log(`✅ Google Cloud Storage initialized for bucket: ${this.bucketName}`);
      }
    } catch (error) {
      console.warn('Failed to initialize Google Cloud Storage:', error);
    }
  }

  private initializeStorageWithAuth(config: StorageConfig): any {
    const authMethods = [
      // Method 1: API Key Authentication (using Google AI API key)
      () => {
        if (process.env.GOOGLE_AI_API_KEY || process.env.GOOGLE_CLOUD_API_KEY) {
          console.log('🔑 Trying authentication with API key...');
          return new Storage({
            projectId: config.projectId,
            apiKey: process.env.GOOGLE_AI_API_KEY || process.env.GOOGLE_CLOUD_API_KEY,
          });
        }
        return null;
      },
      
      // Method 2: Explicit key file path
      () => {
        if (config.keyFilename || process.env.GOOGLE_APPLICATION_CREDENTIALS) {
          console.log('🔑 Trying authentication with key file...');
          return new Storage({
            projectId: config.projectId,
            keyFilename: config.keyFilename || process.env.GOOGLE_APPLICATION_CREDENTIALS,
          });
        }
        return null;
      },
      
      // Method 3: Service account JSON from environment
      () => {
        if (config.credentials || process.env.FIREBASE_SERVICE_ACCOUNT_KEY) {
          console.log('🔑 Trying authentication with service account JSON...');
          const credentials = config.credentials || JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_KEY || '{}');
          return new Storage({
            projectId: config.projectId,
            credentials,
          });
        }
        return null;
      },
      
      // Method 4: Application Default Credentials (gcloud auth)
      () => {
        console.log('🔑 Trying Application Default Credentials...');
        return new Storage({
          projectId: config.projectId,
        });
      },
      
      // Method 5: Firebase Auth (if available)
      () => {
        if (process.env.NEXT_PUBLIC_FIREBASE_API_KEY) {
          console.log('🔑 Trying Firebase-based authentication...');
          return new Storage({
            projectId: config.projectId,
            // Let Firebase handle authentication
          });
        }
        return null;
      }
    ];

    // Try each authentication method
    for (const method of authMethods) {
      try {
        const storage = method();
        if (storage) {
          return storage;
        }
      } catch (error) {
        console.warn('Authentication method failed:', error);
        continue;
      }
    }

    throw new Error('No valid authentication method found for Google Cloud Storage');
  }

  /**
   * Upload file to Google Cloud Storage
   */
  async uploadFile(
    filePath: string,
    fileBuffer: Buffer,
    options: UploadOptions = {}
  ): Promise<FileInfo> {
    try {
      const file = this.bucket.file(options.destination || filePath);
      
      const stream = file.createWriteStream({
        metadata: {
          contentType: this.getContentType(filePath),
          metadata: options.metadata || {},
        },
        resumable: options.resumable || false,
      });

      return new Promise((resolve, reject) => {
        stream.on('error', (error) => {
          console.error('Upload error:', error);
          reject(error);
        });

        stream.on('finish', async () => {
          try {
            // Make file public if requested
            if (options.makePublic) {
              await file.makePublic();
            }

            // Get file metadata
            const [metadata] = await file.getMetadata();
            
            const fileInfo: FileInfo = {
              name: metadata.name,
              bucket: metadata.bucket,
              size: parseInt(metadata.size),
              timeCreated: metadata.timeCreated,
              updated: metadata.updated,
              contentType: metadata.contentType,
              publicUrl: options.makePublic 
                ? `https://storage.googleapis.com/${this.bucketName}/${metadata.name}`
                : undefined,
            };

            resolve(fileInfo);
          } catch (error) {
            reject(error);
          }
        });

        stream.end(fileBuffer);
      });
    } catch (error) {
      console.error('Error uploading file:', error);
      throw error;
    }
  }

  /**
   * Upload file from URL
   */
  async uploadFromUrl(
    url: string,
    destination: string,
    options: UploadOptions = {}
  ): Promise<FileInfo> {
    try {
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error(`Failed to fetch file from URL: ${response.statusText}`);
      }

      const buffer = Buffer.from(await response.arrayBuffer());
      return await this.uploadFile(destination, buffer, options);
    } catch (error) {
      console.error('Error uploading from URL:', error);
      throw error;
    }
  }

  /**
   * Download file from Google Cloud Storage
   */
  async downloadFile(fileName: string): Promise<Buffer> {
    try {
      const file = this.bucket.file(fileName);
      const [buffer] = await file.download();
      return buffer;
    } catch (error) {
      console.error('Error downloading file:', error);
      throw error;
    }
  }

  /**
   * Get signed URL for file access
   */
  async getSignedUrl(
    fileName: string,
    action: 'read' | 'write' | 'delete' = 'read',
    expiresInMinutes: number = 60
  ): Promise<string> {
    try {
      const file = this.bucket.file(fileName);
      const expires = Date.now() + (expiresInMinutes * 60 * 1000);
      
      const [signedUrl] = await file.getSignedUrl({
        action,
        expires,
      });

      return signedUrl;
    } catch (error) {
      console.error('Error generating signed URL:', error);
      throw error;
    }
  }

  /**
   * List files in bucket
   */
  async listFiles(prefix?: string, maxResults?: number): Promise<FileInfo[]> {
    try {
      const options: any = {};
      if (prefix) options.prefix = prefix;
      if (maxResults) options.maxResults = maxResults;

      const [files] = await this.bucket.getFiles(options);
      
      return files.map(file => ({
        name: file.name,
        bucket: file.bucket.name,
        size: parseInt(file.metadata.size || '0'),
        timeCreated: file.metadata.timeCreated,
        updated: file.metadata.updated,
        contentType: file.metadata.contentType || 'application/octet-stream',
      }));
    } catch (error) {
      console.error('Error listing files:', error);
      throw error;
    }
  }

  /**
   * Delete file from bucket
   */
  async deleteFile(fileName: string): Promise<boolean> {
    try {
      const file = this.bucket.file(fileName);
      await file.delete();
      return true;
    } catch (error) {
      console.error('Error deleting file:', error);
      return false;
    }
  }

  /**
   * Check if file exists
   */
  async fileExists(fileName: string): Promise<boolean> {
    try {
      const file = this.bucket.file(fileName);
      const [exists] = await file.exists();
      return exists;
    } catch (error) {
      console.error('Error checking file existence:', error);
      return false;
    }
  }

  /**
   * Get file metadata
   */
  async getFileMetadata(fileName: string): Promise<FileInfo | null> {
    try {
      const file = this.bucket.file(fileName);
      const [metadata] = await file.getMetadata();
      
      return {
        name: metadata.name,
        bucket: metadata.bucket,
        size: parseInt(metadata.size),
        timeCreated: metadata.timeCreated,
        updated: metadata.updated,
        contentType: metadata.contentType,
      };
    } catch (error) {
      console.error('Error getting file metadata:', error);
      return null;
    }
  }

  /**
   * Create folder (by uploading empty file with folder prefix)
   */
  async createFolder(folderPath: string): Promise<boolean> {
    try {
      const folderName = folderPath.endsWith('/') ? folderPath : `${folderPath}/`;
      const file = this.bucket.file(`${folderName}.keep`);
      
      await file.save('', {
        metadata: {
          contentType: 'text/plain',
        },
      });
      
      return true;
    } catch (error) {
      console.error('Error creating folder:', error);
      return false;
    }
  }

  /**
   * Get content type based on file extension
   */
  private getContentType(fileName: string): string {
    const extension = fileName.split('.').pop()?.toLowerCase();
    
    const contentTypes: Record<string, string> = {
      // Images
      'jpg': 'image/jpeg',
      'jpeg': 'image/jpeg',
      'png': 'image/png',
      'gif': 'image/gif',
      'webp': 'image/webp',
      'svg': 'image/svg+xml',
      
      // Documents
      'pdf': 'application/pdf',
      'doc': 'application/msword',
      'docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'txt': 'text/plain',
      
      // Audio
      'mp3': 'audio/mpeg',
      'wav': 'audio/wav',
      'ogg': 'audio/ogg',
      
      // Video
      'mp4': 'video/mp4',
      'webm': 'video/webm',
      
      // Data
      'json': 'application/json',
      'csv': 'text/csv',
      'xml': 'application/xml',
    };

    return contentTypes[extension || ''] || 'application/octet-stream';
  }

  /**
   * Check if bucket exists and is accessible
   */
  async healthCheck(): Promise<{
    connected: boolean;
    bucketExists: boolean;
    error?: string;
    authMethod?: string;
    projectId?: string;
  }> {
    if (!this.bucket) {
      return {
        connected: false,
        bucketExists: false,
        error: 'Storage not initialized - check authentication credentials',
        authMethod: 'none',
      };
    }

    try {
      // Test bucket existence
      const [exists] = await this.bucket.exists();
      
      // Get project ID for verification
      const projectId = this.storage?.projectId || process.env.GOOGLE_CLOUD_PROJECT;
      
      // Determine auth method used
      let authMethod = 'unknown';
      if (process.env.GOOGLE_AI_API_KEY || process.env.GOOGLE_CLOUD_API_KEY) {
        authMethod = 'api_key';
      } else if (process.env.GOOGLE_APPLICATION_CREDENTIALS) {
        authMethod = 'service_account_file';
      } else if (process.env.FIREBASE_SERVICE_ACCOUNT_KEY) {
        authMethod = 'service_account_json';
      } else {
        authMethod = 'application_default_credentials';
      }

      return {
        connected: true,
        bucketExists: exists,
        authMethod,
        projectId,
      };
    } catch (error: any) {
      let errorMessage = error.message;
      
      // Provide helpful error messages
      if (errorMessage.includes('Could not load the default credentials')) {
        errorMessage = 'Authentication required. Please set up Google Cloud credentials. See GOOGLE_CLOUD_STORAGE_AUTH_SETUP.md for instructions.';
      } else if (errorMessage.includes('403')) {
        errorMessage = 'Permission denied. Check if your service account has Storage Admin role.';
      } else if (errorMessage.includes('404')) {
        errorMessage = `Bucket '${this.bucketName}' not found. Check bucket name and project.`;
      }

      return {
        connected: false,
        bucketExists: false,
        error: errorMessage,
        authMethod: 'failed',
      };
    }
  }

}

// Utility functions for common use cases
export class GenAIStorageUtils {
  private storage: GoogleCloudStorageManager;

  constructor(bucketName: string) {
    this.storage = new GoogleCloudStorageManager({
      bucketName,
      projectId: process.env.GOOGLE_CLOUD_PROJECT || 'studio-3079792767-5ecbe',
    });
  }

  /**
   * Upload user avatar
   */
  async uploadUserAvatar(userId: string, imageBuffer: Buffer): Promise<string> {
    const fileName = `avatars/${userId}/avatar.jpg`;
    const fileInfo = await this.storage.uploadFile(fileName, imageBuffer, {
      makePublic: true,
      metadata: {
        userId,
        type: 'avatar',
      },
    });
    
    return fileInfo.publicUrl || '';
  }

  /**
   * Upload mood journal attachment
   */
  async uploadMoodAttachment(
    userId: string,
    entryId: string,
    fileBuffer: Buffer,
    fileName: string
  ): Promise<string> {
    const destination = `mood-attachments/${userId}/${entryId}/${fileName}`;
    const fileInfo = await this.storage.uploadFile(destination, fileBuffer, {
      metadata: {
        userId,
        entryId,
        type: 'mood-attachment',
      },
    });
    
    // Return signed URL for private access
    return await this.storage.getSignedUrl(destination, 'read', 60 * 24); // 24 hours
  }

  /**
   * Upload AI-generated content
   */
  async uploadAIContent(
    contentType: 'audio' | 'image' | 'document',
    content: Buffer,
    metadata: Record<string, string>
  ): Promise<string> {
    const timestamp = Date.now();
    const fileName = `ai-content/${contentType}/${timestamp}.${this.getExtension(contentType)}`;
    
    const fileInfo = await this.storage.uploadFile(fileName, content, {
      metadata: {
        ...metadata,
        type: 'ai-generated',
        contentType,
      },
    });
    
    return await this.storage.getSignedUrl(fileName, 'read', 60 * 24);
  }

  private getExtension(contentType: string): string {
    const extensions: Record<string, string> = {
      'audio': 'mp3',
      'image': 'png',
      'document': 'pdf',
    };
    return extensions[contentType] || 'bin';
  }
}

// Export default instance (will be configured with environment variables)
export const cloudStorage = new GoogleCloudStorageManager({
  bucketName: process.env.GOOGLE_CLOUD_STORAGE_BUCKET || 'genai-storage-bucket',
  projectId: process.env.GOOGLE_CLOUD_PROJECT || 'studio-3079792767-5ecbe',
});

export const genaiStorage = new GenAIStorageUtils(
  process.env.GOOGLE_CLOUD_STORAGE_BUCKET || 'genai-storage-bucket'
);
