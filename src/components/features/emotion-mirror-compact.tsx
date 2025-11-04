'use client';

import { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Video, VideoOff, Loader2, Camera, Heart } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import type { RaccoonEmotion } from '@/lib/definitions';
import { raccoonEmotions } from '@/lib/data';
import Image from 'next/image';
import { RaccuIconAnimated } from '../icons/misc';

interface EmotionMirrorCompactProps {
  className?: string;
}

export function EmotionMirrorCompact({ className = '' }: EmotionMirrorCompactProps) {
  const { toast } = useToast();
  const videoRef = useRef<HTMLVideoElement>(null);
  const [hasCameraPermission, setHasCameraPermission] = useState<boolean | null>(null);
  const [isDetecting, setIsDetecting] = useState(false);
  const [detectedEmotion, setDetectedEmotion] = useState<RaccoonEmotion | null>(null);
  const lastStableEmotionRef = useRef<RaccoonEmotion | null>(null);
  const smoothingTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const getCameraPermission = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      setHasCameraPermission(true);

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      return stream;
    } catch (error) {
      console.error('Error accessing camera:', error);
      setHasCameraPermission(false);
      toast({
        variant: 'destructive',
        title: 'Camera Access Denied',
        description: 'Please enable camera permissions to use emotion mirroring.',
      });
      return null;
    }
  };

  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(track => track.stop());
      videoRef.current.srcObject = null;
    }
  };

  const startDetection = async () => {
    const stream = await getCameraPermission();
    if (!stream) return;

    setIsDetecting(true);
    setDetectedEmotion(lastStableEmotionRef.current || raccoonEmotions.find(e => e.name === 'Neutral') || null);
  };

  const stopDetection = () => {
    setIsDetecting(false);
    if (smoothingTimeoutRef.current) clearTimeout(smoothingTimeoutRef.current);
    setDetectedEmotion(null);
    stopCamera();
    setHasCameraPermission(null);
  };

  useEffect(() => {
    const mapTextToEmotion = (text: string): RaccoonEmotion => {
      const t = text.toLowerCase();
      const byName = (name: string) => raccoonEmotions.find(e => e.name.toLowerCase() === name.toLowerCase())!;
      if (/(joy|happy|hope|optimis|grateful|excited|love|proud)/.test(t)) return byName('Happy');
      if (/(sad|down|cry|depress|lonely)/.test(t)) return byName('Sad');
      if (/(anx|worry|fear|panic|overwhelm|stress)/.test(t)) return byName('Worried');
      return byName('Neutral');
    };

    const onJournalAnalyzed = (e: any) => {
      const state = e?.detail;
      const emotionText = state?.analysis?.emotion || state?.analysis?.response || '';
      const next = mapTextToEmotion(String(emotionText));
      if (!next) return;
      if (smoothingTimeoutRef.current) clearTimeout(smoothingTimeoutRef.current);
      smoothingTimeoutRef.current = setTimeout(() => {
        lastStableEmotionRef.current = next;
        setDetectedEmotion(next);
      }, 300);
    };

    const onJournalTyping = (e: any) => {
      const text = e?.detail?.text || '';
      if (!text) return;
      const next = mapTextToEmotion(String(text));
      if (!next) return;
      if (smoothingTimeoutRef.current) clearTimeout(smoothingTimeoutRef.current);
      smoothingTimeoutRef.current = setTimeout(() => {
        setDetectedEmotion(next);
      }, 200);
    };

    window.addEventListener('journalAnalyzed', onJournalAnalyzed as EventListener);
    window.addEventListener('journalTyping', onJournalTyping as EventListener);

    return () => {
      window.removeEventListener('journalAnalyzed', onJournalAnalyzed as EventListener);
      window.removeEventListener('journalTyping', onJournalTyping as EventListener);
      stopDetection();
    };
  }, []);

  return (
    <div className={`bg-gradient-to-br from-blue-50/50 to-purple-50/50 dark:from-blue-950/10 dark:to-purple-950/10 rounded-lg p-4 border border-primary/20 flex flex-col ${className}`}>
      {/* Header */}
      <div className="flex items-center gap-2 mb-3">
        <div className="relative">
          <RaccuIconAnimated className="w-6 h-6" />
          {isDetecting && (
            <div className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 bg-green-500 rounded-full animate-pulse"></div>
          )}
        </div>
        <div>
          <h3 className="text-sm font-semibold text-foreground">Emotion Mirror</h3>
          <p className="text-xs text-muted-foreground">Raccu feels with you</p>
        </div>
      </div>

      {/* Emotion Display */}
      <div className="relative flex-1 w-full rounded-lg overflow-hidden mb-3 border-2 border-white/30 dark:border-white/10 min-h-[200px]">
        {isDetecting ? (
          detectedEmotion ? (
            <div 
              className="w-full h-full flex flex-col items-center justify-center p-3 transition-all duration-500 relative"
              style={{ 
                background: `linear-gradient(135deg, ${detectedEmotion.backgroundColor}cc, ${detectedEmotion.backgroundColor}88)` 
              }}
            >
              <div className="text-center">
                <Image
                  src={detectedEmotion.imagePath}
                  alt={detectedEmotion.name}
                  width={60}
                  height={60}
                  className="mx-auto mb-2 drop-shadow-lg"
                />
                <p className="text-white text-xs font-bold drop-shadow">
                  {detectedEmotion.name}
                </p>
              </div>
            </div>
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-primary/10 to-purple-500/10">
              <RaccuIconAnimated className="w-8 h-8 text-primary mb-1" />
              <Loader2 className="w-4 h-4 animate-spin text-primary" />
              <p className="text-xs text-primary mt-1">Connecting...</p>
            </div>
          )
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center bg-muted/30">
            <Camera className="w-8 h-8 text-muted-foreground/60 mb-2" />
            <p className="text-xs text-muted-foreground text-center px-2">
              Start to see Raccu mirror your emotions
            </p>
          </div>
        )}

        {/* Tiny video preview */}
        {isDetecting && (
          <video 
            ref={videoRef} 
            className="absolute bottom-1 right-1 w-8 h-6 rounded border border-white/50 object-cover opacity-70" 
            autoPlay 
            muted 
            playsInline 
          />
        )}
      </div>

      {/* Controls */}
      <div className="space-y-2">
        {!isDetecting ? (
          <Button 
            onClick={startDetection} 
            size="sm"
            className="w-full text-xs bg-gradient-to-r from-primary to-blue-600 hover:from-primary/90 hover:to-blue-600/90"
          >
            <Video className="mr-1 w-3 h-3" /> 
            Start Mirror
          </Button>
        ) : (
          <Button 
            onClick={stopDetection} 
            size="sm"
            variant="outline"
            className="w-full text-xs"
          >
            <VideoOff className="mr-1 w-3 h-3" /> 
            Stop Mirror
          </Button>
        )}

        {hasCameraPermission === false && (
          <p className="text-xs text-red-500 text-center">
            Camera access needed
          </p>
        )}

        {isDetecting && (
          <div className="flex items-center justify-center gap-1 text-xs text-muted-foreground">
            <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse"></div>
            <span>Live</span>
          </div>
        )}
      </div>
    </div>
  );
}
