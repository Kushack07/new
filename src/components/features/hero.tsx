'use client';

import { Button } from '@/components/ui/button';
import Image from 'next/image';
import Link from 'next/link';

export function Hero() {
  return (
    <section className="w-full py-12 md:py-24 lg:py-32">
      <div className="container px-4 md:px-6">
        <div className="grid gap-6 lg:grid-cols-2 lg:gap-12 xl:gap-24">
          <div className="flex flex-col justify-center space-y-4">
            <div className="space-y-2">
              <h1 className="text-4xl font-bold tracking-tighter sm:text-5xl xl:text-6xl/none">
                Your Personal Guide to Emotional Wellness
              </h1>
              <p className="max-w-[600px] text-muted-foreground md:text-xl">
                SentiHeal is your private companion for tracking emotions, practicing mindfulness, and finding support whenever you need it. Start your journey to a healthier mind today.
              </p>
            </div>
            <div className="flex flex-col gap-2 min-[400px]:flex-row">
                <Button asChild size="lg">
                    <Link href="/journal">Get Started</Link>
                </Button>
            </div>
          </div>
           <Image
              alt="A person meditating in a peaceful, sunlit room"
              className="mx-auto aspect-video overflow-hidden rounded-xl object-cover sm:w-full"
              height="550"
              src="https://images.unsplash.com/photo-1506126613408-4446ce3984a5?q=80&w=2070&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D"
              width="550"
              data-ai-hint="wellness meditation"
            />
        </div>
      </div>
    </section>
  );
}
