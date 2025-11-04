# SentiHeal Development Backlog

This document contains user stories and development tasks organized by feature module, based on the comprehensive video walkthrough analysis.

## Status Legend
- ✅ **Implemented** - Feature exists in current codebase
- 🚧 **Partially Implemented** - Basic version exists but needs enhancement
- ❌ **Not Implemented** - Feature needs to be built

---

## Quick Reference: Concise User Stories

This section contains user stories in the standard "As a user, I want to... so that..." format for quick reference.

### 1. 🏠 Home Screen (Dashboard)
- **As a user, I want to** see a main screen that changes throughout the day (Morning, Day, Evening), **so that** I get relevant suggestions for my current context.
- **As a user, I want to** see a "What's new" section at the top, **so that** I can easily discover new features like the "Mood tracker Beta."
- **As a user, I want to** see a persistent notification bar at the bottom, **so that** I'm alerted to new messages or important updates.
- **As a user, I want to** tap on content cards (like "Breath," "Articles," "Meditation") from the home screen, **so that** I can quickly access those activities.

### 2. 😊 Module: Mood Tracker
- **As a user, I want to** see an introductory screen when I first open the mood tracker, **so that** I understand its benefits (tracking, journaling, stats).
- **As a user, I want to** quickly log my daily mood by tapping an emoji, **so that** the process is fast and simple.
- **As a user, I want to** be prompted to add a journal note after logging my mood, **so that** I can add context to my feelings.
- **As a user, I want to** type and save a journal entry tied to my mood log, **so that** I can "write here my thoughts and emotions."
- **As a user, I want to** be able to edit a journal note I've already saved, **so that** I can correct mistakes or add more thoughts.
- **As a user, I want to** see my logged mood for the day reflected on the home screen card, **so that** I have a visual confirmation of my check-in.
- **As a user, I want to** see my check-in streak on a 7-day calendar, **so that** I feel motivated to log my mood every day.
- **As a user, I want to** be shown a locked "mood score" feature, **so that** I am motivated to complete 7 check-ins to unlock it (gamification).
- **As a user, I want to** be able to set a daily reminder for mood tracking, **so that** I can build a consistent habit.

### 3. 😮‍💨 Module: Breathing Exercises
- **As a user, I want to** see a selection screen titled "What do you want to reduce?", **so that** I can choose a breathing exercise for a specific negative emotion.
- **As a user, I want to** choose from a grid of emotions (like Anxiety, Anger, Worry), **so that** I can start the right exercise for my needs.
- **As a user, I want to** follow a full-screen visual guide (a moving circle) during the exercise, **so that** I can easily sync my breath with the prompts.
- **As a user, I want to** hear simple audio prompts ("Inhale," "Hold," "Exhale"), **so that** I can do the exercise with my eyes closed.
- **As a user, I want to** be able to exit an exercise before it's finished, **so that** I am in control of my time.

### 4. 🎧 Module: Content Library (Articles, Audio, Video)
- **As a user, I want to** read articles in a clean, simple view, **so that** I can focus on the content without distractions.
- **As a user, I want to** see the sources cited at the bottom of an article, **so that** I can trust the information.
- **As a user, I want to** tap a play button on an audio intro screen, **so that** I can start a meditation, story, or affirmation.
- **As a user, I want to** use a standard audio player with a soundwave, play/pause, and a scrubbable timeline, **so that** I can control my listening experience.
- **As a user, I want to** browse "Sleep Stories" in a horizontal list and "Music" in a vertical list, **so that** I can easily find sleep-related content.
- **As a user, I want to** see some content marked as "LOCKED," **so that** I understand what is part of the premium (paid) version of the app.

### 5. 🎶 Module: Sound Mixer ("Relax Sounds")
- **As a user, I want to** see a list of individual sounds (like "Fire," "Rain," "Cat Purr"), **so that** I can create a custom sound mix.
- **As a user, I want to** control the volume of each sound individually using a slider, **so that** I can balance the mix to my liking.
- **As a user, I want to** tap a single "PLAY SOUNDS" button, **so that** I can play or pause my custom ambient mix.

### 6. 🎓 Module: Programs & Microlearning
- **As a user, I want to** browse a "Microlearning" section, **so that** I can find structured courses on topics like "Heal Your Childhood Trauma."
- **As a user, I want to** watch animated video courses delivered in short episodes, **so that** the learning is engaging and easy to digest.
- **As a user, I want to** be able to provide answers to questions within a course, **so that** I can have an interactive and personalized learning experience.

