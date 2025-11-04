import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const { message } = await request.json();
    if (!message) {
      return NextResponse.json({ error: 'Message is required' }, { status: 400 });
    }

    const apiKey = process.env.GOOGLE_AI_API_KEY || process.env.VERTEX_AI_API_KEY;
    if (!apiKey) {
      return NextResponse.json({ 
        response: "Hi there! I'm Raccu, your emotional support buddy. I'm here to listen and help you feel better. How are you doing today?",
        success: true 
      });
    }

    const model = process.env.GOOGLE_AI_MODEL || 'gemini-2.5-flash';
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;

    // Create a personalized prompt for Raccu
    const systemPrompt = `You are Raccu, a friendly and empathetic emotional support companion. You are:
- Warm, caring, and understanding
- A good listener who validates feelings
- Helpful with mental wellness and emotional support
- Encouraging and positive while being realistic
- Brief but meaningful in responses (2-3 sentences usually)
- Focused on emotional wellbeing, mindfulness, and self-care

Respond to the user's message with empathy and support. If appropriate, you can suggest simple wellness activities like breathing exercises, journaling, or mindfulness practices.

User message: ${message}`;

    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [
          {
            role: 'user',
            parts: [{ text: systemPrompt }],
          },
        ],
        generationConfig: {
          temperature: 0.7,
          topP: 0.8,
          topK: 40,
          maxOutputTokens: 200,
        },
      }),
    });

    const data = await res.json();
    if (!res.ok) {
      console.error('Google AI API error:', data);
      return NextResponse.json({
        response: "I'm having a little trouble connecting right now. Please try again in a moment. In the meantime, remember that you're doing great just by reaching out! 💙",
        success: false
      });
    }

    const reply = data?.candidates?.[0]?.content?.parts?.[0]?.text || 
                  "I'm here for you! How can I help support you today?";
    
    return NextResponse.json({ 
      response: reply,
      success: true 
    });
    
  } catch (err: any) {
    console.error('Chat API error:', err);
    return NextResponse.json({ 
      response: "I'm having a little trouble connecting right now. Please try again in a moment. Remember, I'm always here when you need support! 🌟",
      success: false 
    });
  }
}
