'use client';

import { useState, useEffect } from 'react';
import { useDatabase, useUser } from '@/firebase';
import { ref, get, set } from 'firebase/database';
import { X, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import Link from 'next/link';
import type { UserPreferences } from '@/lib/definitions';

interface Promotion {
  id: string;
  title: string;
  description: string;
  link: string;
  badge?: string;
}

export function WhatsNewBanner() {
  const { user } = useUser();
  const database = useDatabase();
  const [dismissedPromotions, setDismissedPromotions] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isVisible, setIsVisible] = useState(false);

  // Active promotions - in production, this would come from a CMS or admin panel
  const activePromotions: Promotion[] = [
    {
      id: 'mood-tracker-beta',
      title: 'Mood tracker Beta',
      description: 'Track your daily mood and discover patterns in your emotional well-being.',
      link: '/mood-tracker',
      badge: 'Beta',
    },
  ];

  useEffect(() => {
    if (!user || !database) {
      setIsLoading(false);
      return;
    }

    const preferencesRef = ref(database, `users/${user.uid}/preferences/main`);
    get(preferencesRef).then((snapshot) => {
      if (snapshot.exists()) {
        const preferences = snapshot.val() as UserPreferences;
        const dismissed = preferences.dismissedPromotions || [];
        setDismissedPromotions(dismissed);
        
        // Show banner if there are promotions that haven't been dismissed
        const visiblePromotion = activePromotions.find(
          (promo) => !dismissed.includes(promo.id)
        );
        setIsVisible(!!visiblePromotion);
      } else {
        setIsVisible(activePromotions.length > 0);
      }
      setIsLoading(false);
    }).catch(() => {
      setIsLoading(false);
      setIsVisible(false);
    });
  }, [user, database]);

  const handleDismiss = async (promoId: string) => {
    if (!user || !database) return;

    const newDismissed = [...dismissedPromotions, promoId];
    setDismissedPromotions(newDismissed);
    setIsVisible(false);

    try {
      const preferencesRef = ref(database, `users/${user.uid}/preferences/main`);
      const snapshot = await get(preferencesRef);
      const preferences = snapshot.exists() ? (snapshot.val() as UserPreferences) : {};
      
      await set(preferencesRef, {
        ...preferences,
        dismissedPromotions: newDismissed,
      });
    } catch (error) {
      console.error('Error saving dismissed promotions:', error);
    }
  };

  if (isLoading || !isVisible || activePromotions.length === 0) {
    return null;
  }

  const visiblePromotion = activePromotions.find(
    (promo) => !dismissedPromotions.includes(promo.id)
  );

  if (!visiblePromotion) {
    return null;
  }

  return (
    <Card className="bg-gradient-to-r from-primary/10 to-primary/5 border-primary/20 mb-6">
      <div className="p-4 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 flex-1">
          <div className="p-2 bg-primary/10 rounded-lg">
            <Sparkles className="w-5 h-5 text-primary" />
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1">
              <span className="font-semibold">What's new</span>
              {visiblePromotion.badge && (
                <span className="text-xs px-2 py-0.5 bg-primary text-primary-foreground rounded-full font-semibold">
                  {visiblePromotion.badge}
                </span>
              )}
            </div>
            <p className="text-sm text-muted-foreground">
              {visiblePromotion.description}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button asChild size="sm" variant="outline">
            <Link href={visiblePromotion.link}>Explore</Link>
          </Button>
          <button
            onClick={() => handleDismiss(visiblePromotion.id)}
            className="p-1 hover:bg-accent rounded-md transition-colors"
            aria-label="Dismiss"
          >
            <X className="w-4 h-4 text-muted-foreground" />
          </button>
        </div>
      </div>
    </Card>
  );
}

