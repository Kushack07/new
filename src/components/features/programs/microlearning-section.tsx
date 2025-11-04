'use client';

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Play } from 'lucide-react';
import { MicrolearningPlayer } from './microlearning-player';
import Image from 'next/image';
import { PlaceHolderImages } from '@/lib/placeholder-images';

interface MicrolearningCourse {
  id: string;
  title: string;
  description: string;
  episodes: Episode[];
  imageId: string;
}

interface Episode {
  id: string;
  title: string;
  videoUrl: string;
  overlayText?: string;
  interactivePrompts?: InteractivePrompt[];
  order: number;
}

interface InteractivePrompt {
  question: string;
  options: string[];
  onAnswer: (answer: string) => void;
}

const courses: MicrolearningCourse[] = [
  {
    id: 'heal-childhood-trauma',
    title: 'Heal Your Childhood Trauma',
    description: 'A gentle exploration of childhood wounds and pathways to healing.',
    imageId: 'meditation-anxiety-1',
    episodes: [
      {
        id: 'ep1',
        title: 'Episode 1: Roots of inner wounds',
        videoUrl: 'https://www.youtube.com/watch?v=example1',
        overlayText: 'Understanding how childhood experiences shape our adult lives',
        order: 1,
      },
      {
        id: 'ep2',
        title: 'Episode 2: Recognizing patterns',
        videoUrl: 'https://www.youtube.com/watch?v=example2',
        order: 2,
      },
    ],
  },
  {
    id: 'mental-reset',
    title: 'Mental Reset',
    description: 'Reset your mindset and create space for new possibilities.',
    imageId: 'meditation-focus-1',
    episodes: [
      {
        id: 'ep1-reset',
        title: 'Episode 1: How have you been feeling lately?',
        videoUrl: 'https://www.youtube.com/watch?v=example3',
        interactivePrompts: [
          {
            question: 'How have you been feeling lately?',
            options: ['Great!', 'OK', 'Could be better'],
            onAnswer: (answer: string) => {
              console.log('User answered:', answer);
            },
          },
        ],
        order: 1,
      },
    ],
  },
];

export function MicrolearningSection() {
  const [selectedCourse, setSelectedCourse] = useState<MicrolearningCourse | null>(null);

  if (selectedCourse) {
    return (
      <MicrolearningPlayer
        course={selectedCourse}
        onBack={() => setSelectedCourse(null)}
      />
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {courses.map((course) => {
        const placeholder = PlaceHolderImages.find((p) => p.id === course.imageId);
        return (
          <Card
            key={course.id}
            className="hover:shadow-lg transition-shadow cursor-pointer"
            onClick={() => setSelectedCourse(course)}
          >
            {placeholder && (
              <div className="relative w-full aspect-video overflow-hidden rounded-t-lg">
                <Image
                  src={placeholder.imageUrl}
                  alt={course.title}
                  fill
                  className="object-cover"
                  data-ai-hint={placeholder.imageHint}
                />
              </div>
            )}
            <CardHeader>
              <div className="flex items-center justify-between mb-2">
                <Badge variant="outline">Microlearning</Badge>
                <span className="text-sm text-muted-foreground">
                  {course.episodes.length} episodes
                </span>
              </div>
              <CardTitle>{course.title}</CardTitle>
              <CardDescription>{course.description}</CardDescription>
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
  );
}

