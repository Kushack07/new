'use client';

import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import Link from 'next/link';

export function AboutSection() {
  const aboutImage = PlaceHolderImages.find(p => p.id === 'about-sentiheal');

  return (
    <section className="py-20 bg-background" id="about">
      <div className="container mx-auto px-6 text-center md:text-left md:flex md:items-center md:space-x-12">
        {/* Image */}
        <div className="md:w-1/2 mb-10 md:mb-0">
          {aboutImage && (
            <Image
              src={aboutImage.imageUrl}
              alt={aboutImage.description}
              width={600}
              height={400}
              data-ai-hint={aboutImage.imageHint}
              className="rounded-2xl shadow-lg w-full"
            />
          )}
        </div>

        {/* Content */}
        <div className="md:w-1/2 space-y-6">
          <h2 className="text-4xl font-bold text-foreground">
            About <span className="text-primary">SentiHeal</span>
          </h2>
           <p className="text-muted-foreground leading-relaxed font-semibold">
            Our cause is to improve mental wellness, stress management, and work-life balance for everyone.
          </p>
          <p className="text-muted-foreground leading-relaxed">
            SentiHeal is your AI-powered companion for emotional wellness. It listens to your thoughts, understands your feelings, and offers personalized insights and exercises to help you stay mentally balanced. Every feature is designed to provide accessible, intelligent, and empathetic support on your wellness journey.
          </p>
          <Button asChild size="lg">
            <Link href="#">Discover Our Vision</Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
