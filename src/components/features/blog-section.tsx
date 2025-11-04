'use client';

import Image from 'next/image';
import Link from 'next/link';
import { Card, CardContent } from '@/components/ui/card';
import { blogPosts } from '@/lib/data';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { ArrowRight } from 'lucide-react';
import { Button } from '../ui/button';

export function BlogSection() {
  return (
    <section className="w-full py-16 md:py-24 lg:py-32 bg-gradient-to-b from-background to-secondary/10">
      <div className="container px-4 md:px-6 mx-auto">
        <div className="flex flex-col items-center justify-center space-y-4 text-center mb-16">
          <div className="inline-block rounded-full bg-primary/10 text-primary px-4 py-1.5 text-sm font-semibold mb-4">
            Articles & Resources
          </div>
          <h2 className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight max-w-3xl">
            Wellness Reads
          </h2>
          <p className="max-w-2xl text-lg text-muted-foreground mt-4 leading-relaxed">
            Discover evidence-based insights, practical tips, and inspiring stories to support your mental wellness journey.
          </p>
        </div>
        <div className="mx-auto grid max-w-6xl items-start gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {blogPosts.map((post) => {
            const placeholder = PlaceHolderImages.find(p => p.id === post.imageId);
            return (
              <Card 
                key={post.id} 
                className="group overflow-hidden h-full flex flex-col border-0 shadow-calm hover:shadow-xl transition-all duration-300 hover:-translate-y-1 bg-gradient-to-br from-white to-secondary/30 dark:from-card dark:to-secondary/20"
              >
                <Link href={post.link === '#' ? `/content/articles/${post.id}` : post.link} className="block relative overflow-hidden">
                  {placeholder && (
                    <div className="relative w-full h-56 overflow-hidden">
                      <Image
                        src={placeholder.imageUrl}
                        alt={placeholder.description}
                        width={600}
                        height={400}
                        data-ai-hint={placeholder.imageHint}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent"></div>
                    </div>
                  )}
                </Link>
                <CardContent className="p-6 flex-1 flex flex-col">
                  <span className="text-primary font-semibold text-xs uppercase tracking-wider">{post.category}</span>
                  <h3 className="text-xl font-bold mt-3 mb-2 group-hover:text-primary transition-colors">{post.title}</h3>
                  <p className="text-muted-foreground text-sm leading-relaxed flex-1">{post.description}</p>
                   <Button 
                     asChild 
                     variant="ghost" 
                     className="p-0 h-auto mt-4 self-start text-primary hover:text-primary/80 font-medium group/btn"
                   >
                      <Link 
                        href={post.link === '#' ? `/content/articles/${post.id}` : post.link} 
                        className="flex items-center gap-2"
                      >
                        Read More 
                        <ArrowRight className="w-4 h-4 transition-transform group-hover/btn:translate-x-1" />
                      </Link>
                   </Button>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </section>
  );
}
