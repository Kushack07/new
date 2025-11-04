'use client';

import { Button } from '@/components/ui/button';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import Image from 'next/image';
import Link from 'next/link';

export function Hero() {
  const heroImage = PlaceHolderImages.find(p => p.id === 'hero-background-calm');

  return (
    <section className="relative w-full h-[85vh] min-h-[600px] flex items-center justify-center text-center text-white overflow-hidden grain-overlay">
      {/* Background gradient overlay */}
      <div className="absolute inset-0 gradient-background-calm opacity-90"></div>
      
      {heroImage && (
        <Image
          src={heroImage.imageUrl}
          alt={heroImage.description}
          fill
          className="object-cover opacity-30"
          data-ai-hint={heroImage.imageHint}
          priority
        />
      )}
      
      {/* Soft overlay for better text readability */}
      <div className="absolute inset-0 bg-gradient-to-b from-black/20 via-transparent to-black/40"></div>
      
      {/* Floating decorative elements */}
      <div className="absolute top-20 left-10 w-72 h-72 bg-primary/20 rounded-full blur-3xl animate-pulse"></div>
      <div className="absolute bottom-20 right-10 w-96 h-96 bg-accent/20 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }}></div>
      
      <div className="relative z-10 space-y-8 max-w-4xl px-4">
        <div className="space-y-4">
          <h1 className="text-5xl md:text-7xl font-bold leading-tight drop-shadow-lg tracking-tight">
            Find Your <span className="bg-gradient-to-r from-white via-primary-foreground to-white bg-clip-text text-transparent">Calm</span>
          </h1>
          <p className="text-xl md:text-2xl text-white/95 drop-shadow-md font-light max-w-2xl mx-auto leading-relaxed">
            Your AI-powered companion for emotional wellness. Track moods, practice mindfulness, and discover peace through personalized mental health support.
          </p>
        </div>
        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center pt-4">
          <Button 
            asChild 
            size="lg" 
            className="text-lg px-8 py-6 rounded-full bg-white text-primary hover:bg-white/90 shadow-calm font-semibold transition-all hover:scale-105"
          >
            <Link href="/journal">Start Your Journey</Link>
          </Button>
          <Button 
            size="lg" 
            variant="outline" 
            className="text-lg px-8 py-6 rounded-full glass-card text-white border-white/30 hover:bg-white/10 backdrop-blur-sm font-semibold transition-all hover:scale-105"
            onClick={(e) => {
              e.preventDefault();
              const section = document.getElementById('about');
              if (section) {
                section.scrollIntoView({ behavior: 'smooth' });
              } else {
                window.location.href = '/#about';
              }
            }}
          >
            Explore Features
          </Button>
        </div>
        <p className="text-sm text-white/70 pt-2">Trusted by thousands • Free to start</p>
      </div>
    </section>
  );
}
