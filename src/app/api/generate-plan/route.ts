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
    
    // Call the generateDailyPlan action
    const planOutput = await generateDailyPlan(body);
    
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
      return NextResponse.json(
        { success: false, error: 'AI generated empty plan' },
        { status: 500 }
      );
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
