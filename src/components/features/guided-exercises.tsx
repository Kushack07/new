import Image from 'next/image';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card';
import { guidedExercises } from '@/lib/data';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { Zap } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

export function GuidedExercises() {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Zap />
          Quick Exercises
        </CardTitle>
        <CardDescription>
          Take a short break to calm your mind and body with these guided exercises.
        </CardDescription>
      </CardHeader>
      <CardContent className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {guidedExercises.map((exercise) => {
          const placeholder = PlaceHolderImages.find(p => p.id === exercise.imageId);
          return (
            <div key={exercise.id} className="group relative overflow-hidden rounded-lg">
              {placeholder && (
                <Image
                  src={placeholder.imageUrl}
                  alt={placeholder.description}
                  width={400}
                  height={250}
                  data-ai-hint={placeholder.imageHint}
                  className="w-full h-40 object-cover transition-transform duration-300 group-hover:scale-105"
                />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
              <div className="absolute bottom-0 left-0 p-4">
                <Badge variant="secondary" className="mb-1 bg-background/80">
                  <exercise.Icon className="w-3 h-3 mr-1.5" />
                  {exercise.title}
                </Badge>
                <p className="text-xs text-primary-foreground/80 font-light">{exercise.description}</p>
              </div>
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}
