
'use client';

import { useState, useRef, useEffect } from 'react';
import { Mic, Loader2, Bot } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { voiceAssistant, VoiceAssistantInput } from '@/ai/flows/voice-assistant';
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Label } from "@/components/ui/label"


type Language = 'hi-IN' | 'pa-IN';

export default function VoiceAssistant() {
  const [isListening, setIsListening] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [selectedLang, setSelectedLang] = useState<Language>('hi-IN');
  const [mounted, setMounted] = useState(false);
  const recognitionRef = useRef<SpeechRecognition | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    setMounted(true);
    if (typeof window !== 'undefined' && 'webkitSpeechRecognition' in window) {
      const recognition = new webkitSpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = selectedLang;

      recognition.onstart = () => {
        setIsListening(true);
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognition.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        handleCommand(transcript);
      };

      recognition.onerror = (event) => {
        console.error('Speech recognition error:', event.error);
        setIsListening(false);
      };

      recognitionRef.current = recognition;
    }

    audioRef.current = new Audio();
    audioRef.current.onplay = () => setIsPlaying(true);
    audioRef.current.onended = () => setIsPlaying(false);

    return () => {
      recognitionRef.current?.stop();
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.src = '';
      }
    };
  }, []);

  useEffect(() => {
    if (recognitionRef.current) {
      recognitionRef.current.lang = selectedLang;
    }
  }, [selectedLang]);


  const handleCommand = async (command: string) => {
    setIsProcessing(true);
    try {
      const { audioDataUri } = await voiceAssistant({ command, language: selectedLang });
      if (audioRef.current) {
        audioRef.current.src = audioDataUri;
        audioRef.current.play();
      }
    } catch (error) {
      console.error('Error processing voice command:', error);
    } finally {
      setIsProcessing(false);
    }
  };

  const toggleListening = () => {
    if (!recognitionRef.current) {
      alert('Speech recognition is not supported in this browser.');
      return;
    }

    if (isListening) {
      recognitionRef.current.stop();
    } else {
      recognitionRef.current.start();
    }
  };

  const getButtonIcon = () => {
    if (isProcessing) {
      return <Loader2 className="animate-spin" />;
    }
    if (isPlaying) {
      return <Bot />;
    }
    return <Mic />;
  };

  if (!mounted) {
    return null;
  }

  return (
    <div className="fixed bottom-6 right-6 z-50 flex items-center gap-4">
       <RadioGroup defaultValue="hi-IN" onValueChange={(value: Language) => setSelectedLang(value)} className="flex gap-4 rounded-full bg-background p-2 shadow-lg border">
        <div className="flex items-center space-x-2">
            <RadioGroupItem value="hi-IN" id="hi-IN-va" />
            <Label htmlFor="hi-IN-va">Hindi</Label>
        </div>
        <div className="flex items-center space-x-2">
            <RadioGroupItem value="pa-IN" id="pa-IN-va" />
            <Label htmlFor="pa-IN-va">Punjabi</Label>
        </div>
      </RadioGroup>
      <Button
        size="lg"
        className={cn(
          'rounded-full w-16 h-16 shadow-lg transition-all duration-300',
          isListening ? 'bg-destructive' : 'bg-primary',
          (isProcessing || isPlaying) && 'bg-accent'
        )}
        onClick={toggleListening}
        disabled={isProcessing || isPlaying}
      >
        {getButtonIcon()}
      </Button>
    </div>
  );
}

    