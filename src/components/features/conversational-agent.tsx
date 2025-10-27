'use client';

import { useState, useRef, useEffect, type FormEvent } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Bot, Loader2, Send, User, Zap } from 'lucide-react';
import { getDialogflowResponse } from '@/app/actions';
import { Badge } from '../ui/badge';

interface Message {
  id: string;
  text: string;
  sender: 'user' | 'bot';
  suggestedExercise?: {
    id: string;
    title: string;
    description: string;
  };
}

export function ConversationalAgent() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollAreaRef = useRef<HTMLDivElement>(null);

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

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMessage: Message = { id: `user-${Date.now()}`, text: input, sender: 'user' };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);
    
    // Simulate bot thinking time
    await new Promise(resolve => setTimeout(resolve, 500));
    
    const botTypingMessage: Message = { id: `bot-typing-${Date.now()}`, text: '...', sender: 'bot' };
    setMessages(prev => [...prev, botTypingMessage]);
    scrollToBottom();

    try {
      const { response, suggestedExercise } = await getDialogflowResponse({ message: input });
      const botMessage: Message = { 
        id: `bot-${Date.now()}`, 
        text: response, 
        sender: 'bot',
        suggestedExercise
      };
      setMessages(prev => prev.filter(m => m.id !== botTypingMessage.id));
      setMessages(prev => [...prev, botMessage]);
    } catch (error) {
      console.error('Dialogflow error:', error);
      const errorMessage: Message = {
        id: `bot-error-${Date.now()}`,
        text: "I'm having a little trouble connecting right now. Please try again in a moment.",
        sender: 'bot',
      };
      setMessages(prev => prev.filter(m => m.id !== botTypingMessage.id));
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Bot />
          Conversational Companion
        </CardTitle>
        <CardDescription>
          Talk through your feelings with an empathetic AI companion, powered by the Gemini API.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-72 w-full pr-4" ref={scrollAreaRef}>
          <div className="space-y-4">
            {messages.map(message => (
              <div key={message.id} className={`flex items-start gap-3 ${message.sender === 'user' ? 'justify-end' : ''}`}>
                {message.sender === 'bot' && (
                  <Avatar className="w-8 h-8 border">
                    <AvatarFallback><Bot size={16} /></AvatarFallback>
                  </Avatar>
                )}
                <div className="flex flex-col gap-2">
                  <div className={`rounded-lg px-3 py-2 max-w-sm ${message.sender === 'user' ? 'bg-primary text-primary-foreground' : 'bg-muted'}`}>
                    {message.id.includes('typing') ? (
                      <div className="flex items-center gap-1.5">
                        <span className="h-2 w-2 rounded-full bg-slate-400 animate-bounce [animation-delay:-0.3s]"></span>
                        <span className="h-2 w-2 rounded-full bg-slate-400 animate-bounce [animation-delay:-0.15s]"></span>
                        <span className="h-2 w-2 rounded-full bg-slate-400 animate-bounce"></span>
                      </div>
                    ) : (
                      <p className="text-sm">{message.text}</p>
                    )}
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
          </div>
        </ScrollArea>
      </CardContent>
      <CardFooter>
        <form onSubmit={handleSubmit} className="flex w-full items-center space-x-2">
          <Input
            id="message"
            placeholder="Type your message..."
            className="flex-1"
            autoComplete="off"
            value={input}
            onChange={e => setInput(e.target.value)}
            disabled={isLoading}
          />
          <Button type="submit" size="icon" disabled={isLoading || !input.trim()}>
            {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
            <span className="sr-only">Send</span>
          </Button>
        </form>
      </CardFooter>
    </Card>
  );
}
