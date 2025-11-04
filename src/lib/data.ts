import type { GuidedExercise, VideoRecommendation, BlogPost, RaccoonEmotion, Meditation, MusicTrack, SleepStory, Soundscape, EmotionCategory, JournalActivity } from '@/lib/definitions';
import { BrainCircuit, Wind, Fingerprint, Heart, Hand, Lightbulb, Pizza, Dumbbell, User, Plane, GraduationCap, Film, Briefcase, Users, Anchor, Leaf } from 'lucide-react';
import { PlaceHolderImages } from './placeholder-images';
import { sanitizeVideoId } from './youtube-utils';

export const guidedExercises: GuidedExercise[] = [
  {
    id: 'breathing',
    title: 'Box Breathing',
    description: 'A simple technique to calm your nervous system and reduce stress.',
    Icon: Wind,
    imageId: 'breathing-exercise',
    videoId: 'tEmt1Znux58',
    steps: [
      'Find a comfortable seated position.',
      'Inhale slowly through your nose for a count of 4.',
      'Hold your breath for a count of 4.',
      'Exhale slowly through your mouth for a count of 4.',
      'Hold your breath again for a count of 4.',
      'Repeat the cycle for 2-3 minutes.'
    ]
  },
  {
    id: 'grounding',
    title: '5-4-3-2-1 Grounding',
    description: 'Engage your senses to ground yourself in the present moment.',
    Icon: Fingerprint,
    imageId: 'grounding-exercise',
    videoId: '30VMIEmA114',
    steps: [
      'Acknowledge 5 things you can see around you.',
      'Acknowledge 4 things you can touch around you.',
      'Acknowledge 3 things you can hear.',
      'Acknowledge 2 things you can smell.',
      'Acknowledge 1 thing you can taste.',
      'End with a deep breath.'
    ]
  },
  {
    id: 'mindfulness',
    title: 'Mindful Observation',
    description: 'Practice observing your thoughts and feelings without judgment.',
    Icon: BrainCircuit,
    imageId: 'mindfulness-exercise',
    videoId: 'ZToicYcHIOU',
    steps: [
      'Sit comfortably and close your eyes.',
      'Focus on your breath, noticing the sensation of each inhale and exhale.',
      'As thoughts arise, simply acknowledge them without judgment.',
      'Gently guide your focus back to your breath.',
      'Continue for 5 minutes, allowing thoughts to come and go like clouds in the sky.'
    ]
  },
];

export const allMeditations: Meditation[] = [
  { id: 'med-anxiety-1', title: 'Letting Go of Anxiety', duration: '10 min', category: 'Anxiety', videoId: sanitizeVideoId('6arfMc9Aj4k', 'meditation'), imageId: 'meditation-anxiety-1', description: 'A guided session to release anxious thoughts and find a sense of peace.' },
  { id: 'med-anxiety-2', title: 'Calm in the Storm', duration: '15 min', category: 'Anxiety', videoId: sanitizeVideoId('O-6f5wQXSu8', 'meditation'), imageId: 'meditation-anxiety-2', description: 'Navigate difficult emotions with this grounding meditation for stressful moments.' },
  { id: 'med-sleep-1', title: 'Deep Sleep Relaxation', duration: '20 min', category: 'Sleep', videoId: sanitizeVideoId('rO0MT1oPPK4', 'meditation'), imageId: 'meditation-sleep-1', description: 'A soothing meditation to help you relax your body and mind for a restful night.' },
  { id: 'med-sleep-2', title: 'Wind Down for Sleep', duration: '12 min', category: 'Sleep', videoId: sanitizeVideoId('WXBvOS_b8hs', 'meditation'), imageId: 'meditation-sleep-2', description: 'Prepare for sleep by letting go of the day with this gentle guided practice.' },
  { id: 'med-focus-1', title: 'Mindful Focus', duration: '5 min', category: 'Focus', videoId: sanitizeVideoId('ausxoXBrmWs', 'meditation'), imageId: 'meditation-focus-1', description: 'Sharpen your concentration and bring clarity to your mind with this short focus meditation.' },
  { id: 'med-focus-2', title: 'Clarity and Intention', duration: '15 min', category: 'Focus', videoId: sanitizeVideoId('ZToicYcHIOU', 'meditation'), imageId: 'meditation-focus-2', description: 'Set a clear intention for your day and cultivate a focused mindset.' },
];

export const musicTracks: MusicTrack[] = [
    { id: 'music-1', title: 'Peaceful Piano', artist: 'SentiHeal Studios', imageId: 'music-piano', videoId: sanitizeVideoId('XULUBg_ZCkM', 'music') },
    { id: 'music-2', title: 'Ambient Flow', artist: 'SentiHeal Studios', imageId: 'music-ambient', videoId: sanitizeVideoId('cali_Kp4z4U', 'music') },
    { id: 'music-3', title: 'Lo-fi Focus Beats', artist: 'SentiHeal Studios', imageId: 'music-lofi', videoId: sanitizeVideoId('5qap5aO4i9A', 'music') },
];

