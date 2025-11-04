'use client';

import { useState, useRef, useEffect } from 'react';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { Play, Pause, Volume2, VolumeX, RotateCcw, Waves, TreePine, Flame, Cloud, Zap } from 'lucide-react';
import { soundscapes } from '@/lib/data';
import { useToast } from '@/hooks/use-toast';
import { AmbientSoundGenerator } from '@/lib/audio-generator';

interface SoundTrack {
  id: string;
  title: string;
  audioUrl: string;
  volume: number;
  audioElement: HTMLAudioElement;
  isLoading: boolean;
  error: boolean;
  usingSynthetic: boolean;
  syntheticSound?: { play: () => void, stop: () => void, setVolume: (vol: number) => void };
}

const soundIcons: Record<string, React.ReactNode> = {
  'scape-1': <Cloud className="w-5 h-5" />, // Gentle Rain
  'scape-2': <TreePine className="w-5 h-5" />, // Forest Night
  'scape-3': <Waves className="w-5 h-5" />, // Ocean Waves
  'scape-4': <Flame className="w-5 h-5" />, // Cozy Fireplace
};

export function SoundMixer() {
  const [tracks, setTracks] = useState<SoundTrack[]>([]);
  const [isPlaying, setIsPlaying] = useState(false);
  const [masterVolume, setMasterVolume] = useState(75);
  const [audioGenerator] = useState(() => new AmbientSoundGenerator());
  const [useSyntheticAudio, setUseSyntheticAudio] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    // Initialize audio context early for better performance
    audioGenerator.initializeAudioContext();
    
    // Initialize tracks from soundscapes
    const initializedTracks: SoundTrack[] = soundscapes.map((scape) => {
      const audio = new Audio();
      audio.loop = true;
      audio.volume = 0.5;
      audio.preload = 'metadata';
      audio.crossOrigin = 'anonymous';
      
      // Add error handling with immediate synthetic fallback
      audio.onerror = () => {
        console.log(`Audio failed for ${scape.title}, enabling synthetic audio...`);
        
        // Immediately enable synthetic audio for this track
        setTracks(prev => prev.map(track => {
          if (track.id === scape.id) {
            // Initialize synthetic sound immediately
            const syntheticSound = audioGenerator.getSoundGenerator(scape.id, 0.5);
            return { 
              ...track, 
              error: false, 
              isLoading: false, 
              usingSynthetic: true,
              syntheticSound
            };
          }
          return track;
        }));
        
        // Show helpful message about synthetic audio
        toast({
          title: `${scape.title} - Using Synthetic Audio`,
          description: "Audio file unavailable. Now using Web Audio API generated sounds!",
          variant: "default",
        });
      };
      
      audio.onloadstart = () => {
        setTracks(prev => prev.map(track => 
          track.id === scape.id ? { ...track, isLoading: true, error: false } : track
        ));
      };
      
      audio.oncanplay = () => {
        setTracks(prev => prev.map(track => 
          track.id === scape.id ? { ...track, isLoading: false, error: false } : track
        ));
      };
      
      // Try primary URL first
      audio.src = scape.audioUrl;
      
      return {
        id: scape.id,
        title: scape.title,
        audioUrl: scape.audioUrl,
        volume: 50,
        audioElement: audio,
        isLoading: true,
        error: false,
        usingSynthetic: false,
        syntheticSound: undefined,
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
  }, [toast]);

  const handleVolumeChange = (trackId: string, newVolume: number) => {
    setTracks((prevTracks) =>
      prevTracks.map((track) => {
        if (track.id === trackId) {
          const updatedTrack = { ...track, volume: newVolume };
          const finalVolume = (newVolume / 100) * (masterVolume / 100);
          updatedTrack.audioElement.volume = finalVolume;
          
          // Update synthetic sound volume if using synthetic audio
          if (updatedTrack.syntheticSound) {
            updatedTrack.syntheticSound.setVolume(finalVolume);
          }
          
          return updatedTrack;
        }
        return track;
      })
    );
  };

  const handleMasterVolumeChange = (newVolume: number) => {
    setMasterVolume(newVolume);
    tracks.forEach((track) => {
      track.audioElement.volume = (track.volume / 100) * (newVolume / 100);
    });
  };

  const handlePlayPause = async () => {
    if (isPlaying) {
      // Pause all tracks (both regular and synthetic)
      tracks.forEach((track) => {
        if (track.usingSynthetic && track.syntheticSound) {
          track.syntheticSound.stop();
        } else {
          track.audioElement.pause();
        }
      });
      setIsPlaying(false);
    } else {
      // Check if any tracks are available (including synthetic)
      const availableTracks = tracks.filter(track => (!track.error || track.usingSynthetic) && track.volume > 0);
      const allTracksHaveErrors = tracks.every(track => track.error && !track.usingSynthetic);
      
      if (allTracksHaveErrors) {
        toast({
          title: "Enable Synthetic Audio?",
          description: "Audio files are unavailable. Click 'Enable Synthetic Audio' below to use generated ambient sounds.",
          variant: "default",
        });
        return;
      }
      
      if (availableTracks.length === 0) {
        toast({
          title: "No sounds selected",
          description: "Please adjust the volume sliders above 0% for available sounds.",
          variant: "default",
        });
        return;
      }

      try {
        await Promise.all(
          availableTracks.map(async (track) => {
            try {
              if (track.usingSynthetic && track.syntheticSound) {
                track.syntheticSound.play();
              } else {
                track.audioElement.currentTime = 0;
                await track.audioElement.play();
              }
            } catch (error) {
              console.error(`Error playing ${track.title}:`, error);
              toast({
                title: "Playback Error",
                description: `Could not play ${track.title}. Please try again.`,
                variant: "destructive",
              });
            }
          })
        );
        setIsPlaying(true);
      } catch (error) {
        console.error('Error starting playback:', error);
      }
    }
  };

  const resetAllVolumes = () => {
    setTracks((prevTracks) =>
      prevTracks.map((track) => {
        const updatedTrack = { ...track, volume: 50 };
        updatedTrack.audioElement.volume = 0.5 * (masterVolume / 100);
        return updatedTrack;
      })
    );
  };

  const muteAll = () => {
    setTracks((prevTracks) =>
      prevTracks.map((track) => {
        const updatedTrack = { ...track, volume: 0 };
        updatedTrack.audioElement.volume = 0;
        if (updatedTrack.syntheticSound) {
          updatedTrack.syntheticSound.setVolume(0);
        }
        return updatedTrack;
      })
    );
  };

  const enableSyntheticAudio = async () => {
    const initialized = await audioGenerator.initializeAudioContext();
    if (!initialized) {
      toast({
        title: "Audio Context Error",
        description: "Could not initialize audio system. Please try again.",
        variant: "destructive",
      });
      return;
    }

    setTracks((prevTracks) =>
      prevTracks.map((track) => {
        if (track.error) {
          const syntheticSound = audioGenerator.getSoundGenerator(track.id, (track.volume / 100) * (masterVolume / 100));
          return {
            ...track,
            usingSynthetic: true,
            syntheticSound,
            error: false,
          };
        }
        return track;
      })
    );

    setUseSyntheticAudio(true);
    toast({
      title: "Synthetic Audio Enabled",
      description: "Now using Web Audio API generated ambient sounds!",
      variant: "default",
    });
  };

  return (
    <Card className="overflow-hidden bg-gradient-to-br from-blue-50/50 to-purple-50/50 dark:from-blue-950/10 dark:to-purple-950/10 border-2 border-primary/20">
      <CardHeader className="text-center pb-4">
        <CardTitle className="flex items-center justify-center gap-3 text-2xl">
          <div className="p-2 bg-primary/10 rounded-full">
            <Volume2 className="w-6 h-6 text-primary" />
          </div>
          <span className="bg-gradient-to-r from-primary to-purple-600 bg-clip-text text-transparent">
            Relax Sounds
          </span>
        </CardTitle>
        <CardDescription className="text-base">
          Help for focus, relax or sleep. Mix sounds together to create your perfect ambient environment.
        </CardDescription>
      </CardHeader>
      
      <CardContent className="space-y-6">
        {/* Master Volume Control */}
        <div className="p-4 bg-muted/30 rounded-lg border">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Volume2 className="w-5 h-5 text-primary" />
              <span className="font-semibold">Master Volume</span>
            </div>
            <span className="text-sm font-medium text-primary">{masterVolume}%</span>
          </div>
          <Slider
            value={[masterVolume]}
            max={100}
            step={1}
            onValueChange={(value) => handleMasterVolumeChange(value[0])}
            className="w-full"
          />
        </div>

        {/* Sound tracks list */}
        <div className="space-y-4">
          {tracks.map((track) => (
            <div key={track.id} className={`p-4 bg-white/50 dark:bg-white/5 rounded-lg border transition-colors ${
              track.error 
                ? 'border-red-200 dark:border-red-800 bg-red-50/50 dark:bg-red-950/20' 
                : 'border-border/50 hover:border-primary/30'
            }`}>
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-full ${
                    track.usingSynthetic
                      ? 'bg-green-100 dark:bg-green-900/30'
                      : track.error 
                        ? 'bg-red-100 dark:bg-red-900/30' 
                        : 'bg-primary/10'
                  }`}>
                    {track.usingSynthetic ? (
                      <Zap className="w-4 h-4 text-green-600" />
                    ) : (
                      soundIcons[track.id] || <Volume2 className="w-4 h-4" />
                    )}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-sm">
                        {track.title}
                      </span>
                      {track.usingSynthetic && (
                        <span className="text-xs bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 px-1.5 py-0.5 rounded-full font-medium">
                          Synthetic
                        </span>
                      )}
                    </div>
                    {track.isLoading && (
                      <p className="text-xs text-muted-foreground">Loading audio...</p>
                    )}
                    {track.error && !track.usingSynthetic && (
                      <div className="space-y-1">
                        <p className="text-xs text-red-600 dark:text-red-400">Audio unavailable</p>
                        <p className="text-xs text-muted-foreground">Enable synthetic audio below</p>
                      </div>
                    )}
                    {track.usingSynthetic && (
                      <p className="text-xs text-green-600 dark:text-green-400">Web Audio API generated</p>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`text-sm font-medium min-w-[3ch] ${
                    track.error ? 'text-red-500' : 'text-primary'
                  }`}>
                    {track.volume}%
                  </span>
                  {track.volume === 0 && (
                    <VolumeX className="w-4 h-4 text-muted-foreground" />
                  )}
                </div>
              </div>
              
              <div className="flex items-center gap-3">
                <Volume2 className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                <Slider
                  value={[track.volume]}
                  max={100}
                  step={1}
                  onValueChange={(value) => handleVolumeChange(track.id, value[0])}
                  className="flex-1"
                  disabled={track.error}
                />
              </div>
              
              {track.error && (
                <div className="mt-3 p-2 bg-blue-50 dark:bg-blue-950/20 rounded border border-blue-200 dark:border-blue-800">
                  <p className="text-xs text-blue-700 dark:text-blue-300">
                    💡 <strong>Demo Mode:</strong> Audio files are temporarily unavailable. 
                    The interface shows how volume mixing would work. 
                    Use the YouTube players below for actual sounds.
                  </p>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Control buttons */}
        <div className="space-y-3">
          {/* Main Play/Pause button */}
          <Button
            onClick={handlePlayPause}
            className="w-full bg-gradient-to-r from-primary to-blue-600 hover:from-primary/90 hover:to-blue-600/90 text-white shadow-lg hover:shadow-xl transition-all duration-200"
            size="lg"
            disabled={tracks.some(t => t.isLoading)}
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

          {/* Utility buttons */}
          <div className="space-y-2">
            <div className="flex gap-2">
              <Button
                onClick={resetAllVolumes}
                variant="outline"
                size="sm"
                className="flex-1"
              >
                <RotateCcw className="w-4 h-4 mr-1" />
                Reset (50%)
              </Button>
              <Button
                onClick={muteAll}
                variant="outline"
                size="sm"
                className="flex-1"
              >
                <VolumeX className="w-4 h-4 mr-1" />
                Mute All
              </Button>
            </div>
            
            {/* Synthetic Audio Button */}
            {tracks.some(track => track.error && !track.usingSynthetic) && !useSyntheticAudio && (
              <Button
                onClick={enableSyntheticAudio}
                variant="outline"
                size="sm"
                className="w-full border-green-200 dark:border-green-800 text-green-700 dark:text-green-300 hover:bg-green-50 dark:hover:bg-green-950/20"
              >
                <Zap className="w-4 h-4 mr-2" />
                Enable Synthetic Audio
              </Button>
            )}
          </div>
        </div>

        {/* Status indicator */}
        {isPlaying && (
          <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground bg-muted/30 rounded-full px-4 py-2">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
            <span>
              Playing {useSyntheticAudio ? 'synthetic' : 'ambient'} sounds
              {useSyntheticAudio && <Zap className="inline w-3 h-3 ml-1" />}
            </span>
          </div>
        )}

        {/* Synthetic Audio Info */}
        {useSyntheticAudio && (
          <div className="text-center p-3 bg-green-50 dark:bg-green-950/20 rounded-lg border border-green-200 dark:border-green-800">
            <p className="text-sm text-green-700 dark:text-green-300">
              <Zap className="inline w-4 h-4 mr-1" />
              <strong>Synthetic Audio Active:</strong> Using Web Audio API to generate realistic ambient sounds. 
              These are created in real-time by your browser!
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

