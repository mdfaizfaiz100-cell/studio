
'use client';

import { useState, useRef, useEffect } from 'react';
import { MessageSquare, Loader2, Bot, Send, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  CardFooter,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';
import {
  voiceAssistant,
  VoiceAssistantInput,
} from '@/ai/flows/voice-assistant';

type Language = 'hi-IN' | 'pa-IN';
type Message = {
  sender: 'user' | 'ai';
  text: string;
  translation?: string;
};

export default function VoiceAssistant() {
  const [isOpen, setIsOpen] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [inputValue, setInputValue] = useState('');
  const [messages, setMessages] = useState<Message[]>([]);
  const [selectedLang, setSelectedLang] = useState<Language>('hi-IN');
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  
  const [isClient, setIsClient] = useState(false);
  useEffect(() => {
    setIsClient(true);
  }, []);

  useEffect(() => {
    if (isOpen) {
      setMessages([
        {
          sender: 'ai',
          text: 'Hello! How can I help you navigate the app today?',
        },
      ]);
    } else {
        setMessages([]);
        setInputValue('');
    }
  }, [isOpen]);

  useEffect(() => {
    if (scrollAreaRef.current) {
      scrollAreaRef.current.scrollTo({
        top: scrollAreaRef.current.scrollHeight,
        behavior: 'smooth',
      });
    }
  }, [messages]);

  const handleSendMessage = async () => {
    if (!inputValue.trim()) return;

    const newMessages: Message[] = [
      ...messages,
      { sender: 'user', text: inputValue },
    ];
    setMessages(newMessages);
    setInputValue('');
    setIsProcessing(true);

    try {
      const { responseText, responseTextEnglish } = await voiceAssistant({
        command: inputValue,
        language: selectedLang,
      });
      setMessages([
        ...newMessages,
        { sender: 'ai', text: responseTextEnglish, translation: responseText },
      ]);
    } catch (error) {
      console.error('Error processing command:', error);
      setMessages([
        ...newMessages,
        {
          sender: 'ai',
          text: "Sorry, I encountered an error. Please try again.",
        },
      ]);
    } finally {
      setIsProcessing(false);
    }
  };

  if (!isClient) {
    return null;
  }

  return (
    <>
      <div
        className={cn(
          'fixed bottom-6 right-6 z-40 transition-all duration-300',
          isOpen && 'opacity-0 translate-y-4 pointer-events-none'
        )}
      >
        <Button
          size="lg"
          className="rounded-full w-16 h-16 shadow-lg"
          onClick={() => setIsOpen(true)}
        >
          <MessageSquare />
        </Button>
      </div>

      <Card
        className={cn(
          'fixed bottom-6 right-6 z-50 w-full max-w-sm h-[60vh] flex flex-col transition-all duration-300',
          !isOpen && 'opacity-0 translate-y-4 pointer-events-none'
        )}
      >
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="flex items-center gap-2 font-headline">
            <Bot className="text-primary" /> AI Assistant
          </CardTitle>
          <Button variant="ghost" size="icon" onClick={() => setIsOpen(false)}>
            <X className="h-4 w-4" />
          </Button>
        </CardHeader>
        <CardContent className="flex-1 overflow-hidden p-0">
          <ScrollArea className="h-full p-6" ref={scrollAreaRef}>
            <div className="space-y-4">
              {messages.map((msg, index) => (
                <div
                  key={index}
                  className={cn(
                    'flex items-start gap-3',
                    msg.sender === 'user' && 'justify-end'
                  )}
                >
                  <div
                    className={cn(
                      'p-3 rounded-lg max-w-[80%]',
                      msg.sender === 'ai'
                        ? 'bg-muted'
                        : 'bg-primary text-primary-foreground'
                    )}
                  >
                    <p className="text-sm">{msg.text}</p>
                    {msg.translation && msg.text !== msg.translation && (
                        <p className="text-xs opacity-80 mt-1">{msg.translation}</p>
                    )}
                  </div>
                </div>
              ))}
              {isProcessing && (
                <div className="flex items-start gap-3">
                   <div className="p-3 rounded-lg bg-muted">
                    <Loader2 className="w-5 h-5 animate-spin text-primary" />
                  </div>
                </div>
              )}
            </div>
          </ScrollArea>
        </CardContent>
        <CardFooter>
          <form
            className="flex w-full gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage();
            }}
          >
            <Input
              placeholder="Type a command..."
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              disabled={isProcessing}
            />
            <Button type="submit" disabled={isProcessing}>
              <Send />
            </Button>
          </form>
        </CardFooter>
      </Card>
    </>
  );
}
