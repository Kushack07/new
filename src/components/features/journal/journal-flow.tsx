'use client';

import { useState } from 'react';
import { useUser, useFirestore, addDocumentNonBlocking } from '@/firebase';
import { collection, serverTimestamp } from 'firebase/firestore';
import { AnimatePresence } from 'framer-motion';
import { Step1_Mood } from './step1-mood';
import { Step2_Emotions } from './step2-emotions';
import { Step3_Activities } from './step3-activities';
import { Step4_Reflection } from './step4-reflection';
import { Step5_Confirmation } from './step5-confirmation';
import { JournalEntryData } from '@/lib/definitions';
import { Progress } from '@/components/ui/progress';

interface JournalFlowProps {
  onClose: () => void;
}

export function JournalFlow({ onClose }: JournalFlowProps) {
  const { user } = useUser();
  const firestore = useFirestore();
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
    if (isSaving || !firestore || !user) return;
    setIsSaving(true);
    
    const entryData: JournalEntryData = {
      userId: user.uid,
      timestamp: serverTimestamp(),
      overallMood,
      emotions: selectedEmotions,
      activities: selectedActivities,
      reflectionText,
    };
    
    const entriesRef = collection(firestore, 'journal_entries');
    try {
      await addDocumentNonBlocking(entriesRef, entryData);
      handleNextStep(); // Move to confirmation step
    } catch (error) {
      console.error("Error saving journal entry: ", error);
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
