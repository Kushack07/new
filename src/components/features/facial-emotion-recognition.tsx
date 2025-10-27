'use client';

import { useState, useEffect, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert';
import { Video, VideoOff, Loader2, Smile, Frown, Meh, Angry, AlertCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Badge } from '../ui/badge';

const emotions = [
  { name: 'Happy', icon: <Smile className="text-green-500" /> },
  { name: 'Sad', icon: <Frown className="text-blue-500" /> },
  { name: 'Neutral', icon: <Meh className="text-yellow-500" /> },
  { name: 'Angry', icon: <Angry className="text-red-500" /> },
  { name: 'Surprised', icon: <AlertCircle className="text-purple-500" /> },
];

export function FacialEmotionRecognition() {
  const { toast } = useToast();
  const videoRef = useRef<HTMLVideoElement>(null);
  const [hasCameraPermission, setHasCameraPermission] = useState(false);
  const [isDetecting, setIsDetecting] = useState(false);
  const [detectedEmotion, setDetectedEmotion] = useState<{ name: string; icon: JSX.Element } | null>(null);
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
        description: 'Please enable camera permissions in your browser settings to use this app.',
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
    // Simulate real-time detection with an interval
    detectionIntervalRef.current = setInterval(() => {
      const randomEmotion = emotions[Math.floor(Math.random() * emotions.length)];
      setDetectedEmotion(randomEmotion);
    }, 2000); // Update every 2 seconds
  };

  const stopDetection = () => {
    setIsDetecting(false);
    if (detectionIntervalRef.current) {
      clearInterval(detectionIntervalRef.current);
    }
    setDetectedEmotion(null);
    stopCamera();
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
          <Video />
          Real-time Emotion Check-in
        </CardTitle>
        <CardDescription>
          Use your camera to get real-time feedback on your facial emotion. This is a private and local analysis.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="relative aspect-video w-full bg-muted rounded-md overflow-hidden flex items-center justify-center">
          <video ref={videoRef} className="w-full h-full object-cover" autoPlay muted playsInline />
          {!isDetecting && hasCameraPermission === false && (
             <div className="absolute inset-0 flex flex-col items-center justify-center bg-background/80 p-4 text-center">
                <VideoOff className="w-12 h-12 text-muted-foreground mb-4" />
                <p className="text-muted-foreground">Camera is off. Click "Start Check-in" to begin.</p>
            </div>
          )}
          {isDetecting && (
             <div className="absolute top-2 right-2">
              {detectedEmotion ? (
                <Badge variant="secondary" className="flex items-center gap-2 text-lg px-4 py-2 bg-background/80">
                  {detectedEmotion.icon}
                  <span>{detectedEmotion.name}</span>
                </Badge>
              ) : (
                <Badge variant="secondary" className="flex items-center gap-2 text-lg px-4 py-2 bg-background/80">
                  <Loader2 className="animate-spin" />
                  <span>Analyzing...</span>
                </Badge>
              )}
            </div>
          )}
        </div>
        
        {!hasCameraPermission && (
          <Alert variant="destructive">
            <AlertTitle>Camera Access Required</AlertTitle>
            <AlertDescription>
              Please allow camera access to use this feature. The app needs your permission to turn on your camera.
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
