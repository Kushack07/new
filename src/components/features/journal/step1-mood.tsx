'use client';

import { motion } from 'framer-motion';
import { Card, CardContent } from '@/components/ui/card';

const moods = [
  { name: 'Awful', emoji: '😩' },
  { name: 'Bad', emoji: '😕' },
  { name: 'Meh', emoji: '😐' },
  { name: 'Good', emoji: '😊' },
  { name: 'Awesome', emoji: '😄' },
];

interface Step1Props {
  onSelectMood: (mood: string) => void;
}

export function Step1_Mood({ onSelectMood }: Step1Props) {
  return (
    <motion.div
      initial={{ opacity: 0, x: 300 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -300 }}
      transition={{ duration: 0.3 }}
      className="p-8 w-full max-w-lg mx-auto"
    >
      <h2 className="text-3xl font-bold text-center mb-2">How was your day?</h2>
      <p className="text-muted-foreground text-center mb-8">Select the face that best represents your mood today.</p>

      <div className="flex justify-around items-center">
        {moods.map((mood) => (
          <button
            key={mood.name}
            onClick={() => onSelectMood(mood.name)}
            className="flex flex-col items-center gap-2 group"
          >
            <div className="text-5xl transition-transform duration-200 group-hover:scale-125">{mood.emoji}</div>
            <span className="font-medium text-muted-foreground group-hover:text-foreground">{mood.name}</span>
          </button>
        ))}
      </div>
    </motion.div>
  );
}
