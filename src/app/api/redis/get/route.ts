import { NextRequest, NextResponse } from 'next/server';
import { redis } from '@/lib/redis';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const key = searchParams.get('key');

    if (!key) {
      return NextResponse.json(
        { error: 'Key parameter is required' },
        { status: 400 }
      );
    }

    const value = await redis.get(key);
    const exists = await redis.exists(key);
    
    return NextResponse.json({
      key,
      value,
      exists,
      found: value !== null,
    });

  } catch (error) {
    return NextResponse.json(
      { 
        error: error instanceof Error ? error.message : 'Unknown error',
        key: null,
        value: null,
        exists: false,
      },
      { status: 500 }
    );
  }
}
