import { NextRequest, NextResponse } from 'next/server';
import { vertexAI } from '@/lib/vertex-ai-client';

export async function POST(request: NextRequest) {
  try {
    const { prompt } = await request.json();

    if (!prompt) {
      return NextResponse.json(
        { error: 'Prompt is required' },
        { status: 400 }
      );
    }

    // Test Vertex AI connection
    const response = await vertexAI.generateContent(
      prompt,
      'gemini-2.0-flash-exp',
      {
        temperature: 0.7,
        maxTokens: 500,
      }
    );

    return NextResponse.json({
      success: true,
      response,
      model: 'gemini-2.0-flash-exp',
      provider: 'Vertex AI',
    });

  } catch (error) {
    console.error('Vertex AI test error:', error);
    
    return NextResponse.json(
      { 
        error: error instanceof Error ? error.message : 'Unknown error',
        success: false,
      },
      { status: 500 }
    );
  }
}
