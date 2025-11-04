'use client';

import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { emotionCategories } from '@/lib/data';
import { cn } from '@/lib/utils';
import { ChevronLeft } from 'lucide-react';

interface Step2Props {
  selectedEmotions: string[];
  setSelectedEmotions: (emotions: string[]) => void;
  onContinue: () => void;
  onBack: () => void;
}

const colorVariants: { [key: string]: string } = {
  lightgreen: 'bg-green-100 text-green-800 border-green-200 hover:bg-green-200 data-[selected=true]:bg-green-500 data-[selected=true]:text-white',
  lightorange: 'bg-orange-100 text-orange-800 border-orange-200 hover:bg-orange-200 data-[selected=true]:bg-orange-500 data-[selected=true]:text-white',
  lightred: 'bg-red-100 text-red-800 border-red-200 hover:bg-red-200 data-[selected=true]:bg-red-500 data-[selected=true]:text-white',
};

export function Step2_Emotions({ selectedEmotions, setSelectedEmotions, onContinue, onBack }: Step2Props) {
  const handleSelect = (emotion: string) => {
    if (selectedEmotions.includes(emotion)) {
      setSelectedEmotions(selectedEmotions.filter(e => e !== emotion));
    } else {
      setSelectedEmotions([...selectedEmotions, emotion]);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: 300 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -300 }}
      transition={{ duration: 0.3 }}
      className="p-8 w-full max-w-lg mx-auto"
    >
      <h2 className="text-3xl font-bold text-center mb-2">Emotions explorer</h2>
      <p className="text-muted-foreground text-center mb-8">What specific feelings came up for you today? Select as many as you like (optional).</p>

      <div className="space-y-6 mb-8">
        {emotionCategories.map(category => (
          <div key={category.name}>
            <h3 className="font-semibold mb-3">{category.name}</h3>
            <div className="flex flex-wrap gap-3">
              {category.emotions.map(emotion => {
                const isSelected = selectedEmotions.includes(emotion);
                return (
                  <button
                    key={emotion}
                    data-selected={isSelected}
                    onClick={() => handleSelect(emotion)}
                    className={cn(
                      'px-4 py-2 rounded-full border text-sm font-medium transition-colors',
                      colorVariants[category.color] || 'bg-gray-100 text-gray-800'
                    )}
                  >
                    {emotion}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      <div className="flex justify-between items-center">
        <Button variant="ghost" onClick={onBack}>
          <ChevronLeft className="mr-2 h-4 w-4" /> Back
        </Button>
        <Button 
            onClick={onContinue} 
            variant="action" 
            className="rounded-full px-8 py-4"
        >
            Continue
        </Button>
      </div>
    </motion.div>
  );
}
