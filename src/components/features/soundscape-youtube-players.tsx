'use client';

import { useState } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Play, Pause, ExternalLink, Cloud, TreePine, Waves, Flame } from 'lucide-react';
import { soundscapes } from '@/lib/data';

const soundIcons: Record<string, React.ReactNode> = {
  'scape-1': <Cloud className="w-5 h-5" />, // Gentle Rain
  'scape-2': <TreePine className="w-5 h-5" />, // Forest Night
  'scape-3': <Waves className="w-5 h-5" />, // Ocean Waves
  'scape-4': <Flame className="w-5 h-5" />, // Cozy Fireplace
};

interface PlayingState {
  [key: string]: boolean;
}

export function SoundscapeYouTubePlayers() {
  const [playingStates, setPlayingStates] = useState<PlayingState>({});

  const togglePlayer = (soundscapeId: string) => {
    setPlayingStates(prev => ({
      ...prev,
      [soundscapeId]: !prev[soundscapeId]
    }));
  };

  return (
    <Card className="mt-6 bg-gradient-to-br from-red-50/50 to-orange-50/50 dark:from-red-950/10 dark:to-orange-950/10 border-2 border-red-200/50 dark:border-red-800/50">
      <CardHeader className="text-center pb-4">
        <CardTitle className="flex items-center justify-center gap-3 text-xl">
          <div className="p-2 bg-red-100 dark:bg-red-900/30 rounded-full">
            <Play className="w-5 h-5 text-red-600" />
          </div>
          <span className="bg-gradient-to-r from-red-600 to-orange-600 bg-clip-text text-transparent">
            YouTube Sound Players
          </span>
        </CardTitle>
        <p className="text-sm text-muted-foreground">
          Reliable ambient sounds from YouTube when audio files are unavailable
        </p>
      </CardHeader>
      
      <CardContent className="space-y-4">
        {soundscapes.map((scape) => (
          <div key={scape.id} className="p-4 bg-white/50 dark:bg-white/5 rounded-lg border border-border/50 hover:border-red-300/50 transition-colors">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-red-100 dark:bg-red-900/30 rounded-full">
                  {soundIcons[scape.id] || <Play className="w-4 h-4" />}
                </div>
                <div>
                  <h3 className="font-semibold text-sm">{scape.title}</h3>
                  {scape.description && (
                    <p className="text-xs text-muted-foreground">{scape.description}</p>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  onClick={() => togglePlayer(scape.id)}
                  size="sm"
                  variant={playingStates[scape.id] ? "default" : "outline"}
                  className={playingStates[scape.id] ? "bg-red-600 hover:bg-red-700" : ""}
                >
                  {playingStates[scape.id] ? (
                    <>
                      <Pause className="w-3 h-3 mr-1" />
                      Hide
                    </>
                  ) : (
                    <>
                      <Play className="w-3 h-3 mr-1" />
                      Play
                    </>
                  )}
                </Button>
                <Button
                  onClick={() => window.open(`https://www.youtube.com/watch?v=${scape.youtubeId}`, '_blank')}
                  size="sm"
                  variant="ghost"
                  className="text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-950/20"
                >
                  <ExternalLink className="w-3 h-3" />
                </Button>
              </div>
            </div>
            
            {playingStates[scape.id] && scape.youtubeId && (
              <div className="mt-3 rounded-lg overflow-hidden border border-red-200 dark:border-red-800">
                <iframe
                  src={`https://www.youtube.com/embed/${scape.youtubeId}?autoplay=1&loop=1&playlist=${scape.youtubeId}&rel=0&modestbranding=1`}
                  title={scape.title}
                  className="w-full h-32"
                  frameBorder="0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>
            )}
          </div>
        ))}
        
        <div className="text-center p-3 bg-blue-50 dark:bg-blue-950/20 rounded-lg border border-blue-200 dark:border-blue-800">
          <p className="text-sm text-blue-700 dark:text-blue-300">
            💡 <strong>Tip:</strong> These YouTube players provide reliable ambient sounds when the main audio mixer has loading issues. 
            You can play multiple sounds simultaneously for a custom mix.
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
