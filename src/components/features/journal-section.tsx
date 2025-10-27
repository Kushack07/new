'use client';

import { useFormState, useFormStatus } from 'react-dom';
import { useEffect, useRef, useState } from 'react';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
  CardFooter,
} from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { analyzeJournalEntry, type JournalFormState } from '@/app/actions';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Bot, Smile, Frown, Meh, Sparkles, AlertCircle, Loader2 } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

const initialState: JournalFormState = {
  message: null,
  analysis: null,
  timestamp: Date.now(),
};

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending}>
      {pending ? <Loader2 className="animate-spin" /> : <Sparkles />}
      Analyze My Feelings
    </Button>
  );
}

const EmotionIcon = ({ emotion }: { emotion: string }) => {
  const lowerEmotion = emotion.toLowerCase();
  if (lowerEmotion.includes('joy') || lowerEmotion.includes('hopeful') || lowerEmotion.includes('happy') || lowerEmotion.includes('optimism')) {
    return <Smile className="text-green-500" />;
  }
  if (lowerEmotion.includes('sadness') || lowerEmotion.includes('anxiety') || lowerEmotion.includes('fear') || lowerEmotion.includes('overwhelmed')) {
    return <Frown className="text-blue-500" />;
  }
  return <Meh className="text-yellow-500" />;
};

export function JournalSection() {
  const [state, formAction] = useFormState(analyzeJournalEntry, initialState);
  const [displayedState, setDisplayedState] = useState(initialState);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.timestamp !== displayedState.timestamp) {
      setDisplayedState(state);
      if (state.analysis) {
        formRef.current?.reset();
      }
    }
  }, [state, displayedState.timestamp]);
  
  return (
    <Card>
      <form action={formAction} ref={formRef}>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Bot />
            How are you feeling today?
          </CardTitle>
          <CardDescription>
            Write down your thoughts and feelings. Our AI companion will listen and respond with empathy.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Textarea
            name="entry"
            placeholder="I've been feeling a bit overwhelmed lately..."
            rows={5}
            required
            minLength={10}
            maxLength={1000}
          />
          {displayedState.message && !displayedState.analysis && (
            <p className="text-sm font-medium text-destructive mt-2">{displayedState.message}</p>
          )}
        </CardContent>
        <CardFooter className="justify-between items-center">
          <p className="text-xs text-muted-foreground">Your entries are private and analyzed anonymously.</p>
          <SubmitButton />
        </CardFooter>
      </form>

      {displayedState.analysis && (
        <div className="p-6 pt-0">
          <Alert className="bg-secondary/50">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <EmotionIcon emotion={displayedState.analysis.emotion} />
                <AlertTitle className="capitalize">Detected Emotion: {displayedState.analysis.emotion}</AlertTitle>
              </div>
              <Badge variant="outline">Sentiment: {displayedState.analysis.sentimentScore.toFixed(2)}</Badge>
            </div>
            <AlertDescription className="mt-4 text-foreground">
              {displayedState.analysis.response}
            </AlertDescription>
          </Alert>
        </div>
      )}
    </Card>
  );
}
