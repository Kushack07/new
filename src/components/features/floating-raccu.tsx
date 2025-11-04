'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { ConversationalAgent } from './conversational-agent';
import { EmotionMirrorCompact } from './emotion-mirror-compact';
import { MessageCircle, X } from 'lucide-react';
import { RaccuIconAnimated } from '../icons/misc';

export function FloatingRaccu() {
  const [isOpen, setIsOpen] = useState(false);
  const [showPulse, setShowPulse] = useState(true);

  // Hide pulse after first interaction
  const handleOpen = () => {
    setIsOpen(true);
    setShowPulse(false);
  };

  return (
    <>
      {/* Floating Button */}
      <div className="fixed bottom-6 right-6 z-[100]">
        <Button
          onClick={handleOpen}
          className={`h-16 w-16 rounded-full shadow-lg flex items-center justify-center hover:scale-110 transition-all duration-300 bg-gradient-to-br from-primary to-blue-600 hover:from-primary/90 hover:to-blue-600/90 ${
            showPulse ? 'animate-pulse' : ''
          }`}
          aria-label="Chat with Raccu - Your emotional support buddy"
        >
          <RaccuIconAnimated className="h-12 w-12 text-white" />
          
          {/* Notification badge */}
          {showPulse && (
            <div className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full flex items-center justify-center">
              <MessageCircle className="w-2.5 h-2.5 text-white" />
            </div>
          )}
        </Button>

        {/* Tooltip */}
        {showPulse && (
          <div className="absolute bottom-full right-0 mb-2 px-3 py-2 bg-black/80 text-white text-sm rounded-lg whitespace-nowrap animate-bounce">
            Chat with Raccu! 💙
            <div className="absolute top-full right-4 w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-black/80"></div>
          </div>
        )}
      </div>

      {/* Enhanced Chat Dialog */}
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="max-w-md md:max-w-4xl p-0 border-0 shadow-2xl rounded-xl max-h-[90vh] overflow-hidden bg-gradient-to-br from-blue-50/50 to-purple-50/50 dark:from-blue-950/20 dark:to-purple-950/20">
          <DialogTitle className="sr-only">Chat with Raccu - Your Emotional Support Buddy</DialogTitle>
          
          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b border-border/50 bg-white/50 dark:bg-black/20">
            <div className="flex items-center gap-3">
              <div className="relative">
                <RaccuIconAnimated className="w-8 h-8" />
                <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-green-500 rounded-full border-2 border-white"></div>
              </div>
              <div>
                <h3 className="font-semibold text-foreground">Raccu</h3>
                <p className="text-xs text-muted-foreground">Your emotional support buddy</p>
              </div>
            </div>
            <Button
              onClick={() => setIsOpen(false)}
              variant="ghost"
              size="sm"
              className="h-8 w-8 p-0 hover:bg-muted/50"
            >
              <X className="w-4 h-4" />
            </Button>
          </div>

          <div className="flex flex-col md:flex-row h-[600px] max-h-[80vh]">
            {/* Left Side - Emotion Mirror / Camera */}
            <div className="w-full md:w-80 border-b md:border-b-0 md:border-r border-border/30 bg-muted/10 flex-shrink-0 p-3 h-48 md:h-full">
              <EmotionMirrorCompact className="h-full" />
            </div>
            
            {/* Right Side - Chat Interface */}
            <div className="flex-1 min-w-0 min-h-0 overflow-hidden">
              <ConversationalAgent />
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
