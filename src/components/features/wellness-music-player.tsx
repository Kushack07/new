'use client';

import React, { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Slider } from '@/components/ui/slider';
import { Badge } from '@/components/ui/badge';
import { 
  Play, 
  Pause, 
  SkipForward, 
  SkipBack, 
  Volume2, 
  VolumeX, 
  Repeat, 
  Shuffle,
  Music,
  Heart,
  Download
} from 'lucide-react';
import { WELLNESS_MUSIC, WellnessTrack, formatDuration, getPlaylist, WELLNESS_PLAYLISTS } from '@/lib/wellness-music';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import Image from 'next/image';
import { useToast } from '@/hooks/use-toast';

interface WellnessMusicPlayerProps {
  initialTrack?: WellnessTrack;
  playlist?: string;
  autoPlay?: boolean;
  showPlaylist?: boolean;
  className?: string;
}

export function WellnessMusicPlayer({ 
  initialTrack, 
  playlist = 'Morning Meditation',
  autoPlay = false,
  showPlaylist = true,
  className = '' 
}: WellnessMusicPlayerProps) {
  const [currentTrack, setCurrentTrack] = useState<WellnessTrack>(
    initialTrack || getPlaylist(playlist as keyof typeof WELLNESS_PLAYLISTS)[0] || WELLNESS_MUSIC[0]
  );
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.7);
  const [isMuted, setIsMuted] = useState(false);
  const [isRepeat, setIsRepeat] = useState(false);
  const [isShuffle, setIsShuffle] = useState(false);
  const [currentPlaylist, setCurrentPlaylist] = useState<WellnessTrack[]>(
    getPlaylist(playlist as keyof typeof WELLNESS_PLAYLISTS)
  );
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);

  const audioRef = useRef<HTMLAudioElement>(null);
  const { toast } = useToast();

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const updateTime = () => setCurrentTime(audio.currentTime);
    const updateDuration = () => setDuration(audio.duration);
    const handleEnded = () => {
      if (isRepeat) {
        audio.currentTime = 0;
        audio.play();
      } else {
        handleNext();
      }
    };

    audio.addEventListener('timeupdate', updateTime);
    audio.addEventListener('loadedmetadata', updateDuration);
    audio.addEventListener('ended', handleEnded);

    return () => {
      audio.removeEventListener('timeupdate', updateTime);
      audio.removeEventListener('loadedmetadata', updateDuration);
      audio.removeEventListener('ended', handleEnded);
    };
  }, [isRepeat]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = isMuted ? 0 : volume;
    }
  }, [volume, isMuted]);

  const togglePlay = async () => {
    const audio = audioRef.current;
    if (!audio) return;

    try {
      if (isPlaying) {
        audio.pause();
      } else {
        await audio.play();
      }
      setIsPlaying(!isPlaying);
    } catch (error) {
      console.error('Error playing audio:', error);
      toast({
        variant: 'destructive',
        title: 'Playback Error',
        description: 'Could not play the audio. This might be a browser limitation.',
      });
    }
  };

  const handleSeek = (value: number[]) => {
    const audio = audioRef.current;
    if (audio && duration) {
      const newTime = (value[0] / 100) * duration;
      audio.currentTime = newTime;
      setCurrentTime(newTime);
    }
  };

  const handleVolumeChange = (value: number[]) => {
    setVolume(value[0] / 100);
    setIsMuted(false);
  };

  const toggleMute = () => {
    setIsMuted(!isMuted);
  };

  const handleNext = () => {
    let nextIndex;
    if (isShuffle) {
      nextIndex = Math.floor(Math.random() * currentPlaylist.length);
    } else {
      nextIndex = (currentTrackIndex + 1) % currentPlaylist.length;
    }
    
    setCurrentTrackIndex(nextIndex);
    setCurrentTrack(currentPlaylist[nextIndex]);
    setCurrentTime(0);
  };

  const handlePrevious = () => {
    let prevIndex;
    if (currentTime > 3) {
      // If more than 3 seconds played, restart current track
      if (audioRef.current) {
        audioRef.current.currentTime = 0;
      }
      return;
    }
    
    if (isShuffle) {
      prevIndex = Math.floor(Math.random() * currentPlaylist.length);
    } else {
      prevIndex = currentTrackIndex === 0 ? currentPlaylist.length - 1 : currentTrackIndex - 1;
    }
    
    setCurrentTrackIndex(prevIndex);
    setCurrentTrack(currentPlaylist[prevIndex]);
    setCurrentTime(0);
  };

  const selectTrack = (track: WellnessTrack, index: number) => {
    setCurrentTrack(track);
    setCurrentTrackIndex(index);
    setCurrentTime(0);
    setIsPlaying(false);
  };

  const switchPlaylist = (playlistName: keyof typeof WELLNESS_PLAYLISTS) => {
    const newPlaylist = getPlaylist(playlistName);
    setCurrentPlaylist(newPlaylist);
    setCurrentTrack(newPlaylist[0]);
    setCurrentTrackIndex(0);
    setCurrentTime(0);
    setIsPlaying(false);
  };

  const getTrackImage = (track: WellnessTrack) => {
    if (track.imageId) {
      const image = PlaceHolderImages.find(img => img.id === track.imageId);
      return image?.imageUrl;
    }
    return PlaceHolderImages.find(img => img.id === 'music-ambient')?.imageUrl;
  };

  const getCategoryColor = (category: WellnessTrack['category']) => {
    const colors = {
      meditation: 'bg-purple-100 text-purple-800',
      ambient: 'bg-blue-100 text-blue-800',
      nature: 'bg-green-100 text-green-800',
      binaural: 'bg-indigo-100 text-indigo-800',
      piano: 'bg-pink-100 text-pink-800',
      sleep: 'bg-gray-100 text-gray-800',
      focus: 'bg-orange-100 text-orange-800'
    };
    return colors[category] || 'bg-gray-100 text-gray-800';
  };

  const usingYouTube = Boolean(currentTrack.youtubeId);

  return (
    <div className={`w-full space-y-6 ${className}`}>
      {/* Media Element: use YouTube iframe if youtubeId present, else HTMLAudio */}
      {!usingYouTube && (
        <audio
          ref={audioRef}
          src={currentTrack.audioUrl}
          preload="metadata"
        />
      )}

      {/* Main Player */}
      <Card className="overflow-hidden">
        <CardContent className="p-0">
          <div className="flex flex-col md:flex-row">
            {/* Visual / Player Area */}
            <div className="md:w-1/3 relative">
              {usingYouTube ? (
                <div className="aspect-video w-full rounded-lg overflow-hidden">
                  <iframe
                    className="w-full h-full"
                    src={`https://www.youtube.com/embed/${currentTrack.youtubeId}`}
                    title={`YouTube player for ${currentTrack.title}`}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                </div>
              ) : (
                <div className="aspect-square relative">
                  <Image
                    src={getTrackImage(currentTrack) || ''}
                    alt={currentTrack.title}
                    fill
                    className="object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
                  <div className="absolute bottom-4 left-4 text-white">
                    <Badge className={getCategoryColor(currentTrack.category)}>
                      {currentTrack.category}
                    </Badge>
                  </div>
                </div>
              )}
            </div>

            {/* Player Controls */}
            <div className="md:w-2/3 p-6 flex flex-col justify-between">
              <div>
                <h3 className="text-2xl font-bold mb-1">{currentTrack.title}</h3>
                <p className="text-muted-foreground mb-2">{currentTrack.artist}</p>
                <p className="text-sm text-muted-foreground mb-4">{currentTrack.description}</p>
                
                {/* Tags */}
                <div className="flex flex-wrap gap-2 mb-4">
                  {currentTrack.tags.slice(0, 4).map((tag, index) => (
                    <Badge key={index} variant="outline" className="text-xs">
                      {tag}
                    </Badge>
                  ))}
                </div>
              </div>

              {/* Progress Bar (hidden when using YouTube to avoid desync) */}
              {!usingYouTube && (
                <div className="space-y-2 mb-4">
                  <Slider
                    value={[duration ? (currentTime / duration) * 100 : 0]}
                    onValueChange={handleSeek}
                    max={100}
                    step={1}
                    className="w-full"
                  />
                  <div className="flex justify-between text-sm text-muted-foreground">
                    <span>{formatDuration(Math.floor(currentTime))}</span>
                    <span>{formatDuration(Math.floor(duration || currentTrack.duration))}</span>
                  </div>
                </div>
              )}

              {/* Controls (disable transport when using YouTube) */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setIsShuffle(!isShuffle)}
                    className={isShuffle ? 'bg-primary text-primary-foreground' : ''}
                  >
                    <Shuffle className="h-4 w-4" />
                  </Button>
                  
                  <Button variant="outline" size="sm" onClick={handlePrevious} disabled={usingYouTube}>
                    <SkipBack className="h-4 w-4" />
                  </Button>
                  
                  {!usingYouTube ? (
                    <Button onClick={togglePlay} size="lg" className="rounded-full">
                      {isPlaying ? <Pause className="h-6 w-6" /> : <Play className="h-6 w-6" />}
                    </Button>
                  ) : (
                    <Button size="lg" className="rounded-full" disabled>
                      <Play className="h-6 w-6" />
                    </Button>
                  )}
                  
                  <Button variant="outline" size="sm" onClick={handleNext} disabled={usingYouTube}>
                    <SkipForward className="h-4 w-4" />
                  </Button>
                  
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setIsRepeat(!isRepeat)}
                    className={isRepeat ? 'bg-primary text-primary-foreground' : ''}
                    disabled={usingYouTube}
                  >
                    <Repeat className="h-4 w-4" />
                  </Button>
                </div>

                {/* Volume Control */}
                <div className="flex items-center gap-2">
                  <Button variant="ghost" size="sm" onClick={toggleMute}>
                    {isMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                  </Button>
                  <Slider
                    value={[isMuted ? 0 : volume * 100]}
                    onValueChange={handleVolumeChange}
                    max={100}
                    step={1}
                    className="w-20"
                  />
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Playlist Selector */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Music className="h-5 w-5" />
            Wellness Playlists
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
            {Object.keys(WELLNESS_PLAYLISTS).map((playlistName) => (
              <Button
                key={playlistName}
                variant={playlist === playlistName ? 'default' : 'outline'}
                size="sm"
                onClick={() => switchPlaylist(playlistName as keyof typeof WELLNESS_PLAYLISTS)}
                className="text-xs"
              >
                {playlistName}
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Current Playlist */}
      {showPlaylist && (
        <Card>
          <CardHeader>
            <CardTitle>Current Playlist: {playlist}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {currentPlaylist.map((track, index) => (
                <div
                  key={track.id}
                  className={`flex items-center gap-3 p-3 rounded-lg cursor-pointer transition-colors ${
                    currentTrack.id === track.id 
                      ? 'bg-primary/10 border border-primary/20' 
                      : 'hover:bg-muted/50'
                  }`}
                  onClick={() => selectTrack(track, index)}
                >
                  <div className="w-12 h-12 rounded-md overflow-hidden flex-shrink-0">
                    <Image
                      src={getTrackImage(track) || ''}
                      alt={track.title}
                      width={48}
                      height={48}
                      className="object-cover w-full h-full"
                    />
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <h4 className="font-medium truncate">{track.title}</h4>
                    <p className="text-sm text-muted-foreground truncate">{track.artist}</p>
                  </div>
                  
                  <div className="text-right">
                    <Badge className={getCategoryColor(track.category)} variant="outline">
                      {track.category}
                    </Badge>
                    <p className="text-sm text-muted-foreground mt-1">
                      {formatDuration(track.duration)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
