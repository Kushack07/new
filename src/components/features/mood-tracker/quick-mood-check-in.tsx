'use client';

import { useState } from 'react';
import { useDatabase, useUser, useAuth } from '@/firebase';
import { ref, push, serverTimestamp, get, set } from 'firebase/database';
import { redisCache } from '@/lib/redis-cache';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { X } from 'lucide-react';
import type { UserPreferences } from '@/lib/definitions';
import { MoodNoteEditor } from './mood-note-editor';
import { withAuth, createUserPath } from '@/lib/firebase-auth-utils';

interface QuickMoodCheckInProps {
  onComplete: () => void;
  onSkip: () => void;
}

const moods = [
  { name: 'Awful', emoji: '😩' },
  { name: 'Bad', emoji: '😕' },
  { name: 'Meh', emoji: '😐' },
  { name: 'Good', emoji: '😊' },
  { name: 'Awesome', emoji: '😄' },
];

export function QuickMoodCheckIn({ onComplete, onSkip }: QuickMoodCheckInProps) {
  const { user } = useUser();
  const database = useDatabase();
  const auth = useAuth();
  const [selectedMood, setSelectedMood] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [showNotePrompt, setShowNotePrompt] = useState(false);
  const [savedEntryId, setSavedEntryId] = useState<string | null>(null);

  const handleMoodSave = async () => {
    if (!selectedMood || isSaving) return;
    
    setIsSaving(true);

    try {
      await withAuth(auth, async (authenticatedUser) => {
        console.log('Saving mood for authenticated user:', authenticatedUser.uid);
        
        const entriesRef = ref(database, 'journal_entries');
        const preferencesRef = ref(database, createUserPath(authenticatedUser, 'preferences/main'));

        // Test database connection first
        console.log('Testing database read access...');
        await get(preferencesRef);
        console.log('Database read access successful');

        // Get current preferences for streak calculation
        const prefsSnap = await get(preferencesRef);
        const prefsData = prefsSnap.exists() ? (prefsSnap.val() as UserPreferences) : {
          currentStreak: 0,
          lastEntryDate: undefined,
          checkInCount: 0
        };

        // Calculate today's date string (YYYY-MM-DD)
        const today = new Date();
        const todayString = today.toISOString().split('T')[0];
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        const yesterdayString = yesterday.toISOString().split('T')[0];

        const currentStreak = prefsData.currentStreak ?? 0;
        const lastEntryDate = prefsData.lastEntryDate;

        let newStreak = 1;
        if (lastEntryDate === yesterdayString) {
          newStreak = currentStreak + 1;
        } else if (lastEntryDate === todayString) {
          newStreak = currentStreak;
        }

        // Save mood check-in
        console.log('Attempting to save mood entry...');
        const entryData = {
          userId: authenticatedUser.uid,
          timestamp: serverTimestamp(),
          overallMood: selectedMood,
          emotions: [],
          activities: [],
          reflectionText: '',
        };
        console.log('Entry data:', entryData);
        
        const entryRef = await push(entriesRef, entryData);
        console.log('Mood entry saved successfully with ID:', entryRef.key);

        // Update preferences with streak and check-in count
        console.log('Updating user preferences...');
        const checkInCount = (prefsData.checkInCount ?? 0) + 1;
        const updatedPrefs = {
          ...prefsData,
          currentStreak: newStreak,
          lastEntryDate: todayString,
          checkInCount: checkInCount,
        };
        console.log('Preferences data:', updatedPrefs);
        
        await set(preferencesRef, updatedPrefs);
        console.log('Preferences updated successfully');

        // Cache mood streak and invalidate user preferences cache
        await redisCache.cacheMoodStreak(authenticatedUser.uid, newStreak);
        await redisCache.invalidateUserCache(authenticatedUser.uid);
        console.log('✅ Cached mood streak and invalidated user cache');

        setSavedEntryId(entryRef.key);
        // Show note prompt
        setShowNotePrompt(true);
      });
      
      setIsSaving(false);
    } catch (error) {
      console.error('Error saving mood check-in:', error);
      
      // Provide more specific error messages
      if (error instanceof Error) {
        if (error.message.includes('permission') || error.message.includes('denied')) {
          alert('Permission denied. Please check your login status and try again.');
        } else if (error.message.includes('network')) {
          alert('Network error. Please check your internet connection.');
        } else {
          alert(`Error saving mood: ${error.message}`);
        }
      } else {
        alert('An unexpected error occurred while saving your mood.');
      }
      
      setIsSaving(false);
    }
  };

  const handleNoteComplete = () => {
    onComplete();
  };

  const handleAddNote = () => {
    if (selectedMood) {
      setShowNotePrompt(true);
    }
  };

  const handleSkipNote = () => {
    onComplete();
  };

  if (showNotePrompt && selectedMood) {
    return (
      <MoodNoteEditor
        mood={selectedMood}
        date={new Date()}
        entryId={savedEntryId || undefined}
        onSave={handleNoteComplete}
        onSkip={handleNoteComplete}
      />
    );
  }

  // Show "Want to add a note?" prompt after mood is saved
  if (savedEntryId && !showNotePrompt && selectedMood) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm p-3 sm:p-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="max-w-md w-full bg-card rounded-lg shadow-lg border p-4 sm:p-6 md:p-8 relative text-center space-y-4 sm:space-y-6"
        >
          <button
            onClick={handleSkipNote}
            className="absolute top-4 right-4 text-muted-foreground hover:text-foreground"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="space-y-3 sm:space-y-4">
            <h2 className="text-xl sm:text-2xl font-bold">Want to add a note?</h2>
            <p className="text-sm sm:text-base text-muted-foreground">
              You can add your thoughts and emotions to this mood entry.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
            <Button onClick={handleSkipNote} variant="outline" className="flex-1 h-11 sm:h-10">
              Maybe later
            </Button>
            <Button onClick={handleAddNote} className="flex-1 h-11 sm:h-10">
              Add note
            </Button>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-background p-3 sm:p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="max-w-lg w-full bg-card rounded-lg shadow-lg border p-4 sm:p-6 md:p-8 relative"
      >
        <button
          onClick={onSkip}
          className="absolute top-4 right-4 text-muted-foreground hover:text-foreground"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="text-center space-y-4 sm:space-y-6">
          <h2 className="text-xl sm:text-2xl md:text-3xl font-bold">How do you feel today?</h2>

          <div className="grid grid-cols-5 gap-2 sm:gap-3 md:gap-4 sm:flex sm:justify-around sm:items-center">
            {moods.map((mood) => (
              <button
                key={mood.name}
                onClick={() => setSelectedMood(mood.name)}
                className={`flex flex-col items-center gap-1 sm:gap-2 p-2 sm:p-3 md:p-4 rounded-lg transition-all min-h-[70px] sm:min-h-[80px] md:min-h-[90px] ${
                  selectedMood === mood.name
                    ? 'bg-primary text-primary-foreground scale-105 sm:scale-110'
                    : 'hover:bg-accent'
                }`}
              >
                <div className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl">{mood.emoji}</div>
                <span className="font-medium text-xs sm:text-sm leading-tight">{mood.name}</span>
              </button>
            ))}
          </div>

          <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 pt-2 sm:pt-4">
            <Button onClick={onSkip} variant="outline" className="flex-1 h-11 sm:h-10">
              Skip
            </Button>
            <Button
              onClick={handleMoodSave}
              disabled={!selectedMood || isSaving}
              className="flex-1 h-11 sm:h-10"
            >
              {isSaving ? 'Saving...' : 'Continue'}
            </Button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

