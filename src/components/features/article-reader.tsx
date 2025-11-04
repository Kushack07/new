'use client';

import { useState, useEffect } from 'react';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

interface Article {
  id: string;
  title: string;
  content: string;
  sources: string[];
  publishedAt?: string;
}

// Mock article data - in production, this would come from Firebase or CMS
const mockArticles: Record<string, Article> = {
  'blog-1': {
    id: 'blog-1',
    title: "The Art of Mindful Living: A Beginner's Guide",
    content: `# The Art of Mindful Living: A Beginner's Guide

Mindful living is about bringing your full attention to the present moment, accepting it without judgment. This practice can transform how you experience daily life.

## What is Mindfulness?

Mindfulness is the practice of intentionally focusing on the present moment while calmly acknowledging and accepting your feelings, thoughts, and bodily sensations. It's a therapeutic technique rooted in meditation.

## Getting Started

### 1. Start Small
Begin with just 5 minutes a day. Find a quiet space, sit comfortably, and focus on your breath.

### 2. Daily Mindfulness Moments
Incorporate mindfulness into routine activities:
- Notice the warmth of water while washing dishes
- Feel the texture of food as you eat
- Pay attention to your steps while walking

### 3. Body Scan Meditation
Lie down and slowly bring attention to each part of your body, from toes to head, noticing sensations without judgment.

## Benefits

Research shows mindfulness can:
- Reduce stress and anxiety
- Improve emotional regulation
- Enhance focus and concentration
- Promote better sleep
- Increase self-awareness

## Common Challenges

**Wandering Mind**: Your mind will wander—this is normal. Gently bring attention back without self-criticism.

**Finding Time**: Start with micro-moments throughout the day rather than long sessions.

**Expecting Results**: Mindfulness is a practice, not a destination. Benefits accumulate over time.`,
    sources: [
      'nimh.nih.gov',
      'apa.org',
      'mindful.org',
    ],
  },
  'blog-2': {
    id: 'blog-2',
    title: 'Unlocking Better Sleep: Tips for a Restful Night',
    content: `# Unlocking Better Sleep: Tips for a Restful Night

Quality sleep is essential for mental and physical health. Here's how to improve your sleep hygiene and wake up refreshed.

## The Importance of Sleep

Sleep affects your mood, cognitive function, immune system, and overall health. Most adults need 7-9 hours of quality sleep per night.

## Sleep Hygiene Tips

### 1. Maintain a Consistent Schedule
Go to bed and wake up at the same time every day, even on weekends. This regulates your circadian rhythm.

### 2. Create a Relaxing Bedtime Routine
- Dim lights an hour before bed
- Take a warm bath
- Read a book (avoid screens)
- Practice gentle stretches or meditation

### 3. Optimize Your Sleep Environment
- Keep room temperature cool (65-68°F)
- Use blackout curtains
- Reduce noise with earplugs or white noise
- Invest in a comfortable mattress and pillows

### 4. Limit Screen Time
Avoid screens at least one hour before bed. Blue light suppresses melatonin production.

### 5. Watch What You Eat and Drink
- Avoid large meals 2-3 hours before bed
- Limit caffeine after 2 PM
- Avoid alcohol close to bedtime
- Consider a light snack if hungry

## When to Seek Help

If sleep problems persist for more than a few weeks, consult a healthcare provider. Sleep disorders are treatable.`,
    sources: [
      'sleepfoundation.org',
      'nimh.nih.gov',
      'cdc.gov',
    ],
  },
  'blog-3': {
    id: 'blog-3',
    title: 'Navigating Stress: How to Find Calm in Chaos',
    content: `# Navigating Stress: How to Find Calm in Chaos

Stress is a natural response to challenges, but chronic stress can harm your mental and physical health. Learn strategies to manage stress effectively.

## Understanding Stress

Stress is your body's response to any demand or threat. Acute stress can be helpful, but chronic stress leads to health problems.

## Effective Stress Management Techniques

### 1. Breathing Exercises
Deep, diaphragmatic breathing activates your relaxation response:
- Inhale for 4 counts
- Hold for 4 counts
- Exhale for 6 counts
- Repeat 5-10 times

### 2. Physical Activity
Regular exercise reduces stress hormones and increases endorphins:
- 30 minutes of moderate exercise most days
- Walking, jogging, yoga, or dancing
- Even short bursts help

### 3. Time Management
- Prioritize tasks
- Break large projects into smaller steps
- Learn to say "no" to non-essential commitments
- Schedule regular breaks

### 4. Social Support
Connect with friends, family, or support groups. Sharing concerns reduces their impact.

### 5. Mindfulness and Meditation
Practice present-moment awareness to reduce worry about the future.

## Building Resilience

Resilience helps you bounce back from stress:
- Maintain a positive outlook
- Focus on what you can control
- Practice self-compassion
- Learn from challenges

## When to Get Professional Help

Seek help if stress:
- Interferes with daily life
- Causes physical symptoms
- Leads to unhealthy coping behaviors
- Results in persistent anxiety or depression`,
    sources: [
      'apa.org',
      'nimh.nih.gov',
      'mayoclinic.org',
    ],
  },
  'self-love-languages': {
    id: 'self-love-languages',
    title: '5 Types of Self-Love Language',
    content: `# Understanding Self-Love Languages

Self-love is essential for mental well-being, and understanding how you express and receive self-love can help you build a stronger relationship with yourself.

## 1. Words of Affirmation

Speaking kindly to yourself is crucial. Practice positive self-talk by acknowledging your strengths and accomplishments. Replace negative thoughts with affirmations like "I am capable" and "I deserve happiness."

## 2. Acts of Service

Taking care of yourself through practical actions shows self-love. This might include preparing nutritious meals, maintaining your living space, or prioritizing your health appointments.

## 3. Quality Time

Spending time alone, engaging in activities you enjoy, or practicing mindfulness are all forms of quality self-time. This helps you reconnect with your inner self.

## 4. Physical Touch

Self-soothing techniques like gentle self-massage, warm baths, or comforting hugs from yourself can be powerful expressions of self-love.

## 5. Gifts to Yourself

Giving yourself meaningful gifts—whether material items or experiences—can reinforce your worth and remind you that you deserve to be treated well.

Understanding your primary self-love language can help you develop a more compassionate relationship with yourself.`,
    sources: [
      'nimh.nih.gov',
      'apa.org',
      'psychologytoday.com',
    ],
  },
};

