'use client';

import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { journalActivities } from '@/lib/data';
import { cn } from '@/lib/utils';
import { ChevronLeft, Check } from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';

interface Step3Props {
  selectedActivities: string[];
  setSelectedActivities: (activities: string[]) => void;
  onContinue: () => void;
  onBack: () => void;
}

export function Step3_Activities({ selectedActivities, setSelectedActivities, onContinue, onBack }: Step3Props) {
  const handleSelect = (activityName: string) => {
    if (selectedActivities.includes(activityName)) {
      setSelectedActivities(selectedActivities.filter(a => a !== activityName));
    } else {
      setSelectedActivities([...selectedActivities, activityName]);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: 300 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -300 }}
      transition={{ duration: 0.3 }}
      className="p-8 w-full max-w-lg mx-auto flex flex-col h-full"
    >
      <h2 className="text-3xl font-bold text-center mb-2">What have you been up to?</h2>
      <p className="text-muted-foreground text-center mb-8">Select any activities you did today.</p>

      <ScrollArea className="flex-1 mb-8">
        <div className="grid grid-cols-3 sm:grid-cols-4 gap-4">
          {journalActivities.map(activity => {
            const isSelected = selectedActivities.includes(activity.name);
            return (
              <Card
                key={activity.name}
                onClick={() => handleSelect(activity.name)}
                className={cn(
                  "cursor-pointer transition-all duration-200",
                  isSelected ? 'bg-primary/20 border-primary shadow-lg' : 'hover:shadow-md'
                )}
                style={{ borderRadius: '16px' }}
              >
                <CardContent className="flex flex-col items-center justify-center p-4 aspect-square">
                  <div className="relative">
                    <activity.icon className={cn("w-8 h-8 mb-2", isSelected ? 'text-primary' : 'text-muted-foreground')} />
                    {isSelected && (
                      <div className="absolute -top-1 -right-1 bg-primary text-primary-foreground rounded-full p-0.5">
                        <Check className="w-3 h-3" />
                      </div>
                    )}
                  </div>
                  <span className={cn("text-sm font-medium text-center", isSelected ? 'text-primary-foreground' : 'text-muted-foreground')}>{activity.name}</span>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </ScrollArea>

      <div className="flex justify-between items-center mt-auto">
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
