'use client';

import { useState, useRef, useEffect, type FormEvent } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Loader2, Mic, Send, Square, User, Zap, ChevronDown } from 'lucide-react';
import { getDialogflowResponse, transcribeAudio, textToSpeech, getPersonalizedChatResponse } from '@/app/actions';
import { useUser, useDatabase } from '@/firebase';
import { ref, push, serverTimestamp } from 'firebase/database';
import { getChatHistory, formatChatHistoryForAI } from '@/lib/get-chat-history';
import { getUserPreferences, formatPreferencesForAI } from '@/lib/get-user-preferences';
import { redisCache } from '@/lib/redis-cache';
import { RaccuIconAnimated } from '../icons/misc';

interface Message {
  id?: string;
  text: string;
  sender: 'user' | 'bot';
  timestamp?: any;
  suggestedExercise?: {
    id: string;
    title: string;
    description: string;
  };
}

export function ConversationalAgent() {
  const [input, setInput] = useState('');
  const [isBotResponding, setIsBotResponding] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    // Add some test messages to see scrolling in action
    { text: "Hello! How are you feeling today?", sender: 'bot', timestamp: Date.now() },
    { text: "I'm feeling a bit stressed about work", sender: 'user', timestamp: Date.now() },
    { text: "I understand that work stress can be overwhelming. It's completely normal to feel this way. Would you like to try a quick breathing exercise to help you relax?", sender: 'bot', timestamp: Date.now() },
    { text: "Yes, that would be helpful", sender: 'user', timestamp: Date.now() },
    { text: "Great! Let's do a simple 4-7-8 breathing exercise. Breathe in for 4 counts, hold for 7, then exhale for 8. Ready?", sender: 'bot', timestamp: Date.now() },
  ]);
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const audioRef = useRef<HTMLAudioElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);

  const { user } = useUser();
  const database = useDatabase();

  const scrollToBottom = () => {
    if (scrollAreaRef.current) {
      // Use setTimeout to ensure DOM is updated
      setTimeout(() => {
        scrollAreaRef.current?.scrollTo({
          top: scrollAreaRef.current.scrollHeight,
          behavior: 'smooth',
        });
      }, 100);
    }
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const playAudio = (audioDataUri: string) => {
    if (audioRef.current) {
      audioRef.current.src = audioDataUri;
      audioRef.current.play();
    }
  };

  const processAndRespond = async (messageText: string) => {
    if (!messageText.trim() || !database || !user) return;
    
    // Check rate limiting for chat messages
    const rateLimit = await redisCache.checkRateLimit(user.uid, 'chat', 20);
    if (!rateLimit.allowed) {
      const rateLimitMessage: Message = {
        text: `Please slow down! You can send ${Math.ceil((rateLimit.resetTime - Date.now()) / 1000)} more messages in seconds.`,
        sender: 'bot',
        timestamp: serverTimestamp(),
      };
      setMessages(prev => [...prev, rateLimitMessage]);
      return;
    }
    
    const userMessage: Message = {
      text: messageText,
      sender: 'user',
      timestamp: serverTimestamp(),
    };
    setMessages(prev => [...prev, userMessage]);
    const conversationRef = ref(database, `users/${user.uid}/conversations`);
    push(conversationRef, userMessage);

    setIsBotResponding(true);

    try {
      // Get chat history and user preferences for personalization
      const chatHistory = await getChatHistory(database, user.uid, 20);
      const formattedChatHistory = formatChatHistoryForAI(chatHistory);
      const userPreferences = await getUserPreferences(database, user.uid);
      const formattedPreferences = formatPreferencesForAI(userPreferences);

      let response: string;
      let suggestedExercise: any;

      // Use direct API call with better error handling
      try {
        const chatResponse = await fetch('/api/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ 
            message: messageText,
            chatHistory: formattedChatHistory.slice(-5), // Last 5 messages for context
            preferences: formattedPreferences
          }),
        });
        
        if (chatResponse.ok) {
          const chatData = await chatResponse.json();
          response = chatData.response || "I'm here to listen and support you! 💙";
          suggestedExercise = chatData.suggestedExercise;
        } else {
          throw new Error(`Chat API failed: ${chatResponse.status}`);
        }
      } catch (chatError) {
        console.warn('Chat API failed, using intelligent fallback:', chatError);
        
        // Intelligent fallback based on message content
        const lowerMessage = messageText.toLowerCase();
        if (lowerMessage.includes('sad') || lowerMessage.includes('down')) {
          response = "I hear that you're feeling down. It's okay to have these feelings - they're valid. Would you like to try a gentle breathing exercise or write about what's on your mind? I'm here with you. 💙";
        } else if (lowerMessage.includes('anxious') || lowerMessage.includes('worried') || lowerMessage.includes('stress')) {
          response = "Anxiety can feel overwhelming, but you're not alone. Try taking three deep breaths with me: in for 4, hold for 4, out for 4. Sometimes just acknowledging our feelings helps. What's making you feel this way? 🌸";
        } else if (lowerMessage.includes('happy') || lowerMessage.includes('good') || lowerMessage.includes('great')) {
          response = "I love hearing that you're feeling good! It's wonderful to celebrate these positive moments. What's bringing you joy today? Let's savor this feeling together! ✨";
        } else if (lowerMessage.includes('tired') || lowerMessage.includes('exhausted')) {
          response = "Being tired is your body and mind telling you they need care. Have you been getting enough rest? Sometimes a short break, some gentle stretches, or just acknowledging that it's okay to rest can help. 🌙";
        } else {
          response = "Thank you for sharing with me. I'm here to listen and support you through whatever you're experiencing. How are you feeling right now, and what would be most helpful? 💙";
        }
      }
      
      const botMessage: Message = {
        text: response,
        sender: 'bot',
        timestamp: serverTimestamp(),
        ...(suggestedExercise && { suggestedExercise }),
      };
      setMessages(prev => [...prev, botMessage]);
      push(conversationRef, botMessage);
      
      // Temporarily disable text-to-speech to avoid Genkit issues
      // const { audioDataUri } = await textToSpeech({ text: response });
      // playAudio(audioDataUri);

    } catch (error) {
      console.error('Chat response error:', error);
      const errorMessageText = "I'm having a little trouble connecting right now. Please try again in a moment.";
      const errorMessage: Message = {
        text: errorMessageText,
        sender: 'bot',
        timestamp: serverTimestamp(),
      };
      setMessages(prev => [...prev, errorMessage]);
      push(conversationRef, errorMessage);
      // Temporarily disable text-to-speech to avoid Genkit issues
      // const { audioDataUri } = await textToSpeech({ text: errorMessageText });
      // playAudio(audioDataUri);

    } finally {
      setIsBotResponding(false);
    }
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const userMessageText = input;
    setInput('');
    await processAndRespond(userMessageText);
  };

  const handleStartRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream, { mimeType: 'audio/webm' });
      mediaRecorderRef.current = mediaRecorder;
      const chunks: Blob[] = [];
      mediaRecorder.ondataavailable = (event) => {
        chunks.push(event.data);
      };
      mediaRecorder.onstop = async () => {
        setIsTranscribing(true);
        const audioBlob = new Blob(chunks, { type: 'audio/webm' });
        const reader = new FileReader();
        reader.readAsDataURL(audioBlob);
        reader.onloadend = async () => {
          const base64Audio = reader.result as string;
          try {
            const { transcription } = await transcribeAudio({ audioDataUri: base64Audio });
            await processAndRespond(transcription);
          } catch (error) {
            console.error('Transcription failed:', error);
          } finally {
            setIsTranscribing(false);
          }
        };
      };
      mediaRecorder.start();
      setIsRecording(true);
    } catch (error) {
      console.error('Error accessing microphone:', error);
    }
  };

  const handleStopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      mediaRecorderRef.current.stream.getTracks().forEach(track => track.stop());
    }
  };


  const isLoading = isBotResponding || isTranscribing;

  return (
    <div className="flex flex-col h-full">
      {/* Welcome message for first time users */}
      {messages.length === 0 && (
        <div className="p-4 bg-muted/20 border-b border-border/30">
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
              <RaccuIconAnimated className="w-6 h-6 text-primary" />
            </div>
            <div className="text-sm text-muted-foreground">
              <p className="font-medium text-foreground mb-1">Hey there! 👋</p>
              <p>I'm Raccu, your emotional support buddy. I'm here to listen, understand, and help you feel better. How are you doing today?</p>
            </div>
          </div>
        </div>
      )}

      {/* Messages Area */}
      <div className="flex-1 overflow-hidden relative">
        <div 
          className="h-full w-full overflow-y-auto px-4 py-4 scroll-smooth scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-gray-100" 
          ref={scrollAreaRef}
          style={{ 
            scrollbarWidth: 'thin',
            scrollbarColor: '#cbd5e0 #f7fafc'
          }}
        >
          <div className="space-y-4 pb-4">
            {messages.map((message, index) => (
              <div key={index} className={`flex items-start gap-3 ${message.sender === 'user' ? 'justify-end' : ''}`}>
                {message.sender === 'bot' && (
                  <Avatar className="w-8 h-8 border">
                    <AvatarFallback className="bg-primary/10"><RaccuIconAnimated className="w-6 h-6 text-primary" /></AvatarFallback>
                  </Avatar>
                )}
                <div className="flex flex-col gap-2">
                  <div className={`rounded-lg px-3 py-2 max-w-sm ${message.sender === 'user' ? 'bg-primary text-primary-foreground' : 'bg-muted'}`}>
                    <p className="text-sm">{message.text}</p>
                  </div>
                  {message.suggestedExercise && (
                    <Card className="max-w-sm bg-accent/20">
                      <CardHeader className="p-3">
                        <CardTitle className="text-sm flex items-center gap-2"><Zap className="w-4 h-4 text-accent-foreground" /> Suggestion</CardTitle>
                      </CardHeader>
                      <CardContent className="p-3 pt-0">
                          <h4 className="font-semibold">{message.suggestedExercise.title}</h4>
                          <p className="text-xs text-muted-foreground">{message.suggestedExercise.description}</p>
                      </CardContent>
                    </Card>
                  )}
                </div>
                {message.sender === 'user' && (
                  <Avatar className="w-8 h-8 border">
                    <AvatarFallback><User size={16} /></AvatarFallback>
                  </Avatar>
                )}
              </div>
            ))}
            {isBotResponding && (
              <div className="flex items-start gap-3">
                <Avatar className="w-8 h-8 border">
                  <AvatarFallback className="bg-primary/10"><RaccuIconAnimated className="w-6 h-6 text-primary" /></AvatarFallback>
                </Avatar>
                <div className="rounded-lg px-3 py-2 max-w-sm bg-muted">
                  <div className="flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-slate-400 animate-bounce [animation-delay:-0.3s]"></span>
                    <span className="h-2 w-2 rounded-full bg-slate-400 animate-bounce [animation-delay:-0.15s]"></span>
                    <span className="h-2 w-2 rounded-full bg-slate-400 animate-bounce"></span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
        <audio ref={audioRef} className="hidden" />
        
        {/* Scroll to bottom button */}
        {messages.length > 3 && (
          <Button
            onClick={scrollToBottom}
            size="sm"
            variant="outline"
            className="absolute bottom-4 right-4 h-8 w-8 p-0 rounded-full shadow-lg bg-white/90 dark:bg-black/90 hover:bg-white dark:hover:bg-black border-2"
          >
            <ChevronDown className="w-4 h-4" />
          </Button>
        )}
      </div>

      {/* Input Area */}
      <div className="p-4 border-t border-border/30 bg-white/50 dark:bg-black/10">
        <form onSubmit={handleSubmit} className="flex w-full items-center space-x-2">
          <Input
            id="message"
            placeholder="Type or record your message..."
            className="flex-1 bg-white/70 dark:bg-black/20 border-border/50"
            autoComplete="off"
            value={input}
            onChange={e => setInput(e.target.value)}
            disabled={isLoading}
          />
          <Button 
            type="submit" 
            size="icon" 
            disabled={isLoading || !input.trim()}
            className="bg-primary hover:bg-primary/90"
          >
            {isBotResponding ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
            <span className="sr-only">Send</span>
          </Button>
          <Button
            type="button"
            size="icon"
            variant={isRecording ? 'destructive' : 'outline'}
            onClick={isRecording ? handleStopRecording : handleStartRecording}
            disabled={isBotResponding || isTranscribing}
            aria-label={isRecording ? 'Stop recording' : 'Start recording'}
          >
            {isTranscribing ? <Loader2 className="h-4 w-4 animate-spin" /> : (isRecording ? <Square /> : <Mic />)}
          </Button>
        </form>
        
        {/* Status indicators */}
        {isRecording && (
          <div className="flex items-center gap-2 mt-2 text-xs text-red-600">
            <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
            <span>Recording... Speak now</span>
          </div>
        )}
        {isTranscribing && (
          <div className="flex items-center gap-2 mt-2 text-xs text-blue-600">
            <Loader2 className="w-3 h-3 animate-spin" />
            <span>Processing your voice...</span>
          </div>
        )}
      </div>
    </div>
  );
}
