import { NextRequest, NextResponse } from 'next/server';
import { SentihealMongoDB } from '@/lib/mongodb-client';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { action, userId, data } = body;

    if (!action || !userId) {
      return NextResponse.json(
        { success: false, error: 'Missing action or userId' },
        { status: 400 }
      );
    }

    const mongodb = new SentihealMongoDB();
    await mongodb.init();

    let result;

    switch (action) {
      case 'save_preferences':
        result = await mongodb.saveUserPreferences(userId, data);
        return NextResponse.json({
          success: true,
          result: result,
        });

      case 'get_preferences':
        result = await mongodb.getUserPreferences(userId);
        return NextResponse.json({
          success: true,
          data: result,
        });

      case 'save_mood':
        result = await mongodb.saveMoodEntry(userId, data);
        return NextResponse.json({
          success: true,
          insertedId: result.insertedId,
        });

      case 'get_moods':
        result = await mongodb.getMoodEntries(userId, 10);
        return NextResponse.json({
          success: true,
          data: result,
        });

      case 'save_chat':
        result = await mongodb.saveChatMessage(userId, data);
        return NextResponse.json({
          success: true,
          insertedId: result.insertedId,
        });

      case 'get_chat':
        result = await mongodb.getChatHistory(userId, 10);
        return NextResponse.json({
          success: true,
          data: result,
        });

      default:
        return NextResponse.json(
          { success: false, error: 'Unknown action' },
          { status: 400 }
        );
    }
  } catch (error: any) {
    console.error('MongoDB test error:', error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
