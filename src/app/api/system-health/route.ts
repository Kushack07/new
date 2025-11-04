import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  const healthCheck: any = {
    timestamp: new Date().toISOString(),
    status: 'checking',
    apis: {},
    databases: {},
    features: {},
    environment: {}
  };

  try {
    // Check Environment Variables
    healthCheck.environment = {
      firebase: {
        projectId: !!process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
        apiKey: !!process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
        databaseUrl: !!process.env.NEXT_PUBLIC_FIREBASE_DATABASE_URL,
      },
      googleAI: {
        apiKey: !!process.env.GOOGLE_AI_API_KEY,
        vertexAI: !!process.env.VERTEX_AI_API_KEY,
        visionAPI: !!process.env.GOOGLE_VISION_API_KEY,
        calendarAPI: !!process.env.GOOGLE_CALENDAR_API_KEY,
      },
      databases: {
        mongodb: !!process.env.MONGODB_URI,
        redis: !!process.env.UPSTASH_REDIS_REST_URL,
      },
      features: {
        speechRecognition: process.env.ENABLE_SPEECH_RECOGNITION === 'true',
        visionAPI: process.env.GOOGLE_VISION_API_ENABLED === 'true',
        speechAPI: process.env.GOOGLE_SPEECH_API_ENABLED === 'true',
        ttsAPI: process.env.GOOGLE_TTS_API_ENABLED === 'true',
      }
    };

    // Test Google AI API
    try {
      const apiKey = process.env.GOOGLE_AI_API_KEY || process.env.VERTEX_AI_API_KEY;
      if (apiKey) {
        const model = process.env.GOOGLE_AI_MODEL || 'gemini-2.5-flash';
        const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;
        
        const testResponse = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ role: 'user', parts: [{ text: 'Test connection' }] }],
            generationConfig: { maxOutputTokens: 10 }
          }),
        });
        
        healthCheck.apis.googleAI = {
          status: testResponse.ok ? 'working' : 'error',
          statusCode: testResponse.status,
          model: model
        };
      } else {
        healthCheck.apis.googleAI = { status: 'no_api_key' };
      }
    } catch (error) {
      healthCheck.apis.googleAI = { status: 'error', error: error instanceof Error ? error.message : 'Unknown error' };
    }

    // Test Chat API
    try {
      const chatResponse = await fetch(`${request.nextUrl.origin}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: 'Health check test' }),
      });
      
      healthCheck.apis.chat = {
        status: chatResponse.ok ? 'working' : 'error',
        statusCode: chatResponse.status
      };
    } catch (error) {
      healthCheck.apis.chat = { status: 'error', error: error instanceof Error ? error.message : 'Unknown error' };
    }

    // Test AI Suggestion API
    try {
      const suggestionResponse = await fetch(`${request.nextUrl.origin}/api/ai-suggestion`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          journalEntry: 'Test entry for health check',
          mood: 'neutral'
        }),
      });
      
      healthCheck.apis.aiSuggestion = {
        status: suggestionResponse.ok ? 'working' : 'error',
        statusCode: suggestionResponse.status
      };
    } catch (error) {
      healthCheck.apis.aiSuggestion = { status: 'error', error: error instanceof Error ? error.message : 'Unknown error' };
    }

    // Test Mood Forecast API
    try {
      const forecastResponse = await fetch(`${request.nextUrl.origin}/api/mood-forecast`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          recentMoods: [{ mood: 'happy', date: new Date().toISOString() }],
          preferences: {}
        }),
      });
      
      healthCheck.apis.moodForecast = {
        status: forecastResponse.ok ? 'working' : 'error',
        statusCode: forecastResponse.status
      };
    } catch (error) {
      healthCheck.apis.moodForecast = { status: 'error', error: error instanceof Error ? error.message : 'Unknown error' };
    }

    // Check MongoDB Connection
    try {
      if (process.env.MONGODB_URI) {
        // Simple connection test - we'll just check if the URI is valid format
        const mongoUri = process.env.MONGODB_URI;
        const isValidUri = mongoUri.includes('mongodb://') || mongoUri.includes('mongodb+srv://');
        
        healthCheck.databases.mongodb = {
          status: isValidUri ? 'configured' : 'invalid_uri',
          uri: mongoUri.split('@')[1] || 'hidden' // Hide credentials
        };
      } else {
        healthCheck.databases.mongodb = { status: 'not_configured' };
      }
    } catch (error) {
      healthCheck.databases.mongodb = { status: 'error', error: error instanceof Error ? error.message : 'Unknown error' };
    }

    // Check Redis Connection
    try {
      if (process.env.DISABLE_REDIS_CACHE === 'true') {
        healthCheck.databases.redis = { 
          status: 'disabled',
          message: 'Redis caching disabled via environment flag'
        };
      } else if (process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN) {
        const redisUrl = process.env.UPSTASH_REDIS_REST_URL;
        const redisToken = process.env.UPSTASH_REDIS_REST_TOKEN;
        
        // Test Redis connection
        const redisResponse = await fetch(`${redisUrl}/ping`, {
          headers: { 'Authorization': `Bearer ${redisToken}` }
        });
        
        healthCheck.databases.redis = {
          status: redisResponse.ok ? 'working' : 'error',
          statusCode: redisResponse.status,
          url: redisUrl.replace(/\/\/.*@/, '//***@') // Hide credentials
        };
      } else {
        healthCheck.databases.redis = { status: 'not_configured' };
      }
    } catch (error) {
      healthCheck.databases.redis = { status: 'error', error: error instanceof Error ? error.message : 'Unknown error' };
    }

    // Feature Status Summary
    healthCheck.features = {
      chatbot: healthCheck.apis.chat?.status === 'working',
      aiSuggestions: healthCheck.apis.aiSuggestion?.status === 'working',
      moodForecasting: healthCheck.apis.moodForecast?.status === 'working',
      emotionMirroring: true, // Client-side feature
      voiceInput: healthCheck.environment.features.speechRecognition,
      dataStorage: healthCheck.databases.mongodb?.status === 'working' || healthCheck.databases.mongodb?.status === 'configured',
      caching: healthCheck.databases.redis?.status === 'working',
    };

    // Overall Status
    const criticalAPIs = [
      healthCheck.apis.chat?.status === 'working',
      healthCheck.environment.firebase.projectId,
      healthCheck.environment.firebase.apiKey
    ];
    
    const workingAPIs = Object.values(healthCheck.apis).filter((api: any) => api.status === 'working').length;
    const totalAPIs = Object.keys(healthCheck.apis).length;
    
    healthCheck.status = criticalAPIs.every(Boolean) ? 'healthy' : 'degraded';
    healthCheck.summary = {
      workingAPIs: `${workingAPIs}/${totalAPIs}`,
      criticalFeatures: criticalAPIs.every(Boolean) ? 'working' : 'issues',
      readyForDeployment: criticalAPIs.every(Boolean) && workingAPIs >= totalAPIs * 0.7
    };

    return NextResponse.json(healthCheck);
    
  } catch (error) {
    healthCheck.status = 'error';
    healthCheck.error = error instanceof Error ? error.message : 'Unknown error';
    return NextResponse.json(healthCheck, { status: 500 });
  }
}
