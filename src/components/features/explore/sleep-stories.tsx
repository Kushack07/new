'use client';

import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card";
import { sleepStories } from "@/lib/data";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import { Moon, Play } from "lucide-react";
import Image from "next/image";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export function SleepStories() {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2"><Moon /> Sleep Stories</CardTitle>
        <CardDescription>Drift off to our soothing bedtime stories for adults.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {sleepStories.map(story => {
          const placeholder = PlaceHolderImages.find(p => p.id === story.imageId);
          return (
            <div key={story.id} className="relative overflow-hidden rounded-lg group">
              {placeholder && (
                <Image
                  src={placeholder.imageUrl}
                  alt={story.title}
                  width={600}
                  height={200}
                  data-ai-hint={placeholder.imageHint}
                  className="w-full h-32 object-cover"
                />
              )}
              <div className="absolute inset-0 bg-gradient-to-r from-black/70 to-transparent p-4 flex flex-col justify-between">
                <div>
                    <h3 className="text-lg font-bold text-white">{story.title}</h3>
                    <p className="text-xs text-white/80">{story.narrator}</p>
                </div>
                 <div className="flex items-center justify-between">
                    <Badge variant="secondary" className="bg-black/50 text-white border-none">{story.duration}</Badge>
                    <Button size="sm" className="bg-white/20 text-white hover:bg-white/30 backdrop-blur-sm">
                        <Play className="mr-2 h-4 w-4" />
                        Play
                    </Button>
                </div>
              </div>
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}
