'use client';

import { Play } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Image from 'next/image';
import { PlaceHolderImages } from '@/lib/placeholder-images';

export type AudioContentType = 'meditation' | 'affirmation' | 'story' | 'music';

export interface AudioIntroPageProps {
  title: string;
  description?: string;
  duration?: string;
  imageId?: string;
  type: AudioContentType;
  onPlay: () => void;
}

export function AudioIntroPage({
  title,
  description,
  duration,
  imageId,
  onPlay,
}: AudioIntroPageProps) {
  const placeholder = imageId ? PlaceHolderImages.find(p => p.id === imageId) : null;

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#1a1a2e] to-[#121212] text-white flex flex-col items-center justify-center p-6">
      {/* Background decorations */}
      <div
        className="absolute top-0 left-0 w-full h-1/3 bg-no-repeat bg-contain opacity-10"
        style={{
          backgroundImage: "url('https://storage.googleapis.com/static.aiforge.studio/dev/sentiheal/palm-leaf-silhouette.png')",
          backgroundPosition: 'top right',
          pointerEvents: 'none',
        }}
      />

      <div className="relative z-10 max-w-lg w-full text-center space-y-8">
        {/* Image */}
        {placeholder && (
          <div className="relative w-full aspect-square rounded-2xl overflow-hidden mb-8">
            <Image
              src={placeholder.imageUrl}
              alt={title}
              fill
              className="object-cover"
              data-ai-hint={placeholder.imageHint}
            />
          </div>
        )}

        {/* Title */}
        <div className="space-y-4">
          <h1 className="text-4xl font-bold">{title}</h1>
          {description && (
            <p className="text-lg text-white/70">{description}</p>
          )}
          {duration && (
            <p className="text-white/60">{duration}</p>
          )}
        </div>

        {/* Play button */}
        <Button
          onClick={onPlay}
          size="lg"
          className="w-20 h-20 rounded-full bg-white/20 hover:bg-white/30 backdrop-blur-sm border-2 border-white/30"
        >
          <Play className="w-10 h-10 ml-1" />
        </Button>
      </div>
    </div>
  );
}

