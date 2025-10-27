'use client';

import { Button } from '@/components/ui/button';
import Image from 'next/image';
import Link from 'next/link';

export function Hero() {
  return (
    <section className="bg-gradient-to-br from-background to-card py-24 md:py-32">
      <div className="container mx-auto flex flex-col md:flex-row items-center px-6 gap-12">
        {/* Left: Text */}
        <div className="md:w-1/2 space-y-6 text-center md:text-left">
          <h1 className="text-4xl md:text-5xl font-bold text-foreground leading-tight">
            Empower Your Mind with <span className="text-primary">SentiHeal</span>
          </h1>
          <p className="text-lg text-muted-foreground">
            Your AI-powered companion for emotional wellness — track moods, talk with empathy, and find peace through smart mental health insights.
          </p>
          <div className="flex space-x-4 justify-center md:justify-start">
             <Button asChild size="lg">
                <Link href="/journal">Get Started</Link>
             </Button>
             <Button asChild size="lg" variant="outline">
                <Link href="#about">Learn More</Link>
             </Button>
          </div>
        </div>

        {/* Right: Image */}
        <div className="md:w-1/2 flex justify-center">
           <Image
              alt="AI and mental health concept illustration"
              className="mx-auto aspect-square overflow-hidden rounded-2xl object-cover sm:w-full max-w-md shadow-2xl"
              height="550"
              src="https://images.unsplash.com/photo-1678893049193-0170461873ea?q=80&w=2070&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D"
              width="550"
              data-ai-hint="ai mental health"
            />
        </div>
      </div>
    </section>
  );
}
