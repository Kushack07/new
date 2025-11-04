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
  const preferredTrack = process.env.NEXT_PUBLIC_BG_AUDIO_URL || defaultAmbientTracks[0];
  const preferredYoutubeId = (process.env.NEXT_PUBLIC_BG_YT_ID || '').trim();
  const [youtubeId, setYoutubeId] = useState<string | null>(preferredYoutubeId || null);
  const [usingYouTube, setUsingYouTube] = useState<boolean>(false);
  const autoStart = (process.env.NEXT_PUBLIC_BG_AUDIO_AUTOSTART || 'false').toLowerCase() === 'true';
  const [currentTrack, setCurrentTrack] = useState<string | null>(preferredTrack || null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const ytPlayerRef = useRef<any>(null);

  useEffect(() => {
    if (!audioRef.current) {
      audioRef.current = new Audio();
      audioRef.current.loop = true;
      audioRef.current.volume = volume / 100;
      audioRef.current.preload = 'auto';
      // Try to prime the preferred track
      if (preferredTrack) {
        audioRef.current.src = preferredTrack;
      }
    }

    // Attempt autostart if explicitly enabled (may be blocked by browser policies)
    if (autoStart && preferredTrack && audioRef.current) {
      audioRef.current.play().then(() => {
        setIsPlaying(true);
      }).catch(() => {
        // Autoplay likely blocked; user can start manually via control
      });
    }

    const parseYoutubeId = (url: string): string | null => {
      try {
        const u = new URL(url);
        if (u.hostname.includes('youtube.com')) {
          return u.searchParams.get('v');
        }
        if (u.hostname.includes('youtu.be')) {
          return u.pathname.slice(1) || null;
        }
      } catch {}
      return null;
    };

    // If preferredTrack is actually a YouTube URL, switch to YT mode
    const detectedId = preferredYoutubeId || (preferredTrack ? parseYoutubeId(preferredTrack) : null);
    if (detectedId && !youtubeId) {
      setYoutubeId(detectedId);
    }
    if (detectedId) {
      setUsingYouTube(true);
    }

    const ensureYouTubeScript = () => new Promise<void>((resolve) => {
      if (document.getElementById('yt-iframe-api')) return resolve();
      const tag = document.createElement('script');
      tag.id = 'yt-iframe-api';
      tag.src = 'https://www.youtube.com/iframe_api';
      (document.head || document.body).appendChild(tag);
      (window as any).onYouTubeIframeAPIReady = () => resolve();
      tag.onload = () => resolve();
    });

    const createYTPlayer = async () => {
      if (!youtubeId) return;
      await ensureYouTubeScript();
      if (ytPlayerRef.current) return;
      const containerId = 'bg-yt-player';
      let container = document.getElementById(containerId);
      if (!container) {
        container = document.createElement('div');
        container.id = containerId;
        container.style.position = 'fixed';
        container.style.width = '0px';
        container.style.height = '0px';
        container.style.overflow = 'hidden';
        container.style.opacity = '0';
        container.style.pointerEvents = 'none';
        document.body.appendChild(container);
      }
      ytPlayerRef.current = new (window as any).YT.Player(containerId, {
        videoId: youtubeId,
        playerVars: {
          autoplay: 0,
          loop: 1,
          playlist: youtubeId,
          controls: 0,
          modestbranding: 1,
          rel: 0,
        },
        events: {
          onReady: (event: any) => {
            event.target.setVolume(volume);
          },
          onStateChange: (event: any) => {
            // 0 = ended, 1 = playing, 2 = paused
            if (event.data === 0) {
              try { ytPlayerRef.current.seekTo(0); ytPlayerRef.current.playVideo(); } catch {}
            }
          }
        }
      });
    };

    const unlock = () => {
      if (usingYouTube && youtubeId) {
        createYTPlayer().then(() => {
          try { ytPlayerRef.current?.playVideo(); setIsPlaying(true); } catch {}
        });
      } else if (audioRef.current && preferredTrack) {
        if (!isPlaying) {
          audioRef.current.src = preferredTrack;
          audioRef.current.loop = true;
          audioRef.current.play().then(() => setIsPlaying(true)).catch(() => {});
        }
      }
      window.removeEventListener('click', unlock);
      window.removeEventListener('touchstart', unlock);
      window.removeEventListener('keydown', unlock);
    };
    window.addEventListener('click', unlock, { once: true });
    window.addEventListener('touchstart', unlock, { once: true });
    window.addEventListener('keydown', unlock, { once: true });

    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.src = '';
      }
      try { ytPlayerRef.current?.stopVideo?.(); } catch {}
      window.removeEventListener('click', unlock);
      window.removeEventListener('touchstart', unlock);
      window.removeEventListener('keydown', unlock);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume / 100;
    }
    try { if (ytPlayerRef.current) ytPlayerRef.current.setVolume?.(volume); } catch {}
  }, [volume]);

  const play = (trackUrl: string) => {
    // If YouTube link provided, switch to YT mode
    const ytId = (() => {
      try { const u = new URL(trackUrl); if (u.hostname.includes('youtube.com')) return u.searchParams.get('v'); if (u.hostname.includes('youtu.be')) return u.pathname.slice(1); } catch {} return null; })();
    if (ytId) {
      setYoutubeId(ytId);
      setUsingYouTube(true);
      const init = () => {
        const tryPlay = () => { try { ytPlayerRef.current?.playVideo?.(); setIsPlaying(true); } catch {} };
        if (!ytPlayerRef.current) {
          const ensure = () => {
            const ev = new Event('click');
            // nudge unlock flow on next tick if needed
            setTimeout(() => window.dispatchEvent(ev), 0);
          };
          ensure();
        } else {
          tryPlay();
        }
      };
      init();
      return;
    }

    if (!audioRef.current) return;
    if (audioRef.current.src !== trackUrl) {
      audioRef.current.src = trackUrl;
      setCurrentTrack(trackUrl);
    }
    audioRef.current.play().then(() => { setIsPlaying(true); }).catch((error) => { console.error('Error playing background music:', error); });
  };

  const pause = () => {
    if (usingYouTube) {
      try { ytPlayerRef.current?.pauseVideo?.(); setIsPlaying(false); } catch {}
      return;
    }
    if (audioRef.current) {
      audioRef.current.pause();
      setIsPlaying(false);
    }
  };

  const toggle = () => {
    if (isPlaying) {
      pause();
    } else if (usingYouTube && youtubeId) {
      try { ytPlayerRef.current?.playVideo?.(); setIsPlaying(true); } catch {}
    } else if (currentTrack) {
      play(currentTrack);
    } else {
      play(preferredTrack || defaultAmbientTracks[0]);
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

