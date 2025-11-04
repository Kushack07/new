'use client';

import { useState, useEffect } from 'react';
import { Bell } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface Notification {
  id: string;
  message: string;
  actionUrl?: string;
  actionLabel?: string;
}

export function NotificationBar() {
  const [notification, setNotification] = useState<Notification | null>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    // In production, this would fetch from Firebase or your notification service
    // For now, using a mock notification matching the video prototype
    const mockNotification: Notification = {
      id: 'welcome-1',
      message: 'Welcome aboard!',
      actionUrl: undefined,
      actionLabel: undefined,
    };

    // Check if notification has been shown before
    const hasSeen = localStorage.getItem(`notification-${mockNotification.id}`);
    if (!hasSeen) {
      setNotification(mockNotification);
      setIsVisible(true);
    }
  }, []);

  const handleDismiss = () => {
    if (notification) {
      localStorage.setItem(`notification-${notification.id}`, 'true');
      setIsVisible(false);
    }
  };

  const handleAction = () => {
    if (notification?.actionUrl) {
      window.location.href = notification.actionUrl;
    }
  };

  if (!isVisible || !notification) {
    return null;
  }

  return (
    <div className="fixed bottom-16 left-0 right-0 z-40 bg-background border-t shadow-lg md:bottom-0">
      <div className="container mx-auto px-4 py-3">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 flex-1 min-w-0">
            <Bell className="w-5 h-5 text-primary flex-shrink-0" />
            <p className="text-sm font-medium truncate">{notification.message}</p>
          </div>
          <div className="flex items-center gap-2 flex-shrink-0">
            {notification.actionUrl && notification.actionLabel ? (
              <Button
                onClick={handleAction}
                size="sm"
                variant="outline"
              >
                {notification.actionLabel}
              </Button>
            ) : null}
            <button
              onClick={handleDismiss}
              className="text-muted-foreground hover:text-foreground p-1"
              aria-label="Dismiss notification"
            >
              <span className="text-xl leading-none">&times;</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

