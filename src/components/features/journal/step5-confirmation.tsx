'use client';

import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { CheckCircle } from 'lucide-react';

interface Step5Props {
  onClose: () => void;
  overallMood?: string;
  emotions?: string[];
  activities?: string[];
  reflectionText?: string;
}

export function Step5_Confirmation({ onClose, overallMood, emotions = [], activities = [], reflectionText }: Step5Props) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
      className="p-8 w-full max-w-lg mx-auto flex flex-col items-center justify-center text-center h-full"
    >
      <CheckCircle className="w-24 h-24 text-green-500 mb-6" />
      <h2 className="text-3xl font-bold mb-2">Your entry was recorded</h2>
      <p className="text-muted-foreground mb-6">Great job on checking in with yourself today!</p>

      <div className="w-full text-left space-y-4 bg-muted/30 rounded-xl p-5 mb-8">
        {overallMood && (
          <div>
            <p className="text-sm text-muted-foreground">Overall mood</p>
            <p className="font-semibold">{overallMood}</p>
          </div>
        )}
        {emotions.length > 0 && (
          <div>
            <p className="text-sm text-muted-foreground">Emotions</p>
            <p className="font-semibold">{emotions.join(', ')}</p>
          </div>
        )}
        {activities.length > 0 && (
          <div>
            <p className="text-sm text-muted-foreground">Activities</p>
            <p className="font-semibold">{activities.join(', ')}</p>
          </div>
        )}
        {reflectionText && reflectionText.trim().length > 0 && (
          <div>
            <p className="text-sm text-muted-foreground">Reflection</p>
            <p className="font-medium whitespace-pre-wrap">{reflectionText}</p>
          </div>
        )}
      </div>
      <Button 
        onClick={onClose} 
        variant="action" 
        className="rounded-full px-12 py-4 text-lg"
      >
        OK
      </Button>
    </motion.div>
  );
}
