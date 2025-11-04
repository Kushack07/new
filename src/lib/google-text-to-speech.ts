/**
 * Google Cloud Text-to-Speech Integration
 * Generates natural-sounding audio for meditation guides, affirmations, and daily plans
 */

// Voice configuration options
export interface VoiceConfig {
  languageCode: string;
  name: string;
  ssmlGender: 'NEUTRAL' | 'FEMALE' | 'MALE';
  naturalSampleRateHertz?: number;
}

export interface AudioConfig {
  audioEncoding: 'MP3' | 'LINEAR16' | 'OGG_OPUS';
  speakingRate?: number; // 0.25 to 4.0
  pitch?: number; // -20.0 to 20.0
  volumeGainDb?: number; // -96.0 to 16.0
  effectsProfileId?: string[];
}

export interface TTSRequest {
  text: string;
  voice: VoiceConfig;
  audioConfig: AudioConfig;
}

// Predefined voice profiles for different content types
export const VOICE_PROFILES = {
  meditation: {
    languageCode: 'en-US',
    name: 'en-US-Journey-F', // Calm, soothing female voice
    ssmlGender: 'FEMALE' as const,
    naturalSampleRateHertz: 24000,
  },
  affirmation: {
    languageCode: 'en-US',
    name: 'en-US-Studio-M', // Warm, encouraging male voice
    ssmlGender: 'MALE' as const,
    naturalSampleRateHertz: 24000,
  },
  guidance: {
    languageCode: 'en-US',
    name: 'en-US-Neural2-F', // Clear, instructional female voice
    ssmlGender: 'FEMALE' as const,
    naturalSampleRateHertz: 24000,
  },
  story: {
    languageCode: 'en-US',
    name: 'en-US-Studio-O', // Narrative, storytelling voice
    ssmlGender: 'NEUTRAL' as const,
    naturalSampleRateHertz: 24000,
  },
};

// Audio configuration presets
export const AUDIO_CONFIGS = {
  meditation: {
    audioEncoding: 'MP3' as const,
    speakingRate: 0.8, // Slower for relaxation
    pitch: -2.0, // Slightly lower pitch
    volumeGainDb: -6.0, // Softer volume
    effectsProfileId: ['telephony-class-application'],
  },
  affirmation: {
    audioEncoding: 'MP3' as const,
    speakingRate: 0.9,
    pitch: 1.0, // Slightly higher for positivity
    volumeGainDb: 0.0,
  },
  guidance: {
    audioEncoding: 'MP3' as const,
    speakingRate: 1.0, // Normal speed for clarity
    pitch: 0.0,
    volumeGainDb: 0.0,
  },
  story: {
    audioEncoding: 'MP3' as const,
    speakingRate: 0.95,
    pitch: 0.5,
    volumeGainDb: -3.0,
  },
};

// Check if Google Cloud TTS is available
export const isTextToSpeechAvailable = () => {
  return !!(process.env.GOOGLE_CLOUD_TTS_API_KEY || process.env.GOOGLE_APPLICATION_CREDENTIALS);
};

// Generate audio from text using Google Cloud TTS
export async function generateSpeech(
  text: string,
  contentType: keyof typeof VOICE_PROFILES = 'meditation'
): Promise<string | null> {
  if (!isTextToSpeechAvailable()) {
    console.log('Google Cloud Text-to-Speech not available, using browser TTS fallback');
    return generateBrowserSpeech(text);
  }

  try {
    // TODO: Implement actual Google Cloud TTS API call when service account is available
    // For now, return browser TTS as fallback
    return generateBrowserSpeech(text);
    
    /* When Google Cloud TTS is configured, use this implementation:
    
    const request: TTSRequest = {
      text: addSSMLFormatting(text, contentType),
      voice: VOICE_PROFILES[contentType],
      audioConfig: AUDIO_CONFIGS[contentType],
    };

    const response = await fetch('/api/text-to-speech', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(request),
    });

    if (!response.ok) {
      throw new Error('TTS API request failed');
    }

    const audioData = await response.blob();
    return URL.createObjectURL(audioData);
    */
  } catch (error) {
    console.error('Error generating speech:', error);
    return generateBrowserSpeech(text);
  }
}

// Fallback: Browser Web Speech API
function generateBrowserSpeech(text: string): Promise<string | null> {
  return new Promise((resolve) => {
    if (!('speechSynthesis' in window)) {
      console.log('Browser TTS not supported');
      resolve(null);
      return;
    }

    try {
      const utterance = new SpeechSynthesisUtterance(text);
      
      // Configure voice for wellness content
      utterance.rate = 0.8; // Slower for relaxation
      utterance.pitch = 0.8; // Lower pitch for calm
      utterance.volume = 0.8; // Softer volume
      
      // Try to find a suitable voice
      const voices = speechSynthesis.getVoices();
      const preferredVoice = voices.find(voice => 
        voice.lang.startsWith('en') && 
        (voice.name.includes('Female') || voice.name.includes('Samantha') || voice.name.includes('Karen'))
      ) || voices.find(voice => voice.lang.startsWith('en'));
      
      if (preferredVoice) {
        utterance.voice = preferredVoice;
      }

      // Create audio blob from speech synthesis
      // Note: This is a simplified approach. Real implementation would need audio recording
      speechSynthesis.speak(utterance);
      
      utterance.onend = () => {
        resolve('browser-tts-completed');
      };
      
      utterance.onerror = () => {
        resolve(null);
      };
    } catch (error) {
      console.error('Browser TTS error:', error);
      resolve(null);
    }
  });
}

