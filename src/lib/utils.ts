import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"
import type { DailyPlanEvent } from "./definitions";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/**
 * Generates a Google Calendar event URL from a DailyPlanEvent.
 * @param event The event object from the daily plan.
 * @returns A string URL for creating a new Google Calendar event.
 */
export function getGoogleCalendarUrl(event: DailyPlanEvent): string {
  const baseUrl = 'https://www.google.com/calendar/render?action=TEMPLATE';

  // Helper to format time into YYYYMMDDTHHMMSSZ format
  const formatDateTime = (date: Date, time: string): string => {
    const [hours, minutes] = time.split(':');
    date.setHours(parseInt(hours, 10), parseInt(minutes, 10), 0, 0);
    return date.toISOString().replace(/-|:|\.\d{3}/g, '');
  };
  
  // Calculate the date for the event, starting from today
  const today = new Date();
  const eventDate = new Date(today.setDate(today.getDate() + (event.day - 1)));

  const startDate = new Date(eventDate);
  const endDate = new Date(eventDate);
  
  const startTimeFormatted = formatDateTime(startDate, event.startTime);
  const endTimeFormatted = formatDateTime(endDate, event.endTime);

  const params = new URLSearchParams({
    text: event.summary,
    dates: `${startTimeFormatted}/${endTimeFormatted}`,
    details: event.description,
    // ctz: 'America/New_York' // Optional: You can specify a timezone
  });

  return `${baseUrl}&${params.toString()}`;
}
