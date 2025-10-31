'use client';

import { useState, useRef, useEffect, type FormEvent } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Loader2, Mic, Send, Square, User, Zap } from 'lucide-react';
import { getDialogflowResponse, transcribeAudio, textToSpeech } from '@/app/actions';
import { useUser, useFirestore, useCollection, addDocumentNonBlocking, useMemoFirebase } from '@/firebase';
import { collection, query, where, orderBy, serverTimestamp } from 'firebase/firestore';
import { RaccuIconAnimated } from '../icons/misc';

interface Message {
  id?: string;
  text: string;
  sender: 'user' | 'bot';
  userId?: string;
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
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const audioRef = useRef<HTMLAudioElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);

  const { user } = useUser();
  const firestore = useFirestore();

  const messagesQuery = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    // Query the top-level 'conversations' collection for messages matching the current user's ID
    return query(
      collection(firestore, 'conversations'),
      where('userId', '==', user.uid),
      orderBy('timestamp', 'asc')
    );
  }, [firestore, user]);

  const { data: messages, isLoading: areMessagesLoading } = useCollection<Message>(messagesQuery);
  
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
    if (!messageText.trim() || !firestore || !user) return;
    
    const messagesRef = collection(firestore, 'conversations');

    // Save user message to Firestore with their userId
    addDocumentNonBlocking(messagesRef, {
      text: messageText,
      sender: 'user',
      userId: user.uid,
      timestamp: serverTimestamp(),
    });

    setIsBotResponding(true);

    try {
      // Get the last 10 messages for context
      const history = messages
        ? messages.slice(-10).map(m => ({ text: m.text, sender: m.sender as 'user' | 'bot' }))
        : [];

      const { response, suggestedExercise } = await getDialogflowResponse({
        message: messageText,
        history: history,
      });
      
      // Save bot response to Firestore with the user's ID
      addDocumentNonBlocking(messagesRef, {
        text: response,
        sender: 'bot',
        userId: user.uid,
        timestamp: serverTimestamp(),
        ...(suggestedExercise && { suggestedExercise }),
      });
      
      // Generate and play audio for the bot's response
      const { audioDataUri } = await textToSpeech({ text: response });
      playAudio(audioDataUri);

    } catch (error) {
      console.error('Dialogflow or TTS error:', error);
      const errorMessage = "I'm having a little trouble connecting right now. Please try again in a moment.";
      // Save error message to Firestore
      addDocumentNonBlocking(messagesRef, {
        text: errorMessage,
        sender: 'bot',
        userId: user.uid,
        timestamp: serverTimestamp(),
      });
      const { audioDataUri } = await textToSpeech({ text: errorMessage });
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


  const isLoading = areMessagesLoading || isBotResponding || isTranscribing;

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
            {areMessagesLoading && (
              <div className="flex justify-center items-center h-full">
                <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
              </div>
            )}
            {messages && messages.map(message => (
              <div key={message.id} className={`flex items-start gap-3 ${message.sender === 'user' ? 'justify-end' : ''}`}>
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
