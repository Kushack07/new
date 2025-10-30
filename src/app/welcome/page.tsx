'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Check, Loader2 } from 'lucide-react';
import { useFirestore, useUser, setDocumentNonBlocking } from '@/firebase';
import { doc } from 'firebase/firestore';
import { soundscapes } from '@/lib/data';

const questions = [
  {
    key: 'goals',
    question: 'What are your main goals?',
    options: ['😊 Feel happier', '😥 Reduce stress', '🧘‍♀️ Improve sleep', '🎯 Focus better'],
  },
  {
    key: 'currentFeeling',
    question: 'How are you feeling right now?',
    options: ['😊 Calm and content', '😥 A little stressed', '🤯 Overwhelmed and anxious', '😴 Tired and low-energy', '😔 Sad or empty', '🧐 Just browsing'],
  },
  {
    key: 'whatsOnMind',
    question: "What's on your mind the most?",
    options: ['💼 Work or school pressure', '👥 My relationships', '🩺 My health', '💸 Financial worries', '🌪 I can\'t stop my thoughts'],
  },
  {
    key: 'sleepDescription',
    question: 'How would you describe your sleep?',
    options: ['🛌 I sleep well', '🕰 I have trouble falling asleep', '👻 I wake up often during the night', '🥱 I feel tired even after sleeping', 'irregular My sleep is very irregular'],
  },
  {
    key: 'stressTriggers',
    question: 'What often triggers your stress?',
    options: ['⏳ Tight deadlines', '🗣 Difficult people', '🔮 Future uncertainty', '🏟 Public speaking or social events', '📚 Feeling unprepared'],
  },
  {
    key: 'anxiousMoments',
    question: 'When do you feel most anxious?',
    options: ['☀ In the morning', '🤝 In social situations', '👤 When I\'m alone', '🌙 At night, when trying to sleep', '🌀 It\'s a constant feeling'],
  },
  {
    key: 'happinessObstacle',
    question: 'What is your biggest obstacle to feeling happy?',
    options: ['💬 Negative self-talk', '⏪ Dwelling on the past', '➡ Worrying about the future', '📉 Lack of motivation', '💔 Feeling disconnected from others'],
  },
  {
    key: 'learningPreference',
    question: 'How do you prefer to learn?',
    options: ['🔉 By listening (e.g., guided audio)', '🤸 By doing (e.g., interactive exercises)', '📖 By reading (e.g., short articles)', '📺 Visually (e.g., instructional videos)'],
  },
  {
    key: 'guidancePreference',
    question: 'What kind of guidance do you prefer?',
    options: ['☁ A gentle, calming voice', '👨‍🏫 A clear, instructional voice', '🌊 Just music and nature sounds', '🤫 Minimal talking, more silence'],
  },
  {
    key: 'topicsCuriosity',
    question: 'What topics are you curious about?',
    options: ['🧠 Mindfulness', '🙏 Gratitude', '💪 Building confidence', '😠 Handling difficult emotions', '🎯 Improving focus'],
  },
  {
    key: 'practiceTime',
    question: 'When would you like to practice?',
    options: ['🌅 First thing in the morning', '☕ During a break in my day', '🌆 In the evening to unwind', '😴 Right before I go to sleep'],
  },
  {
    key: 'timeCommitment',
    question: 'How much time can you commit each day?',
    options: ['⏱ Just 2-5 minutes', '🕙 10 minutes', '🕜 15-20 minutes', '♾ Whatever it takes'],
  },
  {
    key: 'practiceLocation',
    question: 'Where will you most likely be practicing?',
    options: ['🏠 At home, in a quiet room', '🖥 At my desk', '🚌 While commuting (e.g., on a bus or train)', '🌳 Outside in nature'],
  },
  {
    key: 'mainMotivation',
    question: 'What is your main motivation for starting?',
    options: ['📈 I want long-term change', '🩹 I need quick relief from stress', '🧑‍⚕ A doctor or friend recommended it', '🤔 I\'m just curious'],
  },
  {
    key: 'whatLookingFor',
    question: 'What are you looking for?',
    options: ['🛠 Quick coping techniques', '📅 A long-term daily habit', '💡 A deep understanding of my mind', '💞 Better relationships'],
  },
  {
    key: 'progressTracking',
    question: 'How do you want to track your progress?',
    options: ['😄 By tracking my mood daily', '🔥 By tracking my "streak" (consecutive days)', '😌 I don\'t need to track, I\'ll know if it\'s working'],
  },
  {
    key: 'meditationExperience',
    question: 'What is your level of experience with meditation?',
    options: ['Yes, I have experience', 'Yes, but I want to learn more', 'No, I have never tried'],
  },
  {
    key: 'contentPreference',
    question: 'Which content would you like to see more of?',
    options: ['Meditation courses', 'Relaxing sounds', 'Breathing exercises', 'Sleep practices'],
  },
];


