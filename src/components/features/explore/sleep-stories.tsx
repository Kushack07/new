'use client';

import { useState } from "react";
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card";
import { sleepStories } from "@/lib/data";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import { Moon, Play } from "lucide-react";
import Image from "next/image";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { AudioContentWrapper } from "@/components/features/audio-content-wrapper";
import { sanitizeVideoId } from "@/lib/youtube-utils";

export function SleepStories() {
  const [selectedStory, setSelectedStory] = useState<string | null>(null);
  const youtubeMap: Record<string, string> = {
    // sleep-1: The Whispering Woods — Eva Green
    'sleep-1': sanitizeVideoId('wt0istn9-6s', 'story'),
    // sleep-2: Starlight Voyage
    'sleep-2': sanitizeVideoId('eiNFxz2XxlI', 'story'),
  };
  return (
    <>
    <Card className="border-0 shadow-calm bg-gradient-to-br from-white to-secondary/30 dark:from-card dark:to-secondary/20">
      <CardHeader className="pb-4">
        <CardTitle className="flex items-center gap-3 text-2xl">
          <div className="p-2 rounded-xl bg-primary/10">
            <Moon className="w-5 h-5 text-primary" />
          </div>
          Sleep Stories
        </CardTitle>
        <CardDescription className="text-base">Drift off peacefully with our soothing bedtime stories for adults, narrated by calming voices.</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto pb-4 -mx-4 px-4">
          <div className="flex gap-4 min-w-max">
            {sleepStories.map(story => {
          const placeholder = PlaceHolderImages.find(p => p.id === story.imageId);
          return (
            <div key={story.id} className="relative overflow-hidden rounded-2xl group w-80 flex-shrink-0 shadow-calm hover:shadow-xl transition-all duration-300 hover:-translate-y-1 cursor-pointer" onClick={() => setSelectedStory(story.id)}>
              {placeholder && (
                <div className="relative w-full h-48 overflow-hidden">
                  <Image
                    src={placeholder.imageUrl}
                    alt={story.title}
                    width={600}
                    height={200}
                    data-ai-hint={placeholder.imageHint}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent"></div>
                </div>
              )}
              <div className="absolute inset-0 p-5 flex flex-col justify-between">
                <div>
                    <h3 className="text-xl font-bold text-white mb-1 group-hover:text-primary-foreground transition-colors">{story.title}</h3>
                    <p className="text-sm text-white/90 font-medium">{story.narrator}</p>
                </div>
                 <div className="flex items-center justify-between mt-auto">
                    <Badge variant="secondary" className="bg-black/40 backdrop-blur-sm text-white border-none rounded-full px-3 py-1">{story.duration}</Badge>
                    <Button 
                      size="sm" 
                      className="rounded-full bg-white/20 text-white hover:bg-white/30 backdrop-blur-md border border-white/30 h-10 w-10 p-0 transition-all hover:scale-110"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedStory(story.id);
                      }}
                    >
                        <Play className="h-5 w-5 ml-0.5" />
                    </Button>
                </div>
              </div>
            </div>
          );
        })}
          </div>
        </div>
      </CardContent>
    </Card>
    {selectedStory && (() => {
      const story = sleepStories.find(s => s.id === selectedStory);
      if (!story) return null;
      const ytId = youtubeMap[story.id];
      if (ytId) {
        return (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
            <div className="w-full max-w-3xl bg-background rounded-xl overflow-hidden shadow-xl">
              <div className="aspect-video w-full">
                <iframe
                  className="w-full h-full"
                  src={`https://www.youtube.com/embed/${ytId}`}
                  title={story.title}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>
              <div className="p-4 flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-semibold">{story.title}</h3>
                  <p className="text-sm text-muted-foreground">Narrated by {story.narrator}</p>
                </div>
                <Button variant="outline" onClick={() => setSelectedStory(null)}>Close</Button>
              </div>
            </div>
          </div>
        );
      }
      // Fallback to audio player if no YouTube mapping
      const audioUrl = `https://storage.googleapis.com/static.aiforge.studio/dev/sentiheal/stories/${story.id}.mp3`;
      return (
        <AudioContentWrapper
          type="story"
          title={story.title}
          description={`Narrated by ${story.narrator}`}
          duration={story.duration}
          imageId={story.imageId}
          audioUrl={audioUrl}
          onClose={() => setSelectedStory(null)}
        />
      );
    })()}
    </>
  );
}
