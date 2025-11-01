/**
 * Google Cloud Authentication Utilities
 * Handles different authentication methods for Google Cloud services
 */

import { GoogleAuth } from 'google-auth-library';

export interface CloudAuthConfig {
  projectId: string;
  keyFilename?: string;
  credentials?: object;
}

export class GoogleCloudAuth {
  private auth: GoogleAuth;
  private projectId: string;

  constructor(config?: CloudAuthConfig) {
    this.projectId = config?.projectId || process.env.GOOGLE_CLOUD_PROJECT || '';
    
    // Initialize Google Auth with different methods
    if (config?.keyFilename || process.env.GOOGLE_APPLICATION_CREDENTIALS) {
      // Method 1: Service Account Key File
      this.auth = new GoogleAuth({
        keyFilename: config?.keyFilename || process.env.GOOGLE_APPLICATION_CREDENTIALS,
        scopes: ['https://www.googleapis.com/auth/cloud-platform'],
      });
    } else if (config?.credentials || process.env.FIREBASE_SERVICE_ACCOUNT_KEY) {
      // Method 2: Service Account JSON from environment
      let credentials;
      try {
        credentials = config?.credentials || JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_KEY || '{}');
      } catch (error) {
        throw new Error('Invalid service account JSON in environment variables');
      }
      
      this.auth = new GoogleAuth({
        credentials,
        scopes: ['https://www.googleapis.com/auth/cloud-platform'],
      });
    } else {
      // Method 3: Application Default Credentials (for Cloud Run, etc.)
      this.auth = new GoogleAuth({
        scopes: ['https://www.googleapis.com/auth/cloud-platform'],
      });
    }
  }

  /**
   * Get an authenticated client
   */
  async getAuthClient() {
    return await this.auth.getClient();
  }

  /**
   * Get an access token
   */
  async getAccessToken(): Promise<string> {
    const client = await this.getAuthClient();
    const tokenResponse = await client.getAccessToken();
    return tokenResponse.token || '';
  }

  /**
   * Test authentication
   */
  async testAuth(): Promise<{
    success: boolean;
    projectId: string;
    clientEmail?: string;
    error?: string;
  }> {
    try {
      const client = await this.getAuthClient();
      const projectId = await this.auth.getProjectId();
      
      // Try to get client info
      let clientEmail;
      if ('email' in client) {
        clientEmail = (client as any).email;
      }

      return {
        success: true,
        projectId,
        clientEmail,
      };
    } catch (error) {
      return {
        success: false,
        projectId: this.projectId,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  /**
   * Make authenticated request to Google Cloud API
   */
  async makeAuthenticatedRequest(url: string, options: RequestInit = {}) {
    const client = await this.getAuthClient();
    const token = await this.getAccessToken();

    return fetch(url, {
      ...options,
      headers: {
        ...options.headers,
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });
  }
}

// Export default instance
export const googleCloudAuth = new GoogleCloudAuth();

/**
 * Check if Google Cloud authentication is properly configured
 */
export function isGoogleCloudConfigured(): boolean {
  return !!(
    process.env.GOOGLE_APPLICATION_CREDENTIALS ||
    process.env.FIREBASE_SERVICE_ACCOUNT_KEY ||
    process.env.GOOGLE_CLOUD_PROJECT
  );
}

/**
 * Get authentication method being used
 */
export function getAuthMethod(): string {
  if (process.env.GOOGLE_APPLICATION_CREDENTIALS) {
    return 'Service Account Key File';
  } else if (process.env.FIREBASE_SERVICE_ACCOUNT_KEY) {
    return 'Service Account JSON (Environment)';
  } else if (process.env.GOOGLE_CLOUD_PROJECT) {
    return 'Application Default Credentials';
  } else {
    return 'No authentication configured';
  }
}
