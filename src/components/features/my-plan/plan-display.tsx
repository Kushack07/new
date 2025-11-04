'use client';

import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/card';
import type { DailyPlanEvent } from '@/lib/definitions';
import { Button } from '@/components/ui/button';
import { CalendarPlus } from 'lucide-react';
import { getGoogleCalendarUrl } from '@/lib/utils';


interface PlanDisplayProps {
  plan: DailyPlanEvent[];
}

export function PlanDisplay({ plan }: PlanDisplayProps) {

  const planByDay = plan.reduce((acc, event) => {
    (acc[event.day] = acc[event.day] || []).push(event);
    return acc;
  }, {} as Record<number, DailyPlanEvent[]>);

  return (
    <main className="flex-1 p-4 md:p-6 lg:p-8">
      <div className="max-w-4xl mx-auto">
          <Card className="mb-8">
              <CardHeader>
                  <CardTitle>Your Personalized 7-Day Starter Plan</CardTitle>
                  <CardDescription>
                      Here is a weekly wellness plan crafted by your AI companion based on your goals. Add events to your calendar to stay on track.
                  </CardDescription>
              </CardHeader>
          </Card>

        <div className="space-y-8">
          {Object.entries(planByDay).map(([day, events]) => (
            <div key={day}>
              <h2 className="text-2xl font-bold mb-4 ml-2">Day {day}</h2>
              <div className="space-y-4">
                {events.sort((a, b) => a.startTime.localeCompare(b.startTime)).map((event, index) => (
                  <Card key={index}>
                    <CardContent className="p-4 flex items-start gap-4">
                      <div className="flex flex-col items-center justify-center text-center w-20 pt-1">
                        <p className="text-sm font-semibold text-primary">{event.startTime}</p>
                        <div className="h-4 border-l-2 border-dotted border-border my-1"></div>
                        <p className="text-xs text-muted-foreground">{event.endTime}</p>
                      </div>
                       <div className="flex-1">
                          <h3 className="font-semibold">{event.summary}</h3>
                          <p className="text-muted-foreground text-sm mb-3">{event.description}</p>
                           <Button asChild variant="outline" size="sm">
                                <a href={getGoogleCalendarUrl(event)} target="_blank" rel="noopener noreferrer">
                                    <CalendarPlus className="mr-2 h-4 w-4" />
                                    Add to Planner
                                </a>
                            </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
