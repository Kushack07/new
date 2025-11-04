'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Pencil } from 'lucide-react';
import { MoodNoteEditor } from './mood-note-editor';
import type { JournalEntryData } from '@/lib/definitions';

interface EditNoteButtonProps {
  entry: JournalEntryData & { id: string };
}

export function EditNoteButton({ entry }: EditNoteButtonProps) {
  const [isEditing, setIsEditing] = useState(false);

  if (!entry.reflectionText) {
    return null;
  }

  if (isEditing) {
    return (
      <MoodNoteEditor
        mood={entry.overallMood}
        date={entry.timestamp ? new Date(entry.timestamp) : new Date()}
        existingNote={entry.reflectionText}
        entryId={entry.id}
        onSave={() => setIsEditing(false)}
        onSkip={() => setIsEditing(false)}
      />
    );
  }

  return (
    <Button
      onClick={() => setIsEditing(true)}
      variant="outline"
      size="sm"
      className="gap-2"
    >
      <Pencil className="w-4 h-4" />
      Edit note
    </Button>
  );
}

