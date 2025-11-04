'use client';

import { Bell, Clock, Play, Pause, SkipBack, SkipForward } from "lucide-react";
import Image from "next/image";
import { breathingExercises, BreathingExercise } from "@/lib/breath-data";
import { useEffect, useRef, useState } from "react";
import { Slider } from "@/components/ui/slider";
import { useInterval } from "@/hooks/use-interval";
import { BreathingAnimation } from "@/components/features/breathing-animation";

export default function BreathPage() {
  const [selectedExercise, setSelectedExercise] = useState<BreathingExercise | null>(breathingExercises[0]);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [showAnimation, setShowAnimation] = useState(false);

  const audioRef = useRef<HTMLAudioElement>(null);

  const handlePlayPause = () => {
    if (isPlaying) {
      audioRef.current?.pause();
      setIsPlaying(false);
    } else {
      if (selectedExercise && audioRef.current?.src !== selectedExercise.audioUrl) {
        audioRef.current!.src = selectedExercise.audioUrl;
      }
      audioRef.current?.play();
      setIsPlaying(true);
    }
  };

  const handleSelectExercise = (exercise: BreathingExercise) => {
    setSelectedExercise(exercise);
    setShowAnimation(true);
  };

  const handleSkip = (direction: 'forward' | 'backward') => {
      if (!selectedExercise) return;
      const currentIndex = breathingExercises.findIndex(ex => ex.title === selectedExercise.title);
      const nextIndex = (currentIndex + (direction === 'forward' ? 1 : -1) + breathingExercises.length) % breathingExercises.length;
      handleSelectExercise(breathingExercises[nextIndex]);
  }

  useInterval(
    () => {
      if (audioRef.current) {
        setCurrentTime(audioRef.current.currentTime);
      }
    },
    isPlaying ? 1000 : null
  );

  const formatTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${minutes}:${secs.toString().padStart(2, '0')}`;
  }

  const duration = audioRef.current?.duration || selectedExercise?.durationSeconds || 0;

  if (showAnimation && selectedExercise) {
    return (
      <BreathingAnimation
        exercise={selectedExercise}
        onClose={() => setShowAnimation(false)}
      />
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#1a1a2e] to-[#121212] text-white">
      <audio ref={audioRef} onEnded={() => setIsPlaying(false)} onLoadedData={() => setCurrentTime(0)}/>
      {/* Palm Leaf Silhouette */}
      <div
        className="absolute top-0 left-0 w-full h-1/3 bg-no-repeat bg-contain"
        style={{
          backgroundImage: "url('https://storage.googleapis.com/static.aiforge.studio/dev/sentiheal/palm-leaf-silhouette.png')",
          backgroundPosition: 'top right',
          opacity: 0.1,
          pointerEvents: 'none',
        }}
      />
      
      {/* Starry background */}
      <div 
        className="absolute inset-0 bg-repeat"
        style={{
          backgroundImage: "url('https://storage.googleapis.com/static.aiforge.studio/dev/sentiheal/stars.svg')",
          backgroundSize: '300px 300px',
          opacity: 0.3,
          pointerEvents: 'none',
        }}
      />

      <main className="relative z-10 p-6 pb-40">
        {/* Header */}
        <header className="flex justify-between items-center mb-8">
          <h1 className="text-4xl font-bold">Breath</h1>
          <Bell className="w-6 h-6" />
        </header>

        <p className="text-lg mb-6">What do you want to reduce?</p>

        {/* Grid */}
        <div className="grid grid-cols-2 gap-4">
          {breathingExercises.map((exercise) => (
            <div 
                key={exercise.title} 
                className="bg-white/10 backdrop-blur-sm rounded-2xl p-4 flex flex-col items-start space-y-2 cursor-pointer transition-transform hover:scale-105"
                onClick={() => handleSelectExercise(exercise)}
            >
              <div className="w-full aspect-square relative mb-2">
                <Image
                  src={exercise.illustrationUrl}
                  alt={exercise.title}
                  fill
                  className="object-contain"
                />
              </div>
              <h2 className="font-bold text-lg">{exercise.title}</h2>
              <p className="text-sm text-white/70">{exercise.durationLabel}</p>
            </div>
          ))}
        </div>
      </main>

      {/* Bottom Player */}
      <div className="fixed bottom-16 left-0 right-0 z-20 p-2 md:bottom-0">
         <div className="bg-slate-800/80 backdrop-blur-md rounded-lg p-3 mx-auto max-w-lg space-y-2">
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-md bg-slate-600 relative overflow-hidden">
                        {selectedExercise && (
                            <Image src={selectedExercise.illustrationUrl} alt={selectedExercise.title} fill objectFit="cover" />
                        )}
                    </div>
                    <div>
                        <p className="font-semibold text-sm">{selectedExercise?.title}</p>
                        <p className="text-xs text-white/60 flex items-center gap-1"><Clock size={12}/> {selectedExercise?.durationLabel}</p>
                    </div>
                </div>
                <div className="flex items-center gap-3">
                    <button onClick={() => handleSkip('backward')}><SkipBack className="w-5 h-5 text-white/70" /></button>
                    <button onClick={handlePlayPause} className="w-10 h-10 bg-white/90 rounded-full flex items-center justify-center text-slate-900">
                        {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
                    </button>
                    <button onClick={() => handleSkip('forward')}><SkipForward className="w-5 h-5 text-white/70" /></button>
                </div>
            </div>
            <div className="flex items-center gap-2">
                <span className="text-xs font-mono text-white/60">{formatTime(currentTime)}</span>
                <Slider
                    value={[currentTime]}
                    max={duration}
                    step={1}
                    onValueChange={(value) => {
                        if (audioRef.current) audioRef.current.currentTime = value[0];
                    }}
                    className="w-full"
                />
                <span className="text-xs font-mono text-white/60">{formatTime(duration)}</span>
            </div>
         </div>
      </div>
    </div>
  );
}
