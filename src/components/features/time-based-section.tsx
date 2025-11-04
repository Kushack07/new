'use client';

import { ReactNode } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ChevronDown, ChevronUp } from 'lucide-react';

export type TimeOfDay = 'morning' | 'day' | 'evening';

interface TimeBasedSectionProps {
  timeOfDay: TimeOfDay;
  children: ReactNode;
  isActive?: boolean;
  isExpanded?: boolean;
  onToggle?: () => void;
}

const timeLabels: Record<TimeOfDay, string> = {
  morning: 'Morning',
  day: 'Afternoon',
  evening: 'Evening',
};

const timeEmojis: Record<TimeOfDay, string> = {
  morning: '🌅',
  day: '☀️',
  evening: '🌙',
};

const timeGradients: Record<TimeOfDay, string> = {
  morning: 'from-orange-100 to-yellow-100 dark:from-orange-950/20 dark:to-yellow-950/20',
  day: 'from-blue-100 to-cyan-100 dark:from-blue-950/20 dark:to-cyan-950/20',
  evening: 'from-purple-100 to-indigo-100 dark:from-purple-950/20 dark:to-indigo-950/20',
};

export function TimeBasedSection({ 
  timeOfDay, 
  children, 
  isActive = false, 
  isExpanded = true,
  onToggle 
}: TimeBasedSectionProps) {
  return (
    <Card className={`mb-6 transition-all duration-300 ${
      isActive 
        ? `bg-gradient-to-br ${timeGradients[timeOfDay]} border-primary/30 shadow-lg` 
        : 'hover:shadow-md'
    }`}>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-3 text-xl">
            <span className="text-2xl">{timeEmojis[timeOfDay]}</span>
            <div>
              <div className="flex items-center gap-2">
                {timeLabels[timeOfDay]}
                {isActive && (
                  <span className="text-xs bg-primary/20 text-primary px-2 py-1 rounded-full font-medium">
                    Current
                  </span>
                )}
              </div>
            </div>
          </CardTitle>
          
          {onToggle && (
            <Button
              variant="ghost"
              size="sm"
              onClick={onToggle}
              className="h-8 w-8 p-0"
            >
              {isExpanded ? (
                <ChevronUp className="h-4 w-4" />
              ) : (
                <ChevronDown className="h-4 w-4" />
              )}
            </Button>
          )}
        </div>
      </CardHeader>
      
      {isExpanded && (
        <CardContent className="pt-0">
          {children}
        </CardContent>
      )}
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