---

## 1. Main Home Screen Dashboard

### Current State: 🚧 Partially Implemented
The `/my-day` page has basic structure but lacks the dynamic time-based organization described in the video.

### User Stories

#### US-1.1: Dynamic Time-Based Sections
**Priority: High | Status: ❌**

As a user, I want to see my dashboard organized by time of day (Morning/Day/Evening), **so that** I get relevant suggestions for my current context.

**Acceptance Criteria:**
- Dashboard automatically segments content into "Morning", "Day", and "Evening" sections
- Each section displays relevant content cards based on time of day
- Sections update dynamically as the day progresses
- Content suggestions are contextually appropriate for each time period

**Technical Notes:**
- Use `new Date().getHours()` to determine current time period
- Define content type mappings (e.g., Morning: Breath, Meditation; Evening: Sleep Stories, Sleep Sounds)
- Create reusable `TimeBasedSection` component

---

#### US-1.2: Content Cards on Dashboard
**Priority: High | Status: 🚧**

As a user, I want to tap on content cards (like "Breath," "Articles," "Meditation") from the home screen, **so that** I can quickly access those activities.

**Acceptance Criteria:**
- Cards display: title, duration/time, and thumbnail/icon
- Cards are tappable and navigate to the appropriate module
- Cards show preview information (e.g., "2-minute Anxiety breathing")
- Cards are visually distinct and easy to scan

**Currently Implemented:**
- Basic card structure exists on `/my-day` but needs enhancement
- Need to add content type cards (Breath, Articles, Meditation, etc.)

---

#### US-1.3: "What's New" Promotional Section
**Priority: Medium | Status: ❌**

As a user, I want to see new features and updates highlighted at the top of my dashboard, **so that** I can easily discover new features like the "Mood tracker Beta."

**Acceptance Criteria:**
- Promotional banner appears at the top of the dashboard
- Shows feature name and brief description (e.g., "Mood tracker Beta")
- Can be dismissed by user
- Links to the new feature or update

**Technical Notes:**
- Store dismissed promotions in user preferences
- Create `WhatsNewBanner` component
- Admin/backend system to manage active promotions

---

#### US-1.4: Persistent Notification Bar
**Priority: Medium | Status: ❌**

As a user, I want a persistent notification bar at the bottom of my screen, **so that** I'm alerted to new messages or important updates.

**Acceptance Criteria:**
- Bar appears at the bottom with welcome messages or notifications
- Example: "Welcome aboard! You have 1 new message"
- Tappable to view full notification details
- Non-intrusive design that doesn't block main content

**Technical Notes:**
- Use fixed positioning at bottom
- Store notification state in Firebase/user preferences
- Create `NotificationBar` component
- Consider integration with messaging system (if applicable)

---

## 2. Mood Tracker Module (Beta)

### Current State: 🚧 Partially Implemented
Basic journal flow exists but lacks the Mood Tracker Beta features described in the video.

### User Stories

#### US-2.1: Mood Tracker Intro Screen
**Priority: High | Status: ❌**

As a user, I want to see an introductory screen when I first open the mood tracker, **so that** I understand its benefits (tracking, journaling, stats).

**Acceptance Criteria:**
- Shows "Meet the Mood tracker" screen with three key benefits:
  1. Happiness tracker: "Quickly capture your daily highs and lows"
  2. Mood journaling: "Reflect on your day in your personal diary"
  3. Mood stats: "Learn to understand and improve your mood patterns"
- Has a "Get Started" or "Continue" button
- Only shows once (stored in user preferences)

**Technical Notes:**
- Create `MoodTrackerIntro` component
- Store `hasSeenMoodTrackerIntro` in user preferences
- Route from dashboard mood tracker card

---

#### US-2.2: Simple Emoji Mood Check-In
**Priority: High | Status: 🚧**

As a user, I want to quickly log my daily mood by tapping an emoji, **so that** the process is fast and simple.

**Acceptance Criteria:**
- Prompt: "How do you feel today?"
- Display emoji options (thumbs up, thumbs down, neutral, etc.)
- Single tap selection logs the mood
- More intuitive than current multi-step flow for quick check-ins

**Currently Implemented:**
- Multi-step journal flow exists with emoji mood selection
- Need simplified "quick check-in" flow separate from full journal

**Technical Notes:**
- Create simplified `QuickMoodCheckIn` component
- Store mood log with timestamp
- Can optionally link to full journal flow

