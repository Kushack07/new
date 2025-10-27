'use client';

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { UserCheck } from 'lucide-react';
import { personalizedRecommendations } from '@/lib/data';

export function PersonalizedRecommendations() {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <UserCheck />
          Personalized For You
        </CardTitle>
        <CardDescription>
          AI-powered recommendations based on your recent activity and mood trends.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <ul className="space-y-4">
          {personalizedRecommendations.map((rec, index) => (
            <li key={rec.id}>
              <div className="flex flex-col gap-2">
                <div className="flex items-start gap-3">
                  <div className="flex-shrink-0 h-8 w-8 rounded-full bg-secondary text-secondary-foreground flex items-center justify-center mt-1">
                    <rec.Icon className="h-5 w-5" />
                  </div>
                  <div className="flex-1">
                    <a 
                      href={rec.link} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="font-semibold text-sm hover:underline"
                    >
                      {rec.title}
                    </a>
                    <p className="text-xs text-muted-foreground mt-1">
                      {rec.description}
                    </p>
                     <p className="text-xs text-accent-foreground/80 mt-2 font-light italic">
                      "{rec.reason}"
                    </p>
                  </div>
                </div>
              </div>
              {index < personalizedRecommendations.length - 1 && <Separator className="mt-4" />}
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}
