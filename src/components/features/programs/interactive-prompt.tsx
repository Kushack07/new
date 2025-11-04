'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

export interface InteractivePrompt {
  question: string;
  options: string[];
  onAnswer: (answer: string) => void;
}

interface InteractivePromptProps {
  question: string;
  options: string[];
  onAnswer: (answer: string) => void;
}

export function InteractivePrompt({ question, options, onAnswer }: InteractivePromptProps) {
  return (
    <Card className="border-primary/20 bg-primary/5">
      <CardHeader>
        <CardTitle className="text-lg">{question}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col gap-3">
          {options.map((option, index) => (
            <Button
              key={index}
              onClick={() => onAnswer(option)}
              variant="outline"
              className="w-full justify-start h-auto py-3 text-left"
            >
              {option}
            </Button>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