---

#### US-2.3: Mood Journaling with Date Header
**Priority: High | Status: ✅**

As a user, I want to type and save a journal entry tied to my mood log, **so that** I can "write here my thoughts and emotions."

**Acceptance Criteria:**
- After mood selection, prompt: "Want to add a note?"
- "Add note" button opens text editor
- Editor shows title: "Your mood on [Date]" (e.g., "Nov 1, 2025")
- Placeholder text: "Write here your thoughts and emotions"
- Notes can be saved and edited later

**Currently Implemented:**
- Journal flow includes reflection text input (Step 4)
- May need to enhance date formatting and edit capability

---

#### US-2.4: Edit Note Functionality
**Priority: Medium | Status: ❌**

As a user, I want to be able to edit a journal note I've already saved, **so that** I can correct mistakes or add more thoughts.

**Acceptance Criteria:**
- "Edit note" button appears after saving a note
- Tapping it opens the editor with existing text pre-filled
- Changes are saved when user confirms
- Edit history is maintained (optional: version history)

**Technical Notes:**
- Store `canEdit: true` flag on journal entries
- Implement edit mode in journal reflection component
- Update Firebase entry with new text and `lastEdited` timestamp

---

#### US-2.5: 7-Day Calendar Visualization
**Priority: High | Status: ❌**

As a user, I want to see my check-in streak on a 7-day calendar, **so that** I feel motivated to log my mood every day.

**Acceptance Criteria:**
- Calendar shows "Last 7 check-ins"
- Each day displays the mood emoji/indicator if checked in
- Visualizes streaks and gaps
- Empty days show as inactive/blank

**Technical Notes:**
- Query last 7 days of mood entries from Firebase
- Create `MoodCalendar` component with date grid
- Map mood values to visual indicators (colors, emojis)

---

#### US-2.6: Mood Score Gated Feature
**Priority: Medium | Status: ❌**

As a user, I want to be shown a locked "mood score" feature, **so that** I am motivated to complete 7 check-ins to unlock it (gamification).

**Acceptance Criteria:**
- Progress indicator: "7 check-ins left... to unlock the mood score"
- Counts down as user completes check-ins
- Unlocks mood score feature after 7 check-ins
- Motivates daily engagement

**Technical Notes:**
- Track check-in count in user preferences
- Calculate remaining check-ins: `7 - checkInCount`
- Show progress bar or visual indicator
- Gate mood score component behind `checkInCount >= 7`

---

#### US-2.7: Habit-Building Reminders
**Priority: Medium | Status: ❌**

As a user, I want to be able to set a daily reminder for mood tracking, **so that** I can build a consistent habit.

**Acceptance Criteria:**
- Modal appears: "Build a mood-tracking habit"
- User can select day(s) of the week (checkbox for each day)
- User can select a specific time
- Reminders are scheduled and sent via browser notifications (with permission)

**Technical Notes:**
- Store reminder preferences in user preferences:
  ```typescript
  moodTrackingReminders: {
    enabled: boolean;
    days: number[]; // 0-6, Sunday = 0
    time: string; // "HH:MM" format
  }
  ```
- Use browser Notification API or push notifications
- Create `HabitReminderModal` component
- Backend cron job or client-side scheduling

---

#### US-2.8: Home Screen Mood Display
**Priority: High | Status: ❌**

As a user, I want to see my logged mood for the day reflected on the home screen card, **so that** I have a visual confirmation of my check-in.

**Acceptance Criteria:**
- Mood tracker card updates after check-in
- Shows: "You're feeling [emoji]" or "You're feeling [mood name]"
- Displays last check-in date/time if applicable
- Card is tappable to open mood tracker

**Technical Notes:**
- Query most recent mood entry on dashboard load
- Create `MoodTrackerCard` component that displays current mood
- Update card in real-time after mood check-in

---

## 3. Breathing Exercises Module

### Current State: ✅ Implemented
Basic breathing exercises exist but need enhancement for the full guided experience.

### User Stories

#### US-3.1: Emotion-Based Selection Screen
**Priority: ✅ Implemented | Status: ✅**

As a user, I want to see a selection screen titled "What do you want to reduce?", **so that** I can choose a breathing exercise for a specific negative emotion.

**Currently Implemented:**
- `/breath` page shows "What do you want to reduce?" prompt
- Grid of emotions with durations (Anxiety, Anger, Irritation, etc.)
- Selection works correctly

