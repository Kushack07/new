import { NextResponse } from 'next/server';
import { redisCache } from '@/lib/redis-cache';

export async function GET() {
  try {
    const health = await redisCache.healthCheck();
    return NextResponse.json(health);
  } catch (error) {
    return NextResponse.json(
      { 
        connected: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}
