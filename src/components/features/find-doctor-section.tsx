'use client';

import { useState } from 'react';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { useToast } from '@/hooks/use-toast';
import { MapPin, Search } from 'lucide-react';
import { EnhancedTherapistFinder } from './enhanced-therapist-finder';

export function FindTherapistSection() {
  const { toast } = useToast();
  const [showEnhancedFinder, setShowEnhancedFinder] = useState(false);
  const therapistImage = PlaceHolderImages.find(p => p.id === 'therapist-photo');

  const handleFindTherapist = () => {
    if (!navigator.geolocation) {
      toast({
        variant: 'destructive',
        title: 'Geolocation Not Supported',
        description: 'Your browser does not support geolocation.',
      });
      window.open(`https://www.google.com/maps/search/mental+health+therapist/`, '_blank');
      return;
    }

    toast({
      title: 'Finding Your Location',
      description: 'Please allow location access to find therapists near you.',
    });

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        window.open(
          `https://www.google.com/maps/search/mental+health+therapist/@${latitude},${longitude},14z`,
          '_blank'
        );
      },
      () => {
        toast({
          variant: 'destructive',
          title: 'Location Access Denied',
          description: 'Searching for therapists without your precise location.',
        });
        window.open(`https://www.google.com/maps/search/mental+health+therapist/`, '_blank');
      }
    );
  };

  return (
    <section className="w-full py-16 md:py-24 lg:py-32 bg-gradient-to-b from-secondary/10 to-background">
      <div className="container px-4 md:px-6 mx-auto">
        <div className="max-w-6xl mx-auto grid gap-12 lg:grid-cols-2 lg:gap-16 items-center">
          <div className="space-y-6 order-2 lg:order-1">
            <div className="inline-block rounded-full bg-primary/10 text-primary px-4 py-1.5 text-sm font-semibold">
              Professional Support
            </div>
            <h2 className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight">
              Connect with a Mental Health Professional
            </h2>
            <p className="max-w-xl text-lg text-muted-foreground leading-relaxed">
              When you're ready, we can help you find a network of licensed therapists and psychiatrists. Find the right professional to support your mental health journey and get the personalized care you deserve.
            </p>
            <div className="flex gap-4">
              <Button 
                size="lg" 
                onClick={handleFindTherapist}
                className="rounded-full px-8 font-semibold shadow-calm hover:shadow-xl transition-all"
              >
                <MapPin className="mr-2" />
                Quick Search
              </Button>
              <Button 
                size="lg" 
                onClick={() => setShowEnhancedFinder(true)}
                variant="outline"
                className="rounded-full px-8 font-semibold shadow-calm hover:shadow-xl transition-all"
              >
                <Search className="mr-2" />
                Advanced Search
              </Button>
            </div>
          </div>
          <div className="flex justify-center order-1 lg:order-2 relative">
            {therapistImage && (
              <div className="relative rounded-3xl overflow-hidden shadow-calm group">
                <Image
                  src={therapistImage.imageUrl}
                  alt={therapistImage.description}
                  width={600}
                  height={400}
                  data-ai-hint={therapistImage.imageHint}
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
      
      {/* Enhanced Therapist Finder Modal/Section */}
      {showEnhancedFinder && (
        <div className="mt-12">
          <div className="container px-4 md:px-6 mx-auto">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-2xl font-bold">Advanced Therapist Search</h3>
              <Button 
                variant="outline" 
                onClick={() => setShowEnhancedFinder(false)}
              >
                Close
              </Button>
            </div>
            <EnhancedTherapistFinder />
          </div>
        </div>
      )}
    </section>
  );
}
