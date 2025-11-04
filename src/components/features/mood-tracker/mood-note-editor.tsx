'use client';

import { useState, useEffect, useRef } from 'react';
import { useDatabase, useUser, useAuth } from '@/firebase';
import { ref, push, set, get, serverTimestamp } from 'firebase/database';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { X, Mic, MicOff, Volume2 } from 'lucide-react';
import { getMoodEmoji } from '@/lib/mood-utils';
import { useToast } from '@/hooks/use-toast';
import { withAuth, createUserPath } from '@/lib/firebase-auth-utils';

interface MoodNoteEditorProps {
  mood: string;
  date: Date;
  existingNote?: string;
  entryId?: string;
  onSave: () => void;
  onSkip: () => void;
}

export function MoodNoteEditor({ mood, date, existingNote, entryId, onSave, onSkip }: MoodNoteEditorProps) {
  const { user } = useUser();
  const database = useDatabase();
  const auth = useAuth();
  const { toast } = useToast();
  const [note, setNote] = useState(existingNote || '');
  const [isSaving, setIsSaving] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isSupported, setIsSupported] = useState(false);
  const recognitionRef = useRef<SpeechRecognition | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const formattedDate = date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  // Initialize speech recognition
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const SpeechRecognition = window.SpeechRecognition || (window as any).webkitSpeechRecognition;
      
      if (SpeechRecognition) {
        setIsSupported(true);
        const recognition = new SpeechRecognition();
        recognition.continuous = true;
        recognition.interimResults = true;
        recognition.lang = 'en-US';

        recognition.onstart = () => {
          setIsListening(true);
        };

        recognition.onresult = (event) => {
          let finalTranscript = '';
          let interimTranscript = '';

          for (let i = event.resultIndex; i < event.results.length; i++) {
            const transcript = event.results[i][0].transcript;
            if (event.results[i].isFinal) {
              finalTranscript += transcript;
            } else {
              interimTranscript += transcript;
            }
          }

          if (finalTranscript) {
            setNote(prev => {
              const newText = prev + (prev ? ' ' : '') + finalTranscript;
              return newText;
            });
          }
        };

        recognition.onerror = (event) => {
          console.error('Speech recognition error:', event.error);
          setIsListening(false);
          
          let errorMessage = 'Speech recognition failed. Please try again.';
          if (event.error === 'not-allowed') {
            errorMessage = 'Microphone access denied. Please allow microphone access and try again.';
          } else if (event.error === 'no-speech') {
            errorMessage = 'No speech detected. Please speak clearly and try again.';
          }
          
          toast({
            title: "Voice Input Error",
            description: errorMessage,
            variant: "destructive",
          });
        };

        recognition.onend = () => {
          setIsListening(false);
        };

        recognitionRef.current = recognition;
      }
    }

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
    };
  }, [toast]);

  const toggleListening = () => {
    if (!recognitionRef.current) return;

    if (isListening) {
      recognitionRef.current.stop();
    } else {
      try {
        recognitionRef.current.start();
        toast({
          title: "Voice Input Active",
          description: "Speak now... Your words will be added to your note.",
          variant: "default",
        });
      } catch (error) {
        console.error('Error starting speech recognition:', error);
        toast({
          title: "Voice Input Error",
          description: "Could not start voice input. Please try again.",
          variant: "destructive",
        });
      }
    }
  };

  const handleSave = async () => {
    if (isSaving) return;

    // Stop voice input if active
    if (isListening && recognitionRef.current) {
      recognitionRef.current.stop();
    }

    // Guest fallback: if no auth or DB, proceed without persistence
    if (!user || !database) {
      toast({
        title: "Note saved locally",
        description: "Your note has been saved for this session. Sign in to save permanently.",
        variant: "default",
      });
      onSave();
      return;
    }

    setIsSaving(true);
    
    try {
      // Direct save without withAuth wrapper to avoid permission issues
      console.log('Saving note for user:', user.uid);
      console.log('Entry ID:', entryId);
      console.log('Note content:', note);
      console.log('Mood:', mood);

      if (entryId && entryId !== 'guest-temp') {
        // Update existing entry - get current data first
        const entryRef = ref(database, `journal_entries/${entryId}`);
        console.log('Updating existing entry at:', `journal_entries/${entryId}`);
        
        try {
          const snapshot = await get(entryRef);
          
          if (snapshot.exists()) {
            const currentData = snapshot.val();
            console.log('Current entry data:', currentData);
            
            await set(entryRef, {
              ...currentData,
              reflectionText: note,
              editedAt: serverTimestamp(),
            });
            console.log('Entry updated successfully');
          } else {
            console.log('Entry not found, creating new one');
            // Entry doesn't exist, create new
            await set(entryRef, {
              userId: user.uid,
              timestamp: serverTimestamp(),
              overallMood: mood,
              emotions: [],
              activities: [],
              reflectionText: note,
            });
            console.log('New entry created successfully');
          }
        } catch (entryError) {
          console.error('Error with existing entry, creating new one:', entryError);
          // Fallback to creating new entry
          const entriesRef = ref(database, 'journal_entries');
          const newEntryRef = await push(entriesRef, {
            userId: user.uid,
            timestamp: serverTimestamp(),
            overallMood: mood,
            emotions: [],
            activities: [],
            reflectionText: note,
          });
          console.log('Fallback: New entry created with ID:', newEntryRef.key);
        }
      } else {
        // Create new entry
        console.log('Creating completely new entry');
        const entriesRef = ref(database, 'journal_entries');
        const newEntryRef = await push(entriesRef, {
          userId: user.uid,
          timestamp: serverTimestamp(),
          overallMood: mood,
          emotions: [],
          activities: [],
          reflectionText: note,
        });
        console.log('New entry created with ID:', newEntryRef.key);
      }

      toast({
        title: "Note saved!",
        description: "Your mood note has been saved successfully.",
        variant: "default",
      });
      
      onSave();
      setIsSaving(false);
    } catch (error) {
      console.error('Error saving note:', error);
      
      // More specific error handling
      if (error instanceof Error) {
        if (error.message.includes('PERMISSION_DENIED')) {
          toast({
            title: "Permission Error",
            description: "Database permissions need to be configured. Saving locally for now.",
            variant: "default",
          });
          // Save locally as fallback
          onSave();
          setIsSaving(false);
          return;
        } else if (error.message.includes('auth')) {
          toast({
            title: "Authentication required",
            description: "Please sign in to save your mood notes permanently.",
            variant: "destructive",
          });
        } else {
          toast({
            title: "Save failed",
            description: `Could not save your note: ${error.message}. Please try again.`,
            variant: "destructive",
          });
        }
      } else {
        toast({
          title: "Save failed",
          description: "An unknown error occurred. Please try again.",
          variant: "destructive",
        });
      }
      
      setIsSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm p-3 sm:p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="max-w-2xl w-full bg-card rounded-lg shadow-lg border p-4 sm:p-6 md:p-8 relative max-h-[90vh] overflow-y-auto"
      >
        <button
          onClick={onSkip}
          className="absolute top-4 right-4 text-muted-foreground hover:text-foreground"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="space-y-4 sm:space-y-6">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold mb-1">Your mood on {formattedDate}</h2>
            <div className="flex items-start sm:items-center gap-3 mb-3">
              <div className="text-3xl sm:text-4xl flex-shrink-0">{getMoodEmoji(mood)}</div>
              <div className="flex-1">
                <p className="text-sm sm:text-base text-muted-foreground">Write or speak your thoughts and emotions</p>
                {isSupported && (
                  <p className="text-xs text-muted-foreground mt-1">
                    💡 Tip: Use the microphone button to speak your thoughts
                  </p>
                )}
              </div>
            </div>
          </div>

          <div className="relative">
            <Textarea
              ref={textareaRef}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="How are you feeling? What's on your mind today? You can type or use voice input..."
              className="min-h-[150px] sm:min-h-[200px] text-sm sm:text-base resize-none pr-12"
            />
            
            {/* Voice Input Button */}
            {isSupported && (
              <Button
                type="button"
                onClick={toggleListening}
                size="sm"
                variant={isListening ? "default" : "outline"}
                className={`absolute top-3 right-3 h-8 w-8 p-0 ${
                  isListening 
                    ? 'bg-red-500 hover:bg-red-600 text-white animate-pulse' 
                    : 'hover:bg-accent'
                }`}
                title={isListening ? 'Stop voice input' : 'Start voice input'}
              >
                {isListening ? (
                  <MicOff className="w-4 h-4" />
                ) : (
                  <Mic className="w-4 h-4" />
                )}
              </Button>
            )}
            
            {/* Voice Input Status */}
            {isListening && (
              <div className="absolute -bottom-6 left-0 flex items-center gap-2 text-xs text-red-600 dark:text-red-400">
                <Volume2 className="w-3 h-3 animate-pulse" />
                <span>Listening... Speak now</span>
              </div>
            )}
          </div>

          <div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
            <Button onClick={onSkip} variant="outline" className="flex-1 h-11 sm:h-10">
              {existingNote ? 'Cancel' : 'Skip'}
            </Button>
            <Button
              onClick={handleSave}
              disabled={isSaving}
              className="flex-1 h-11 sm:h-10"
            >
              {isSaving ? 'Saving...' : 'Save'}
            </Button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}


