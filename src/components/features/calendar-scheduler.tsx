'use client';

import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Calendar, Clock, Plus, ExternalLink } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { isGoogleCalendarAvailable } from '@/lib/google-services';

interface CalendarEvent {
  id?: string;
  title: string;
  description?: string;
  startTime: string;
  endTime: string;
  date: string;
  type: 'therapy' | 'medication' | 'mood-check' | 'exercise' | 'other';
}

interface CalendarSchedulerProps {
  className?: string;
  defaultEventType?: CalendarEvent['type'];
}

export function CalendarScheduler({ 
  className = '', 
  defaultEventType = 'therapy' 
}: CalendarSchedulerProps) {
  const [isGoogleCalendarReady, setIsGoogleCalendarReady] = useState(false);
  const [isSignedIn, setIsSignedIn] = useState(false);
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  
  // Form state
  const [newEvent, setNewEvent] = useState<CalendarEvent>({
    title: '',
    description: '',
    startTime: '',
    endTime: '',
    date: '',
    type: defaultEventType
  });

  const { toast } = useToast();

  useEffect(() => {
    setIsGoogleCalendarReady(isGoogleCalendarAvailable());
    
    if (!isGoogleCalendarAvailable()) {
      console.log('Google Calendar API not available, using local scheduling');
    }
    
    // Load existing events from localStorage as fallback
    loadLocalEvents();
  }, []);

  const loadLocalEvents = () => {
    try {
      const stored = localStorage.getItem('sentiheal-calendar-events');
      if (stored) {
        setEvents(JSON.parse(stored));
      }
    } catch (error) {
      console.error('Error loading local events:', error);
    }
  };

  const saveLocalEvents = (updatedEvents: CalendarEvent[]) => {
    try {
      localStorage.setItem('sentiheal-calendar-events', JSON.stringify(updatedEvents));
      setEvents(updatedEvents);
    } catch (error) {
      console.error('Error saving local events:', error);
    }
  };

  const signInToGoogle = async () => {
    if (!isGoogleCalendarReady) {
      toast({
        variant: 'destructive',
        title: 'Google Calendar Not Available',
        description: 'Google Calendar API is not configured. Using local scheduling.',
      });
      return;
    }

    try {
      // TODO: Implement Google Calendar OAuth when API keys are available
      // For now, simulate sign-in
      setIsSignedIn(true);
      toast({
        title: 'Google Calendar Connected',
        description: 'You can now sync your appointments with Google Calendar.',
      });
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Sign-in Failed',
        description: 'Could not connect to Google Calendar. Using local scheduling.',
      });
    }
  };

  const createEvent = async () => {
    if (!newEvent.title || !newEvent.date || !newEvent.startTime) {
      toast({
        variant: 'destructive',
        title: 'Missing Information',
        description: 'Please fill in the title, date, and start time.',
      });
      return;
    }

    setIsLoading(true);

    try {
      const eventToCreate: CalendarEvent = {
        ...newEvent,
        id: Date.now().toString(), // Simple ID generation
        endTime: newEvent.endTime || calculateEndTime(newEvent.startTime, newEvent.type)
      };

      if (isGoogleCalendarReady && isSignedIn) {
        // TODO: Create event in Google Calendar when API is available
        await createGoogleCalendarEvent(eventToCreate);
      } else {
        // Save locally
        const updatedEvents = [...events, eventToCreate];
        saveLocalEvents(updatedEvents);
      }

      // Reset form
      setNewEvent({
        title: '',
        description: '',
        startTime: '',
        endTime: '',
        date: '',
        type: defaultEventType
      });

      toast({
        title: 'Event Created',
        description: `${eventToCreate.title} has been scheduled for ${eventToCreate.date}.`,
      });
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Error Creating Event',
        description: 'Could not create the event. Please try again.',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const createGoogleCalendarEvent = async (event: CalendarEvent) => {
    // TODO: Implement actual Google Calendar API call
    // This is a placeholder for when the API is configured
    console.log('Would create Google Calendar event:', event);
    
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Add to local events as well
    const updatedEvents = [...events, event];
    saveLocalEvents(updatedEvents);
  };

  const calculateEndTime = (startTime: string, type: CalendarEvent['type']): string => {
    const [hours, minutes] = startTime.split(':').map(Number);
    const startDate = new Date();
    startDate.setHours(hours, minutes, 0, 0);
    
    // Default durations by type
    const durations = {
      therapy: 60, // 1 hour
      medication: 5, // 5 minutes
      'mood-check': 10, // 10 minutes
      exercise: 30, // 30 minutes
      other: 30 // 30 minutes
    };
    
    const endDate = new Date(startDate.getTime() + durations[type] * 60000);
    return `${endDate.getHours().toString().padStart(2, '0')}:${endDate.getMinutes().toString().padStart(2, '0')}`;
  };

  const openInGoogleCalendar = (event: CalendarEvent) => {
    const startDateTime = `${event.date}T${event.startTime}:00`;
    const endDateTime = `${event.date}T${event.endTime}:00`;
    
    const googleCalendarUrl = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(event.title)}&dates=${startDateTime.replace(/[-:]/g, '')}/${endDateTime.replace(/[-:]/g, '')}&details=${encodeURIComponent(event.description || '')}`;
    
    window.open(googleCalendarUrl, '_blank');
  };

  const getEventTypeColor = (type: CalendarEvent['type']) => {
    const colors = {
      therapy: 'bg-blue-100 text-blue-800',
      medication: 'bg-green-100 text-green-800',
      'mood-check': 'bg-purple-100 text-purple-800',
      exercise: 'bg-orange-100 text-orange-800',
      other: 'bg-gray-100 text-gray-800'
    };
    return colors[type];
  };

  const getEventTypeLabel = (type: CalendarEvent['type']) => {
    const labels = {
      therapy: 'Therapy Session',
      medication: 'Medication Reminder',
      'mood-check': 'Mood Check-in',
      exercise: 'Exercise/Wellness',
      other: 'Other'
    };
    return labels[type];
  };

  return (
    <div className={`w-full space-y-6 ${className}`}>
      {/* Header */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            Schedule Appointments & Reminders
          </CardTitle>
        </CardHeader>
        <CardContent>
          {!isGoogleCalendarReady && (
            <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg mb-4">
              <p className="text-sm text-yellow-800">
                <strong>Note:</strong> Google Calendar API not configured. Events will be saved locally and can be manually added to your calendar.
              </p>
            </div>
          )}
          
          {isGoogleCalendarReady && !isSignedIn && (
            <div className="text-center mb-4">
              <Button onClick={signInToGoogle}>
                <ExternalLink className="mr-2 h-4 w-4" />
                Connect Google Calendar
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Create New Event */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Plus className="h-5 w-5" />
            Schedule New Event
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="event-title">Event Title</Label>
              <Input
                id="event-title"
                placeholder="e.g., Therapy Session with Dr. Smith"
                value={newEvent.title}
                onChange={(e) => setNewEvent({ ...newEvent, title: e.target.value })}
              />
            </div>
            
            <div>
              <Label htmlFor="event-type">Event Type</Label>
              <select
                id="event-type"
                className="w-full p-2 border border-input rounded-md"
                value={newEvent.type}
                onChange={(e) => setNewEvent({ ...newEvent, type: e.target.value as CalendarEvent['type'] })}
              >
                <option value="therapy">Therapy Session</option>
                <option value="medication">Medication Reminder</option>
                <option value="mood-check">Mood Check-in</option>
                <option value="exercise">Exercise/Wellness</option>
                <option value="other">Other</option>
              </select>
            </div>
            
            <div>
              <Label htmlFor="event-date">Date</Label>
              <Input
                id="event-date"
                type="date"
                value={newEvent.date}
                onChange={(e) => setNewEvent({ ...newEvent, date: e.target.value })}
              />
            </div>
            
            <div>
              <Label htmlFor="event-start-time">Start Time</Label>
              <Input
                id="event-start-time"
                type="time"
                value={newEvent.startTime}
                onChange={(e) => setNewEvent({ ...newEvent, startTime: e.target.value })}
              />
            </div>
          </div>
          
          <div>
            <Label htmlFor="event-description">Description (Optional)</Label>
            <Textarea
              id="event-description"
              placeholder="Add any notes or details about this appointment..."
              value={newEvent.description}
              onChange={(e) => setNewEvent({ ...newEvent, description: e.target.value })}
            />
          </div>
          
          <Button onClick={createEvent} disabled={isLoading} className="w-full">
            {isLoading ? 'Creating...' : 'Schedule Event'}
          </Button>
        </CardContent>
      </Card>

      {/* Upcoming Events */}
      {events.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Upcoming Events</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {events
                .sort((a, b) => new Date(`${a.date} ${a.startTime}`).getTime() - new Date(`${b.date} ${b.startTime}`).getTime())
                .slice(0, 5)
                .map((event) => (
                  <div key={event.id} className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h4 className="font-medium">{event.title}</h4>
                        <span className={`px-2 py-1 text-xs rounded-full ${getEventTypeColor(event.type)}`}>
                          {getEventTypeLabel(event.type)}
                        </span>
                      </div>
                      <div className="flex items-center gap-4 text-sm text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <Calendar className="h-4 w-4" />
                          {event.date}
                        </span>
                        <span className="flex items-center gap-1">
                          <Clock className="h-4 w-4" />
                          {event.startTime} - {event.endTime}
                        </span>
                      </div>
                      {event.description && (
                        <p className="text-sm text-muted-foreground mt-1">{event.description}</p>
                      )}
                    </div>
                    
                    <Button
                      onClick={() => openInGoogleCalendar(event)}
                      variant="outline"
                      size="sm"
                    >
                      <ExternalLink className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
