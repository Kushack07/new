'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ChevronLeft, Loader2, Mic, Type } from 'lucide-react';
import { VoiceJournalRecorder } from '@/components/features/voice-journal-recorder';

interface Step4Props {
  reflectionText: string;
  setReflectionText: (text: string) => void;
  onSave: () => void;
  onBack: () => void;
  isSaving: boolean;
}

export function Step4_Reflection({ reflectionText, setReflectionText, onSave, onBack, isSaving }: Step4Props) {
  const [activeTab, setActiveTab] = useState('text');

  const handleVoiceTranscription = (transcribedText: string) => {
    // Append transcribed text to existing reflection
    const newText = reflectionText 
      ? `${reflectionText}\n\n${transcribedText}` 
      : transcribedText;
    setReflectionText(newText);
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: 300 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -300 }}
      transition={{ duration: 0.3 }}
      className="p-8 w-full max-w-2xl mx-auto"
    >
      <h2 className="text-3xl font-bold text-center mb-2">Thoughts Reflection</h2>
      <p className="text-muted-foreground text-center mb-8">Capture Your Inner Dialogues. What's on your mind?</p>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="mb-8">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="text" className="flex items-center gap-2">
            <Type className="h-4 w-4" />
            Type Your Thoughts
          </TabsTrigger>
          <TabsTrigger value="voice" className="flex items-center gap-2">
            <Mic className="h-4 w-4" />
            Voice Journal
          </TabsTrigger>
        </TabsList>
        
        <TabsContent value="text" className="space-y-4">
          <Textarea
            value={reflectionText}
            onChange={(e) => setReflectionText(e.target.value)}
            placeholder="Today was interesting because..."
            rows={8}
            className="min-h-[200px]"
          />
        </TabsContent>
        
        <TabsContent value="voice" className="space-y-4">
          <VoiceJournalRecorder 
            onTranscriptionComplete={handleVoiceTranscription}
            className="mb-4"
          />
          
          {reflectionText && (
            <div className="mt-4">
              <h4 className="font-medium mb-2">Your Journal Entry:</h4>
              <Textarea
                value={reflectionText}
                onChange={(e) => setReflectionText(e.target.value)}
                rows={6}
                className="min-h-[150px]"
                placeholder="Your transcribed thoughts will appear here..."
              />
            </div>
          )}
        </TabsContent>
      </Tabs>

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
