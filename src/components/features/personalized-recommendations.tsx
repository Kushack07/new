'use client';

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card';
import { UserCheck, Youtube } from 'lucide-react';
import { personalizedRecommendations } from '@/lib/data';
import Image from 'next/image';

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
        {personalizedRecommendations.map((rec) => (
          <a
            key={rec.id}
            href={rec.link}
            target="_blank"
            rel="noopener noreferrer"
            className="block group"
          >
            <Card className="overflow-hidden transition-all duration-300 hover:shadow-md hover:border-primary/50">
              <div className="grid grid-cols-3">
                <div className="relative col-span-1">
                  <Image
                    src={`https://img.youtube.com/vi/${rec.videoId}/mqdefault.jpg`}
                    alt={rec.title}
                    width={168}
                    height={94}
                    className="object-cover w-full h-full"
                  />
                   <div className="absolute inset-0 flex items-center justify-center bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Youtube className="w-8 h-8 text-white" />
                  </div>
                </div>
                <div className="col-span-2 p-3">
                   <h4 className="font-semibold text-sm leading-tight">{rec.title}</h4>
                   <p className="text-xs text-muted-foreground mt-1 italic">"{rec.reason}"</p>
                </div>
              </div>
            </Card>
          </a>
        ))}
      </CardContent>
    </Card>
  );
}
