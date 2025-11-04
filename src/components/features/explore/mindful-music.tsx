'use client';

import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card";
import { WELLNESS_MUSIC, getMusicByCategory, formatDuration, WellnessTrack } from "@/lib/wellness-music";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import { Music, PlayCircle, Clock, Tag } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import Image from "next/image";
import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogTrigger,
} from '@/components/ui/dialog';
import { WellnessMusicPlayer } from '../wellness-music-player';
import { useBackgroundMusic } from '@/contexts/background-music-context';

export function MindfulMusic() {
  const [selectedTrack, setSelectedTrack] = useState<string | null>(null);
  const bg = useBackgroundMusic();
  
  // Get music tracks suitable for mindfulness (ambient, meditation, piano)
  const mindfulTracks = [
    ...getMusicByCategory('meditation'),
    ...getMusicByCategory('ambient'),
    ...getMusicByCategory('piano')
  ].slice(0, 6); // Limit to 6 tracks for display

  const getTrackImage = (track: WellnessTrack) => {
    if (track.imageId) {
      const image = PlaceHolderImages.find(img => img.id === track.imageId);
      return image?.imageUrl;
    }
    return PlaceHolderImages.find(img => img.id === 'music-ambient')?.imageUrl;
  };

  const getCategoryColor = (category: string) => {
    const colors = {
      meditation: 'bg-purple-100 text-purple-800',
      ambient: 'bg-blue-100 text-blue-800',
      piano: 'bg-pink-100 text-pink-800'
    };
    return colors[category as keyof typeof colors] || 'bg-gray-100 text-gray-800';
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Music className="h-5 w-5" /> 
          Mindful Music
        </CardTitle>
        <CardDescription>
          Calm your mind with our curated wellness music for meditation, focus and relaxation.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {mindfulTracks.map(track => (
          <Dialog key={track.id}>
            <DialogTrigger asChild>
              <div className="flex items-center gap-4 group cursor-pointer p-3 rounded-lg hover:bg-secondary/50 transition-colors">
                <div className="w-16 h-16 rounded-md overflow-hidden flex-shrink-0">
                  <Image
                    src={getTrackImage(track) || ''}
                    alt={track.title}
                    width={64}
                    height={64}
                    className="w-full h-full object-cover"
                  />
                </div>
                
                <div className="flex-1 min-w-0">
                  <h4 className="font-semibold truncate">{track.title}</h4>
                  <p className="text-sm text-muted-foreground truncate">{track.artist}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <Badge className={getCategoryColor(track.category)} variant="outline">
                      {track.category}
                    </Badge>
                    <span className="text-xs text-muted-foreground flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {formatDuration(track.duration)}
                    </span>
                  </div>
                </div>
                
                {/* Inline Play: start global background player without opening YouTube UI */}
                <button
                  aria-label={`Play ${track.title}`}
                  className="p-1 rounded-full hover:bg-primary/10"
                  onClick={(e) => {
                    e.stopPropagation();
                    const url = track.youtubeId
                      ? `https://www.youtube.com/watch?v=${track.youtubeId}`
                      : (track.audioUrl || '');
                    if (url) {
                      bg.play(url);
                    }
                  }}
                >
                  <PlayCircle className="w-8 h-8 text-muted-foreground group-hover:text-primary transition-colors flex-shrink-0" />
                </button>
              </div>
            </DialogTrigger>
            
            <DialogContent className="sm:max-w-4xl max-h-[80vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  <Music className="h-5 w-5" />
                  {track.title}
                </DialogTitle>
                <DialogDescription>
                  {track.description}
                </DialogDescription>
              </DialogHeader>
              
              <div className="mt-4">
                <WellnessMusicPlayer 
                  initialTrack={track}
                  autoPlay={true}
                  showPlaylist={false}
                />
              </div>
              
              <div className="mt-4 p-4 bg-muted/50 rounded-lg">
                <h4 className="font-medium mb-2 flex items-center gap-2">
                  <Tag className="h-4 w-4" />
                  Track Information
                </h4>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-muted-foreground">Artist:</span>
                    <p className="font-medium">{track.artist}</p>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Duration:</span>
                    <p className="font-medium">{formatDuration(track.duration)}</p>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Category:</span>
                    <p className="font-medium capitalize">{track.category}</p>
                  </div>
                  <div>
                    <span className="text-muted-foreground">License:</span>
                    <p className="font-medium">{track.license}</p>
                  </div>
                </div>
                
                <div className="mt-3">
                  <span className="text-muted-foreground">Tags:</span>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {track.tags.map((tag: string, index: number) => (
                      <Badge key={index} variant="outline" className="text-xs">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        ))}
        
        <div className="pt-4 border-t">
          <Dialog>
            <DialogTrigger asChild>
              <div className="text-center">
                <button className="text-primary hover:text-primary/80 text-sm font-medium">
                  View Full Music Library →
                </button>
              </div>
            </DialogTrigger>
            
            <DialogContent className="sm:max-w-6xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Complete Wellness Music Library</DialogTitle>
                <DialogDescription>
                  Explore our full collection of wellness music for every mood and activity.
                </DialogDescription>
              </DialogHeader>
              
              <WellnessMusicPlayer 
                playlist="Morning Meditation"
                showPlaylist={true}
              />
            </DialogContent>
          </Dialog>
        </div>
      </CardContent>
    </Card>
  );
}
