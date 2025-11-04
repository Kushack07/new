'use client';

import { useState } from 'react';
import { ArrowLeft, ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { InteractivePrompt } from './interactive-prompt';

interface InteractivePromptData {
  question: string;
  options: string[];
}

interface Episode {
  id: string;
  title: string;
  videoUrl: string;
  overlayText?: string;
  interactivePrompts?: InteractivePromptData[];
  order: number;
}

interface MicrolearningCourse {
  id: string;
  title: string;
  description: string;
  episodes: Episode[];
  imageId: string;
}

interface MicrolearningPlayerProps {
  course: MicrolearningCourse;
  onBack: () => void;
}

export function MicrolearningPlayer({ course, onBack }: MicrolearningPlayerProps) {
  const [currentEpisodeIndex, setCurrentEpisodeIndex] = useState(0);
  const [showPrompt, setShowPrompt] = useState(false);
  const [promptAnswer, setPromptAnswer] = useState<string | null>(null);

  const currentEpisode = course.episodes[currentEpisodeIndex];
  const hasPrompt = currentEpisode?.interactivePrompts && currentEpisode.interactivePrompts.length > 0;
  const currentPrompt = hasPrompt ? currentEpisode.interactivePrompts![0] : null;

  const handleNext = () => {
    if (currentEpisodeIndex < course.episodes.length - 1) {
      setCurrentEpisodeIndex(currentEpisodeIndex + 1);
      setPromptAnswer(null);
      setShowPrompt(false);
    }
  };

  const handlePrevious = () => {
    if (currentEpisodeIndex > 0) {
      setCurrentEpisodeIndex(currentEpisodeIndex - 1);
      setPromptAnswer(null);
      setShowPrompt(false);
    }
  };

  const handlePromptAnswer = (answer: string) => {
    setPromptAnswer(answer);
    setShowPrompt(false);
    // In production, save the answer to Firebase
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto p-4 md:p-6 lg:p-8">
        <Button onClick={onBack} variant="ghost" className="mb-6 gap-2">
          <ArrowLeft className="w-4 h-4" />
          Back to Courses
        </Button>

        <div className="max-w-4xl mx-auto space-y-6">
          <div>
            <h1 className="text-3xl font-bold mb-2">{course.title}</h1>
            <p className="text-muted-foreground mb-4">
              Episode {currentEpisodeIndex + 1} of {course.episodes.length}
            </p>
          </div>

          {/* Video Player Area */}
          <Card>
            <CardHeader>
              <CardTitle>{currentEpisode.title}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Video placeholder - in production, use actual video player */}
              <div className="relative w-full aspect-video bg-muted rounded-lg flex items-center justify-center">
                <div className="text-center space-y-4">
                  <div className="text-6xl">🎥</div>
                  <p className="text-muted-foreground">
                    Video Player: {currentEpisode.videoUrl}
                  </p>
                  {currentEpisode.overlayText && (
                    <p className="text-lg font-semibold bg-background/80 p-4 rounded-lg">
                      {currentEpisode.overlayText}
                    </p>
                  )}
                </div>
              </div>

              {/* Interactive Prompt */}
              {currentPrompt && !promptAnswer && (
                <InteractivePrompt
                  question={currentPrompt.question}
                  options={currentPrompt.options}
                  onAnswer={handlePromptAnswer}
                />
              )}

              {/* Show response after answering */}
              {promptAnswer && (
                <Card className="bg-primary/10 border-primary/20">
                  <CardContent className="p-4">
                    <p className="text-sm text-muted-foreground mb-2">Your response:</p>
                    <p className="font-semibold">{promptAnswer}</p>
                    {promptAnswer === 'Great!' && (
                      <p className="text-sm text-muted-foreground mt-2">
                        That's wonderful! Let's continue with positive momentum.
                      </p>
                    )}
                    {promptAnswer === 'Could be better' && (
                      <p className="text-sm text-muted-foreground mt-2">
                        We're here to help. The next episode will address strategies for improvement.
                      </p>
                    )}
                  </CardContent>
                </Card>
              )}

              {/* Navigation */}
              <div className="flex justify-between items-center pt-4">
                <Button
                  onClick={handlePrevious}
                  disabled={currentEpisodeIndex === 0}
                  variant="outline"
                  className="gap-2"
                >
                  <ChevronLeft className="w-4 h-4" />
                  Previous
                </Button>

                <div className="flex gap-2">
                  {course.episodes.map((_, index) => (
                    <div
                      key={index}
                      className={`w-2 h-2 rounded-full ${
                        index === currentEpisodeIndex
                          ? 'bg-primary'
                          : index < currentEpisodeIndex
                          ? 'bg-primary/50'
                          : 'bg-muted'
                      }`}
                    />
                  ))}
                </div>

                <Button
                  onClick={handleNext}
                  disabled={currentEpisodeIndex === course.episodes.length - 1}
                  variant="outline"
                  className="gap-2"
                >
                  Next
                  <ChevronRight className="w-4 h-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

