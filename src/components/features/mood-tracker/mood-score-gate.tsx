'use client';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Lock } from 'lucide-react';

interface MoodScoreGateProps {
  checkInCount: number;
  targetCheckIns: number;
}

export function MoodScoreGate({ checkInCount, targetCheckIns }: MoodScoreGateProps) {
  const remaining = Math.max(0, targetCheckIns - checkInCount);
  const progress = Math.min(100, (checkInCount / targetCheckIns) * 100);
  const isUnlocked = checkInCount >= targetCheckIns;

  if (isUnlocked) {
    return (
      <Card className="border-primary">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg sm:text-xl">
            🎉 Mood Score Unlocked!
          </CardTitle>
          <CardDescription className="text-sm sm:text-base">You've completed {targetCheckIns} check-ins. View your mood score below.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-center py-4 sm:py-6">
            <div className="text-3xl sm:text-4xl font-bold text-primary mb-2">85</div>
            <p className="text-sm sm:text-base text-muted-foreground">Your current mood score</p>
            <p className="text-xs sm:text-sm text-muted-foreground mt-2">
              Based on your recent mood patterns and trends
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-dashed">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-lg sm:text-xl">
          <Lock className="w-4 h-4 sm:w-5 sm:h-5 text-muted-foreground" />
          Unlock Mood Score
        </CardTitle>
        <CardDescription className="text-sm sm:text-base">
          {remaining} check-in{remaining !== 1 ? 's' : ''} left to unlock the mood score
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <div className="flex justify-between text-xs sm:text-sm mb-2">
            <span>Progress</span>
            <span>{checkInCount} / {targetCheckIns}</span>
          </div>
          <Progress value={progress} className="h-2 sm:h-3" />
        </div>
        <div className="text-center py-2">
          <p className="text-xs sm:text-sm text-muted-foreground">
            Keep checking in daily to unlock insights about your mood patterns!
          </p>
        </div>
      </CardContent>
    </Card>
  );
}

