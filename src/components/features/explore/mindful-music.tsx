'use client';

import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card";
import { musicTracks } from "@/lib/data";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import { Music, PlayCircle } from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogTrigger,
} from '@/components/ui/dialog';

export function MindfulMusic() {
  const [nowPlaying, setNowPlaying] = useState<string | null>(null);

  const handlePlay = (videoId: string) => {
    // This could be enhanced to use a global audio player context
    setNowPlaying(videoId);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2"><Music /> Mindful Music</CardTitle>
        <CardDescription>Calm your mind with our curated playlists for focus and relaxation.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {musicTracks.map(track => {
          const placeholder = PlaceHolderImages.find(p => p.id === track.imageId);
          return (
            <Dialog key={track.id}>
              <DialogTrigger asChild>
                <div className="flex items-center gap-4 group cursor-pointer p-2 rounded-md hover:bg-secondary/50">
                  {placeholder && (
                    <Image
                      src={placeholder.imageUrl}
                      alt={track.title}
                      width={64}
                      height={64}
                      data-ai-hint={placeholder.imageHint}
                      className="w-16 h-16 object-cover rounded-md"
                    />
                  )}
                  <div className="flex-1">
                    <h4 className="font-semibold">{track.title}</h4>
                    <p className="text-sm text-muted-foreground">{track.artist}</p>
                  </div>
                   <PlayCircle className="w-8 h-8 text-muted-foreground group-hover:text-primary transition-colors" />
                </div>
              </DialogTrigger>
               <DialogContent className="sm:max-w-[600px] p-0">
                 <div className="aspect-video w-full">
                     <iframe
                        className="w-full h-full"
                        src={`https://www.youtube.com/embed/${track.videoId}?autoplay=1`}
                        title={`YouTube video player for ${track.title}`}
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                      ></iframe>
                   </div>
              </DialogContent>
            </Dialog>
          );
        })}
      </CardContent>
    </Card>
  );
}