// Add SSML formatting for better speech synthesis
function addSSMLFormatting(text: string, contentType: keyof typeof VOICE_PROFILES): string {
  let ssmlText = text;
  
  switch (contentType) {
    case 'meditation':
      // Add pauses and breathing cues
      ssmlText = ssmlText
        .replace(/\.\s/g, '.<break time="1s"/> ')
        .replace(/breathe in/gi, '<emphasis level="moderate">breathe in</emphasis><break time="2s"/>')
        .replace(/breathe out/gi, '<emphasis level="moderate">breathe out</emphasis><break time="2s"/>')
        .replace(/relax/gi, '<prosody rate="slow">relax</prosody>');
      break;
      
    case 'affirmation':
      // Emphasize positive words
      ssmlText = ssmlText
        .replace(/\b(strong|confident|capable|worthy|loved)\b/gi, '<emphasis level="strong">$1</emphasis>')
        .replace(/\b(I am|You are)\b/gi, '<emphasis level="moderate">$1</emphasis>');
      break;
      
    case 'guidance':
      // Clear instruction formatting
      ssmlText = ssmlText
        .replace(/step \d+/gi, '<emphasis level="moderate">$&</emphasis>')
        .replace(/important/gi, '<emphasis level="strong">important</emphasis>');
      break;
      
    case 'story':
      // Narrative pacing
      ssmlText = ssmlText
        .replace(/\.\s/g, '.<break time="0.5s"/> ')
        .replace(/,\s/g, ',<break time="0.3s"/> ');
      break;
  }
  
  return `<speak>${ssmlText}</speak>`;
}

// Predefined meditation scripts
export const MEDITATION_SCRIPTS = {
  breathing: `
    Welcome to this breathing meditation. Find a comfortable position and close your eyes.
    <break time="2s"/>
    Let's begin with three deep breaths. Breathe in slowly through your nose.
    <break time="3s"/>
    And breathe out through your mouth.
    <break time="3s"/>
    Breathe in again, filling your lungs completely.
    <break time="3s"/>
    And breathe out, releasing all tension.
    <break time="3s"/>
    One more time. Breathe in peace and calm.
    <break time="3s"/>
    And breathe out stress and worry.
    <break time="2s"/>
    Now return to your natural breathing rhythm, simply observing each breath as it comes and goes.
  `,
  
  bodyRelaxation: `
    Let's begin a journey of relaxation through your body.
    <break time="2s"/>
    Start by bringing your attention to the top of your head. Feel any tension melting away.
    <break time="3s"/>
    Now relax your forehead, your eyes, and your jaw. Let your face become soft and peaceful.
    <break time="3s"/>
    Feel the relaxation flowing down to your neck and shoulders. Let them drop and release.
    <break time="3s"/>
    Continue this wave of relaxation down your arms, to your hands and fingertips.
    <break time="3s"/>
    Now focus on your chest and back. With each breath, feel them becoming more relaxed.
    <break time="3s"/>
    Let this peaceful feeling flow to your stomach and lower back.
    <break time="3s"/>
    Feel your hips and legs becoming heavy and relaxed.
    <break time="3s"/>
    Finally, relax your feet and toes. Your entire body is now at peace.
  `,
  
  mindfulness: `
    This is a mindfulness meditation to help you stay present.
    <break time="2s"/>
    Begin by noticing your breath, without trying to change it.
    <break time="3s"/>
    Now expand your awareness to include sounds around you.
    <break time="3s"/>
    Notice any thoughts that arise, and gently let them pass like clouds in the sky.
    <break time="3s"/>
    If your mind wanders, that's perfectly normal. Simply return your attention to the present moment.
    <break time="3s"/>
    Feel your body in this space, grounded and stable.
    <break time="3s"/>
    You are here, now, and that is enough.
  `,
};

// Generate meditation audio
export async function generateMeditationAudio(
  scriptType: keyof typeof MEDITATION_SCRIPTS,
  customText?: string
): Promise<string | null> {
  const text = customText || MEDITATION_SCRIPTS[scriptType];
  return generateSpeech(text, 'meditation');
}

// Generate daily affirmations
export async function generateAffirmationAudio(affirmations: string[]): Promise<string | null> {
  const text = `
    Here are your daily affirmations. Repeat each one with intention and belief.
    <break time="2s"/>
    ${affirmations.map(affirmation => `${affirmation}.<break time="3s"/>`).join('')}
    <break time="2s"/>
    Carry these positive thoughts with you throughout your day.
  `;
  
  return generateSpeech(text, 'affirmation');
}

// Generate personalized daily plan audio
export async function generateDailyPlanAudio(planItems: Array<{time: string, activity: string, description?: string}>): Promise<string | null> {
  const text = `
    Here is your personalized wellness plan for today.
    <break time="2s"/>
    ${planItems.map(item => `
      At ${item.time}, ${item.activity}.
      ${item.description ? `<break time="1s"/>${item.description}` : ''}
      <break time="2s"/>
    `).join('')}
    <break time="2s"/>
    Remember, each small step contributes to your overall wellbeing. You've got this!
  `;
  
  return generateSpeech(text, 'guidance');
}
