'use client';

import React, { useState, useRef, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Mic, MicOff, Square, Play, Pause, Trash2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface VoiceJournalRecorderProps {
  onTranscriptionComplete: (text: string) => void;
  onAudioSave?: (audioBlob: Blob) => void;
  className?: string;
}

export function VoiceJournalRecorder({ 
  onTranscriptionComplete, 
  onAudioSave,
  className = '' 
}: VoiceJournalRecorderProps) {
  const [isRecording, setIsRecording] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [transcription, setTranscription] = useState<string>('');
  
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  
  const { toast } = useToast();

  // Check if browser supports speech recognition
  const SpeechRecognition = typeof window !== 'undefined' 
    ? (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition 
    : null;

  const startRecording = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      chunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          chunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
        setAudioBlob(blob);
        setAudioUrl(URL.createObjectURL(blob));
        
        // Stop all tracks to release microphone
        stream.getTracks().forEach(track => track.stop());
        
        // Start transcription
        transcribeAudio(blob);
      };

      mediaRecorder.start();
      setIsRecording(true);
      
      toast({
        title: 'Recording Started',
        description: 'Speak your thoughts and feelings...',
      });
    } catch (error) {
      console.error('Error starting recording:', error);
      toast({
        variant: 'destructive',
        title: 'Recording Error',
        description: 'Could not access microphone. Please check permissions.',
      });
    }
  }, [toast]);

  const stopRecording = useCallback(() => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      
      toast({
        title: 'Recording Stopped',
        description: 'Processing your voice recording...',
      });
    }
  }, [isRecording, toast]);

  const transcribeAudio = async (blob: Blob) => {
    setIsTranscribing(true);
    
    try {
      // For now, use browser's built-in speech recognition as fallback
      // TODO: Integrate with Google Cloud Speech-to-Text API when service account is available
      
      if (SpeechRecognition) {
        // Use browser speech recognition as fallback
        const recognition = new SpeechRecognition();
        recognition.continuous = true;
        recognition.interimResults = false;
        recognition.lang = 'en-US';
        
        // Convert blob to audio for recognition
        const audioUrl = URL.createObjectURL(blob);
        const audio = new Audio(audioUrl);
        
        recognition.onresult = (event: any) => {
          let finalTranscript = '';
          for (let i = event.resultIndex; i < event.results.length; i++) {
            if (event.results[i].isFinal) {
              finalTranscript += event.results[i][0].transcript;
            }
          }
          
          if (finalTranscript) {
            setTranscription(finalTranscript);
            onTranscriptionComplete(finalTranscript);
            toast({
              title: 'Transcription Complete',
              description: 'Your voice has been converted to text.',
            });
          }
        };
        
        recognition.onerror = () => {
          toast({
            variant: 'destructive',
            title: 'Transcription Error',
            description: 'Could not transcribe audio. You can still use the text editor.',
          });
        };
        
        // Note: Browser speech recognition works on live audio, not recorded files
        // For recorded audio transcription, we need Google Cloud Speech-to-Text API
        toast({
          title: 'Transcription Note',
          description: 'For full transcription features, we need Google Cloud Speech API. For now, please use the text editor.',
        });
        
      } else {
        toast({
          variant: 'destructive',
          title: 'Speech Recognition Not Supported',
          description: 'Your browser does not support speech recognition.',
        });
      }
    } catch (error) {
      console.error('Transcription error:', error);
      toast({
        variant: 'destructive',
        title: 'Transcription Failed',
        description: 'Could not transcribe audio. Please try again.',
      });
    } finally {
      setIsTranscribing(false);
    }
  };

  const playAudio = () => {
    if (audioUrl && audioRef.current) {
      audioRef.current.play();
      setIsPlaying(true);
    }
  };

  const pauseAudio = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      setIsPlaying(false);
    }
  };

  const clearRecording = () => {
    setAudioBlob(null);
    setAudioUrl(null);
    setTranscription('');
    setIsPlaying(false);
    
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
  };

  const saveAudio = () => {
    if (audioBlob && onAudioSave) {
      onAudioSave(audioBlob);
      toast({
        title: 'Audio Saved',
        description: 'Your voice recording has been saved.',
      });
    }
  };

  return (
    <Card className={`w-full ${className}`}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Mic className="h-5 w-5" />
          Voice Journal
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Recording Controls */}
        <div className="flex justify-center gap-4">
          {!isRecording ? (
            <Button
              onClick={startRecording}
              size="lg"
              className="rounded-full px-8"
              disabled={isTranscribing}
            >
              <Mic className="mr-2 h-5 w-5" />
              Start Recording
            </Button>
          ) : (
            <Button
              onClick={stopRecording}
              size="lg"
              variant="destructive"
              className="rounded-full px-8"
            >
              <Square className="mr-2 h-4 w-4" />
              Stop Recording
            </Button>
          )}
        </div>

        {/* Recording Status */}
        {isRecording && (
          <div className="text-center">
            <div className="inline-flex items-center gap-2 text-red-500">
              <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse"></div>
              Recording in progress...
            </div>
          </div>
        )}

        {/* Transcription Status */}
        {isTranscribing && (
          <div className="text-center">
            <div className="inline-flex items-center gap-2 text-blue-500">
              <div className="w-3 h-3 bg-blue-500 rounded-full animate-pulse"></div>
              Transcribing audio...
            </div>
          </div>
        )}

        {/* Audio Playback Controls */}
        {audioUrl && (
          <div className="space-y-4">
            <audio
              ref={audioRef}
              src={audioUrl}
              onEnded={() => setIsPlaying(false)}
              className="hidden"
            />
            
            <div className="flex justify-center gap-2">
              {!isPlaying ? (
                <Button onClick={playAudio} variant="outline">
                  <Play className="mr-2 h-4 w-4" />
                  Play Recording
                </Button>
              ) : (
                <Button onClick={pauseAudio} variant="outline">
                  <Pause className="mr-2 h-4 w-4" />
                  Pause
                </Button>
              )}
              
              <Button onClick={clearRecording} variant="outline">
                <Trash2 className="mr-2 h-4 w-4" />
                Clear
              </Button>
              
              {onAudioSave && (
                <Button onClick={saveAudio} variant="outline">
                  Save Audio
                </Button>
              )}
            </div>
          </div>
        )}

        {/* Transcription Result */}
        {transcription && (
          <div className="p-4 bg-muted rounded-lg">
            <h4 className="font-medium mb-2">Transcription:</h4>
            <p className="text-sm">{transcription}</p>
          </div>
        )}

        {/* Instructions */}
        <div className="text-sm text-muted-foreground text-center">
          <p>Click "Start Recording" and speak your thoughts.</p>
          <p>Your voice will be transcribed to text automatically.</p>
        </div>
      </CardContent>
    </Card>
  );
}
