/**
 * Google Calendar Integration
 * Fast and reliable calendar management for daily plans
 */

// Conditional import for Google APIs to avoid server-side issues
let google: any;
if (typeof window === 'undefined') {
  try {
    google = require('googleapis').google;
  } catch (error) {
    console.warn('Google APIs not available:', error);
  }
}

export interface CalendarEvent {
  id?: string;
  summary: string;
  description?: string;
  start: {
    dateTime: string;
    timeZone?: string;
  };
  end: {
    dateTime: string;
    timeZone?: string;
  };
  colorId?: string;
  reminders?: {
    useDefault: boolean;
    overrides?: Array<{
      method: 'email' | 'popup';
      minutes: number;
    }>;
  };
}

export interface DailyPlanEvent {
  day: number;
  summary: string;
  description: string;
  startTime: string; // HH:MM format
  endTime: string;   // HH:MM format
}

export class GoogleCalendarManager {
  private calendar: any;
  private auth: any;

  constructor() {
    if (!google) {
      console.warn('Google Calendar not available, calendar operations will be disabled');
      return;
    }

    try {
      // Initialize OAuth2 client
      this.auth = new google.auth.OAuth2(
        process.env.GOOGLE_OAUTH_CLIENT_ID,
        process.env.GOOGLE_OAUTH_CLIENT_SECRET,
        process.env.GOOGLE_OAUTH_REDIRECT_URI || 'http://localhost:3002/auth/google/callback'
      );

      this.calendar = google.calendar({ version: 'v3', auth: this.auth });
    } catch (error) {
      console.warn('Failed to initialize Google Calendar:', error);
    }
  }

  /**
   * Set access token for authenticated requests
   */
  setAccessToken(accessToken: string, refreshToken?: string): void {
    if (!this.auth) return;

    this.auth.setCredentials({
      access_token: accessToken,
      refresh_token: refreshToken,
    });
  }

  /**
   * Get OAuth2 authorization URL
   */
  getAuthUrl(): string {
    if (!this.auth) return '';

    const scopes = [
      'https://www.googleapis.com/auth/calendar',
      'https://www.googleapis.com/auth/calendar.events',
    ];

    return this.auth.generateAuthUrl({
      access_type: 'offline',
      scope: scopes,
      prompt: 'consent',
    });
  }

  /**
   * Exchange authorization code for tokens
   */
  async getTokens(code: string): Promise<{
    access_token: string;
    refresh_token?: string;
    expiry_date?: number;
  } | null> {
    if (!this.auth) return null;

    try {
      const { tokens } = await this.auth.getToken(code);
      this.auth.setCredentials(tokens);
      return tokens;
    } catch (error) {
      console.error('Error getting tokens:', error);
      return null;
    }
  }

  /**
   * Create a single calendar event
   */
  async createEvent(
    event: CalendarEvent,
    calendarId: string = 'primary'
  ): Promise<string | null> {
    if (!this.calendar) return null;

    try {
      const response = await this.calendar.events.insert({
        calendarId,
        resource: {
          ...event,
          reminders: event.reminders || {
            useDefault: false,
            overrides: [
              { method: 'popup', minutes: 10 },
            ],
          },
        },
      });

      console.log(`✅ Created calendar event: ${event.summary}`);
      return response.data.id;
    } catch (error) {
      console.error('Error creating calendar event:', error);
      return null;
    }
  }

  /**
   * Create multiple events from daily plan
   */
  async createDailyPlanEvents(
    dailyPlan: DailyPlanEvent[],
    startDate: Date = new Date(),
    calendarId: string = 'primary'
  ): Promise<{
    success: boolean;
    createdEvents: string[];
    errors: string[];
  }> {
    if (!this.calendar) {
      return {
        success: false,
        createdEvents: [],
        errors: ['Google Calendar not available'],
      };
    }

    const createdEvents: string[] = [];
    const errors: string[] = [];

    try {
      // Create events for each day
      for (const planEvent of dailyPlan) {
        try {
          // Calculate the actual date for this day
          const eventDate = new Date(startDate);
          eventDate.setDate(startDate.getDate() + (planEvent.day - 1));

          // Parse start and end times
          const [startHour, startMinute] = planEvent.startTime.split(':').map(Number);
          const [endHour, endMinute] = planEvent.endTime.split(':').map(Number);

          // Create start and end DateTime objects
          const startDateTime = new Date(eventDate);
          startDateTime.setHours(startHour, startMinute, 0, 0);

          const endDateTime = new Date(eventDate);
          endDateTime.setHours(endHour, endMinute, 0, 0);

          const calendarEvent: CalendarEvent = {
            summary: planEvent.summary,
            description: `${planEvent.description}\n\n🌱 Generated by Sentiheal - Your AI Wellness Companion`,
            start: {
              dateTime: startDateTime.toISOString(),
              timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
            },
            end: {
              dateTime: endDateTime.toISOString(),
              timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
            },
            colorId: '10', // Green color for wellness events
            reminders: {
              useDefault: false,
              overrides: [
                { method: 'popup', minutes: 10 },
                { method: 'popup', minutes: 5 },
              ],
            },
          };

          const eventId = await this.createEvent(calendarEvent, calendarId);
          if (eventId) {
            createdEvents.push(eventId);
          } else {
            errors.push(`Failed to create event: ${planEvent.summary}`);
          }

          // Small delay to avoid rate limiting
          await new Promise(resolve => setTimeout(resolve, 100));

        } catch (error) {
          const errorMsg = `Error creating event "${planEvent.summary}": ${error}`;
          console.error(errorMsg);
          errors.push(errorMsg);
        }
      }

      return {
        success: createdEvents.length > 0,
        createdEvents,
        errors,
      };

    } catch (error) {
      console.error('Error creating daily plan events:', error);
      return {
        success: false,
        createdEvents,
        errors: [error instanceof Error ? error.message : 'Unknown error'],
      };
    }
  }