---

#### US-3.2: Full-Screen Guided Breathing Animation
**Priority: High | Status: 🚧**

As a user, I want to follow a full-screen visual guide (a moving circle) during the exercise, **so that** I can easily sync my breath with the prompts. As a user, I also want to hear simple audio prompts ("Inhale," "Hold," "Exhale"), **so that** I can do the exercise with my eyes closed.

**Acceptance Criteria:**
- Full-screen immersive view with calming background
- Central circle moves up and down on a line to visualize breath
- Text prompts: "Inhale", "Hold", "Exhale"
- Guided audio voice-over synchronizes with animation
- Countdown timer visible
- Exit button with confirmation modal

**Currently Implemented:**
- Basic audio player exists at bottom
- Need full-screen animation mode
- Need breathing circle visualization
- Need synchronized text prompts

**Technical Notes:**
- Create `BreathingAnimation` component
- Use CSS animations or Framer Motion for circle movement
- Synchronize with audio timeline
- Create breathing pattern config (inhale duration, hold, exhale)

---

#### US-3.3: Early Exit Confirmation
**Priority: Low | Status: ❌**

As a user, I want to be able to exit an exercise before it's finished, **so that** I am in control of my time.

**Acceptance Criteria:**
- Exit button or back gesture triggers modal
- Modal: "Do you want to finish Breathing meditation?"
- Options: "Continue" (stays) or "Finish" (exits)
- Prevents accidental exits

**Technical Notes:**
- Create `ExitConfirmationModal` component
- Handle browser back button with `beforeunload` or router guard

---

## 4. Content Library (Audio & Articles)

### Current State: 🚧 Partially Implemented
Audio content exists but needs intro pages and article reader view.

### User Stories

#### US-4.1: Article Reader View
**Priority: Medium | Status: ❌**

As a user, I want to read articles in a clean, simple view, **so that** I can focus on the content without distractions. As a user, I also want to see the sources cited at the bottom of an article, **so that** I can trust the information.

**Acceptance Criteria:**
- Clean typography with proper spacing
- Title, body text, and formatting
- "SOURCES" section at bottom with citations
- Example citation format: "nimh.nih.gov"
- Back button to return to content list

**Technical Notes:**
- Create `ArticleReader` component
- Store article content in Firebase or CMS
- Markdown or rich text support
- Citation/source field in article data model

---

#### US-4.2: Audio Player Intro Page
**Priority: Medium | Status: ❌**

As a user, I want to tap a play button on an audio intro screen, **so that** I can start a meditation, story, or affirmation.

**Acceptance Criteria:**
- Shows illustration/image
- Title and subtitle/description
- Large play button
- Duration or other metadata
- Tapping play button starts audio player

**Currently Implemented:**
- Audio player exists but goes directly to playback
- Need intermediate intro screen for meditations, affirmations, stories, music

**Technical Notes:**
- Create `AudioIntroPage` component
- Route: `/content/[type]/[id]/intro` → plays → `/content/[type]/[id]/player`
- Or use modal/overlay pattern

---

#### US-4.3: Enhanced Audio Player UI
**Priority: Medium | Status: 🚧**

As a user, I want to use a standard audio player with a soundwave, play/pause, and a scrubbable timeline, **so that** I can control my listening experience.

**Acceptance Criteria:**
- Dark, calming background (with palm leaves or similar)
- Soundwave animation while playing
- Play/pause controls
- Timeline scrubber
- Progress and duration display

**Currently Implemented:**
- Basic player exists on breath page
- Need to enhance visuals and animations
- Need soundwave visualization

**Technical Notes:**
- Use Web Audio API for soundwave visualization
- Enhance background with gradients and decorative elements
- Create reusable `AudioPlayer` component

---

#### US-4.4: Sleep Stories & Music Library Screen
**Priority: ✅ Implemented | Status: ✅**

As a user, I want to browse sleep stories and music in separate sections.

**Currently Implemented:**
- `/explore` page has `SleepStories` and `MindfulMusic` components
- Stories and music are displayed correctly

---

#### US-4.5: Gated Content (Freemium Model)
**Priority: Medium | Status: ❌**

As a user, I want to see some content marked as "LOCKED," **so that** I understand what is part of the premium (paid) version of the app.

**Acceptance Criteria:**
- Some content shows as "LOCKED" badge/overlay
- Example locked content: "Walking", "Sleep", "Cooking", "Running" in "Singles" section
- Tapping locked content shows subscription/purchase prompt
- Premium users see all content unlocked

