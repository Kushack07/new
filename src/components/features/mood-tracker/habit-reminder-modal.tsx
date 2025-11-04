'use client';

import { useState, useEffect } from 'react';
import { useDatabase, useUser } from '@/firebase';
import { ref, get, set } from 'firebase/database';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Bell } from 'lucide-react';
import type { UserPreferences } from '@/lib/definitions';

interface HabitReminderModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const daysOfWeek = [
  { value: 0, label: 'Sunday', short: 'Sun' },
  { value: 1, label: 'Monday', short: 'Mon' },
  { value: 2, label: 'Tuesday', short: 'Tue' },
  { value: 3, label: 'Wednesday', short: 'Wed' },
  { value: 4, label: 'Thursday', short: 'Thu' },
  { value: 5, label: 'Friday', short: 'Fri' },
  { value: 6, label: 'Saturday', short: 'Sat' },
];

export function HabitReminderModal({ open, onOpenChange }: HabitReminderModalProps) {
  const { user } = useUser();
  const database = useDatabase();
  const [selectedDays, setSelectedDays] = useState<number[]>([]);
  const [selectedTime, setSelectedTime] = useState<string>('09:00');
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (!open || !user || !database) return;

    const preferencesRef = ref(database, `users/${user.uid}/preferences/main`);
    get(preferencesRef).then((snapshot) => {
      if (snapshot.exists()) {
        const preferences = snapshot.val() as UserPreferences;
        const reminders = preferences.moodTrackingReminders;
        if (reminders) {
          setSelectedDays(reminders.days || []);
          setSelectedTime(reminders.time || '09:00');
        }
      }
    }).catch(console.error);
  }, [open, user, database]);

  const toggleDay = (day: number) => {
    setSelectedDays((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day]
    );
  };

  const handleSave = async () => {
    if (!user || !database || isSaving) return;

    setIsSaving(true);
    try {
      const preferencesRef = ref(database, `users/${user.uid}/preferences/main`);
      const snapshot = await get(preferencesRef);
      const preferences = snapshot.exists() ? (snapshot.val() as UserPreferences) : {};

      await set(preferencesRef, {
        ...preferences,
        moodTrackingReminders: {
          enabled: selectedDays.length > 0,
          days: selectedDays,
          time: selectedTime,
        },
      });

      // Request notification permission if needed
      if ('Notification' in window && Notification.permission === 'default') {
        await Notification.requestPermission();
      }

      // TODO: Set up actual notification scheduling
      // This would require a service worker or backend cron job
      
      onOpenChange(false);
    } catch (error) {
      console.error('Error saving reminders:', error);
    } finally {
      setIsSaving(false);
    }
  };

  const generateTimeOptions = () => {
    const options = [];
    for (let hour = 0; hour < 24; hour++) {
      for (let minute = 0; minute < 60; minute += 30) {
        const timeString = `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;
        const displayTime = new Date(`2000-01-01T${timeString}`).toLocaleTimeString('en-US', {
          hour: 'numeric',
          minute: '2-digit',
          hour12: true,
        });
        options.push({ value: timeString, label: displayTime });
      }
    }
    return options;
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md mx-3 sm:mx-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-lg sm:text-xl">
            <Bell className="w-4 h-4 sm:w-5 sm:h-5" />
            Build a mood-tracking habit
          </DialogTitle>
          <DialogDescription className="text-sm sm:text-base">
            Set daily reminders to help you build a consistent mood tracking routine.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 sm:space-y-6 py-3 sm:py-4">
          <div>
            <Label className="mb-2 sm:mb-3 block text-sm sm:text-base">Select days</Label>
            <div className="grid grid-cols-7 gap-1 sm:gap-2">
              {daysOfWeek.map((day) => (
                <div key={day.value} className="flex flex-col items-center gap-1 sm:gap-2">
                  <Checkbox
                    checked={selectedDays.includes(day.value)}
                    onCheckedChange={() => toggleDay(day.value)}
                    id={`day-${day.value}`}
                    className="h-4 w-4 sm:h-5 sm:w-5"
                  />
                  <label
                    htmlFor={`day-${day.value}`}
                    className="text-xs cursor-pointer select-none"
                  >
                    {day.short}
                  </label>
                </div>
              ))}
            </div>
          </div>

          <div>
            <Label htmlFor="time" className="text-sm sm:text-base">Reminder time</Label>
            <Select value={selectedTime} onValueChange={setSelectedTime}>
              <SelectTrigger id="time" className="mt-2 h-10 sm:h-9">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="max-h-60">
                {generateTimeOptions().map((option) => (
                  <SelectItem key={option.value} value={option.value} className="text-sm">
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 pt-2 sm:pt-4">
            <Button
              onClick={() => onOpenChange(false)}
              variant="outline"
              className="flex-1 h-11 sm:h-10"
            >
              Cancel
            </Button>
            <Button
              onClick={handleSave}
              disabled={selectedDays.length === 0 || isSaving}
              className="flex-1 h-11 sm:h-10"
            >
              {isSaving ? 'Saving...' : 'Save'}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

