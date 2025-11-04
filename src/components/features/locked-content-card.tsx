'use client';

import { Lock } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Image from 'next/image';
import { PlaceHolderImages } from '@/lib/placeholder-images';

interface LockedContentCardProps {
  title: string;
  description?: string;
  imageId?: string;
  onUnlock?: () => void;
}

export function LockedContentCard({
  title,
  description,
  imageId,
  onUnlock,
}: LockedContentCardProps) {
  const placeholder = imageId ? PlaceHolderImages.find(p => p.id === imageId) : null;

  return (
    <Card className="relative overflow-hidden opacity-75">
      <div className="absolute inset-0 z-10 bg-background/80 backdrop-blur-sm flex flex-col items-center justify-center p-6">
        <Lock className="w-12 h-12 text-muted-foreground mb-4" />
        <p className="font-semibold mb-2">LOCKED</p>
        <p className="text-sm text-muted-foreground text-center mb-4">
          Unlock with Premium
        </p>
        {onUnlock && (
          <Button size="sm" onClick={onUnlock}>
            Upgrade to Premium
          </Button>
        )}
      </div>

      <div className="relative aspect-video w-full overflow-hidden rounded-t-lg">
        {placeholder ? (
          <Image
            src={placeholder.imageUrl}
            alt={title}
            fill
            className="object-cover blur-sm"
            data-ai-hint={placeholder.imageHint}
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-muted/20 to-muted/40" />
        )}
      </div>

      <CardContent className="p-4">
        <h3 className="font-semibold text-lg mb-1">{title}</h3>
        {description && (
          <p className="text-sm text-muted-foreground line-clamp-2">{description}</p>
        )}
      </CardContent>
    </Card>
  );
}

