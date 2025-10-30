'use client';

import { useState } from 'react';
import { useUser, useFirestore, addDocumentNonBlocking } from '@/firebase';
import { collection, serverTimestamp } from 'firebase/firestore';

// Define the structure for the journal entry
interface JournalEntryData {
  userId: string | null;
  timestamp: any; // Using 'any' for Firestore's serverTimestamp()
  overallMood: string;
  emotions: string[];
  activities: string[];
  reflectionText: string;
}

interface JournalFlowProps {
  onClose: () => void;
}

export function JournalFlow({ onClose }: JournalFlowProps) {
  const { user } = useUser();
  const firestore = useFirestore();
  const [step, setStep] = useState(1);
  
  // State for all collected data
  const [overallMood, setOverallMood] = useState('');
  const [selectedEmotions, setSelectedEmotions] = useState<string[]>([]);
  const [selectedActivities, setSelectedActivities] = useState<string[]>([]);
  const [reflectionText, setReflectionText] = useState('');
  const [isSaving, setIsSaving] = useState(false);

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
      setStep(step + 1); // Move to confirmation step
    } catch (error) {
      console.error("Error saving journal entry: ", error);
      // Optionally, show an error message to the user
    } finally {
        setIsSaving(false);
    }
  };

  const renderStep = () => {
    switch (step) {
      // Future steps will be added here
      // case 1: return <Step1_Mood ... />;
      // case 2: return <Step2_Emotions ... />;
      // case 3: return <Step3_Activities ... />;
      // case 4: return <Step4_Reflection ... />;
      // case 5: return <Step5_Confirmation ... />;
      default:
        return (
            <div className="p-4">
                <p>Journal Flow Initialized. Current step: {step}</p>
                <p>This component will manage the multi-step journal entry process.</p>
                <button onClick={onClose} className="mt-4 p-2 bg-red-500 text-white rounded">Close</button>
            </div>
        );
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-white">
      {renderStep()}
    </div>
  );
}
