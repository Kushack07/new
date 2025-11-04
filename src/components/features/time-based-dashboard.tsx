'use client';

import { useState } from 'react';
import { TimeBasedSection, getCurrentTimeOfDay, type TimeOfDay } from './time-based-section';
import { ContentCard, ContentCardType } from './content-card';
import { MoodTrackerCard } from './mood-tracker-card';
import { Button } from '@/components/ui/button';
import { ChevronDown, ChevronUp, Clock, Sunrise, Sun, Moon, Star } from 'lucide-react';
import { allMeditations } from '@/lib/data';
import { breathingExercises } from '@/lib/breath-data';

export function TimeBasedDashboard() {
  const currentTime = getCurrentTimeOfDay();
  const [expandedSections, setExpandedSections] = useState<Set<TimeOfDay>>(new Set([currentTime]));

  const toggleSection = (timeOfDay: TimeOfDay) => {
    const newExpanded = new Set(expandedSections);
    if (newExpanded.has(timeOfDay)) {
      newExpanded.delete(timeOfDay);
    } else {
      newExpanded.add(timeOfDay);
    }
    setExpandedSections(newExpanded);
  };

  // Enhanced content mapping based on time of day
  const morningContent: Array<{ type: ContentCardType; title: string; duration?: string; href: string; description?: string; imageId?: string; youtubeId?: string }> = [
    {
      type: 'breath',
      title: 'Morning Energy Boost',
      duration: '3 min',
      href: '/breath',
      description: 'Energizing breath work to start your day',
      imageId: 'breathing-exercise',
      youtubeId: 'ZToicYcHIOU', // Morning breathing exercise
    },
    {
      type: 'meditation',
      title: 'Daily Intention Setting',
      duration: '8 min',
      href: '/explore',
      description: 'Set positive intentions and goals for your day',
      imageId: 'meditation-focus-1',
      youtubeId: 'jPpUNAFHgxM', // Morning intention meditation
    },
    {
      type: 'article',
      title: 'Morning Mindfulness Routine',
      duration: '4 min',
      href: '/content/articles/morning-routine',
      description: 'Build a mindful morning routine that sets you up for success',
      imageId: 'blog-mindfulness',
      youtubeId: 'O-6f5wQXSu8', // Morning mindfulness routine
    },
    {
      type: 'meditation',
      title: 'Gratitude Practice',
      duration: '5 min',
      href: '/explore',
      description: 'Start with appreciation and positive energy',
      imageId: 'meditation-focus-2',
      youtubeId: 'nOJTbWC-ULc', // Gratitude meditation
    },
  ];

  const dayContent: Array<{ type: ContentCardType; title: string; duration?: string; href: string; description?: string; imageId?: string; youtubeId?: string }> = [
    {
      type: 'breath',
      title: 'Midday Reset',
      duration: '2 min',
      href: '/breath',
      description: 'Quick stress relief for busy afternoons',
      imageId: 'breathing-exercise',
      youtubeId: 'tybOi4hjZFQ', // Quick stress relief breathing
    },
    {
      type: 'meditation',
      title: 'Focus & Productivity',
      duration: '10 min',
      href: '/explore',
      description: 'Sharpen your concentration for peak performance',
      imageId: 'meditation-focus-1',
      youtubeId: 'ZB-f4JTAaE4', // Focus meditation
    },
    {
      type: 'article',
      title: 'Managing Work Stress',
      duration: '3 min',
      href: '/content/articles/work-stress',
      description: 'Practical tips for staying calm during busy days',
      imageId: 'blog-mindfulness',
      youtubeId: 'YRPh_GaiL8s', // Work stress management
    },
    {
      type: 'breath',
      title: 'Energy Recharge',
      duration: '4 min',
      href: '/breath',
      description: 'Combat afternoon fatigue naturally',
      imageId: 'breathing-exercise',
      youtubeId: 'aXItOY0sLRY', // Energy breathing exercise
    },
  ];

  const eveningContent: Array<{ type: ContentCardType; title: string; duration?: string; href: string; description?: string; imageId?: string; isLocked?: boolean; youtubeId?: string }> = [
    {
      type: 'meditation',
      title: 'Evening Wind Down',
      duration: '12 min',
      href: '/explore',
      description: 'Release the day and prepare for rest',
      imageId: 'meditation-sleep-1',
      youtubeId: 'aEqlQvczMJQ', // Evening meditation
    },
    {
      type: 'sleep-story',
      title: 'Peaceful Forest Journey',
      duration: '20 min',
      href: '/explore',
      description: 'Drift off to a calming bedtime story',
      imageId: 'sleep-story-woods',
      youtubeId: 'UfcAVejslrU', // Forest sleep story
    },
    {
      type: 'sleep-sound',
      title: 'Rain & Thunder',
      duration: '∞',
      href: '/explore',
      description: 'Soothing sounds for deep sleep',
      imageId: 'soundscape-rain',
      youtubeId: 'mPZkdNFkNps', // Rain and thunder sounds
    },
    {
      type: 'breath',
      title: 'Sleep Preparation',
      duration: '6 min',
      href: '/breath',
      description: 'Calming breathwork for better sleep',
      imageId: 'breathing-exercise',
      youtubeId: '1Dv-ldGLnIY', // Sleep breathing exercise
    },
    {
      type: 'meditation',
      title: 'Body Scan Relaxation',
      duration: '15 min',
      href: '/explore',
      description: 'Progressive relaxation for deep rest',
      imageId: 'meditation-sleep-1',
      youtubeId: 'ihO02wUzgkc', // Body scan meditation
    },
  ];

  const nightContent: Array<{ type: ContentCardType; title: string; duration?: string; href: string; description?: string; imageId?: string }> = [
    {
      type: 'sleep-sound',
      title: 'Deep Sleep Sounds',
      duration: '∞',
      href: '/explore',
      description: 'Ambient sounds for uninterrupted sleep',
      imageId: 'soundscape-rain',
    },
    {
      type: 'meditation',
      title: 'Insomnia Relief',
      duration: '25 min',
      href: '/explore',
      description: 'Gentle guidance back to sleep',
      imageId: 'meditation-sleep-1',
    },
    {
      type: 'sleep-story',
      title: 'Midnight Tales',
      duration: '30 min',
      href: '/explore',
      description: 'Soothing stories for late-night rest',
      imageId: 'sleep-story-woods',
    },
  ];

  const getTimeIcon = (timeOfDay: TimeOfDay) => {
    switch (timeOfDay) {
      case 'morning': return <Sunrise className="w-5 h-5" />;
      case 'day': return <Sun className="w-5 h-5" />;
      case 'evening': return <Moon className="w-5 h-5" />;
      default: return <Star className="w-5 h-5" />;
    }
  };

  const getTimeLabel = (timeOfDay: TimeOfDay) => {
    const now = new Date();
    const hour = now.getHours();
    
    switch (timeOfDay) {
      case 'morning':
        return currentTime === 'morning' ? 'Good Morning' : 'Tomorrow Morning';
      case 'day':
        return currentTime === 'day' ? 'This Afternoon' : 
               currentTime === 'morning' ? 'Later Today' : 'Tomorrow Afternoon';
      case 'evening':
        return currentTime === 'evening' ? 'This Evening' :
               currentTime === 'morning' || currentTime === 'day' ? 'Tonight' : 'Tomorrow Evening';
      default:
        return timeOfDay;
    }
  };

  const getContentForTime = (timeOfDay: TimeOfDay) => {
    switch (timeOfDay) {
      case 'morning': return morningContent;
      case 'day': return dayContent;
      case 'evening': return eveningContent;
      default: return [];
    }
  };

  const timeOrder: TimeOfDay[] = ['morning', 'day', 'evening'];

  return (
    <div className="space-y-6">
      {/* Mood Tracker Card - Always visible */}
      <MoodTrackerCard />

      {/* Smart Time-based sections */}
      {timeOrder.map((timeOfDay) => {
        const isCurrentTime = timeOfDay === currentTime;
        const isExpanded = expandedSections.has(timeOfDay);
        const content = getContentForTime(timeOfDay);
        
        return (
          <div key={timeOfDay} className={`transition-all duration-300 ${isCurrentTime ? 'ring-2 ring-primary/20' : ''}`}>
            <TimeBasedSection 
              timeOfDay={timeOfDay}
              isActive={isCurrentTime}
              onToggle={() => toggleSection(timeOfDay)}
              isExpanded={isExpanded}
            >
              {isExpanded ? (
                <div className="space-y-4">
                  {/* Time-specific greeting */}
                  <div className="flex items-center gap-3 mb-4 p-3 bg-muted/30 rounded-lg">
                    {getTimeIcon(timeOfDay)}
                    <div>
                      <h3 className="font-semibold text-foreground">
                        {getTimeLabel(timeOfDay)}
                      </h3>
                      <p className="text-sm text-muted-foreground">
                        {timeOfDay === 'morning' && 'Start your day with intention and energy'}
                        {timeOfDay === 'day' && 'Stay focused and balanced throughout your day'}
                        {timeOfDay === 'evening' && 'Wind down and prepare for restful sleep'}
                      </p>
                    </div>
                    {isCurrentTime && (
                      <div className="ml-auto">
                        <div className="flex items-center gap-1 text-xs text-primary font-medium bg-primary/10 px-2 py-1 rounded-full">
                          <Clock className="w-3 h-3" />
                          Now
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Content grid */}
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {content.map((item, index) => (
                      <ContentCard key={`${timeOfDay}-${index}`} {...item} />
                    ))}
                  </div>
                </div>
              ) : (
                <div className="text-center py-6">
                  <div className="flex flex-col items-center gap-2 text-muted-foreground">
                    {getTimeIcon(timeOfDay)}
                    <p className="text-sm">
                      {content.length} activities for {getTimeLabel(timeOfDay).toLowerCase()}
                    </p>
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      onClick={() => toggleSection(timeOfDay)}
                      className="text-xs"
                    >
                      View {timeOfDay} content
                      <ChevronDown className="w-3 h-3 ml-1" />
                    </Button>
                  </div>
                </div>
              )}
            </TimeBasedSection>
          </div>
        );
      })}
    </div>
  );
}

