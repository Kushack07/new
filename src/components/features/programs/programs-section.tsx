'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Play, Clock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Image from 'next/image';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { LockedContentCard } from '@/components/features/locked-content-card';

interface Program {
  id: string;
  title: string;
  type: 'course' | 'single';
  description: string;
  duration?: string;
  imageId: string;
}

const programs: Program[] = [
  {
    id: 'stress-management-course',
    title: 'Stress Management Masterclass',
    type: 'course',
    description: 'A comprehensive 7-day course on managing stress and building resilience.',
    duration: '7 days',
    imageId: 'meditation-anxiety-1',
  },
  {
    id: 'sleep-better-single',
    title: 'Better Sleep Tonight',
    type: 'single',
    description: 'A 15-minute guided practice for improving sleep quality.',
    duration: '15 min',
    imageId: 'meditation-sleep-1',
  },
];

export function ProgramsSection() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold mb-2">Courses</h2>
        <p className="text-muted-foreground mb-4">Structured programs for deeper learning</p>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {programs
            .filter((p) => p.type === 'course')
            .map((program) => {
              const placeholder = PlaceHolderImages.find((p) => p.id === program.imageId);
              return (
                <Card key={program.id} className="hover:shadow-lg transition-shadow cursor-pointer">
                  {placeholder && (
                    <div className="relative w-full aspect-video overflow-hidden rounded-t-lg">
                      <Image
                        src={placeholder.imageUrl}
                        alt={program.title}
                        fill
                        className="object-cover"
                        data-ai-hint={placeholder.imageHint}
                      />
                    </div>
                  )}
                  <CardHeader>
                    <div className="flex items-center justify-between mb-2">
                      <Badge variant="secondary">Course</Badge>
                      {program.duration && (
                        <div className="flex items-center gap-1 text-sm text-muted-foreground">
                          <Clock className="w-4 h-4" />
                          {program.duration}
                        </div>
                      )}
                    </div>
                    <CardTitle>{program.title}</CardTitle>
                    <CardDescription>{program.description}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Button className="w-full" variant="outline">
                      <Play className="w-4 h-4 mr-2" />
                      Start Course
                    </Button>
                  </CardContent>
                </Card>
              );
            })}
        </div>
      </div>

      <div>
        <h2 className="text-2xl font-semibold mb-2">Singles</h2>
        <p className="text-muted-foreground mb-4">Bite-sized audio practices</p>
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {['Walking', 'Sleep', 'Cooking', 'Running'].map((title) => (
            <LockedContentCard
              key={title}
              title={title}
              description="Premium content"
              onUnlock={() => {
                // In production, navigate to subscription page
                console.log('Navigate to subscription');
              }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

