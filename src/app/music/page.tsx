'use client';

import { WellnessMusicPlayer } from '@/components/features/wellness-music-player';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Music, Headphones, Heart, Brain } from 'lucide-react';
import { WELLNESS_PLAYLISTS, getMusicByCategory, WELLNESS_MUSIC } from '@/lib/wellness-music';
import RelaxMusicPlayer from '@/components/RelaxMusicPlayer';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import Image from 'next/image';

export default function MusicPage() {
  const categories = ['meditation', 'ambient', 'nature', 'piano', 'sleep', 'focus'] as const;
  
  const getCategoryIcon = (category: string) => {
    const icons = {
      meditation: '🧘',
      ambient: '🌌',
      nature: '🌿',
      piano: '🎹',
      sleep: '😴',
      focus: '🎯',
      binaural: '🧠'
    };
    return icons[category as keyof typeof icons] || '🎵';
  };

  const getCategoryDescription = (category: string) => {
    const descriptions = {
      meditation: 'Deep meditation and mindfulness tracks',
      ambient: 'Atmospheric soundscapes for relaxation',
      nature: 'Natural sounds for grounding and peace',
      piano: 'Gentle piano melodies for reflection',
      sleep: 'Soothing sounds for restful sleep',
      focus: 'Background music for concentration',
      binaural: 'Brainwave entrainment for altered states'
    };
    return descriptions[category as keyof typeof descriptions] || 'Wellness music';
  };

  const heroImage = PlaceHolderImages.find(p => p.id === 'music-ambient');

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-secondary/5 to-primary/5">
      {/* Hero Section */}
      <section className="relative py-20 md:py-32 overflow-hidden">
        <div className="absolute inset-0 z-0">
          {heroImage && (
            <Image
              src={heroImage.imageUrl}
              alt="Wellness Music"
              fill
              className="object-cover opacity-10"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-r from-background/90 to-background/70" />
        </div>
        
        <div className="container mx-auto px-6 relative z-10">
          <div className="text-center max-w-4xl mx-auto">
            <div className="inline-block rounded-full bg-primary/10 text-primary px-4 py-1.5 text-sm font-semibold mb-4">
              <Music className="inline-block w-4 h-4 mr-2" />
              Wellness Music Library
            </div>
            <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold tracking-tight mb-6">
              Music for Your
              <span className="text-primary block">Mental Wellness</span>
            </h1>
            <p className="text-xl text-muted-foreground leading-relaxed max-w-2xl mx-auto mb-8">
              Discover our curated collection of royalty-free wellness music designed to support meditation, 
              relaxation, focus, and sleep. Each track is carefully selected to enhance your mental well-being.
            </p>
            
            <div className="flex flex-wrap justify-center gap-4 mb-12">
              <div className="flex items-center gap-2 bg-background/80 backdrop-blur-sm rounded-full px-4 py-2">
                <Headphones className="w-5 h-5 text-primary" />
                <span className="text-sm font-medium">{WELLNESS_MUSIC.length} Tracks</span>
              </div>
              <div className="flex items-center gap-2 bg-background/80 backdrop-blur-sm rounded-full px-4 py-2">
                <Heart className="w-5 h-5 text-red-500" />
                <span className="text-sm font-medium">Royalty-Free</span>
              </div>
              <div className="flex items-center gap-2 bg-background/80 backdrop-blur-sm rounded-full px-4 py-2">
                <Brain className="w-5 h-5 text-purple-500" />
                <span className="text-sm font-medium">Science-Based</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Player */}
      <section className="py-16">
        <div className="container mx-auto px-6">
          <div className="max-w-4xl mx-auto">
            <h2 className="text-3xl font-bold text-center mb-8">Featured Playlist</h2>
            <WellnessMusicPlayer 
              playlist="Morning Meditation"
              showPlaylist={true}
            />
          </div>
        </div>
      </section>

      {/* Relax Music Quick Player */}
      <section className="py-8">
        <div className="container mx-auto px-6">
          <div className="max-w-2xl mx-auto">
            <h3 className="text-2xl font-semibold text-center mb-4">Relax Music Collection</h3>
            <RelaxMusicPlayer />
          </div>
        </div>
      </section>

      {/* Music Categories */}
      <section className="py-16 bg-secondary/10">
        <div className="container mx-auto px-6">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Browse by Category</h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Find the perfect soundtrack for every moment of your wellness journey
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
            {categories.map((category) => {
              const tracks = getMusicByCategory(category);
              const categoryImage = PlaceHolderImages.find(p => 
                p.imageHint?.includes(category) || 
                (category === 'meditation' && p.id.includes('meditation')) ||
                (category === 'ambient' && p.id === 'music-ambient') ||
                (category === 'piano' && p.id === 'music-piano')
              ) || PlaceHolderImages.find(p => p.id === 'music-ambient');

              return (
                <Card key={category} className="group hover:shadow-lg transition-all duration-300 overflow-hidden">
                  <div className="relative h-48">
                    {categoryImage && (
                      <Image
                        src={categoryImage.imageUrl}
                        alt={category}
                        fill
                        className="object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                    <div className="absolute bottom-4 left-4 text-white">
                      <div className="text-3xl mb-2">{getCategoryIcon(category)}</div>
                      <h3 className="text-xl font-bold capitalize">{category}</h3>
                    </div>
                    <div className="absolute top-4 right-4">
                      <Badge variant="secondary" className="bg-white/20 text-white border-white/30">
                        {tracks.length} tracks
                      </Badge>
                    </div>
                  </div>
                  
                  <CardContent className="p-6">
                    <p className="text-muted-foreground mb-4">
                      {getCategoryDescription(category)}
                    </p>
                    
                    <div className="space-y-2">
                      <h4 className="font-medium text-sm">Featured Tracks:</h4>
                      {tracks.slice(0, 3).map((track, index) => (
                        <div key={track.id} className="text-sm text-muted-foreground">
                          • {track.title}
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* Playlists Section */}
      <section className="py-16">
        <div className="container mx-auto px-6">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Curated Playlists</h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Expertly crafted playlists for different activities and moods
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
            {Object.keys(WELLNESS_PLAYLISTS).map((playlistName) => {
              const playlistImage = PlaceHolderImages.find(p => 
                playlistName.toLowerCase().includes('morning') ? p.id.includes('meditation') :
                playlistName.toLowerCase().includes('sleep') ? p.id.includes('sleep') :
                playlistName.toLowerCase().includes('focus') ? p.id === 'music-lofi' :
                playlistName.toLowerCase().includes('nature') ? p.id.includes('forest') :
                p.id === 'music-piano'
              ) || PlaceHolderImages.find(p => p.id === 'music-ambient');

              return (
                <Card key={playlistName} className="group hover:shadow-lg transition-all duration-300">
                  <div className="relative h-32">
                    {playlistImage && (
                      <Image
                        src={playlistImage.imageUrl}
                        alt={playlistName}
                        fill
                        className="object-cover rounded-t-lg group-hover:scale-105 transition-transform duration-300"
                      />
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent rounded-t-lg" />
                    <div className="absolute bottom-2 left-3 text-white">
                      <h3 className="font-bold">{playlistName}</h3>
                    </div>
                  </div>
                  
                  <CardContent className="p-4">
                    <p className="text-sm text-muted-foreground mb-3">
                      {WELLNESS_PLAYLISTS[playlistName as keyof typeof WELLNESS_PLAYLISTS].length} tracks
                    </p>
                    
                    <div className="space-y-1">
                      {WELLNESS_PLAYLISTS[playlistName as keyof typeof WELLNESS_PLAYLISTS].slice(0, 2).map((trackId) => {
                        const track = WELLNESS_MUSIC.find(t => t.id === trackId);
                        return track ? (
                          <div key={trackId} className="text-xs text-muted-foreground">
                            • {track.title}
                          </div>
                        ) : null;
                      })}
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="py-16 bg-gradient-to-r from-primary/5 to-secondary/5">
        <div className="container mx-auto px-6">
          <div className="max-w-4xl mx-auto text-center">
            <h2 className="text-3xl md:text-4xl font-bold mb-6">
              The Science of Wellness Music
            </h2>
            <p className="text-lg text-muted-foreground mb-12">
              Our music library is based on scientific research about how sound affects mental well-being
            </p>
            
            <div className="grid md:grid-cols-3 gap-8">
              <div className="text-center">
                <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Brain className="w-8 h-8 text-primary" />
                </div>
                <h3 className="text-xl font-bold mb-2">Neuroplasticity</h3>
                <p className="text-muted-foreground">
                  Music stimulates neuroplasticity, helping your brain form new neural pathways for better mental health.
                </p>
              </div>
              
              <div className="text-center">
                <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Heart className="w-8 h-8 text-primary" />
                </div>
                <h3 className="text-xl font-bold mb-2">Stress Reduction</h3>
                <p className="text-muted-foreground">
                  Specific frequencies and rhythms can lower cortisol levels and activate your parasympathetic nervous system.
                </p>
              </div>
              
              <div className="text-center">
                <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Headphones className="w-8 h-8 text-primary" />
                </div>
                <h3 className="text-xl font-bold mb-2">Enhanced Focus</h3>
                <p className="text-muted-foreground">
                  Binaural beats and ambient soundscapes can improve concentration and cognitive performance.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