export const sleepStories: SleepStory[] = [
    { id: 'sleep-1', title: 'The Whispering Woods', narrator: 'Eva Green', duration: '25 min', imageId: 'sleep-story-woods' },
    { id: 'sleep-2', title: 'Starlight Voyage', narrator: 'Alan Watts', duration: '30 min', imageId: 'sleep-story-stars' },
];

export const soundscapes: Soundscape[] = [
    { 
        id: 'scape-1', 
        title: 'Gentle Rain', 
        imageId: 'soundscape-rain', 
        audioUrl: 'https://www.soundjay.com/misc/sounds/rain-01.wav',
        youtubeId: 'q76bMs-NwRk',
        fallbackUrl: 'https://www.soundjay.com/misc/sounds/rain-02.wav',
        description: 'Soothing rain sounds for relaxation and focus',
        category: 'nature'
    },
    { 
        id: 'scape-2', 
        title: 'Forest Night', 
        imageId: 'soundscape-forest', 
        audioUrl: 'https://www.soundjay.com/nature/sounds/forest-01.wav',
        youtubeId: 'xNN7iTA57jM',
        fallbackUrl: 'https://www.soundjay.com/nature/sounds/forest-02.wav',
        description: 'Peaceful forest ambience with gentle night sounds',
        category: 'nature'
    },
    { 
        id: 'scape-3', 
        title: 'Ocean Waves', 
        imageId: 'soundscape-ocean', 
        audioUrl: 'https://www.soundjay.com/nature/sounds/ocean-01.wav',
        youtubeId: 'bn9F19Hi1Lk',
        fallbackUrl: 'https://www.soundjay.com/nature/sounds/ocean-02.wav',
        description: 'Calming ocean waves for deep relaxation',
        category: 'nature'
    },
    { 
        id: 'scape-4', 
        title: 'Cozy Fireplace', 
        imageId: 'soundscape-fire', 
        audioUrl: 'https://www.soundjay.com/misc/sounds/fire-01.wav',
        youtubeId: 'g6Ye4xwXyAw',
        fallbackUrl: 'https://www.soundjay.com/misc/sounds/fire-02.wav',
        description: 'Warm crackling fireplace sounds for comfort and grounding',
        category: 'comfort'
    },
];

export const mockWeeklySentiment = [
  { day: 'Mon', sentiment: 0.3 },
  { day: 'Tue', sentiment: -0.5 },
  { day: 'Wed', sentiment: 0.8 },
  { day: 'Thu', sentiment: 0.1 },
  { day: 'Fri', sentiment: -0.2 },
  { day: 'Sat', sentiment: 0.6 },
  { day: 'Sun', sentiment: 0.7 },
];

export const mockPastWeekEntries = `
Day 1: Feeling really overwhelmed with work. The deadlines are piling up and I don't know where to start. It's causing a lot of anxiety.
Day 2: Had a slightly better day. Managed to complete one major task, which felt like a small victory. Still feeling the pressure though.
Day 3: Today was tough. A meeting didn't go as planned and I felt criticized. It brought my mood down and I've been feeling sad since.
Day 4: I tried one of the breathing exercises today. It helped me calm down during a moment of panic. I'm feeling a bit more in control.
Day 5: TGIF. I'm exhausted but glad the week is almost over. I feel a sense of relief, but also drained.
Day 6: Spent the day resting and watching movies. It was good to disconnect. Feeling peaceful.
Day 7: Feeling optimistic about the week ahead. Ready to tackle my challenges with a clearer mind. I feel hopeful.
`;

