'use client';

import { useState } from 'react';
import { useUser, useDatabase } from '@/firebase';
import { ref, serverTimestamp, get, set, push } from 'firebase/database';
import { AnimatePresence } from 'framer-motion';
import { Step1_Mood } from './step1-mood';
import { Step2_Emotions } from './step2-emotions';
import { Step3_Activities } from './step3-activities';
import { Step4_Reflection } from './step4-reflection';
import { Step5_Confirmation } from './step5-confirmation';
import { JournalEntryData, UserPreferences } from '@/lib/definitions';
import { Progress } from '@/components/ui/progress';

interface JournalFlowProps {
  onClose: () => void;
}

// Helper to get today's date in YYYY-MM-DD format
const getTodayDateString = () => {
  const today = new Date();
  return today.toISOString().split('T')[0];
};

// Helper to get yesterday's date in YYYY-MM-DD format
const getYesterdayDateString = () => {
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    return yesterday.toISOString().split('T')[0];
};

export function JournalFlow({ onClose }: JournalFlowProps) {
  const { user } = useUser();
  const database = useDatabase();
  const [step, setStep] = useState(1);
  const [isSaving, setIsSaving] = useState(false);
  
  // State for all collected data
  const [overallMood, setOverallMood] = useState('');
  const [selectedEmotions, setSelectedEmotions] = useState<string[]>([]);
  const [selectedActivities, setSelectedActivities] = useState<string[]>([]);
  const [reflectionText, setReflectionText] = useState('');

  const totalSteps = 5;
  const progressPercentage = ((step - 1) / (totalSteps - 1)) * 100;

  const handleNextStep = () => setStep(prev => Math.min(prev + 1, totalSteps));
  const handlePrevStep = () => setStep(prev => Math.max(prev - 1, 1));
  
  const saveFullEntry = async () => {
    if (isSaving) return;
    // Require at least an overall mood to proceed
    if (!overallMood) {
      handleNextStep();
      return;
    }
    setIsSaving(true);
    
    const entryData: JournalEntryData = {
      userId: user?.uid ?? null,
      timestamp: serverTimestamp(),
      overallMood,
      emotions: selectedEmotions,
      activities: selectedActivities,
      reflectionText,
    };
    
    // If DB or user is missing (guest mode), skip persistence but still finish the flow
    if (!database || !user) {
      handleNextStep();
      setIsSaving(false);
      return;
    }

    const entriesRef = ref(database, 'journal_entries');
    const preferencesRef = ref(database, `users/${user.uid}/preferences/main`);

    try {
      // --- Streak Logic ---
      const prefsSnap = await get(preferencesRef);
      const prefsData = (prefsSnap.exists() ? prefsSnap.val() : {}) as Partial<UserPreferences>;

      const currentStreak = prefsData.currentStreak ?? 0;
      const lastEntryDate = prefsData.lastEntryDate;
      const today = getTodayDateString();
      const yesterday = getYesterdayDateString();

      let newStreak = 1; // Default to 1 for a new entry

      if (lastEntryDate === yesterday) {
        // Entry was yesterday, so increment streak
        newStreak = currentStreak + 1;
      } else if (lastEntryDate === today) {
        // Another entry on the same day, streak doesn't change
        newStreak = currentStreak;
      }
      // If lastEntryDate is older than yesterday, the streak resets to 1 (which is the default).
      
      const streakUpdate = {
        currentStreak: newStreak,
        lastEntryDate: today
      };

      // Save journal entry and update streak in parallel
      await Promise.all([
        push(entriesRef, entryData),
        set(preferencesRef, { ...prefsData, ...streakUpdate })
      ]);
      
      handleNextStep(); // Move to confirmation step
    } catch (error) {
      console.error("Error saving journal entry or updating streak: ", error);
      // Still show confirmation to the user, but log the error
      handleNextStep();
    } finally {
      setIsSaving(false);
    }
  };

  const renderStep = () => {
    switch (step) {
      case 1:
        return (
          <Step1_Mood 
            onSelectMood={(mood) => {
              setOverallMood(mood);
              handleNextStep();
            }}
          />
        );
      case 2:
        return (
          <Step2_Emotions
            selectedEmotions={selectedEmotions}
            setSelectedEmotions={setSelectedEmotions}
            onContinue={handleNextStep}
            onBack={handlePrevStep}
          />
        );
      case 3:
        return (
          <Step3_Activities
            selectedActivities={selectedActivities}
            setSelectedActivities={setSelectedActivities}
            onContinue={handleNextStep}
            onBack={handlePrevStep}
          />
        );
      case 4:
        return (
          <Step4_Reflection
            reflectionText={reflectionText}
            setReflectionText={setReflectionText}
            onSave={saveFullEntry}
            onBack={handlePrevStep}
            isSaving={isSaving}
          />
        );
      case 5:
        return <Step5_Confirmation onClose={onClose} />;
      default:
        return null;
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-white">
      <div className="p-4">
        <Progress value={progressPercentage} className="w-full h-2"/>
      </div>
      <div className="flex-1 overflow-y-auto">
        <AnimatePresence mode="wait">
          {renderStep()}
        </AnimatePresence>
      </div>
    </div>
  );
}
