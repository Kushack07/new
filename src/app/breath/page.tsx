'use client';

import { Bell, Clock, Forward, Play, Rewind, Shuffle } from "lucide-react";
import Image from "next/image";
import { breathingExercises } from "@/lib/breath-data";

export default function BreathPage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-[#0b192f] to-[#121212] text-white">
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
            <div key={exercise.title} className="bg-white/10 backdrop-blur-sm rounded-2xl p-4 flex flex-col items-start space-y-2">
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
         <div className="bg-slate-800/80 backdrop-blur-md rounded-lg p-3 mx-auto max-w-lg">
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-md bg-slate-600 relative overflow-hidden">
                        <Image src="https://storage.googleapis.com/static.aiforge.studio/dev/sentiheal/ambient-art.png" alt="Ambient Sound" layout="fill" objectFit="cover" />
                    </div>
                    <div>
                        <p className="font-semibold text-sm">Ambient s...</p>
                        <p className="text-xs text-white/60 flex items-center gap-1"><Clock size={12}/> 3:15</p>
                    </div>
                </div>
                <div className="flex items-center gap-3">
                    <Rewind className="w-5 h-5 text-white/70" />
                    <button className="w-10 h-10 bg-white/90 rounded-full flex items-center justify-center text-slate-900">
                        <Play className="w-5 h-5" />
                    </button>
                    <Forward className="w-5 h-5 text-white/70" />
                </div>
            </div>
         </div>
      </div>
    </div>
  );
}
