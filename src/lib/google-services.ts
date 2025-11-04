/**
 * Google Services Integration Layer
 * Provides unified access to all Google Cloud services used in Sentiheal
 */

// Google AI (configured via Genkit - server-side only)
// Note: AI functionality is available through server actions only

// Google Maps (will be configured when API key is provided)
export interface GoogleMapsConfig {
  apiKey: string;
  libraries: string[];
}

export const googleMapsConfig: GoogleMapsConfig = {
  apiKey: process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || '',
  libraries: ['places', 'geometry', 'geocoding']
};

// Google Calendar API configuration
export interface GoogleCalendarConfig {
  apiKey: string;
  clientId: string;
  discoveryDoc: string;
  scopes: string[];
}

export const googleCalendarConfig: GoogleCalendarConfig = {
  apiKey: process.env.GOOGLE_CALENDAR_API_KEY || '',
  clientId: process.env.GOOGLE_OAUTH_CLIENT_ID || '',
  discoveryDoc: 'https://www.googleapis.com/discovery/v1/apis/calendar/v3/rest',
  scopes: ['https://www.googleapis.com/auth/calendar.events']
};

// Google Cloud Project Configuration
export const googleCloudConfig = {
  projectId: process.env.GOOGLE_CLOUD_PROJECT || 'studio-3079792767-5ecbe',
  location: process.env.GOOGLE_CLOUD_LOCATION || 'us-central1',
  apiKey: process.env.GOOGLE_AI_API_KEY || ''
};

// Service availability checks
export const isGoogleMapsAvailable = () => !!googleMapsConfig.apiKey;
export const isGoogleCalendarAvailable = () => !!googleCalendarConfig.apiKey;
export const isGoogleAIAvailable = () => !!googleCloudConfig.apiKey;

// Log service availability
if (typeof window === 'undefined') {
  console.log('🔧 Google Services Status:');
  console.log(`  ✅ Google AI: ${isGoogleAIAvailable() ? 'Available' : 'Missing API Key'}`);
  console.log(`  ${isGoogleMapsAvailable() ? '✅' : '⚠️'} Google Maps: ${isGoogleMapsAvailable() ? 'Available' : 'Missing API Key'}`);
  console.log(`  ${isGoogleCalendarAvailable() ? '✅' : '⚠️'} Google Calendar: ${isGoogleCalendarAvailable() ? 'Available' : 'Missing API Key'}`);
}
