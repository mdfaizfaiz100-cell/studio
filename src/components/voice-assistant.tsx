'use client';

import { useState, useRef, useEffect } from 'react';
import { Mic, Loader2, Bot } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { voiceAssistant } from '@/ai/flows/voice-assistant';

export default function VoiceAssistant() {
  const [isListening, setIsListening] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const recognitionRef = useRef<SpeechRecognition | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    if (typeof window !== 'undefined' && 'webkitSpeechRecognition' in window) {
      const recognition = new webkitSpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = 'en-US';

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

  const handleCommand = async (command: string) => {
    setIsProcessing(true);
    try {
      const { audioDataUri } = await voiceAssistant({ command });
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

  return (
    <div className="fixed bottom-6 right-6 z-50">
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
