import { NextRequest, NextResponse } from 'next/server';
import { calendarUtils } from '@/lib/google-calendar';

export async function POST(request: NextRequest) {
  try {
    const { accessToken, dailyPlan, startDate } = await request.json();

    if (!accessToken) {
      return NextResponse.json(
        { error: 'Access token is required' },
        { status: 400 }
      );
    }

    if (!dailyPlan || !Array.isArray(dailyPlan)) {
      return NextResponse.json(
        { error: 'Daily plan array is required' },
        { status: 400 }
      );
    }

    const result = await calendarUtils.setupDailyPlanIntegration(
      accessToken,
      dailyPlan,
      startDate ? new Date(startDate) : undefined
    );

    return NextResponse.json({
      success: result.success,
      calendarUrl: result.calendarUrl,
      eventsCreated: result.eventsCreated,
      errors: result.errors,
      message: result.success 
        ? `Successfully created ${result.eventsCreated} calendar events!`
        : 'Failed to create calendar events',
    });

  } catch (error) {
    console.error('Calendar integration error:', error);
    return NextResponse.json(
      { 
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
        eventsCreated: 0,
        errors: [error instanceof Error ? error.message : 'Unknown error'],
      },
      { status: 500 }
    );
  }
}
