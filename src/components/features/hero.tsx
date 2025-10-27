'use client';

import { Button } from '@/components/ui/button';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import Image from 'next/image';
import Link from 'next/link';

export function Hero() {
  const heroImage = PlaceHolderImages.find(p => p.id === 'hero-background-calm');

  return (
    <section className="relative w-full h-[600px] flex items-center justify-center text-center">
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
      <div className="absolute inset-0 bg-white/20 backdrop-blur-sm"></div>
      <div className="relative z-10 space-y-6 max-w-2xl px-4">
        <h1 className="text-4xl md:text-5xl font-bold text-slate-800 leading-tight">
          Empower Your Mind with <span className="text-primary">SentiHeal</span>
        </h1>
        <p className="text-lg text-slate-600">
          Your AI-powered companion for emotional wellness — track moods, talk with empathy, and find peace through smart mental health insights.
        </p>
        <div className="flex space-x-4 justify-center md:justify-center">
          <Button asChild size="lg">
            <Link href="/journal">Get Started</Link>
          </Button>
          <Button asChild size="lg" variant="outline" className="bg-white/50 border-primary/50 text-primary hover:bg-white/80">
            <Link href="#about">Learn More</Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
