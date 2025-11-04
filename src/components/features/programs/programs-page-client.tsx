'use client';

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ProgramsSection } from './programs-section';
import { MicrolearningSection } from './microlearning-section';
import { BookOpen, Video, Sparkles } from 'lucide-react';

export function ProgramsPageClient() {
  return (
    <main className="flex-1 p-4 md:p-6 lg:p-8">
      <div className="max-w-6xl mx-auto space-y-8">
        <div>
          <h1 className="text-4xl font-bold mb-2">Programs & Learning</h1>
          <p className="text-muted-foreground">
            Structured courses and bite-sized content to support your mental wellness journey
          </p>
        </div>

        <Tabs defaultValue="programs" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="programs" className="gap-2">
              <BookOpen className="w-4 h-4" />
              Programs
            </TabsTrigger>
            <TabsTrigger value="microlearning" className="gap-2">
              <Video className="w-4 h-4" />
              Microlearning
            </TabsTrigger>
            <TabsTrigger value="mindful-moments" className="gap-2">
              <Sparkles className="w-4 h-4" />
              Mindful Moments
            </TabsTrigger>
          </TabsList>

          <TabsContent value="programs" className="mt-6">
            <ProgramsSection />
          </TabsContent>

          <TabsContent value="microlearning" className="mt-6">
            <MicrolearningSection />
          </TabsContent>

          <TabsContent value="mindful-moments" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle>Mindful Moments</CardTitle>
                <CardDescription>Quick, bite-sized practices for everyday mindfulness</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <Card className="cursor-pointer hover:shadow-md transition-shadow">
                    <CardContent className="p-6 text-center">
                      <div className="text-4xl mb-2">🌈</div>
                      <h3 className="font-semibold">Rainbow Zen</h3>
                    </CardContent>
                  </Card>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </main>
  );
}

