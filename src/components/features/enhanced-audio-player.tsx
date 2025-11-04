'use client';

import { useState, useRef, useEffect } from 'react';
import { Play, Pause } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { useInterval } from '@/hooks/use-interval';

interface EnhancedAudioPlayerProps {
  audioUrl: string;
  title: string;
  onClose?: () => void;
}

export function EnhancedAudioPlayer({ audioUrl, title, onClose }: EnhancedAudioPlayerProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [soundwaveData, setSoundwaveData] = useState<number[]>([]);
  const audioRef = useRef<HTMLAudioElement>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const animationFrameRef = useRef<number>();

  useEffect(() => {
    if (!audioRef.current) return;

    const audio = audioRef.current;
    
    const handleLoadedMetadata = () => {
      setDuration(audio.duration);
    };

    const handleTimeUpdate = () => {
      setCurrentTime(audio.currentTime);
    };

    audio.addEventListener('loadedmetadata', handleLoadedMetadata);
    audio.addEventListener('timeupdate', handleTimeUpdate);

    // Initialize Web Audio API for soundwave
    try {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      const audioContext = new AudioContextClass();
      const analyser = audioContext.createAnalyser();
      analyser.fftSize = 256;
      
      const source = audioContext.createMediaElementSource(audio);
      source.connect(analyser);
      analyser.connect(audioContext.destination);
      
      audioContextRef.current = audioContext;
      analyserRef.current = analyser;

      // Initialize soundwave data array
      const bufferLength = analyser.frequencyBinCount;
      const dataArray = new Uint8Array(bufferLength);
      setSoundwaveData(Array.from(dataArray));
    } catch (error) {
      console.error('Web Audio API not supported:', error);
    }

    return () => {
      audio.removeEventListener('loadedmetadata', handleLoadedMetadata);
      audio.removeEventListener('timeupdate', handleTimeUpdate);
      if (audioContextRef.current) {
        audioContextRef.current.close();
      }
    };
  }, [audioUrl]);

  useEffect(() => {
    if (isPlaying && analyserRef.current) {
      const updateSoundwave = () => {
        if (!analyserRef.current) return;

        const bufferLength = analyserRef.current.frequencyBinCount;
        const dataArray = new Uint8Array(bufferLength);
        analyserRef.current.getByteFrequencyData(dataArray);
        
        // Sample every 4th value to reduce data points
        const sampled = [];
        for (let i = 0; i < bufferLength; i += 4) {
          sampled.push(dataArray[i]);
        }
        setSoundwaveData(sampled);

        animationFrameRef.current = requestAnimationFrame(updateSoundwave);
      };

      updateSoundwave();
    } else {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
      // Reset soundwave when paused
      setSoundwaveData(new Array(32).fill(0));
    }

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [isPlaying]);

  const handlePlayPause = () => {
    if (!audioRef.current) return;

    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current.play();
      setIsPlaying(true);
    }
  };

  const handleSeek = (value: number[]) => {
    if (audioRef.current) {
      audioRef.current.currentTime = value[0];
      setCurrentTime(value[0]);
    }
  };

  const formatTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${minutes}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="fixed inset-0 z-50 bg-gradient-to-b from-[#1a1a2e] to-[#121212] text-white flex flex-col">
      {/* Background decorations */}
      <div
        className="absolute top-0 left-0 w-full h-1/3 bg-no-repeat bg-contain opacity-20"
        style={{
          backgroundImage: "url('https://storage.googleapis.com/static.aiforge.studio/dev/sentiheal/palm-leaf-silhouette.png')",
          backgroundPosition: 'top right',
          pointerEvents: 'none',
        }}
      />
      
      <div 
        className="absolute inset-0 bg-repeat opacity-30"
        style={{
          backgroundImage: "url('https://storage.googleapis.com/static.aiforge.studio/dev/sentiheal/stars.svg')",
          backgroundSize: '300px 300px',
          pointerEvents: 'none',
        }}
      />

      {/* Content */}
      <div className="relative z-10 flex-1 flex flex-col items-center justify-center p-6 space-y-8">
        <h2 className="text-3xl font-bold text-center">{title}</h2>

        {/* Soundwave visualization */}
        <div className="w-full max-w-md h-32 flex items-end justify-center gap-1">
          {soundwaveData.map((value, index) => (
            <div
              key={index}
              className="flex-1 bg-primary rounded-t transition-all duration-100"
              style={{
                height: `${Math.max(5, (value / 255) * 100)}%`,
                minHeight: '5px',
              }}
            />
          ))}
        </div>

        {/* Timeline */}
        <div className="w-full max-w-md space-y-2">
          <Slider
            value={[currentTime]}
            max={duration || 100}
            step={0.1}
            onValueChange={handleSeek}
            className="w-full"
          />
          <div className="flex justify-between text-sm text-white/60">
            <span>{formatTime(currentTime)}</span>
            <span>{formatTime(duration)}</span>
          </div>
        </div>

        {/* Play/Pause button */}
        <Button
          onClick={handlePlayPause}
          size="lg"
          className="w-20 h-20 rounded-full"
        >
          {isPlaying ? <Pause className="w-10 h-10" /> : <Play className="w-10 h-10 ml-1" />}
        </Button>
      </div>

      <audio
        ref={audioRef}
        src={audioUrl}
        onEnded={() => setIsPlaying(false)}
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
      />
    </div>
  );
}

