'use client';

import { useState, useEffect, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert';
import { Video, VideoOff, Loader2, AlertCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { RaccoonEmotion, raccoonEmotions } from '@/lib/data';
import Image from 'next/image';
import { RaccoonIcon } from '../icons/misc';

export function LiveRaccoon() {
  const { toast } = useToast();
  const videoRef = useRef<HTMLVideoElement>(null);
  const [hasCameraPermission, setHasCameraPermission] = useState<boolean | null>(null);
  const [isDetecting, setIsDetecting] = useState(false);
  const [detectedEmotion, setDetectedEmotion] = useState<RaccoonEmotion | null>(null);
  const detectionIntervalRef = useRef<NodeJS.Timeout | null>(null);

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
    setDetectedEmotion(null); // Reset emotion on start

    // Simulate real-time detection with an interval
    detectionIntervalRef.current = setInterval(() => {
      // In a real app, this is where you'd process the video frame
      // and get the emotion from your Vision model.
      const randomEmotion = raccoonEmotions[Math.floor(Math.random() * raccoonEmotions.length)];
      setDetectedEmotion(randomEmotion);
    }, 2500); // Update every 2.5 seconds
  };

  const stopDetection = () => {
    setIsDetecting(false);
    if (detectionIntervalRef.current) {
      clearInterval(detectionIntervalRef.current);
    }
    setDetectedEmotion(null);
    stopCamera();
    setHasCameraPermission(null); // Reset permission state
  };

  useEffect(() => {
    // Cleanup on component unmount
    return () => {
      stopDetection();
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <RaccoonIcon />
          Live Emotion Mirror with Raccu
        </CardTitle>
        <CardDescription>
          Raccu mirrors your emotions in real-time! Your camera feed is processed locally and is never stored.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="relative aspect-video w-full bg-muted rounded-md overflow-hidden flex items-center justify-center">
          {/* Raccu's animation is primary */}
          {isDetecting ? (
            detectedEmotion ? (
               <div className="w-full h-full flex flex-col items-center justify-center p-4 transition-colors duration-500" style={{ backgroundColor: detectedEmotion.backgroundColor }}>
                  <Image
                    src={detectedEmotion.imagePath}
                    alt={detectedEmotion.name}
                    width={200}
                    height={200}
                    className="transform transition-transform duration-500 scale-105"
                  />
                  <p className="mt-4 text-2xl font-bold text-white drop-shadow-lg">{detectedEmotion.name}</p>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-4">
                <Loader2 className="w-12 h-12 animate-spin text-primary" />
                <p className="text-muted-foreground">Raccu is getting ready...</p>
              </div>
            )
          ) : (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-background/80 p-4 text-center">
              <RaccoonIcon className="w-16 h-16 text-muted-foreground mb-4" />
              <p className="text-muted-foreground">Click "Start Check-in" to see Raccu.</p>
            </div>
          )}

          {/* Video feed is a small preview */}
          <video ref={videoRef} className="absolute bottom-2 right-2 w-1/4 h-auto rounded-md border-2 border-white/50 shadow-lg object-cover" autoPlay muted playsInline />
          
        </div>

        {hasCameraPermission === false && (
          <Alert variant="destructive">
             <AlertCircle className="h-4 w-4" />
            <AlertTitle>Camera Access Required</AlertTitle>
            <AlertDescription>
              Please allow camera access to use this feature. Raccu needs your permission to see you!
            </AlertDescription>
          </Alert>
        )}

        <div className="flex justify-center gap-4">
          <Button onClick={startDetection} disabled={isDetecting}>
            <Video className="mr-2" /> Start Check-in
          </Button>
          <Button onClick={stopDetection} disabled={!isDetecting} variant="outline">
            <VideoOff className="mr-2" /> Stop Check-in
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