**Technical Notes:**
- Add `isLocked: boolean` or `requiresPremium: boolean` to content data model
- Check user subscription status from Firebase
- Create `LockedContentCard` component with overlay
- Subscription management system (Firebase Extensions or Stripe integration)

---

## 5. Sound Mixer (Relax Sounds)

### Current State: 🚧 Partially Implemented
Basic soundscapes exist but need mixing functionality.

### User Stories

#### US-5.1: Sound Mixer Interface
**Priority: High | Status: 🚧**

As a user, I want to see a list of individual sounds (like "Fire," "Rain," "Cat Purr"), **so that** I can create a custom sound mix. As a user, I want to control the volume of each sound individually using a slider, **so that** I can balance the mix to my liking. As a user, I want to tap a single "PLAY SOUNDS" button, **so that** I can play or pause my custom ambient mix.

**Acceptance Criteria:**
- Screen title: "Help for focus, relax or sleep. Mix sounds together."
- Vertical list of individual sound loops:
  - "BEACH WAVES AND BIRDS"
  - "FIRE"
  - "THUNDERSTORM"
  - "CAT PURR"
  - "FOREST"
  - etc.
- Each sound has its own volume slider
- "PLAY SOUNDS" button to start/stop the mix
- Multiple sounds play simultaneously at their set volumes

**Currently Implemented:**
- `Soundscapes` component exists but only plays one sound at a time
- Need multi-track mixing capability

**Technical Notes:**
- Use Web Audio API `AudioContext` for mixing
- Create `SoundMixer` component
- Each sound is an audio element with independent volume control
- Combine multiple audio sources into single output
- Store user's saved mixes in preferences

---

## 6. Programs & Microlearning

### Current State: ❌ Not Implemented
This module doesn't exist in the current codebase.

### User Stories

#### US-6.1: Programs Section Structure
**Priority: Medium | Status: ❌**

As a user, I want to browse a "Microlearning" section, **so that** I can find structured courses on topics like "Heal Your Childhood Trauma."

**Acceptance Criteria:**
- Section divided into:
  - **Programs:** "Courses" and "Singles" (bite-sized audio)
  - **Microlearning:** Video/animation-based courses
  - **Mindful moments:** Short practices (e.g., "Rainbow zen")
- Clear navigation between categories
- Visual cards for each program/course

**Technical Notes:**
- Create `/programs` or `/courses` page
- Data model:
  ```typescript
  type Program = {
    id: string;
    title: string;
    type: 'course' | 'single' | 'microlearning' | 'mindful-moment';
    description: string;
    thumbnail: string;
    duration?: string;
    episodeCount?: number;
  }
  ```
- Create `ProgramsPage` component with tabs/sections

---

#### US-6.2: Microlearning Course Flow
**Priority: Medium | Status: ❌**

As a user, I want to watch animated video courses delivered in short episodes, **so that** the learning is engaging and easy to digest.

**Acceptance Criteria:**
- Course shows episode structure (e.g., "Episode 1: Roots of inner wounds")
- Content delivered as animated video with text overlays
- Progress tracking through episodes
- Navigation: Next/Previous episode buttons

**Technical Notes:**
- Create `MicrolearningPlayer` component
- Store episode data with video URLs and overlay text
- Track progress in user preferences: `courseProgress: { [courseId]: currentEpisode }`
- Video player with text overlay system

---

#### US-6.3: Interactive Microlearning Elements
**Priority: Medium | Status: ❌**

As a user, I want to be able to provide answers to questions within a course, **so that** I can have an interactive and personalized learning experience.

**Acceptance Criteria:**
- Course can prompt for input (e.g., "How have you been feeling lately?")
- Multiple choice options (e.g., "Great!", "OK", "Could be better")
- Course responds dynamically to user's choice
- Responses stored and can influence later content

**Technical Notes:**
- Create `InteractivePrompt` component
- Store user responses in course progress data
- Conditional logic to show different content based on responses
- May need backend logic or client-side branching

---

## Implementation Priority Recommendations

### Phase 1: Core Dashboard Experience (High Priority)
1. US-1.1: Dynamic Time-Based Sections
2. US-1.2: Content Cards on Dashboard
3. US-2.1: Mood Tracker Intro Screen
4. US-2.2: Simple Emoji Mood Check-In (quick version)
5. US-2.8: Home Screen Mood Display
6. US-2.5: 7-Day Calendar Visualization

