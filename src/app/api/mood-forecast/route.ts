import { NextRequest, NextResponse } from 'next/server';

export async function GET() {
  return handleMoodForecast();
}

export async function POST() {
  return handleMoodForecast();
}

async function handleMoodForecast() {
  try {
    const apiKey = process.env.GOOGLE_AI_API_KEY;
    
    if (!apiKey) {
      // Intelligent fallback when no API key
      return NextResponse.json(getIntelligentFallbackForecast());
    }

    // Direct Google AI API call
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-latest:generateContent?key=${apiKey}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: [{
          parts: [{
            text: `You are a mood forecasting AI. Based on general patterns of human emotion and well-being, predict tomorrow's mood outlook. Consider factors like:
- Natural emotional cycles
- Common daily stressors and recovery patterns
- The importance of self-care and mindfulness

Provide a prediction in this exact format:
Mood: [Optimistic/Neutral/Reflective/Energetic/Balanced]
Confidence: [0.75-0.95]
Reasoning: [Brief explanation focusing on self-care and emotional awareness, under 100 words]`
          }]
        }],
        generationConfig: {
          temperature: 0.6,
          maxOutputTokens: 200,
        }
      })
    });

    if (!response.ok) {
      throw new Error(`API request failed: ${response.status}`);
    }

    const data = await response.json();
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text || '';
    
    // Parse AI response
    const moodMatch = text.match(/Mood:\s*([^\n]+)/i);
    const confidenceMatch = text.match(/Confidence:\s*([\d.]+)/i);
    const reasoningMatch = text.match(/Reasoning:\s*([^\n]+)/i);

    const predictedMood = moodMatch?.[1]?.trim() || 'Optimistic';
    const confidence = parseFloat(confidenceMatch?.[1] || '0.85');
    const reasoning = reasoningMatch?.[1]?.trim() || 'Your emotional journey is unique, and tomorrow brings new opportunities for growth and self-discovery.';

    return NextResponse.json({
      predictedMood,
      confidence: Math.min(Math.max(confidence, 0.75), 0.95),
      reasoning,
    });

  } catch (error) {
    console.error('Mood forecast error:', error);
    return NextResponse.json(getIntelligentFallbackForecast());
  }
}

function getIntelligentFallbackForecast() {
  const hour = new Date().getHours();
  const dayOfWeek = new Date().getDay();
  
  let predictedMood = 'Optimistic';
  let reasoning = '';
  let confidence = 0.82;
  
  // Weekend vs weekday patterns
  if (dayOfWeek === 0 || dayOfWeek === 6) {
    predictedMood = 'Reflective';
    reasoning = 'Weekends often bring opportunities for rest and self-reflection. Take time to recharge and connect with what matters most to you.';
    confidence = 0.78;
  } else if (dayOfWeek === 1) {
    predictedMood = 'Energetic';
    reasoning = 'New weeks bring fresh starts and possibilities. Channel this energy into meaningful activities and self-care practices.';
    confidence = 0.85;
  } else if (dayOfWeek === 5) {
    predictedMood = 'Optimistic';
    reasoning = 'As the week winds down, there\'s often a sense of accomplishment and anticipation for rest. Celebrate your progress.';
    confidence = 0.88;
  } else {
    // Mid-week
    const moods = ['Focused', 'Balanced', 'Determined'];
    predictedMood = moods[Math.floor(Math.random() * moods.length)];
    reasoning = 'Mid-week energy can vary, but maintaining consistent self-care routines helps create emotional stability and resilience.';
    confidence = 0.80;
  }
  
  // Time-based adjustments
  if (hour < 6 || hour > 22) {
    reasoning += ' Remember that rest is essential for emotional well-being.';
  }

  return {
    predictedMood,
    confidence,
    reasoning,
  };
}
