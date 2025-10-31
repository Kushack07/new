'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Check, Loader2 } from 'lucide-react';
import { useFirestore, useUser, setDocumentNonBlocking } from '@/firebase';
import { doc } from 'firebase/firestore';

const questions = [
  {
    key: 'goals',
    question: 'What are your main goals?',
    options: ['😊 Feel happier', '😥 Reduce stress', '🧘‍♀️ Improve sleep', '🎯 Focus better'],
    type: 'multiple',
  },
  {
    key: 'currentFeeling',
    question: 'How are you feeling right now?',
    options: ['😊 Calm and content', '😥 A little stressed', '🤯 Overwhelmed and anxious', '😴 Tired and low-energy', '😔 Sad or empty', '🧐 Just browsing'],
    type: 'multiple',
  },
  {
    key: 'whatsOnMind',
    question: "What's on your mind the most?",
    options: ['💼 Work or school pressure', '👥 My relationships', '🩺 My health', '💸 Financial worries', '🌪 I can\'t stop my thoughts'],
    type: 'multiple',
  },
  {
    key: 'sleepDescription',
    question: 'How would you describe your sleep?',
    options: ['🛌 I sleep well', '🕰 I have trouble falling asleep', '👻 I wake up often during the night', '🥱 I feel tired even after sleeping', 'irregular My sleep is very irregular'],
    type: 'single',
  },
  {
    key: 'stressTriggers',
    question: 'What often triggers your stress?',
    options: ['⏳ Tight deadlines', '🗣 Difficult people', '🔮 Future uncertainty', '🏟 Public speaking or social events', '📚 Feeling unprepared'],
    type: 'multiple',
  },
  {
    key: 'anxiousMoments',
    question: 'When do you feel most anxious?',
    options: ['☀ In the morning', '🤝 In social situations', '👤 When I\'m alone', '🌙 At night, when trying to sleep', '🌀 It\'s a constant feeling'],
    type: 'single',
  },
  {
    key: 'happinessObstacle',
    question: 'What is your biggest obstacle to feeling happy?',
    options: ['💬 Negative self-talk', '⏪ Dwelling on the past', '➡ Worrying about the future', '📉 Lack of motivation', '💔 Feeling disconnected from others'],
    type: 'single',
  },
  {
    key: 'learningPreference',
    question: 'How do you prefer to learn?',
    options: ['🔉 By listening (e.g., guided audio)', '🤸 By doing (e.g., interactive exercises)', '📖 By reading (e.g., short articles)', '📺 Visually (e.g., instructional videos)'],
    type: 'single',
  },
  {
    key: 'guidancePreference',
    question: 'What kind of guidance do you prefer?',
    options: ['☁ A gentle, calming voice', '👨‍🏫 A clear, instructional voice', '🌊 Just music and nature sounds', '🤫 Minimal talking, more silence'],
    type: 'single',
  },
  {
    key: 'topicsCuriosity',
    question: 'What topics are you curious about?',
    options: ['🧠 Mindfulness', '🙏 Gratitude', '💪 Building confidence', '😠 Handling difficult emotions', '🎯 Improving focus'],
    type: 'multiple',
  },
  {
    key: 'practiceTime',
    question: 'When would you like to practice?',
    options: ['🌅 First thing in the morning', '☕ During a break in my day', '🌆 In the evening to unwind', '😴 Right before I go to sleep'],
    type: 'single',
  },
  {
    key: 'timeCommitment',
    question: 'How much time can you commit each day?',
    options: ['⏱ Just 2-5 minutes', '🕙 10 minutes', '🕜 15-20 minutes', '♾ Whatever it takes'],
    type: 'single',
  },
  {
    key: 'practiceLocation',
    question: 'Where will you most likely be practicing?',
    options: ['🏠 At home, in a quiet room', '🖥 At my desk', '🚌 While commuting (e.g., on a bus or train)', '🌳 Outside in nature'],
    type: 'single',
  },
  {
    key: 'mainMotivation',
    question: 'What is your main motivation for starting?',
    options: ['📈 I want long-term change', '🩹 I need quick relief from stress', '🧑‍⚕ A doctor or friend recommended it', '🤔 I\'m just curious'],
    type: 'single',
  },
  {
    key: 'whatLookingFor',
    question: 'What are you looking for?',
    options: ['🛠 Quick coping techniques', '📅 A long-term daily habit', '💡 A deep understanding of my mind', '💞 Better relationships'],
    type: 'single',
  },
  {
    key: 'progressTracking',
    question: 'How do you want to track your progress?',
    options: ['😄 By tracking my mood daily', '🔥 By tracking my "streak" (consecutive days)', '😌 I don\'t need to track, I\'ll know if it\'s working'],
    type: 'single',
  },
  {
    key: 'meditationExperience',
    question: 'What is your level of experience with meditation?',
    options: ['Yes, I have experience', 'Yes, but I want to learn more', 'No, I have never tried'],
    type: 'single',
  },
  {
    key: 'contentPreference',
    question: 'Which content would you like to see more of?',
    options: ['Meditation courses', 'Relaxing sounds', 'Breathing exercises', 'Sleep practices'],
    type: 'multiple',
  },
];


