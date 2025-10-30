'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { ConversationalAgent } from './conversational-agent';
import { MessageCircle, X } from 'lucide-react';
import { RaccuIconAnimated } from '../icons/misc';

export function FloatingRaccu() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>
        <Button
          className="fixed bottom-6 right-6 h-16 w-16 rounded-full shadow-lg z-50 flex items-center justify-center"
          aria-label="Open chat with Raccu"
        >
          {isOpen ? (
            <X className="h-8 w-8" />
          ) : (
            <RaccuIconAnimated className="h-12 w-12" />
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent
        side="top"
        align="end"
        className="w-screen max-w-md p-0 border-0 shadow-2xl rounded-xl mr-4 mb-2"
        onOpenAutoFocus={(e) => e.preventDefault()}
      >
        <div className="w-full h-full rounded-xl overflow-hidden">
          <ConversationalAgent />
        </div>
      </PopoverContent>
    </Popover>
  );
}
