'use client';

import { ReactNode } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export type TimeOfDay = 'morning' | 'day' | 'evening';

interface TimeBasedSectionProps {
  timeOfDay: TimeOfDay;
  children: ReactNode;
}

const timeLabels: Record<TimeOfDay, string> = {
  morning: 'Morning',
  day: 'Day',
  evening: 'Evening',
};

const timeEmojis: Record<TimeOfDay, string> = {
  morning: '🌅',
  day: '☀️',
  evening: '🌙',
};

export function TimeBasedSection({ timeOfDay, children }: TimeBasedSectionProps) {
  return (
    <Card className="mb-6">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-xl">
          <span className="text-2xl">{timeEmojis[timeOfDay]}</span>
          {timeLabels[timeOfDay]}
        </CardTitle>
      </CardHeader>
      <CardContent>
        {children}
      </CardContent>
    </Card>
  );
}

export function getCurrentTimeOfDay(): TimeOfDay {
  const hour = new Date().getHours();
  if (hour >= 5 && hour < 12) {
    return 'morning';
  } else if (hour >= 12 && hour < 18) {
    return 'day';
  } else {
    return 'evening';
  }
}

