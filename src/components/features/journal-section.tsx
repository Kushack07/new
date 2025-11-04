'use client';

import { useActionState } from 'react';
import { useFormStatus } from 'react-dom';
import { useEffect, useRef, useState, useTransition } from 'react';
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
import { analyzeJournalEntry, type JournalFormState, transcribeAudio, generateSuggestion, generateMeditation } from '@/app/actions';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Bot, Smile, Frown, Meh, Sparkles, Loader2, Mic, Square, Lightbulb, Headphones } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { useDebounce } from '@/hooks/use-debounce';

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

export function JournalSection({ onAnalysisComplete }: { onAnalysisComplete: (state: JournalFormState) => void }) {
  const [state, formAction] = useActionState(analyzeJournalEntry, initialState);
  const [displayedState, setDisplayedState] = useState(initialState);
  const formRef = useRef<HTMLFormElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const [isRecording, setIsRecording] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [audioError, setAudioError] = useState<string | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);

  const [textValue, setTextValue] = useState('');
  const debouncedTextValue = useDebounce(textValue, 500);
  const [suggestion, setSuggestion] = useState('');
  const [isSuggestionLoading, startSuggestionTransition] = useTransition();

  const [isGeneratingMeditation, setIsGeneratingMeditation] = useState(false);
  const [meditationAudio, setMeditationAudio] = useState<string | null>(null);

  const handleGenerateMeditation = async () => {
    if (!displayedState.analysis?.originalEntry) return;
    setIsGeneratingMeditation(true);
    setMeditationAudio(null);
    try {
      const { audioDataUri } = await generateMeditation({ journalEntry: displayedState.analysis.originalEntry });
      setMeditationAudio(audioDataUri);
    } catch (error) {
      console.error("Failed to generate meditation:", error);
      // Optionally show a toast or error message to the user
    } finally {
      setIsGeneratingMeditation(false);
    }
  };


  useEffect(() => {
    if (debouncedTextValue.trim().length > 10) {
      startSuggestionTransition(async () => {
        try {
          // Use direct API route for more reliable suggestions
          const response = await fetch('/api/ai-suggestion', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({ text: debouncedTextValue }),
          });
          
          if (response.ok) {
            const { suggestion: newSuggestion } = await response.json();
            setSuggestion(newSuggestion);
          } else {
            // Fallback to original method
            const { suggestion: newSuggestion } = await generateSuggestion({ text: debouncedTextValue });
            setSuggestion(newSuggestion);
          }
        } catch (error) {
          console.error('Suggestion generation failed:', error);
          // Fallback to original method
          try {
            const { suggestion: newSuggestion } = await generateSuggestion({ text: debouncedTextValue });
            setSuggestion(newSuggestion);
          } catch (fallbackError) {
            console.error('Fallback suggestion also failed:', fallbackError);
            setSuggestion('');
          }
        }
      });
    } else {
      setSuggestion('');
    }
    // Broadcast typing state for Live Raccu to reflect emotion in real time
    if (debouncedTextValue.trim().length > 5) {
      window.dispatchEvent(new CustomEvent('journalTyping', { detail: { text: debouncedTextValue } }));
    }
  }, [debouncedTextValue]);

  const handleApplySuggestion = () => {
    if (textareaRef.current) {
      const currentText = textareaRef.current.value;
      const newText = currentText.endsWith(' ') ? `${currentText}${suggestion}` : `${currentText} ${suggestion}`;
      textareaRef.current.value = newText;
      setTextValue(newText);
      setSuggestion('');
    }
  };


  const handleStartRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      // Pick a supported mimeType across browsers
      let desiredType = '';
      if (typeof MediaRecorder !== 'undefined') {
        if (MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported('audio/webm;codecs=opus')) {
          desiredType = 'audio/webm;codecs=opus';
        } else if (MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported('audio/webm')) {
          desiredType = 'audio/webm';
        } else if (MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported('audio/mp4')) {
          desiredType = 'audio/mp4';
        }
      }
      const mediaRecorder = new MediaRecorder(stream, desiredType ? { mimeType: desiredType } : undefined);
      mediaRecorderRef.current = mediaRecorder;
      const chunks: Blob[] = [];
      mediaRecorder.ondataavailable = (event) => {
        chunks.push(event.data);
      };
      mediaRecorder.onstop = async () => {
        setIsTranscribing(true);
        const blobType = desiredType || 'audio/webm';
        const audioBlob = new Blob(chunks, { type: blobType });
        const reader = new FileReader();
        reader.readAsDataURL(audioBlob);
        reader.onloadend = async () => {
          const base64Audio = reader.result as string;
          try {
            const { transcription } = await transcribeAudio({ audioDataUri: base64Audio });
            if (textareaRef.current) {
              textareaRef.current.value = transcription;
              setTextValue(transcription);
            }
          } catch (error) {
            console.error('Transcription failed:', error);
            setAudioError('Voice note transcription is unavailable right now. Please type your feelings.');
          } finally {
            setIsTranscribing(false);
          }
        };
      };
      mediaRecorder.start();
      setIsRecording(true);
      setAudioError(null);
    } catch (error) {
      console.error('Error accessing microphone:', error);
      setAudioError('Microphone access denied or unsupported on this device.');
    }
  };

  const handleStopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      // Stop all tracks on the stream to release the microphone
      mediaRecorderRef.current.stream.getTracks().forEach(track => track.stop());
    }
  };

  useEffect(() => {
    if (state.timestamp !== displayedState.timestamp) {
      setDisplayedState(state);
      setMeditationAudio(null); // Clear previous meditation on new analysis
      onAnalysisComplete(state);
      
      // Dispatch a custom event with the analysis results
      window.dispatchEvent(new CustomEvent('journalAnalyzed', { detail: state }));

      if (state.analysis && !state.analysis.isCrisis) {
        formRef.current?.reset();
        setTextValue('');
        setSuggestion('');
      }
    }
  }, [state, displayedState.timestamp, onAnalysisComplete]);
  
  return (
    <Card>
      <form action={formAction} ref={formRef}>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Bot />
            How are you feeling today?
          </CardTitle>
          <CardDescription>
            Write down your thoughts and feelings. AI suggestions will appear as you type to help you along.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Textarea
            ref={textareaRef}
            name="entry"
            placeholder="I've been feeling a bit overwhelmed lately..."
            rows={5}
            required
            minLength={10}
            maxLength={1000}
            disabled={isRecording || isTranscribing}
            onChange={(e) => setTextValue(e.target.value)}
          />
          {audioError && (
            <p className="text-xs text-destructive mt-2">{audioError}</p>
          )}
           {(isSuggestionLoading || suggestion) && (
              <div className="mt-2 flex items-center gap-2 text-sm text-muted-foreground p-2 bg-secondary/50 rounded-md">
                {isSuggestionLoading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Generating suggestion...</span>
                  </>
                ) : suggestion ? (
                  <>
                    <Lightbulb className="h-4 w-4 text-amber-500" />
                    <span className="italic flex-1">"{suggestion}"</span>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={handleApplySuggestion}
                      className="text-primary hover:text-primary"
                    >
                      Use
                    </Button>
                  </>
                ) : null}
              </div>
            )}
          {displayedState.message && !displayedState.analysis && (
            <p className="text-sm font-medium text-destructive mt-2">{displayedState.message}</p>
          )}
        </CardContent>
        <CardFooter className="justify-between items-center">
           <div className="flex items-center gap-4">
             <Button
                type="button"
                variant={isRecording ? 'destructive' : 'outline'}
                size="icon"
                onClick={isRecording ? handleStopRecording : handleStartRecording}
                disabled={isTranscribing}
                aria-label={isRecording ? 'Stop recording' : 'Start recording'}
              >
                {isTranscribing ? (
                  <Loader2 className="animate-spin" />
                ) : isRecording ? (
                  <Square />
                ) : (
                  <Mic />
                )}
              </Button>
              <p className="text-xs text-muted-foreground">
                {isTranscribing ? 'Transcribing...' : (isRecording ? 'Recording...' : 'Your entries are private.')}
              </p>
           </div>
          <SubmitButton />
        </CardFooter>
      </form>

      {displayedState.analysis && !displayedState.analysis.isCrisis && (
        <div className="p-6 pt-0">
          <Alert className="bg-secondary/50">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <EmotionIcon emotion={displayedState.analysis.emotion} />
                <AlertTitle className="capitalize">Detected Emotion: {displayedState.analysis.emotion}</AlertTitle>
              </div>
              <Badge variant="outline">Sentiment: {displayedState.analysis.sentimentScore.toFixed(2)}</Badge>
            </div>
            <AlertDescription className="mt-2 text-foreground">
              {displayedState.analysis.response}
            </AlertDescription>
            <div className="mt-4 flex flex-col gap-4">
              <Button
                onClick={handleGenerateMeditation}
                disabled={isGeneratingMeditation}
                variant="action"
                size="sm"
              >
                {isGeneratingMeditation ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <Headphones className="mr-2 h-4 w-4" />
                )}
                Create a 3-Min Meditation For This
              </Button>
              {meditationAudio && (
                 <div className="p-2 border rounded-lg bg-background">
                    <audio src={meditationAudio} controls className="w-full">
                        Your browser does not support the audio element.
                    </audio>
                </div>
              )}
            </div>
          </Alert>
        </div>
      )}
    </Card>
  );
}
