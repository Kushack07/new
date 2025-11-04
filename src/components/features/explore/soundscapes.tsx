'use client';

import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card";
import { soundscapes } from "@/lib/data";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import { Waves, Play, Pause, Volume2 } from "lucide-react";
import Image from "next/image";
import { useState, useRef, useEffect } from "react";
import { Slider } from "@/components/ui/slider";
import { SoundMixer } from "@/components/features/sound-mixer";
import { SoundscapeYouTubePlayers } from "@/components/features/soundscape-youtube-players";
import { useBackgroundMusic } from "@/contexts/background-music-context";

export function Soundscapes() {
  const [nowPlaying, setNowPlaying] = useState<string | null>(null);
  const [volume, setVolume] = useState(50);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const bg = useBackgroundMusic();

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
    // Prefer YouTube background player if youtubeId present
    if (scape.youtubeId) {
      if (nowPlaying === scape.id) {
        bg.pause();
        setNowPlaying(null);
      } else {
        bg.play(`https://www.youtube.com/watch?v=${scape.youtubeId}`);
        setNowPlaying(scape.id);
      }
      return;
    }

    // Fallback to local MP3 via HTMLAudio
    if (audioRef.current && scape.audioUrl) {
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
    <div className="space-y-8">
      <SoundMixer />
      
      <SoundscapeYouTubePlayers />
      
      <Card className="border-0 shadow-calm bg-gradient-to-br from-white to-secondary/30 dark:from-card dark:to-secondary/20">
        <CardHeader className="pb-4">
          <CardTitle className="flex items-center gap-3 text-2xl">
            <div className="p-2 rounded-xl bg-primary/10">
              <Waves className="w-5 h-5 text-primary" />
            </div>
            Soundscapes
          </CardTitle>
          <CardDescription className="text-base">Immerse yourself in calming nature sounds and ambient environments designed for relaxation, focus, and sleep.</CardDescription>
        </CardHeader>
        <CardContent className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {soundscapes.map(scape => {
          const placeholder = PlaceHolderImages.find(p => p.id === scape.imageId);
          const isPlaying = nowPlaying === scape.id;
          return (
            <div 
              key={scape.id} 
              className="relative overflow-hidden rounded-2xl group cursor-pointer text-center shadow-calm hover:shadow-xl transition-all duration-300 hover:-translate-y-1" 
              onClick={() => handlePlayPause(scape)}
            >
              {placeholder && (
                <div className="relative w-full h-48 overflow-hidden">
                  <Image
                    src={placeholder.imageUrl}
                    alt={scape.title}
                    width={300}
                    height={300}
                    data-ai-hint={placeholder.imageHint}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent"></div>
                </div>
              )}
              <div className="absolute inset-0 flex flex-col items-center justify-center p-4">
                <div className={`w-14 h-14 ${isPlaying ? 'bg-primary' : 'bg-white/20'} rounded-full flex items-center justify-center backdrop-blur-md border ${isPlaying ? 'border-primary/50' : 'border-white/30'} transition-all group-hover:scale-110 shadow-lg`}>
                    {isPlaying ? <Pause className="w-6 h-6 text-white ml-0.5" /> : <Play className="w-6 h-6 text-white ml-1" />}
                </div>
                <h3 className="text-white font-semibold mt-3 text-base drop-shadow-lg">{scape.title}</h3>
              </div>
              {isPlaying && (
                <div className="absolute bottom-2 right-2 w-2 h-2 bg-primary rounded-full animate-pulse"></div>
              )}
            </div>
          );
        })}
      </CardContent>
       {nowPlaying && (
        <CardContent className="pt-6">
          <div className="flex items-center gap-4 p-4 bg-secondary/50 rounded-2xl backdrop-blur-sm border border-border/50">
            <Volume2 className="text-primary flex-shrink-0" />
            <Slider
              defaultValue={[volume]}
              max={100}
              step={1}
              onValueChange={(value) => setVolume(value[0])}
              className="flex-1"
            />
            <span className="text-sm text-muted-foreground w-12 text-right">{volume}%</span>
          </div>
        </CardContent>
      )}
      </Card>
    </div>
  );
}
