import { NextResponse } from 'next/server';
import { calendarUtils } from '@/lib/google-calendar';

export async function GET() {
  try {
    const authUrl = calendarUtils.getCalendarAuthUrl();
    
    if (!authUrl) {
      return NextResponse.json(
        { error: 'Google Calendar not configured' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      authUrl,
      message: 'Visit this URL to authorize calendar access',
    });
  } catch (error) {
    return NextResponse.json(
      { 
        error: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}
