'use client';

import { useState, useRef, useEffect, type FormEvent } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Loader2, Mic, Send, Square, User, Zap } from 'lucide-react';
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
  const [messages, setMessages] = useState<Message[]>([]);
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const audioRef = useRef<HTMLAudioElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);

  const { user } = useUser();
  const database = useDatabase();

  const scrollToBottom = () => {
    if (scrollAreaRef.current) {
      scrollAreaRef.current.scrollTo({
        top: scrollAreaRef.current.scrollHeight,
        behavior: 'smooth',
      });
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

      // Try to use the new personalized chat response first
      try {
        const personalizedResponse = await getPersonalizedChatResponse({
          message: messageText,
          chatHistory: formattedChatHistory,
          userPreferences: formattedPreferences,
        });
        
        response = personalizedResponse.response;
        suggestedExercise = personalizedResponse.suggestedExercise;
      } catch (personalizedError) {
        console.warn('Personalized chat failed, falling back to Dialogflow:', personalizedError);
        
        // Fallback to Dialogflow if personalized response fails
        const history = messages.slice(-10);
        const dialogflowResponse = await getDialogflowResponse({
          message: messageText,
          history: history,
        });
        
        response = dialogflowResponse.response;
        suggestedExercise = dialogflowResponse.suggestedExercise;
      }
      
      const botMessage: Message = {
        text: response,
        sender: 'bot',
        timestamp: serverTimestamp(),
        ...(suggestedExercise && { suggestedExercise }),
      };
      setMessages(prev => [...prev, botMessage]);
      push(conversationRef, botMessage);
      
      const { audioDataUri } = await textToSpeech({ text: response });
      playAudio(audioDataUri);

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
      const { audioDataUri } = await textToSpeech({ text: errorMessageText });
      playAudio(audioDataUri);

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
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <RaccuIconAnimated className="w-8 h-8" />
          Chat with Raccu
        </CardTitle>
        <CardDescription>
          Hey there! I’m Raccu, your little emotional support buddy. Here to listen, understand, and help you feel better.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-72 w-full pr-4" ref={scrollAreaRef}>
          <div className="space-y-4">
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
        </ScrollArea>
        <audio ref={audioRef} className="hidden" />
      </CardContent>
      <CardFooter>
        <form onSubmit={handleSubmit} className="flex w-full items-center space-x-2">
          <Input
            id="message"
            placeholder="Type or record your message..."
            className="flex-1"
            autoComplete="off"
            value={input}
            onChange={e => setInput(e.target.value)}
            disabled={isLoading}
          />
          <Button type="submit" size="icon" disabled={isLoading || !input.trim()}>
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
      </CardFooter>
    </Card>
  );
}
