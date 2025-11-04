import { NextRequest, NextResponse } from 'next/server';
import { redisCache } from '@/lib/redis-cache';

export async function POST(request: NextRequest) {
  try {
    const { userId, type, limit } = await request.json();

    if (!userId || !type) {
      return NextResponse.json(
        { error: 'userId and type are required' },
        { status: 400 }
      );
    }

    const rateLimit = await redisCache.checkRateLimit(
      userId, 
      type as 'ai' | 'chat', 
      limit || 10
    );
    
    return NextResponse.json(rateLimit);

  } catch (error) {
    return NextResponse.json(
      { 
        error: error instanceof Error ? error.message : 'Unknown error',
        allowed: false,
        remaining: 0,
        resetTime: Date.now() + 3600000,
      },
      { status: 500 }
    );
  }
}
