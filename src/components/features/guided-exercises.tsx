import Image from 'next/image';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogTrigger,
} from '@/components/ui/dialog';
import { guidedExercises } from '@/lib/data';
import { sanitizeVideoId } from '@/lib/youtube-utils';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { Zap, PlayCircle } from 'lucide-react';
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
          Take a short break to calm your mind. Click on an exercise for a guided session.
        </CardDescription>
      </CardHeader>
      <CardContent className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {guidedExercises.map((exercise) => {
          const placeholder = PlaceHolderImages.find(p => p.id === exercise.imageId);
          const fallbackImage =
            PlaceHolderImages.find(p => p.id === 'grounding-exercise')?.imageUrl ||
            'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=1080&auto=format&fit=crop&q=80';
          const groundingOverride = (process.env.NEXT_PUBLIC_GROUNDING_IMAGE_URL || '').trim();
          const cardImageSrc = exercise.id === 'grounding' && groundingOverride ? groundingOverride : (placeholder?.imageUrl || fallbackImage);
          return (
            <Dialog key={exercise.id}>
              <DialogTrigger asChild>
                <div className="group relative overflow-hidden rounded-lg cursor-pointer bg-muted">
                  <Image
                    src={cardImageSrc}
                    alt={placeholder?.description || 'Grounding exercise image'}
                    width={400}
                    height={250}
                    data-ai-hint={placeholder?.imageHint || 'grounding mindfulness nature wellness'}
                    className="w-full h-40 object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent flex items-center justify-center">
                     <PlayCircle className="w-12 h-12 text-white/70 opacity-0 group-hover:opacity-100 transition-opacity duration-300 transform group-hover:scale-110" />
                  </div>
                  <div className="absolute bottom-0 left-0 p-4">
                    <Badge variant="secondary" className="mb-1 bg-background/80">
                      <exercise.Icon className="w-3 h-3 mr-1.5" />
                      {exercise.title}
                    </Badge>
                    <p className="text-xs text-primary-foreground/80 font-light">{exercise.description}</p>
                  </div>
                </div>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[600px]">
                <DialogHeader>
                  <DialogTitle className="text-2xl flex items-center gap-2"> <exercise.Icon className="w-6 h-6 text-primary" /> {exercise.title}</DialogTitle>
                  <DialogDescription>
                    {exercise.description} Follow the steps and video below.
                  </DialogDescription>
                </DialogHeader>
                <div className="grid gap-6 mt-4">
                   <div className="aspect-video w-full">
                     {(() => {
                       const vid = sanitizeVideoId(exercise.videoId, 'exercise');
                       return (
                         <iframe
                           className="w-full h-full rounded-lg"
                           src={`https://www.youtube.com/embed/${vid}`}
                           title={`YouTube video player for ${exercise.title}`}
                           allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                           allowFullScreen
                         ></iframe>
                       );
                     })()}
                   </div>
                   {(() => {
                      const dialogImgSrc = exercise.id === 'grounding' && groundingOverride
                        ? groundingOverride
                        : (placeholder?.imageUrl || fallbackImage);
                      return (
                        <div className="w-full">
                          <Image
                            src={dialogImgSrc}
                            alt={`${exercise.title} infographic`}
                            width={1200}
                            height={800}
                            className="w-full h-auto rounded-lg border"
                          />
                        </div>
                      );
                   })()}
                   <div>
                     <h3 className="font-semibold mb-2">How to do it:</h3>
                     <ol className="list-decimal list-inside space-y-2 text-muted-foreground">
                       {exercise.steps.map((step, index) => (
                         <li key={index}>{step}</li>
                       ))}
                     </ol>
                   </div>
                </div>
              </DialogContent>
            </Dialog>
          );
        })}
      </CardContent>
    </Card>
  );
}
