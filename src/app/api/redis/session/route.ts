import { NextRequest, NextResponse } from 'next/server';
import { redisCache } from '@/lib/redis-cache';

export async function POST(request: NextRequest) {
  try {
    const { userId, sessionData } = await request.json();

    if (!userId) {
      return NextResponse.json(
        { error: 'userId is required' },
        { status: 400 }
      );
    }

    const success = await redisCache.cacheUserSession(userId, sessionData || {});
    
    return NextResponse.json({
      success,
      userId,
      sessionData,
      cached: success,
    });

  } catch (error) {
    return NextResponse.json(
      { 
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');

    if (!userId) {
      return NextResponse.json(
        { error: 'userId parameter is required' },
        { status: 400 }
      );
    }

    const sessionData = await redisCache.getCachedUserSession(userId);
    
    return NextResponse.json({
      userId,
      sessionData,
      found: sessionData !== null,
    });

  } catch (error) {
    return NextResponse.json(
      { 
        error: error instanceof Error ? error.message : 'Unknown error',
        userId: null,
        sessionData: null,
        found: false,
      },
      { status: 500 }
    );
  }
}
