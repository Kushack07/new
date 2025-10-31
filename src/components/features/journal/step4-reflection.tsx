'use client';

import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { ChevronLeft, Loader2 } from 'lucide-react';

interface Step4Props {
  reflectionText: string;
  setReflectionText: (text: string) => void;
  onSave: () => void;
  onBack: () => void;
  isSaving: boolean;
}

export function Step4_Reflection({ reflectionText, setReflectionText, onSave, onBack, isSaving }: Step4Props) {
  return (
    <motion.div
      initial={{ opacity: 0, x: 300 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -300 }}
      transition={{ duration: 0.3 }}
      className="p-8 w-full max-w-lg mx-auto"
    >
      <h2 className="text-3xl font-bold text-center mb-2">Thoughts Reflection</h2>
      <p className="text-muted-foreground text-center mb-8">Capture Your Inner Dialogues. What's on your mind?</p>

      <Textarea
        value={reflectionText}
        onChange={(e) => setReflectionText(e.target.value)}
        placeholder="Today was interesting because..."
        rows={8}
        className="mb-8"
      />

      <div className="flex justify-between items-center">
        <Button variant="ghost" onClick={onBack} disabled={isSaving}>
          <ChevronLeft className="mr-2 h-4 w-4" /> Back
        </Button>
        <Button 
            onClick={onSave} 
            variant="action" 
            className="rounded-full px-8 py-4"
            disabled={isSaving || reflectionText.trim().length === 0}
        >
          {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Save Entry
        </Button>
      </div>
    </motion.div>
  );
}
