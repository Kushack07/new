import { NextRequest, NextResponse } from 'next/server';
import { generateDailyPlan } from '@/app/actions';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    // Validate required fields
    if (!body.goals || !body.currentFeeling) {
      return NextResponse.json(
        { error: 'Missing required fields: goals and currentFeeling' },
        { status: 400 }
      );
    }

    console.log('🤖 Generating daily plan via API route...');
    console.log('📋 Request data:', { 
      goals: body.goals?.length || 0, 
      currentFeeling: body.currentFeeling?.length || 0,
      hasChat: !!body.chatHistory 
    });
    
    // Helper: create a simple deterministic fallback plan when AI isn't available
    const makeFallbackPlan = () => {
      const days = 7;
      const slots = [
        { start: '07:30', end: '07:40', summary: '🌅 Morning Mindfulness', description: 'Start your day with 10 minutes of mindful breathing.' },
        { start: '13:00', end: '13:10', summary: '🌿 Midday Reset', description: 'Take a short walk or do the 5-4-3-2-1 grounding exercise.' },
        { start: '21:00', end: '21:10', summary: '🌙 Wind-down', description: 'Light stretch and gratitude note in your journal.' },
      ];
      const personalize = (text: string) => {
        const feeling = Array.isArray(body.currentFeeling) && body.currentFeeling[0] ? body.currentFeeling[0] : 'calm';
        const goal = Array.isArray(body.goals) && body.goals[0] ? body.goals[0] : 'wellness';
        return text.replace('mindful', goal).replace('Mindfulness', 'Mindfulness').concat(` • Focus: ${goal}, Mood: ${feeling}`);
      };
      const dailyPlan = Array.from({ length: days }).flatMap((_, i) =>
        slots.slice(0, 2 + (i % 2 === 0 ? 1 : 0)).map((slot) => ({
          day: i + 1,
          summary: personalize(slot.summary),
          description: slot.description,
          startTime: slot.start,
          endTime: slot.end,
        }))
      );
      return { dailyPlan };
    };

    // Call the generateDailyPlan action
    let planOutput = null as any;
    try {
      planOutput = await generateDailyPlan(body);
    } catch (aiErr) {
      console.warn('⚠️ AI plan generation failed, serving fallback plan:', aiErr);
      planOutput = makeFallbackPlan();
    }
    
    console.log('🔍 Plan generation result:', { 
      hasOutput: !!planOutput, 
      hasDailyPlan: !!planOutput?.dailyPlan,
      planLength: planOutput?.dailyPlan?.length || 0
    });
    
    if (!planOutput) {
      return NextResponse.json(
        { success: false, error: 'No response from AI plan generation' },
        { status: 500 }
      );
    }
    
    if (!planOutput.dailyPlan) {
      console.warn('⚠️ Empty plan from AI, generating fallback plan.');
      planOutput = makeFallbackPlan();
    }

    console.log('✅ Daily plan generated successfully with', planOutput.dailyPlan.length, 'activities');
    
    return NextResponse.json({
      success: true,
      dailyPlan: planOutput.dailyPlan,
    });

  } catch (error: any) {
    console.error('Error generating daily plan:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: error.message || 'Internal server error while generating plan' 
      },
      { status: 500 }
    );
  }
}
