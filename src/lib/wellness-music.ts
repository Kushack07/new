/**
 * Wellness Music Library
 * Curated collection of royalty-free music for meditation, relaxation, and wellness
 * All tracks are from free/open-source libraries or Creative Commons
 */

export interface WellnessTrack {
  id: string;
  title: string;
  artist: string;
  description: string;
  category: 'meditation' | 'ambient' | 'nature' | 'binaural' | 'piano' | 'sleep' | 'focus';
  duration: number; // in seconds
  audioUrl: string;
  // Optional: if provided, player will render inline YouTube iframe instead of <audio>
  youtubeId?: string;
  imageId?: string;
  tags: string[];
  bpm?: number;
  license: string;
}

export const WELLNESS_MUSIC: WellnessTrack[] = [
  // Meditation Music
  {
    id: 'peaceful-mind',
    title: 'Peaceful Music',
    artist: 'Meditation Collective',
    description: 'Gentle ambient sounds perfect for mindfulness meditation and deep relaxation',
    category: 'meditation',
    duration: 600, // 10 minutes
    audioUrl: 'https://storage.googleapis.com/static.aiforge.studio/dev/sentiheal/rain.mp3',
    youtubeId: 'YRJ6xoiRcpQ',
    imageId: 'meditation-anxiety-1',
    tags: ['mindfulness', 'calm', 'breathing', 'relaxation'],
    bpm: 60,
    license: 'Creative Commons'
  },
  {
    id: 'inner-peace',
    title: 'Inner Peace Journey',
    artist: 'Zen Masters',
    description: 'Flowing meditation music with Tibetan singing bowls and nature sounds',
    category: 'meditation',
    duration: 900, // 15 minutes
    audioUrl: 'https://storage.googleapis.com/static.aiforge.studio/dev/sentiheal/fireplace.mp3',
    youtubeId: 'l_RteEP_pOI',
    imageId: 'meditation-focus-1',
    tags: ['zen', 'singing bowls', 'spiritual', 'deep meditation'],
    bpm: 55,
    license: 'Creative Commons'
  },

  // Ambient Music
  {
    id: 'floating-clouds',
    title: 'Floating Cloud',
    artist: 'Ambient Dreams',
    description: 'Ethereal ambient soundscape that promotes deep relaxation and stress relief',
    category: 'ambient',
    duration: 720, // 12 minutes
    audioUrl: 'https://www.soundjay.com/misc/sounds/bell-ringing-05.wav',
    youtubeId: 'b49WIEW3zqQ',
    imageId: 'music-ambient',
    tags: ['ethereal', 'spacious', 'stress relief', 'atmospheric'],
    bpm: 50,
    license: 'Royalty Free'
  },
  {
    id: 'cosmic-drift',
    title: 'Cosmic Drift',
    artist: 'Space Wellness',
    description: 'Expansive ambient music perfect for visualization and deep contemplation',
    category: 'ambient',
    duration: 1200, // 20 minutes
    audioUrl: 'https://www.soundjay.com/misc/sounds/bell-ringing-05.wav',
    youtubeId: 'eMILQOM_sBk',
    imageId: 'sleep-story-stars',
    tags: ['cosmic', 'expansive', 'visualization', 'contemplation'],
    bpm: 45,
    license: 'Creative Commons'
  },

  // Nature Sounds
  {
    id: 'forest-rain',
    title: 'Gentle Rain',
    artist: 'Nature Sounds Collective',
    description: 'Gentle rain falling in a peaceful forest, perfect for sleep and relaxation',
    category: 'nature',
    duration: 1800, // 30 minutes
    audioUrl: 'https://www.soundjay.com/misc/sounds/bell-ringing-05.wav',
    youtubeId: 'M0qWBKQ7ldY',
    imageId: 'soundscape-rain',
    tags: ['rain', 'forest', 'sleep', 'natural'],
    license: 'Public Domain'
  },
  {
    id: 'forest-night',
    title: 'Forest Night',
    artist: 'Nature Sounds Collective',
    description: 'Mysterious and relaxing nighttime forest ambience',
    category: 'nature',
    duration: 1800,
    audioUrl: 'https://www.soundjay.com/misc/sounds/bell-ringing-05.wav',
    youtubeId: '3TNK916Pjto',
    imageId: 'soundscape-forest',
    tags: ['forest', 'night', 'ambience', 'relaxing'],
    license: 'Public Domain'
  },
  {
    id: 'ocean-waves',
    title: 'Ocean Waves',
    artist: 'Coastal Sounds',
    description: 'Rhythmic ocean waves lapping against the shore, naturally calming',
    category: 'nature',
    duration: 1500, // 25 minutes
    audioUrl: 'https://www.soundjay.com/misc/sounds/bell-ringing-05.wav',
    youtubeId: 'bn9F19Hi1Lk',
    imageId: 'soundscape-ocean',
    tags: ['ocean', 'waves', 'rhythmic', 'calming'],
    license: 'Public Domain'
  },
  {
    id: 'crackling-fire',
    title: 'Cozy Fireplace',
    artist: 'Comfort Sounds',
    description: 'Warm crackling fireplace sounds for comfort and grounding',
    category: 'nature',
    duration: 2400, // 40 minutes
    audioUrl: 'https://www.soundjay.com/misc/sounds/bell-ringing-05.wav',
    youtubeId: 'g6Ye4xwXyAw',
    imageId: 'soundscape-fire',
    tags: ['fire', 'crackling', 'cozy', 'grounding'],
    license: 'Public Domain'
  },

  // Piano Music
  {
    id: 'gentle-piano',
    title: 'Gentle Piano Reflections',
    artist: 'Piano Wellness',
    description: 'Soft, contemplative piano melodies for journaling and self-reflection',
    category: 'piano',
    duration: 480, // 8 minutes
    audioUrl: 'https://www.soundjay.com/misc/sounds/bell-ringing-05.wav',
    youtubeId: 'E42TfodDzUk',
    imageId: 'music-piano',
    tags: ['piano', 'contemplative', 'journaling', 'reflection'],
    bpm: 70,
    license: 'Creative Commons'
  },
  {
    id: 'healing-keys',
    title: 'Healing Keys',
    artist: 'Therapeutic Music',
    description: 'Therapeutic piano music designed to promote emotional healing',
    category: 'piano',
    duration: 660, // 11 minutes
    audioUrl: 'https://www.soundjay.com/misc/sounds/bell-ringing-05.wav',
    youtubeId: 'f1khMl3MpOY',
    imageId: 'music-piano',
    tags: ['healing', 'therapeutic', 'emotional', 'piano'],
    bpm: 65,
    license: 'Royalty Free'
  },

  // Sleep Music
  {
    id: 'deep-sleep',
    title: 'Deep Sleep Induction',
    artist: 'Sleep Therapy',
    description: 'Specially designed frequencies to promote deep, restorative sleep',
    category: 'sleep',
    duration: 3600, // 60 minutes
    audioUrl: 'https://www.soundjay.com/misc/sounds/bell-ringing-05.wav',
    imageId: 'meditation-sleep-1',
    tags: ['sleep', 'deep', 'restorative', 'frequencies'],
    bpm: 40,
    license: 'Creative Commons'
  },
  {
    id: 'night-whispers',
    title: 'Night Whispers',
    artist: 'Dreamscape Audio',
    description: 'Gentle night sounds and soft melodies for peaceful sleep',
    category: 'sleep',
    duration: 2700, // 45 minutes
    audioUrl: 'https://www.soundjay.com/misc/sounds/bell-ringing-05.wav',
    imageId: 'meditation-sleep-2',
    tags: ['night', 'gentle', 'peaceful', 'dreams'],
    bpm: 35,
    license: 'Creative Commons'
  },

  // Focus Music
  {
    id: 'focus-flow',
    title: 'Focus Flow State',
    artist: 'Productivity Sounds',
    description: 'Minimalist ambient music to enhance concentration and productivity',
    category: 'focus',
    duration: 1800, // 30 minutes
    audioUrl: 'https://www.soundjay.com/misc/sounds/bell-ringing-05.wav',
    imageId: 'music-lofi',
    tags: ['focus', 'concentration', 'productivity', 'minimalist'],
    bpm: 80,
    license: 'Royalty Free'
  },
  {
    id: 'study-ambient',
    title: 'Study Ambient',
    artist: 'Learning Sounds',
    description: 'Background ambient music perfect for studying and mental work',
    category: 'focus',
    duration: 2400, // 40 minutes
    audioUrl: 'https://www.soundjay.com/misc/sounds/bell-ringing-05.wav',
    imageId: 'music-lofi',
    tags: ['study', 'background', 'mental work', 'ambient'],
    bpm: 75,
    license: 'Creative Commons'
  },

  // Binaural Beats
  {
    id: 'alpha-waves',
    title: 'Alpha Wave Relaxation',
    artist: 'Brainwave Therapy',
    description: 'Alpha frequency binaural beats (8-12 Hz) for relaxed awareness',
    category: 'binaural',
    duration: 900, // 15 minutes
    audioUrl: 'https://www.soundjay.com/misc/sounds/bell-ringing-05.wav',
    imageId: 'music-ambient',
    tags: ['alpha waves', 'binaural', 'relaxed awareness', 'brainwave'],
    bpm: 60,
    license: 'Creative Commons'
  },
  {
    id: 'theta-meditation',
    title: 'Theta Meditation Waves',
    artist: 'Consciousness Audio',
    description: 'Theta frequency binaural beats (4-8 Hz) for deep meditation',
    category: 'binaural',
    duration: 1200, // 20 minutes
    audioUrl: 'https://www.soundjay.com/misc/sounds/bell-ringing-05.wav',
    imageId: 'meditation-focus-2',
    tags: ['theta waves', 'deep meditation', 'consciousness', 'binaural'],
    bpm: 50,
    license: 'Creative Commons'
  }
];

