/**
 * Utility functions for mood tracking
 */

export function getMoodEmoji(mood: string): string {
  const moodMap: Record<string, string> = {
    'Awesome': '😄',
    'Good': '😊',
    'Meh': '😐',
    'Bad': '😕',
    'Awful': '😩',
  };
  return moodMap[mood] || '😊';
}

export const MOOD_OPTIONS = [
  { name: 'Awful', emoji: '😩', value: 1 },
  { name: 'Bad', emoji: '😕', value: 2 },
  { name: 'Meh', emoji: '😐', value: 3 },
  { name: 'Good', emoji: '😊', value: 4 },
  { name: 'Awesome', emoji: '😄', value: 5 },
];

export function getMoodValue(mood: string): number {
  const moodOption = MOOD_OPTIONS.find(option => option.name === mood);
  return moodOption?.value || 3;
}

export function getMoodFromValue(value: number): string {
  const moodOption = MOOD_OPTIONS.find(option => option.value === value);
  return moodOption?.name || 'Meh';
}
