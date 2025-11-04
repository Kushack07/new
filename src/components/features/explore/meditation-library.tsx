'use client';

import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { allMeditations } from '@/lib/data';
import { sanitizeVideoId } from '@/lib/youtube-utils';
import { PlaceHolderImages } from "@/lib/placeholder-images";
import { Library } from "lucide-react";
import Image from "next/image";

export function MeditationLibrary() {
    const categories = Array.from(new Set(allMeditations.map(m => m.category)));

    return (
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2"><Library /> Meditation Library</CardTitle>
                <CardDescription>Explore our collection of guided meditations to find calm and focus.</CardDescription>
            </CardHeader>
            <CardContent>
                <Tabs defaultValue={categories[0]} className="w-full">
                    <TabsList className="grid w-full grid-cols-3 mb-4">
                        {categories.map(category => (
                            <TabsTrigger key={category} value={category}>{category}</TabsTrigger>
                        ))}
                    </TabsList>
                    {categories.map(category => (
                        <TabsContent key={category} value={category}>
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                                {allMeditations.filter(m => m.category === category).map(meditation => {
                                    const placeholder = PlaceHolderImages.find(p => p.id === meditation.imageId);
                                    return (
                                        <Dialog key={meditation.id}>
                                            <DialogTrigger asChild>
                                                <div className="group relative overflow-hidden rounded-lg cursor-pointer">
                                                    {placeholder && (
                                                        <Image
                                                            src={placeholder.imageUrl}
                                                            alt={meditation.title}
                                                            width={400}
                                                            height={250}
                                                            data-ai-hint={placeholder.imageHint}
                                                            className="w-full h-48 object-cover transition-transform duration-300 group-hover:scale-105"
                                                        />
                                                    )}
                                                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                                                    <div className="absolute bottom-0 left-0 p-4">
                                                        <h3 className="text-white font-semibold">{meditation.title}</h3>
                                                        <p className="text-xs text-white/80">{meditation.duration}</p>
                                                    </div>
                                                </div>
                                            </DialogTrigger>
                                            <DialogContent className="sm:max-w-[600px]">
                                                <DialogHeader>
                                                    <DialogTitle className="text-2xl">{meditation.title}</DialogTitle>
                                                    <DialogDescription>{meditation.description}</DialogDescription>
                                                </DialogHeader>
                                                <div className="aspect-video w-full mt-4">
                                                    {(() => {
                                                      const vid = sanitizeVideoId(meditation.videoId, 'meditation');
                                                      return (
                                                        <iframe
                                                          className="w-full h-full rounded-lg"
                                                          src={`https://www.youtube.com/embed/${vid}`}
                                                          title={`YouTube video player for ${meditation.title}`}
                                                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                                          allowFullScreen
                                                        ></iframe>
                                                      );
                                                    })()}
                                                </div>
                                            </DialogContent>
                                        </Dialog>
                                    )
                                })}
                            </div>
                        </TabsContent>
                    ))}
                </Tabs>
            </CardContent>
        </Card>
    );
}
