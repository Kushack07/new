'use client';

import { Button } from '@/components/ui/button';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import Image from 'next/image';
import Link from 'next/link';

export function Hero() {
  const heroImage = PlaceHolderImages.find(p => p.id === 'hero-background-calm');

  return (
    <section className="relative w-full h-[70vh] min-h-[500px] flex items-center justify-center text-center text-white">
      {heroImage && (
        <Image
          src={heroImage.imageUrl}
          alt={heroImage.description}
          fill
          className="object-cover"
          data-ai-hint={heroImage.imageHint}
          priority
        />
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-black/20"></div>
      <div className="relative z-10 space-y-6 max-w-3xl px-4">
        <h1 className="text-4xl md:text-6xl font-bold leading-tight drop-shadow-lg">
          Empower Your Mind with <span className="text-purple-300">SentiHeal</span>
        </h1>
        <p className="text-lg md:text-xl text-white/90 drop-shadow-md">
          Your AI-powered companion for emotional wellness — track moods, talk with empathy, and find peace through smart mental health insights.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Button asChild size="lg" variant="action" className="text-lg">
            <Link href="/journal">Get Started for Free</Link>
          </Button>
          <Button asChild size="lg" variant="outline" className="bg-white/10 border-white/30 backdrop-blur-sm hover:bg-white/20 text-lg">
            <Link href="#about">Learn More</Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
