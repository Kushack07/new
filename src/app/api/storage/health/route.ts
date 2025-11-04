import { NextResponse } from 'next/server';
import { cloudStorage } from '@/lib/google-cloud-storage';

export async function GET() {
  try {
    const health = await cloudStorage.healthCheck();
    return NextResponse.json(health);
  } catch (error) {
    return NextResponse.json(
      { 
        connected: false,
        bucketExists: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}