export default function WelcomePage() {
  const router = useRouter();
  const firestore = useFirestore();
  const { user } = useUser();
  const [currentStep, setCurrentStep] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string[]>>({});
  const [isLoading, setIsLoading] = useState(false);

  const handleSelect = (key: string, option: string, type: 'single' | 'multiple' = 'multiple') => {
    setAnswers(prev => {
      const currentSelection = prev[key] || [];
      if (type === 'single') {
        return { ...prev, [key]: [option] };
      }
      // For multiple
      if (currentSelection.includes(option)) {
        return { ...prev, [key]: currentSelection.filter(item => item !== option) };
      } else {
        return { ...prev, [key]: [...currentSelection, option] };
      }
    });
  };

  const savePreferences = async (preferencesToSave: any) => {
    if (!user || !firestore) return Promise.resolve();
    const preferencesRef = doc(firestore, 'users', user.uid, 'preferences', 'main');
    return setDocumentNonBlocking(preferencesRef, preferencesToSave, { merge: true });
  };
  
  const handleFinish = async () => {
    setIsLoading(true);
    const finalAnswers: Record<string, any> = { ...answers, completedOnboarding: true };
    questions.forEach(q => {
      if (!finalAnswers[q.key]) {
        finalAnswers[q.key] = [];
      }
    });
    
    if (!user || !firestore) {
      router.replace('/');
      return;
    };
    
    await savePreferences(finalAnswers);
    router.replace('/welcome/analyzing');
  };

  const handleNext = () => {
    if (currentStep < questions.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      handleFinish();
    }
  };

  const handleSkip = async () => {
    if (isLoading) return;
    setIsLoading(true);
    await savePreferences({ completedOnboarding: true });
    // Redirect to the main dashboard, bypassing the complex logic on the homepage.
    router.replace('/my-day');
  }

  return (
    <div className="relative min-h-screen w-full flex flex-col items-center justify-center gradient-background text-white p-4">
        <audio 
            src={'https://storage.googleapis.com/static.aiforge.studio/dev/sentiheal/forest.mp3'} 
            loop 
            autoPlay 
            playsInline
            className="hidden" 
        />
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
          <p className="text-white/70">{questions[currentStep].type === 'multiple' ? 'You can select more than one option.' : 'Please select one option.'}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-12">
          {questions[currentStep].options.map(option => {
            const isSelected = answers[questions[currentStep].key]?.includes(option);
            return (
              <button
                key={option}
                onClick={() => handleSelect(questions[currentStep].key, option, questions[currentStep].type)}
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
          className="w-1/2 h-14 rounded-full bg-white text-primary-action text-xl font-bold hover:bg-white/90"
          disabled={(!answers[questions[currentStep].key] || answers[questions[currentStep].key]?.length === 0) || isLoading}
        >
          {isLoading ? <Loader2 className="animate-spin" /> : (currentStep === questions.length - 1 ? 'Finish' : 'Next')}
        </Button>
      </div>
    </div>
  );
}
