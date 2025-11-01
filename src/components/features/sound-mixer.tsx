'use client';

import { useState, useRef, useEffect } from 'react';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { Play, Pause, Volume2 } from 'lucide-react';
import { soundscapes } from '@/lib/data';

interface SoundTrack {
  id: string;
  title: string;
  audioUrl: string;
  volume: number;
  audioElement: HTMLAudioElement;
}

export function SoundMixer() {
  const [tracks, setTracks] = useState<SoundTrack[]>([]);
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    // Initialize tracks from soundscapes
    const initializedTracks: SoundTrack[] = soundscapes.map((scape) => {
      const audio = new Audio(scape.audioUrl);
      audio.loop = true;
      audio.volume = 0.5;
      return {
        id: scape.id,
        title: scape.title,
        audioUrl: scape.audioUrl,
        volume: 50,
        audioElement: audio,
      };
    });

    setTracks(initializedTracks);

    // Cleanup
    return () => {
      initializedTracks.forEach((track) => {
        track.audioElement.pause();
        track.audioElement.src = '';
      });
    };
  }, []);

  const handleVolumeChange = (trackId: string, newVolume: number) => {
    setTracks((prevTracks) =>
      prevTracks.map((track) => {
        if (track.id === trackId) {
          const updatedTrack = { ...track, volume: newVolume };
          updatedTrack.audioElement.volume = newVolume / 100;
          return updatedTrack;
        }
        return track;
      })
    );
  };

  const handlePlayPause = () => {
    if (isPlaying) {
      // Pause all tracks
      tracks.forEach((track) => {
        track.audioElement.pause();
      });
      setIsPlaying(false);
    } else {
      // Play all tracks
      tracks.forEach((track) => {
        track.audioElement.currentTime = 0;
        track.audioElement.play().catch((error) => {
          console.error(`Error playing ${track.title}:`, error);
        });
      });
      setIsPlaying(true);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Volume2 /> Relax Sounds
        </CardTitle>
        <CardDescription>
          Help for focus, relax or sleep. Mix sounds together.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Sound tracks list */}
        <div className="space-y-4">
          {tracks.map((track) => (
            <div key={track.id} className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-sm uppercase tracking-wide">
                  {track.title}
                </span>
                <span className="text-xs text-muted-foreground">
                  {track.volume}%
                </span>
              </div>
              <div className="flex items-center gap-3">
                <Volume2 className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                <Slider
                  value={[track.volume]}
                  max={100}
                  step={1}
                  onValueChange={(value) => handleVolumeChange(track.id, value[0])}
                  className="flex-1"
                />
              </div>
            </div>
          ))}
        </div>

        {/* Play/Pause button */}
        <Button
          onClick={handlePlayPause}
          className="w-full"
          size="lg"
        >
          {isPlaying ? (
            <>
              <Pause className="w-5 h-5 mr-2" />
              PAUSE SOUNDS
            </>
          ) : (
            <>
              <Play className="w-5 h-5 mr-2" />
              PLAY SOUNDS
            </>
          )}
        </Button>
      </CardContent>
    </Card>
  );
}

