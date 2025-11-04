import { NextResponse } from 'next/server';
import { SentihealMongoDB } from '@/lib/mongodb-client';

export async function GET() {
  try {
    const mongodb = new SentihealMongoDB();
    const healthCheck = await mongodb.healthCheck();
    
    return NextResponse.json(healthCheck);
  } catch (error: any) {
    return NextResponse.json({
      connected: false,
      database: 'sentiheal-main',
      error: error.message,
    });
  }
}