interface ArticleReaderProps {
  articleId: string;
}

export function ArticleReader({ articleId }: ArticleReaderProps) {
  const router = useRouter();
  const [article, setArticle] = useState<Article | null>(null);

  useEffect(() => {
    // In production, fetch from Firebase or CMS
    const foundArticle = mockArticles[articleId];
    setArticle(foundArticle || null);
  }, [articleId]);

  if (!article) {
    return (
      <main className="flex-1 p-4 md:p-6 lg:p-8">
        <div className="max-w-3xl mx-auto">
          <p>Article not found</p>
          <Button asChild variant="link" className="mt-4">
            <Link href="/explore">Back to Explore</Link>
          </Button>
        </div>
      </main>
    );
  }

  return (
    <main className="flex-1 p-4 md:p-6 lg:p-8 pb-24">
      <div className="max-w-3xl mx-auto space-y-6">
        <Button
          onClick={() => router.back()}
          variant="ghost"
          className="gap-2"
        >
          <ArrowLeft className="w-4 h-4" />
          Back
        </Button>

        <article className="space-y-6">
          <div>
            <h1 className="text-4xl font-bold mb-4">{article.title}</h1>
            {article.publishedAt && (
              <p className="text-sm text-muted-foreground">
                Published {new Date(article.publishedAt).toLocaleDateString()}
              </p>
            )}
          </div>

          <div className="prose prose-lg dark:prose-invert max-w-none">
            <div
              className="space-y-4 leading-relaxed"
              dangerouslySetInnerHTML={{
                __html: article.content
                  .split('\n\n')
                  .map((paragraph) => {
                    if (paragraph.startsWith('# ')) {
                      return `<h1 class="text-3xl font-bold mb-4">${paragraph.slice(2)}</h1>`;
                    }
                    if (paragraph.startsWith('## ')) {
                      return `<h2 class="text-2xl font-semibold mb-3 mt-6">${paragraph.slice(3)}</h2>`;
                    }
                    if (paragraph.startsWith('### ')) {
                      return `<h3 class="text-xl font-semibold mb-2 mt-4">${paragraph.slice(4)}</h3>`;
                    }
                    return `<p class="mb-4">${paragraph}</p>`;
                  })
                  .join(''),
              }}
            />
          </div>

          <Card className="mt-12">
            <CardContent className="p-6">
              <h3 className="text-xl font-semibold mb-4">SOURCES</h3>
              <ul className="space-y-2">
                {article.sources.map((source, index) => (
                  <li key={index}>
                    <a
                      href={`https://${source}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-primary hover:underline"
                    >
                      {source}
                    </a>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </article>
      </div>
    </main>
  );
}

