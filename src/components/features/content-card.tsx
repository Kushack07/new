'use client';

import React, { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Clock, Lock, BookOpen, Waves, Moon, Heart, Wind, Play, ExternalLink } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { LockedContentCard } from './locked-content-card';
import { Button } from '@/components/ui/button';

export type ContentCardType = 'breath' | 'article' | 'meditation' | 'sleep-story' | 'sleep-sound' | 'mood-tracker';

export interface ContentCardProps {
  type: ContentCardType;
  title: string;
  duration?: string;
  description?: string;
  imageId?: string;
  href: string;
  badge?: string;
  isLocked?: boolean;
  youtubeId?: string;
}

export const ContentCard = React.memo(function ContentCard({ type, title, duration, description, imageId, href, badge, isLocked, youtubeId }: ContentCardProps) {
  const [showYouTube, setShowYouTube] = useState(false);
  const placeholder = imageId ? PlaceHolderImages.find(p => p.id === imageId) : null;

  if (isLocked) {
    return (
      <LockedContentCard
        title={title}
        description={description}
        imageId={imageId}
      />
    );
  }

  return (
    <Card className="h-full hover:shadow-lg transition-shadow group">
      <div className="relative aspect-video w-full overflow-hidden rounded-t-lg">
        {showYouTube && youtubeId ? (
          <iframe
            src={`https://www.youtube.com/embed/${youtubeId}?autoplay=1&rel=0`}
            title={title}
            className="w-full h-full"
            frameBorder="0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        ) : (
          <>
            {placeholder ? (
              <Image
                src={placeholder.imageUrl}
                alt={title}
                fill
                className="object-cover group-hover:scale-105 transition-transform duration-300"
                data-ai-hint={placeholder.imageHint}
                loading="lazy"
                sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-primary/20 to-primary/40 flex items-center justify-center">
                {getIconForType(type)}
              </div>
            )}
            {youtubeId && (
              <div className="absolute inset-0 bg-black/20 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                <Button
                  onClick={(e) => {
                    e.preventDefault();
                    setShowYouTube(true);
                  }}
                  size="lg"
                  className="bg-red-600 hover:bg-red-700 text-white rounded-full"
                >
                  <Play className="w-6 h-6 mr-2" />
                  Play on YouTube
                </Button>
              </div>
            )}
          </>
        )}
        {badge && (
          <div className="absolute top-2 right-2 bg-primary text-primary-foreground px-2 py-1 rounded-full text-xs font-semibold">
            {badge}
          </div>
        )}
      </div>
      <CardContent className="p-4">
        <h3 className="font-semibold text-lg mb-1 line-clamp-1">{title}</h3>
        {description && (
          <p className="text-sm text-muted-foreground line-clamp-2 mb-2">{description}</p>
        )}
        <div className="flex items-center justify-between">
          {duration && (
            <div className="flex items-center gap-1 text-sm text-muted-foreground">
              <Clock className="w-4 h-4" />
              <span>{duration}</span>
            </div>
          )}
          <div className="flex gap-2">
            {youtubeId && !showYouTube && (
              <Button
                onClick={(e) => {
                  e.preventDefault();
                  setShowYouTube(true);
                }}
                size="sm"
                variant="outline"
                className="text-red-600 border-red-200 hover:bg-red-50"
              >
                <Play className="w-3 h-3 mr-1" />
                YouTube
              </Button>
            )}
            <Link href={href}>
              <Button size="sm" variant="outline">
                <ExternalLink className="w-3 h-3 mr-1" />
                Details
              </Button>
            </Link>
          </div>
        </div>
      </CardContent>
    </Card>
  );
});

function getIconForType(type: ContentCardType): React.ReactNode {
  const iconClass = "w-12 h-12 text-primary";
  const icons: Record<ContentCardType, React.ReactNode> = {
    'breath': <Wind className={iconClass} />,
    'article': <BookOpen className={iconClass} />,
    'meditation': <Heart className={iconClass} />,
    'sleep-story': <Moon className={iconClass} />,
    'sleep-sound': <Waves className={iconClass} />,
    'mood-tracker': <Heart className={iconClass} />,
  };
  return icons[type] || <BookOpen className={iconClass} />;
}