export const allRecommendations: VideoRecommendation[] = [
  {
    id: 'video-1',
    title: 'A 10-Minute Meditation for Stress',
    description: 'A guided meditation to help you find calm and clarity.',
    link: 'https://www.youtube.com/watch?v=z6X5oEIg6Ak',
    reason: 'Since you mentioned feeling overwhelmed, this short meditation could help.',
    videoId: sanitizeVideoId('z6X5oEIg6Ak', 'recommendation'),
    tags: ['stress', 'anxiety', 'overwhelmed', 'meditation'],
  },
  {
    id: 'video-7',
    title: 'Building Resilience: A Key to Mental Strength',
    description: 'Learn practical strategies to bounce back from adversity.',
    link: 'https://www.youtube.com/watch?v=dS05MCh14Vk',
    reason: 'To help you build strength for when things feel tough.',
    videoId: sanitizeVideoId('dS05MCh14Vk', 'recommendation'),
    tags: ['sadness', 'criticism', 'resilience', 'strength'],
  },
   {
    id: 'video-3',
    title: 'The Power of a Growth Mindset',
    description: 'Discover how changing your mindset can help you face challenges with optimism.',
    link: 'https://www.youtube.com/watch?v=75GFzikmRY0',
    reason: 'To build on your recent feelings of hope and optimism for the future.',
    videoId: sanitizeVideoId('75GFzikmRY0', 'recommendation'),
    tags: ['optimism', 'hope', 'growth mindset', 'motivation'],
  },
  {
    id: 'video-4',
    title: 'Why You Should Practice Emotional First Aid',
    description: 'Psychologist Guy Winch on the importance of emotional hygiene.',
    link: 'https://www.youtube.com/watch?v=gIOf3MZuL0U',
    reason: 'To learn how to manage and treat psychological injuries.',
    videoId: sanitizeVideoId('gIOf3MZuL0U', 'recommendation'),
    tags: ['resilience', 'mental health', 'psychology'],
  },
  {
    id: 'video-5',
    title: 'A Guided Meditation on Self-Love',
    description: 'A short, guided meditation to cultivate self-love and acceptance.',
    link: 'https://www.youtube.com/watch?v=Te8DnpcA4-A',
    reason: 'To help you cultivate a sense of self-worth and inner peace.',
    videoId: sanitizeVideoId('Te8DnpcA4-A', 'recommendation'),
    tags: ['self-love', 'sadness', 'anxiety', 'meditation'],
  },
  {
    id: 'video-6',
    title: 'How to Overcome Overthinking',
    description: 'A video explaining the cycle of overthinking and how to break it.',
    link: 'https://www.youtube.com/watch?v=-GXfLY4-d8w',
    reason: 'To help you break free from rumination and find mental clarity.',
    videoId: sanitizeVideoId('-GXfLY4-d8w', 'recommendation'),
    tags: ['anxiety', 'overwhelmed', 'stress', 'overthinking'],
  },
];

export const blogPosts: BlogPost[] = [
  {
    id: 'blog-1',
    category: 'Mindfulness',
    title: 'The Art of Mindful Living: A Beginner’s Guide',
    description: 'Discover how to bring mindfulness into your daily life, reducing stress and increasing your sense of presence.',
    imageId: 'blog-mindfulness',
    link: '#',
  },
  {
    id: 'blog-2',
    category: 'Sleep',
    title: 'Unlocking Better Sleep: Tips for a Restful Night',
    description: 'Struggling with sleep? Explore proven techniques to improve your sleep hygiene and wake up refreshed.',
    imageId: 'blog-sleep',
    link: '#',
  },
  {
    id: 'blog-3',
    category: 'Stress',
    title: 'Navigating Stress: How to Find Calm in Chaos',
    description: 'Learn practical strategies to manage stress, build resilience, and maintain balance in a fast-paced world.',
    imageId: 'blog-stress',
    link: '#',
  },
];


const findImage = (id: string) => {
  const image = PlaceHolderImages.find(p => p.id === id);
  if (!image) throw new Error(`Placeholder image with id "${id}" not found.`);
  return image.imageUrl;
};

export const raccoonEmotions: RaccoonEmotion[] = [
  {
    name: 'Happy',
    imagePath: findImage('raccu-happy'),
    backgroundColor: '#FBBF24', // amber-400
  },
  {
    name: 'Sad',
    imagePath: findImage('raccu-sad'),
    backgroundColor: '#60A5FA', // blue-400
  },
  {
    name: 'Worried',
    imagePath: findImage('raccu-worried'),
    backgroundColor: '#A78BFA', // violet-400
  },
  {
    name: 'Neutral',
    imagePath: findImage('raccu-neutral'),
    backgroundColor: '#A1A1AA', // zinc-400
  },
];

export const emotionCategories: EmotionCategory[] = [
    {
        name: 'Positive',
        color: 'lightgreen',
        emotions: ['Joy', 'Hope', 'Gratitude', 'Confidence', 'Love', 'Excitement', 'Pride', 'Contentment']
    },
    {
        name: 'Neutral',
        color: 'lightorange',
        emotions: ['Optimism', 'Surprise', 'Curiosity', 'Anticipation']
    },
    {
        name: 'Negative',
        color: 'lightred',
        emotions: ['Rage', 'Fear', 'Anger', 'Disgust', 'Sadness', 'Anxiety', 'Shame', 'Guilt', 'Loneliness', 'Jealousy']
    }
];

export const journalActivities: JournalActivity[] = [
  { name: 'Sleep', icon: Dumbbell },
  { name: 'Work', icon: Briefcase },
  { name: 'Family', icon: Users },
  { name: 'Friends', icon: User },
  { name: 'Dating', icon: Heart },
  { name: 'Travel', icon: Plane },
  { name: 'Learning', icon: GraduationCap },
  { name: 'Movies', icon: Film },
  { name: 'Sport', icon: Dumbbell },
  { name: 'Food', icon: Pizza },
  { name: 'Hobby', icon: Lightbulb },
  { name: 'Chores', icon: Hand },
  { name: 'Health', icon: Heart },
  { name: 'Spirituality', icon: Anchor },
  { name: 'Nature', icon: Leaf },
];