### Phase 2: Enhanced Mood Tracking (High Priority)
7. US-2.6: Mood Score Gated Feature
8. US-2.3: Mood Journaling with Date Header (enhance existing)
9. US-2.4: Edit Note Functionality
10. US-2.7: Habit-Building Reminders

### Phase 3: Content & Media Experience (Medium Priority)
11. US-3.2: Full-Screen Guided Breathing Animation
12. US-4.2: Audio Player Intro Page
13. US-4.3: Enhanced Audio Player UI
14. US-5.1: Sound Mixer Interface

### Phase 4: Advanced Features (Lower Priority)
15. US-1.3: "What's New" Promotional Section
16. US-1.4: Persistent Notification Bar
17. US-4.1: Article Reader View
18. US-4.5: Gated Content (Freemium Model)
19. US-6.1: Programs Section Structure
20. US-6.2: Microlearning Course Flow
21. US-6.3: Interactive Microlearning Elements

---

## Technical Debt & Infrastructure

### Data Models to Add/Update

```typescript
// Mood Tracker Data
type MoodCheckIn = {
  id: string;
  userId: string;
  mood: string; // emoji or mood name
  note?: string;
  timestamp: Timestamp;
  editedAt?: Timestamp;
}

// Content Models
type Article = {
  id: string;
  title: string;
  content: string; // markdown or HTML
  sources: string[];
  imageId?: string;
  createdAt: Timestamp;
}

type AudioContent = {
  id: string;
  title: string;
  type: 'meditation' | 'affirmation' | 'story' | 'music';
  description: string;
  audioUrl: string;
  imageId: string;
  duration: number;
  introImageId?: string;
  requiresPremium?: boolean;
}

// Program Models
type Program = {
  id: string;
  title: string;
  type: 'course' | 'single' | 'microlearning' | 'mindful-moment';
  description: string;
  thumbnail: string;
  episodes?: Episode[];
}

type Episode = {
  id: string;
  title: string;
  videoUrl: string;
  overlayText?: string;
  interactivePrompts?: InteractivePrompt[];
  order: number;
}

// User Preferences Extensions
type UserPreferences = {
  // ... existing fields
  moodTrackingReminders?: {
    enabled: boolean;
    days: number[];
    time: string;
  };
  hasSeenMoodTrackerIntro?: boolean;
  checkInCount?: number;
  unlockedMoodScore?: boolean;
  courseProgress?: { [courseId: string]: number }; // current episode index
  savedSoundMixes?: SoundMix[];
}
```

### New Pages/Routes Needed

- `/mood-tracker` - Main mood tracker page
- `/mood-tracker/intro` - Intro screen
- `/content/articles/[id]` - Article reader
- `/content/[type]/[id]/intro` - Audio intro page (optional, could be modal)
- `/programs` - Programs and microlearning hub
- `/programs/[courseId]/[episodeId]` - Episode player

### Components to Create

1. `TimeBasedDashboard` - Main dashboard with morning/day/evening sections
2. `ContentCard` - Reusable card for different content types
3. `WhatsNewBanner` - Promotional banner component
4. `NotificationBar` - Persistent notification component
5. `MoodTrackerIntro` - Intro screen component
6. `QuickMoodCheckIn` - Simplified mood logging
7. `MoodTrackerCard` - Dashboard card showing current mood
8. `MoodCalendar` - 7-day calendar visualization
9. `HabitReminderModal` - Reminder settings modal
10. `BreathingAnimation` - Full-screen breathing guide
11. `ExitConfirmationModal` - Exit confirmation
12. `ArticleReader` - Article reading component
13. `AudioIntroPage` - Pre-playback intro screen
14. `SoundMixer` - Multi-track sound mixing interface
15. `ProgramsPage` - Programs hub page
16. `MicrolearningPlayer` - Episode player with overlays
17. `InteractivePrompt` - Course interaction component
18. `LockedContentCard` - Premium content overlay

---

## Notes

- All user preferences should be stored in Firebase Realtime Database under `users/{userId}/preferences/`
- Content data can be stored in Firestore for better querying capabilities
- Consider using Firebase Storage for audio/video files and images
- Browser notifications require user permission and service worker setup
- Web Audio API is needed for sound mixing functionality
- Consider accessibility: screen readers, keyboard navigation, ARIA labels

---

*Last Updated: Based on video walkthrough analysis*
*Next Review: After Phase 1 implementation*

