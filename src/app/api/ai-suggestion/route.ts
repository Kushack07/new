import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const { text } = await request.json();
    
    if (!text || text.trim().length < 10) {
      return NextResponse.json({ suggestion: '' });
    }

    const apiKey = process.env.GOOGLE_AI_API_KEY;
    
    if (!apiKey) {
      // Fallback suggestions when no API key
      return NextResponse.json({ 
        suggestion: getSmartFallbackSuggestion(text) 
      });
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
            text: `You are an empathetic assistant helping a user write a journal entry. Based on the beginning of their sentence, provide one thoughtful and encouraging way to complete it. Keep the suggestion concise (under 20 words) and directly related to the user's input.

User's partial entry: "${text}"

Your suggested completion (just the completion, no quotes):`
          }]
        }],
        generationConfig: {
          temperature: 0.7,
          maxOutputTokens: 50,
        }
      })
    });

    if (!response.ok) {
      throw new Error(`API request failed: ${response.status}`);
    }

    const data = await response.json();
    const suggestion = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || '';
    
    return NextResponse.json({ 
      suggestion: suggestion || getSmartFallbackSuggestion(text)
    });

  } catch (error) {
    console.error('AI suggestion error:', error);
    
    // Return smart fallback
    const { text } = await request.json();
    return NextResponse.json({ 
      suggestion: getSmartFallbackSuggestion(text || '')
    });
  }
}

function getSmartFallbackSuggestion(text: string): string {
  const lowerText = text.toLowerCase();
  
  if (lowerText.includes('feel') || lowerText.includes('feeling')) {
    return 'and I want to acknowledge these emotions with kindness.';
  } else if (lowerText.includes('today') || lowerText.includes('this morning')) {
    return 'and I\'m taking it one moment at a time.';
  } else if (lowerText.includes('work') || lowerText.includes('job')) {
    return 'and I\'m learning to set healthy boundaries.';
  } else if (lowerText.includes('stress') || lowerText.includes('anxious')) {
    return 'but I know this feeling will pass.';
  } else if (lowerText.includes('grateful') || lowerText.includes('thankful')) {
    return 'for the small moments of joy in my day.';
  } else if (lowerText.includes('tired') || lowerText.includes('exhausted')) {
    return 'and I deserve rest and self-compassion.';
  } else if (lowerText.includes('happy') || lowerText.includes('excited')) {
    return 'and I want to savor this positive energy.';
  } else if (lowerText.includes('sad') || lowerText.includes('down')) {
    return 'and I\'m allowing myself to feel without judgment.';
  } else if (lowerText.includes('overwhelmed')) {
    return 'but I can break things down into smaller, manageable steps.';
  } else {
    return 'and I\'m being gentle with myself through this.';
  }
}
