'use client';

import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import Link from 'next/link';

export function AboutSection() {
  const aboutImage = PlaceHolderImages.find(p => p.id === 'about-sentiheal');

  return (
    <section className="py-20 md:py-32 bg-gradient-to-b from-background to-secondary/20" id="about">
      <div className="container mx-auto px-6">
        <div className="text-center mb-16">
          <div className="inline-block rounded-full bg-primary/10 text-primary px-4 py-1.5 text-sm font-semibold mb-4">
            About Us
          </div>
          <h2 className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight max-w-3xl mx-auto mb-6">
            Science-Backed Mental Wellness, Made Simple
          </h2>
        </div>
        
        <div className="max-w-6xl mx-auto grid md:grid-cols-2 gap-12 items-center">
          {/* Content */}
          <div className="space-y-6 order-2 md:order-1">
            <p className="text-xl text-muted-foreground leading-relaxed font-light">
              Our mission is to make mental wellness accessible to everyone. We combine cutting-edge AI technology with evidence-based practices to create a compassionate, personalized wellness experience.
            </p>
            <p className="text-lg text-muted-foreground leading-relaxed">
              SentiHeal understands that mental health is deeply personal. That's why every feature—from mood tracking to guided meditations—is designed to adapt to your unique needs and journey. Whether you're managing daily stress, working through difficult emotions, or simply looking to maintain balance, we're here to support you.
            </p>
            <div className="pt-4">
              <Button 
                asChild 
                size="lg" 
                className="rounded-full px-8 font-semibold shadow-calm hover:shadow-xl transition-all"
              >
                <Link href="/my-day">Start Your Journey</Link>
              </Button>
            </div>
          </div>

          {/* Image */}
          <div className="order-1 md:order-2 relative">
            {aboutImage && (
              <div className="relative rounded-3xl overflow-hidden shadow-calm group">
                <Image
                  src={aboutImage.imageUrl}
                  alt={aboutImage.description}
                  width={600}
                  height={400}
                  data-ai-hint={aboutImage.imageHint}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent"></div>
              </div>
            )}
            {/* Decorative elements */}
            <div className="absolute -top-6 -right-6 w-24 h-24 bg-primary/20 rounded-full blur-2xl -z-10"></div>
            <div className="absolute -bottom-6 -left-6 w-32 h-32 bg-accent/20 rounded-full blur-2xl -z-10"></div>
          </div>
        </div>
      </div>
    </section>
  );
}