export default function WelcomePage() {
  const router = useRouter();
  const firestore = useFirestore();
  const { user } = useUser();
  const [currentStep, setCurrentStep] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string[]>>({});
  const [isLoading, setIsLoading] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    // Find the forest soundscape for background music
    const forestSound = soundscapes.find(s => s.id === 'scape-2');
    if (forestSound && !audioRef.current) {
        // Create and configure the audio element
        const audio = new Audio(forestSound.audioUrl);
        audio.loop = true;
        audio.volume = 0.2; // Start with a gentle volume
        audio.play().catch(error => console.error("Audio autoplay was prevented:", error));
        audioRef.current = audio;
    }

    // Cleanup function to stop and nullify the audio element on component unmount
    return () => {
        if (audioRef.current) {
            audioRef.current.pause();
            audioRef.current = null;
        }
    };
  }, []);

  const handleSelect = (key: string, option: string) => {
    setAnswers(prev => {
      const currentSelection = prev[key] || [];
      if (currentSelection.includes(option)) {
        return { ...prev, [key]: currentSelection.filter(item => item !== option) };
      } else {
        return { ...prev, [key]: [...currentSelection, option] };
      }
    });
  };

  const savePreferences = (preferencesToSave: any) => {
    if (!user || !firestore) return;
    
    const preferencesRef = doc(firestore, 'users', user.uid, 'preferences', 'main');
    setDocumentNonBlocking(preferencesRef, preferencesToSave, { merge: true });
  };
  
  const handleFinish = () => {
    setIsLoading(true);
    // Save the final batch of answers
    const finalAnswers: Record<string, any> = { ...answers, completedOnboarding: true };
    questions.forEach(q => {
      if (!finalAnswers[q.key]) {
        finalAnswers[q.key] = [];
      }
    });
    
    if (!user || !firestore) {
      router.push('/');
      return;
    };
    
    const preferencesRef = doc(firestore, 'users', user.uid, 'preferences', 'main');
    
    // Use the non-blocking write but wait for it to logically complete before navigating
    setDocumentNonBlocking(preferencesRef, finalAnswers, { merge: true });
    
    // Give a small delay for the non-blocking write to be processed before redirecting
    setTimeout(() => {
      router.push('/welcome/analyzing');
    }, 100);
  }

  const handleNext = () => {
    if (isLoading) return;

    if (currentStep < questions.length - 1) {
       // Save current step answers before moving to the next
      const currentQuestionKey = questions[currentStep].key;
      savePreferences({ [currentQuestionKey]: answers[currentQuestionKey] || [] });
      setCurrentStep(prev => prev + 1);
    } else {
      handleFinish();
    }
  };
  
  const handleSkip = () => {
    if (isLoading) return;
    const defaultPreferences = questions.reduce((acc, q) => {
        acc[q.key] = [];
        return acc;
    }, {} as Record<string, any>);
    defaultPreferences.completedOnboarding = true;
    savePreferences(defaultPreferences);
    router.push('/welcome/analyzing');
  }

  return (
    <div className="relative min-h-screen w-full flex flex-col items-center justify-center gradient-background text-white p-4">
      <div className="relative z-10 w-full max-w-2xl text-center">
        <Button
            variant="ghost"
            className="absolute top-0 right-0 text-white/50 hover:text-white hover:bg-white/10 transition-colors"
            onClick={handleSkip}
            disabled={isLoading}
        >
            Skip
        </Button>

        <div className="mb-12">
          <h1 className="text-3xl md:text-4xl font-bold mb-4">{questions[currentStep].question}</h1>
          <p className="text-white/70">You can select more than one option.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-12">
          {questions[currentStep].options.map(option => {
            const isSelected = answers[questions[currentStep].key]?.includes(option);
            return (
              <button
                key={option}
                onClick={() => handleSelect(questions[currentStep].key, option)}
                className={cn(
                  'w-full p-6 rounded-full border-2 transition-all duration-300 text-lg',
                  isSelected
                    ? 'bg-white/20 border-white font-semibold'
                    : 'bg-white/10 border-transparent hover:bg-white/20'
                )}
              >
                <span className="flex items-center justify-center gap-3">
                    {option}
                    {isSelected && <Check className="w-6 h-6" />}
                </span>
              </button>
            );
          })}
        </div>
        
        <Button
          onClick={handleNext}
          className="w-1/2 h-14 rounded-full bg-white text-[#1a1a2e] text-xl font-bold hover:bg-white/90"
          disabled={(!answers[questions[currentStep].key] || answers[questions[currentStep].key]?.length === 0) || isLoading}
        >
          {isLoading ? <Loader2 className="animate-spin" /> : (currentStep === questions.length - 1 ? 'Finish' : 'Next')}
        </Button>
      </div>
    </div>
  );
}
