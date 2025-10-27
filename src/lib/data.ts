import type { GuidedExercise, PersonalizedRecommendation } from '@/lib/definitions';
import { BrainCircuit, Wind, Fingerprint, Youtube, UserCheck } from 'lucide-react';

export const guidedExercises: GuidedExercise[] = [
  {
    id: 'breathing',
    title: 'Box Breathing',
    description: 'A simple technique to calm your nervous system and reduce stress.',
    Icon: Wind,
    imageId: 'breathing-exercise',
  },
  {
    id: 'grounding',
    title: '5-4-3-2-1 Grounding',
    description: 'Engage your senses to ground yourself in the present moment.',
    Icon: Fingerprint,
    imageId: 'grounding-exercise',
  },
  {
    id: 'mindfulness',
    title: 'Mindful Observation',
    description: 'Practice observing your thoughts and feelings without judgment.',
    Icon: BrainCircuit,
    imageId: 'mindfulness-exercise',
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

export const personalizedRecommendations: PersonalizedRecommendation[] = [
  {
    id: 'playlist-1',
    title: 'Calming Morning Meditation',
    description: 'A 10-minute guided meditation playlist to start your day with peace.',
    Icon: Youtube,
    link: 'https://www.youtube.com/results?search_query=10+minute+morning+meditation',
    reason: "Because you've mentioned feeling overwhelmed.",
  },
  {
    id: 'playlist-2',
    title: 'Focus & Concentration Music',
    description: 'Instrumental tracks to help you focus during work hours.',
    Icon: Youtube,
    link: 'https://www.youtube.com/results?search_query=focus+music',
    reason: 'To help with your work-related stress.',
  },
   {
    id: 'prompt-1',
    title: 'Journal Prompt: Small Victories',
    description: 'Reflect on three small things that went well today.',
    Icon: UserCheck,
    link: '#',
    reason: 'To build on the positive momentum from your recent entries.',
  },
];
