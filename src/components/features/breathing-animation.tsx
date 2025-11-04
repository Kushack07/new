'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { X, Pause, Play } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import type { BreathingExercise } from '@/lib/definitions';

interface BreathingAnimationProps {
  exercise: BreathingExercise;
  onClose: () => void;
}

type Phase = 'inhale' | 'hold' | 'exhale' | 'rest';

interface BreathingPhase {
  name: Phase;
  duration: number; // in seconds
  instruction: string;
}

const defaultBreathingPattern: BreathingPhase[] = [
  { name: 'rest', duration: 2, instruction: 'Be still...' },
  { name: 'inhale', duration: 4, instruction: 'Inhale' },
  { name: 'hold', duration: 4, instruction: 'Hold' },
  { name: 'exhale', duration: 6, instruction: 'Exhale' },
  { name: 'rest', duration: 2, instruction: 'Rest' },
];

export function BreathingAnimation({ exercise, onClose }: BreathingAnimationProps) {
  const router = useRouter();
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentPhaseIndex, setCurrentPhaseIndex] = useState(0); // Start with first phase (Be still...)
  const [phaseTime, setPhaseTime] = useState(0);
  const [showExitDialog, setShowExitDialog] = useState(false);
  const animationRef = useRef<number>();
  const startTimeRef = useRef<number>(0);

  const breathingPattern = defaultBreathingPattern;
  const currentPhase = breathingPattern[currentPhaseIndex];
  const progress = phaseTime / currentPhase.duration;
  const patternDuration = breathingPattern.reduce((sum, p) => sum + p.duration, 0);
  const cyclesCompleted = Math.floor((Date.now() - startTimeRef.current) / 1000 / patternDuration);
  const currentCycleTime = ((Date.now() - startTimeRef.current) / 1000) % patternDuration;
  const totalElapsed = cyclesCompleted * patternDuration + currentCycleTime;
  const remainingTime = Math.max(0, exercise.durationSeconds - Math.floor(totalElapsed));

  useEffect(() => {
    if (isPlaying) {
      startTimeRef.current = Date.now() - phaseTime * 1000;
      const animate = () => {
        const elapsed = (Date.now() - startTimeRef.current) / 1000;
        const patternDuration = breathingPattern.reduce((sum, p) => sum + p.duration, 0);
        const totalTime = elapsed % patternDuration;
        
        let accumulated = 0;
        let currentIdx = 0;
        for (let i = 0; i < breathingPattern.length; i++) {
          if (totalTime < accumulated + breathingPattern[i].duration) {
            currentIdx = i;
            break;
          }
          accumulated += breathingPattern[i].duration;
        }
        
        setCurrentPhaseIndex(currentIdx);
        setPhaseTime(Math.max(0, totalTime - accumulated));
        
        animationRef.current = requestAnimationFrame(animate);
      };
      
      animationRef.current = requestAnimationFrame(animate);
      
      return () => {
        if (animationRef.current) {
          cancelAnimationFrame(animationRef.current);
        }
      };
    } else {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
      setPhaseTime(0);
    }
  }, [isPlaying, breathingPattern]);

  const handlePlayPause = () => {
    setIsPlaying(!isPlaying);
  };

  const handleExit = () => {
    setShowExitDialog(true);
  };

  const handleConfirmExit = () => {
    onClose();
  };

  // Circle position based on phase and progress
  const getCirclePosition = () => {
    if (currentPhase.name === 'inhale') {
      return 30 - (progress * 40); // Move from bottom (30%) to top (10%)
    } else if (currentPhase.name === 'hold') {
      return 10; // Stay at top
    } else if (currentPhase.name === 'exhale') {
      return 10 + (progress * 40); // Move from top (10%) to bottom (50%)
    } else {
      return 30; // Rest at middle
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <>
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

        {/* Header */}
        <div className="relative z-10 p-6 flex justify-between items-center">
          <h2 className="text-2xl font-bold">{exercise.title}</h2>
          <button
            onClick={handleExit}
            className="p-2 hover:bg-white/10 rounded-full transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Main breathing visualization */}
        <div className="relative z-10 flex-1 flex flex-col items-center justify-center">
          {/* Breathing line */}
          <div className="w-1 h-64 bg-white/20 rounded-full relative mb-8">
            {/* Moving circle */}
            <div
              className="absolute left-1/2 -translate-x-1/2 w-16 h-16 bg-primary rounded-full transition-all duration-300 ease-in-out shadow-lg"
              style={{
                top: `${getCirclePosition()}%`,
              }}
            />
          </div>

          {/* Instruction text */}
          <div className="text-center space-y-4">
            <h3 className="text-4xl font-bold mb-8">{currentPhase.instruction}</h3>
            <div className="text-2xl font-mono">{formatTime(Math.max(0, remainingTime))}</div>
          </div>
        </div>

        {/* Controls */}
        <div className="relative z-10 p-6 pb-8 flex flex-col items-center gap-4">
          <Button
            onClick={handlePlayPause}
            size="lg"
            className="w-16 h-16 rounded-full"
          >
            {isPlaying ? <Pause className="w-8 h-8" /> : <Play className="w-8 h-8" />}
          </Button>
        </div>
      </div>

      {/* Exit confirmation dialog */}
      <AlertDialog open={showExitDialog} onOpenChange={setShowExitDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Do you want to finish Breathing meditation?</AlertDialogTitle>
            <AlertDialogDescription>
              Your progress will not be saved if you exit now.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setShowExitDialog(false)}>
              Continue
            </AlertDialogCancel>
            <AlertDialogAction onClick={handleConfirmExit}>
              Finish
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