  /**
   * List upcoming events
   */
  async listEvents(
    maxResults: number = 10,
    calendarId: string = 'primary'
  ): Promise<CalendarEvent[]> {
    if (!this.calendar) return [];

    try {
      const response = await this.calendar.events.list({
        calendarId,
        timeMin: new Date().toISOString(),
        maxResults,
        singleEvents: true,
        orderBy: 'startTime',
      });

      return response.data.items || [];
    } catch (error) {
      console.error('Error listing calendar events:', error);
      return [];
    }
  }

  /**
   * Delete an event
   */
  async deleteEvent(
    eventId: string,
    calendarId: string = 'primary'
  ): Promise<boolean> {
    if (!this.calendar) return false;

    try {
      await this.calendar.events.delete({
        calendarId,
        eventId,
      });

      console.log(`✅ Deleted calendar event: ${eventId}`);
      return true;
    } catch (error) {
      console.error('Error deleting calendar event:', error);
      return false;
    }
  }

  /**
   * Update an event
   */
  async updateEvent(
    eventId: string,
    event: Partial<CalendarEvent>,
    calendarId: string = 'primary'
  ): Promise<boolean> {
    if (!this.calendar) return false;

    try {
      await this.calendar.events.update({
        calendarId,
        eventId,
        resource: event,
      });

      console.log(`✅ Updated calendar event: ${eventId}`);
      return true;
    } catch (error) {
      console.error('Error updating calendar event:', error);
      return false;
    }
  }

  /**
   * Check if user has calendar access
   */
  async checkAccess(): Promise<{
    hasAccess: boolean;
    error?: string;
  }> {
    if (!this.calendar) {
      return {
        hasAccess: false,
        error: 'Google Calendar not available',
      };
    }

    try {
      await this.calendar.calendarList.list({
        maxResults: 1,
      });

      return { hasAccess: true };
    } catch (error) {
      return {
        hasAccess: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  /**
   * Get user's calendars
   */
  async getCalendars(): Promise<Array<{
    id: string;
    summary: string;
    primary?: boolean;
    accessRole: string;
  }>> {
    if (!this.calendar) return [];

    try {
      const response = await this.calendar.calendarList.list();
      return response.data.items || [];
    } catch (error) {
      console.error('Error getting calendars:', error);
      return [];
    }
  }

  /**
   * Create a dedicated Sentiheal calendar
   */
  async createSentihealCalendar(): Promise<string | null> {
    if (!this.calendar) return null;

    try {
      const response = await this.calendar.calendars.insert({
        resource: {
          summary: 'Sentiheal Wellness Plan',
          description: 'AI-generated wellness activities and mindfulness practices',
          timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
        },
      });

      const calendarId = response.data.id;
      console.log(`✅ Created Sentiheal calendar: ${calendarId}`);
      return calendarId;
    } catch (error) {
      console.error('Error creating Sentiheal calendar:', error);
      return null;
    }
  }
}

// Utility functions for easy integration
export class CalendarIntegrationUtils {
  private calendarManager: GoogleCalendarManager;

  constructor() {
    this.calendarManager = new GoogleCalendarManager();
  }

  /**
   * Quick setup for daily plan integration
   */
  async setupDailyPlanIntegration(
    accessToken: string,
    dailyPlan: DailyPlanEvent[],
    startDate?: Date
  ): Promise<{
    success: boolean;
    calendarUrl?: string;
    eventsCreated: number;
    errors: string[];
  }> {
    this.calendarManager.setAccessToken(accessToken);

    // Check access first
    const accessCheck = await this.calendarManager.checkAccess();
    if (!accessCheck.hasAccess) {
      return {
        success: false,
        eventsCreated: 0,
        errors: [accessCheck.error || 'No calendar access'],
      };
    }

    // Create events
    const result = await this.calendarManager.createDailyPlanEvents(
      dailyPlan,
      startDate
    );

    return {
      success: result.success,
      calendarUrl: 'https://calendar.google.com',
      eventsCreated: result.createdEvents.length,
      errors: result.errors,
    };
  }

  /**
   * Get authorization URL for calendar access
   */
  getCalendarAuthUrl(): string {
    return this.calendarManager.getAuthUrl();
  }

  /**
   * Exchange auth code for tokens
   */
  async exchangeCodeForTokens(code: string) {
    return await this.calendarManager.getTokens(code);
  }
}

// Export default instance
export const googleCalendar = new GoogleCalendarManager();
export const calendarUtils = new CalendarIntegrationUtils();
