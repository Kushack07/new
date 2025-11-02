'use client';

import { useState } from 'react';
import { useDatabase, useUser } from '@/firebase';
import { ref, push, set, get, serverTimestamp } from 'firebase/database';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { X } from 'lucide-react';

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
  const [note, setNote] = useState(existingNote || '');
  const [isSaving, setIsSaving] = useState(false);

  const formattedDate = date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  const handleSave = async () => {
    if (isSaving) return;

    // Guest fallback: if no auth or DB, proceed without persistence
    if (!user || !database) {
      onSave();
      return;
    }

    setIsSaving(true);
    try {
      if (entryId) {
        // Update existing entry - get current data first
        const entryRef = ref(database, `journal_entries/${entryId}`);
        const snapshot = await get(entryRef);
        
        if (snapshot.exists()) {
          const currentData = snapshot.val();
          await set(entryRef, {
            ...currentData,
            reflectionText: note,
            editedAt: serverTimestamp(),
          });
        } else {
          // Entry doesn't exist, create new
          await set(entryRef, {
            userId: user.uid,
            timestamp: serverTimestamp(),
            overallMood: mood,
            emotions: [],
            activities: [],
            reflectionText: note,
          });
        }
      } else {
        // Create new entry
        const entriesRef = ref(database, 'journal_entries');
        await push(entriesRef, {
          userId: user.uid,
          timestamp: serverTimestamp(),
          overallMood: mood,
          emotions: [],
          activities: [],
          reflectionText: note,
        });
      }
      onSave();
    } catch (error) {
      console.error('Error saving note:', error);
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
              <p className="text-sm sm:text-base text-muted-foreground">Write here your thoughts and emotions</p>
            </div>
          </div>

          <Textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="How are you feeling? What's on your mind today?"
            className="min-h-[150px] sm:min-h-[200px] text-sm sm:text-base resize-none"
          />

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

function getMoodEmoji(mood: string): string {
  const moodMap: Record<string, string> = {
    'Awesome': '😄',
    'Good': '😊',
    'Meh': '😐',
    'Bad': '😕',
    'Awful': '😩',
  };
  return moodMap[mood] || '😊';
}

