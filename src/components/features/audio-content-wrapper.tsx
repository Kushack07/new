'use client';

import { useState } from 'react';
import { AudioIntroPage } from './audio-intro-page';
import { EnhancedAudioPlayer } from './enhanced-audio-player';

export type AudioContentType = 'meditation' | 'affirmation' | 'story' | 'music';

export interface AudioContentWrapperProps {
  type: AudioContentType;
  title: string;
  description?: string;
  duration?: string;
  imageId?: string;
  audioUrl: string;
  onClose?: () => void;
}

export function AudioContentWrapper({
  type,
  title,
  description,
  duration,
  imageId,
  audioUrl,
  onClose,
}: AudioContentWrapperProps) {
  const [showPlayer, setShowPlayer] = useState(false);

  if (!showPlayer) {
    return (
      <AudioIntroPage
        type={type}
        title={title}
        description={description}
        duration={duration}
        imageId={imageId}
        onPlay={() => setShowPlayer(true)}
      />
    );
  }

  return (
    <EnhancedAudioPlayer
      audioUrl={audioUrl}
      title={title}
      onClose={onClose}
    />
  );
}

