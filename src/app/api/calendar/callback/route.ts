import { NextRequest, NextResponse } from 'next/server';
import { calendarUtils } from '@/lib/google-calendar';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const code = searchParams.get('code');
    const error = searchParams.get('error');

    if (error) {
      return NextResponse.redirect(
        new URL(`/calendar-setup?error=${encodeURIComponent(error)}`, request.url)
      );
    }

    if (!code) {
      return NextResponse.redirect(
        new URL('/calendar-setup?error=no_code', request.url)
      );
    }

    const tokens = await calendarUtils.exchangeCodeForTokens(code);

    if (!tokens) {
      return NextResponse.redirect(
        new URL('/calendar-setup?error=token_exchange_failed', request.url)
      );
    }

    // Redirect back to the app with tokens
    const tokenParams = new URLSearchParams({
      access_token: tokens.access_token,
      ...(tokens.refresh_token && { refresh_token: tokens.refresh_token }),
      ...(tokens.expiry_date && { expiry_date: tokens.expiry_date.toString() }),
    });

    return NextResponse.redirect(
      new URL(`/calendar-setup?success=true&${tokenParams.toString()}`, request.url)
    );

  } catch (error) {
    console.error('Calendar callback error:', error);
    return NextResponse.redirect(
      new URL(`/calendar-setup?error=callback_failed`, request.url)
    );
  }
}