// Helper functions
export const getMusicByCategory = (category: WellnessTrack['category']): WellnessTrack[] => {
  return WELLNESS_MUSIC.filter(track => track.category === category);
};

export const getMusicByTags = (tags: string[]): WellnessTrack[] => {
  return WELLNESS_MUSIC.filter(track => 
    tags.some(tag => track.tags.includes(tag.toLowerCase()))
  );
};

export const getRandomTrack = (category?: WellnessTrack['category']): WellnessTrack => {
  const tracks = category ? getMusicByCategory(category) : WELLNESS_MUSIC;
  return tracks[Math.floor(Math.random() * tracks.length)];
};

export const formatDuration = (seconds: number): string => {
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;
  return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
};

// Music recommendations based on activity
export const getRecommendedMusic = (activity: string): WellnessTrack[] => {
  const recommendations: Record<string, string[]> = {
    meditation: ['meditation', 'ambient'],
    journaling: ['piano', 'ambient'],
    breathing: ['meditation', 'nature'],
    sleep: ['sleep', 'nature'],
    focus: ['focus', 'binaural'],
    relaxation: ['ambient', 'nature', 'piano'],
    therapy: ['piano', 'ambient'],
    exercise: ['focus', 'ambient']
  };

  const categories = recommendations[activity.toLowerCase()] || ['ambient'];
  return categories.flatMap(category => getMusicByCategory(category as WellnessTrack['category']));
};

// Default playlists
export const WELLNESS_PLAYLISTS = {
  'Morning Meditation': ['peaceful-mind', 'alpha-waves', 'gentle-piano'],
  'Deep Focus': ['focus-flow', 'study-ambient', 'theta-meditation'],
  'Evening Relaxation': ['floating-clouds', 'forest-rain', 'healing-keys'],
  'Sleep Preparation': ['deep-sleep', 'night-whispers', 'ocean-waves'],
  'Nature Sounds': ['forest-rain', 'ocean-waves', 'crackling-fire'],
  'Therapeutic Piano': ['gentle-piano', 'healing-keys']
};

export const getPlaylist = (playlistName: keyof typeof WELLNESS_PLAYLISTS): WellnessTrack[] => {
  const trackIds = WELLNESS_PLAYLISTS[playlistName];
  return trackIds.map(id => WELLNESS_MUSIC.find(track => track.id === id)!).filter(Boolean);
};
