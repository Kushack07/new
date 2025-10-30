'use client';

import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card";
import { soundscapes } from "@/lib/data";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import { Waves, Play, Pause, Volume2 } from "lucide-react";
import Image from "next/image";
import { useState, useRef, useEffect } from "react";
import { Slider } from "@/components/ui/slider";

export function Soundscapes() {
  const [nowPlaying, setNowPlaying] = useState<string | null>(null);
  const [volume, setVolume] = useState(50);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    if (!audioRef.current) {
      audioRef.current = new Audio();
    }
  }, []);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume / 100;
    }
  }, [volume]);

  const handlePlayPause = (scape: typeof soundscapes[0]) => {
    if (audioRef.current) {
      if (nowPlaying === scape.id) {
        audioRef.current.pause();
        setNowPlaying(null);
      } else {
        audioRef.current.src = scape.audioUrl;
        audioRef.current.loop = true;
        audioRef.current.play();
        setNowPlaying(scape.id);
      }
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2"><Waves /> Soundscapes</CardTitle>
        <CardDescription>Immerse yourself in calming nature sounds and ambient noise.</CardDescription>
      </CardHeader>
      <CardContent className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {soundscapes.map(scape => {
          const placeholder = PlaceHolderImages.find(p => p.id === scape.imageId);
          const isPlaying = nowPlaying === scape.id;
          return (
            <div key={scape.id} className="relative overflow-hidden rounded-lg group cursor-pointer text-center" onClick={() => handlePlayPause(scape)}>
              {placeholder && (
                <Image
                  src={placeholder.imageUrl}
                  alt={scape.title}
                  width={300}
                  height={300}
                  data-ai-hint={placeholder.imageHint}
                  className="w-full h-40 object-cover transition-transform duration-300 group-hover:scale-105"
                />
              )}
              <div className="absolute inset-0 bg-black/40 flex flex-col items-center justify-center">
                <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center backdrop-blur-sm group-hover:bg-white/30 transition-colors">
                    {isPlaying ? <Pause className="w-6 h-6 text-white" /> : <Play className="w-6 h-6 text-white" />}
                </div>
                <h3 className="text-white font-semibold mt-2 text-sm drop-shadow-md">{scape.title}</h3>
              </div>
            </div>
          );
        })}
      </CardContent>
       {nowPlaying && (
        <CardContent className="pt-0">
          <div className="flex items-center gap-4 p-2 bg-secondary rounded-lg">
            <Volume2 className="text-muted-foreground" />
            <Slider
              defaultValue={[volume]}
              max={100}
              step={1}
              onValueChange={(value) => setVolume(value[0])}
            />
          </div>
        </CardContent>
      )}
    </Card>
  );
}
