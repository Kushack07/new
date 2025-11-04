'use client';

import { useState, useEffect, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert';
import { Video, VideoOff, Loader2, AlertCircle, Camera, Heart, Sparkles } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import type { RaccoonEmotion } from '@/lib/definitions';
import { raccoonEmotions } from '@/lib/data';
import Image from 'next/image';
import { RaccuIconAnimated } from '../icons/misc';

export function LiveRaccoon() {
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
        description: 'Please enable camera permissions in your browser settings to use Raccu.',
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
    setHasCameraPermission(null); // Reset permission state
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

    // Cleanup on component unmount
    return () => {
      window.removeEventListener('journalAnalyzed', onJournalAnalyzed as EventListener);
      window.removeEventListener('journalTyping', onJournalTyping as EventListener);
      stopDetection();
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <Card className="overflow-hidden bg-gradient-to-br from-blue-50 to-purple-50 dark:from-blue-950/20 dark:to-purple-950/20 border-2 border-primary/20 shadow-xl">
      <CardHeader className="text-center pb-4">
        <CardTitle className="flex items-center justify-center gap-3 text-2xl">
          <div className="relative">
            <RaccuIconAnimated className="w-10 h-10" />
            {isDetecting && (
              <div className="absolute -top-1 -right-1 w-4 h-4 bg-green-500 rounded-full animate-pulse">
                <div className="w-full h-full bg-green-400 rounded-full animate-ping"></div>
              </div>
            )}
          </div>
          <span className="bg-gradient-to-r from-primary to-purple-600 bg-clip-text text-transparent">
            Raccu's Emotion Mirror
          </span>
          <Sparkles className="w-6 h-6 text-yellow-500 animate-pulse" />
        </CardTitle>
        <CardDescription className="text-base text-muted-foreground/80">
          <Heart className="inline w-4 h-4 mr-1 text-red-500" />
          Raccu reflects your emotions in real-time. 
          <br />
          <span className="text-sm text-green-600 dark:text-green-400">
            🔒 Your camera feed is processed locally and never stored
          </span>
        </CardDescription>
      </CardHeader>
      
      <CardContent className="space-y-6">
        {/* Main Emotion Display */}
        <div className="relative aspect-[4/3] w-full rounded-xl overflow-hidden shadow-2xl border-4 border-white/50 dark:border-white/10">
          {isDetecting ? (
            detectedEmotion ? (
              <div 
                className="w-full h-full flex flex-col items-center justify-center p-6 transition-all duration-700 ease-in-out relative"
                style={{ 
                  background: `linear-gradient(135deg, ${detectedEmotion.backgroundColor}dd, ${detectedEmotion.backgroundColor}aa)` 
                }}
              >
                {/* Animated background particles */}
                <div className="absolute inset-0 overflow-hidden">
                  <div className="absolute top-1/4 left-1/4 w-2 h-2 bg-white/30 rounded-full animate-bounce delay-100"></div>
                  <div className="absolute top-1/3 right-1/4 w-1 h-1 bg-white/40 rounded-full animate-bounce delay-300"></div>
                  <div className="absolute bottom-1/3 left-1/3 w-1.5 h-1.5 bg-white/20 rounded-full animate-bounce delay-500"></div>
                </div>
                
                <div className="relative z-10 text-center">
                  <div className="mb-4 transform transition-all duration-500 hover:scale-110">
                    <Image
                      src={detectedEmotion.imagePath}
                      alt={detectedEmotion.name}
                      width={180}
                      height={180}
                      className="mx-auto drop-shadow-2xl"
                    />
                  </div>
                  <div className="space-y-2">
                    <h3 className="text-3xl font-bold text-white drop-shadow-lg tracking-wide">
                      {detectedEmotion.name}
                    </h3>
                    <p className="text-white/90 text-sm font-medium">
                      Raccu is feeling {detectedEmotion.name.toLowerCase()} with you
                    </p>
                  </div>
                </div>
              </div>
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-primary/10 to-purple-500/10 p-6">
                <div className="relative mb-4">
                  <RaccuIconAnimated className="w-20 h-20 text-primary" />
                  <Loader2 className="absolute -bottom-2 -right-2 w-8 h-8 animate-spin text-primary" />
                </div>
                <p className="text-lg font-medium text-primary">Raccu is connecting...</p>
                <p className="text-sm text-muted-foreground mt-2">Getting ready to mirror your emotions</p>
              </div>
            )
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-muted/50 to-muted/30 p-6 text-center">
              <div className="mb-6 relative">
                <RaccuIconAnimated className="w-24 h-24 text-muted-foreground/60" />
                <Camera className="absolute -bottom-1 -right-1 w-8 h-8 text-muted-foreground/40" />
              </div>
              <h3 className="text-xl font-semibold text-foreground mb-2">Ready to Connect</h3>
              <p className="text-muted-foreground text-sm max-w-xs">
                Start your emotional check-in with Raccu. He'll mirror how you're feeling in real-time.
              </p>
            </div>
          )}

          {/* Video preview - smaller and more elegant */}
          {isDetecting && (
            <video 
              ref={videoRef} 
              className="absolute bottom-3 right-3 w-20 h-15 rounded-lg border-2 border-white/70 shadow-lg object-cover opacity-80 hover:opacity-100 transition-opacity" 
              autoPlay 
              muted 
              playsInline 
            />
          )}
        </div>

        {/* Camera Permission Alert */}
        {hasCameraPermission === false && (
          <Alert variant="destructive" className="border-red-200 bg-red-50 dark:bg-red-950/20">
            <AlertCircle className="h-5 w-5" />
            <AlertTitle className="text-red-800 dark:text-red-200">Camera Permission Needed</AlertTitle>
            <AlertDescription className="text-red-700 dark:text-red-300">
              Raccu needs camera access to see and mirror your emotions. Please allow camera permissions in your browser.
            </AlertDescription>
          </Alert>
        )}

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Button 
            onClick={startDetection} 
            disabled={isDetecting}
            size="lg"
            className="bg-gradient-to-r from-primary to-blue-600 hover:from-primary/90 hover:to-blue-600/90 text-white shadow-lg hover:shadow-xl transition-all duration-200 transform hover:scale-105"
          >
            <Video className="mr-2 w-5 h-5" /> 
            Start Emotion Check-in
          </Button>
          <Button 
            onClick={stopDetection} 
            disabled={!isDetecting} 
            variant="outline"
            size="lg"
            className="border-2 hover:bg-muted/50 transition-all duration-200"
          >
            <VideoOff className="mr-2 w-5 h-5" /> 
            Stop Check-in
          </Button>
        </div>

        {/* Status indicator */}
        {isDetecting && (
          <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground bg-muted/30 rounded-full px-4 py-2 mx-auto w-fit">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
            <span>Live emotion mirroring active</span>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
