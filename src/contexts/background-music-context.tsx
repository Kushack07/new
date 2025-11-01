'use client';

import React, { createContext, useContext, useState, useEffect, useRef, ReactNode } from 'react';

interface BackgroundMusicContextType {
  isPlaying: boolean;
  volume: number;
  currentTrack: string | null;
  play: (trackUrl: string) => void;
  pause: () => void;
  toggle: () => void;
  setVolume: (volume: number) => void;
}

const BackgroundMusicContext = createContext<BackgroundMusicContextType | undefined>(undefined);

// Default ambient background music URLs
const defaultAmbientTracks = [
  'https://storage.googleapis.com/static.aiforge.studio/dev/sentiheal/ambient-1.mp3',
  'https://storage.googleapis.com/static.aiforge.studio/dev/sentiheal/ambient-2.mp3',
];

export function BackgroundMusicProvider({ children }: { children: ReactNode }) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolumeState] = useState(30); // Default 30% volume for ambient
  const [currentTrack, setCurrentTrack] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    if (!audioRef.current) {
      audioRef.current = new Audio();
      audioRef.current.loop = true;
      audioRef.current.volume = volume / 100;
      audioRef.current.preload = 'auto';
    }

    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.src = '';
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume / 100;
    }
  }, [volume]);

  const play = (trackUrl: string) => {
    if (!audioRef.current) return;

    if (audioRef.current.src !== trackUrl) {
      audioRef.current.src = trackUrl;
      setCurrentTrack(trackUrl);
    }

    audioRef.current.play().then(() => {
      setIsPlaying(true);
    }).catch((error) => {
      console.error('Error playing background music:', error);
    });
  };

  const pause = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      setIsPlaying(false);
    }
  };

  const toggle = () => {
    if (isPlaying) {
      pause();
    } else if (currentTrack) {
      play(currentTrack);
    } else {
      // Start with first default track
      play(defaultAmbientTracks[0]);
    }
  };

  const setVolume = (newVolume: number) => {
    const clampedVolume = Math.max(0, Math.min(100, newVolume));
    setVolumeState(clampedVolume);
  };

  return (
    <BackgroundMusicContext.Provider
      value={{
        isPlaying,
        volume,
        currentTrack,
        play,
        pause,
        toggle,
        setVolume,
      }}
    >
      {children}
    </BackgroundMusicContext.Provider>
  );
}

export function useBackgroundMusic() {
  const context = useContext(BackgroundMusicContext);
  if (context === undefined) {
    throw new Error('useBackgroundMusic must be used within a BackgroundMusicProvider');
  }
  return context;
}

