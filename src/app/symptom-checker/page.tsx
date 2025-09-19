
'use client';

import { useState, useRef, useEffect } from 'react';
import { symptomChecker, SymptomCheckerOutput } from '@/ai/flows/symptom-checker';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import {
  Loader2,
  Lightbulb,
  TriangleAlert,
  ShieldCheck,
  Pill,
  Siren,
  Mic,
  Bot,
  Play,
  User,
  HeartPulse,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { Separator } from '@/components/ui/separator';
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";


type Language = 'hi-IN' | 'pa-IN';
type ConversationState = 'idle' | 'greeting' | 'askingAge' | 'confirmingAge' | 'askingBloodGroup' | 'confirmingBloodGroup' | 'askingSymptoms' | 'confirmingSymptoms' | 'analyzing' | 'showingResults' | 'error';
type TranscriptItem = {
    actor: 'user' | 'bot';
    message: string;
};

export default function SymptomCheckerPage() {
  const [result, setResult] = useState<SymptomCheckerOutput | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isListening, setIsListening] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isClient, setIsClient] = useState(false);
  const [selectedLang, setSelectedLang] = useState<Language>('hi-IN');
  
  const [conversationState, setConversationState] = useState<ConversationState>('idle');
  const [transcript, setTranscript] = useState<TranscriptItem[]>([]);
  const [userData, setUserData] = useState({ age: 0, bloodGroup: '', symptoms: ''});

  const recognitionRef = useRef<SpeechRecognition | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const synthRef = useRef<SpeechSynthesis | null>(null);

  const addTranscript = (actor: 'user' | 'bot', message: string) => {
    setTranscript(prev => [...prev, { actor, message }]);
  };

  const speak = (text: string, onEnd?: () => void) => {
    if (!synthRef.current) return;
    stopListening();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'en-US';
    utterance.onstart = () => setIsPlaying(true);
    utterance.onend = () => {
      setIsPlaying(false);
      onEnd?.();
    };
    synthRef.current.speak(utterance);
  };
  
  const startListening = () => {
    if (recognitionRef.current && !isListening) {
      recognitionRef.current.lang = 'en-US';
      recognitionRef.current.start();
    }
  };

  const stopListening = () => {
    if (recognitionRef.current && isListening) {
      recognitionRef.current.stop();
    }
  };
  
  // Initialize on client
  useEffect(() => {
    setIsClient(true);
    if (typeof window !== 'undefined') {
        synthRef.current = window.speechSynthesis;

        if ('webkitSpeechRecognition' in window) {
            const recognition = new webkitSpeechRecognition();
            recognition.continuous = false;
            recognition.interimResults = false;

            recognition.onstart = () => setIsListening(true);
            recognition.onend = () => setIsListening(false);
            recognition.onerror = (event) => {
                console.error('Speech recognition error:', event.error);
                setIsListening(false);
            };

            recognitionRef.current = recognition;
        }

        audioRef.current = new Audio();
        audioRef.current.onplay = () => setIsPlaying(true);
        audioRef.current.onended = () => setIsPlaying(false);
    }
    
    return () => {
        recognitionRef.current?.stop();
        synthRef.current?.cancel();
        if (audioRef.current) {
            audioRef.current.pause();
            audioRef.current.src = '';
        }
    };
  }, []);

  // Main conversation logic
  useEffect(() => {
    if (!isClient) return;

    const processConversation = async () => {
      switch (conversationState) {
        case 'greeting':
          const greeting = "Hello, I am your personal health assistant. To get started, please tell me your age.";
          addTranscript('bot', greeting);
          speak(greeting, () => setConversationState('askingAge'));
          break;
        
        case 'askingAge':
            startListening();
            break;

        case 'confirmingAge':
            const age = userData.age;
            const confirmAgeText = `I have your age as ${age}. Is that correct?`;
            addTranscript('bot', confirmAgeText);
            speak(confirmAgeText, startListening);
            break;

        case 'askingBloodGroup':
            const askBloodGroupText = `Thank you. What is your blood group? For example, say A positive, or O negative.`;
            addTranscript('bot', askBloodGroupText);
            speak(askBloodGroupText, startListening);
            break;

        case 'confirmingBloodGroup':
            const confirmBloodGroupText = `I have your blood group as ${userData.bloodGroup}. Is that correct?`;
            addTranscript('bot', confirmBloodGroupText);
            speak(confirmBloodGroupText, startListening);
            break;

        case 'askingSymptoms':
            const askSymptomsText = `Got it. Now, please describe your symptoms.`;
            addTranscript('bot', askSymptomsText);
            speak(askSymptomsText, startListening);
            break;

        case 'analyzing':
            const analyzingText = `Thank you. Analyzing your symptoms now. Please wait a moment.`;
            addTranscript('bot', analyzingText);
            setIsLoading(true);
            try {
                const response = await symptomChecker({...userData, language: selectedLang});
                setResult(response);
                if (audioRef.current && response.audioDataUri) {
                    audioRef.current.src = response.audioDataUri;
                    audioRef.current.play();
                }
                setConversationState('showingResults');
            } catch (e) {
                console.error(e);
                setError('An error occurred. Please try again.');
                setConversationState('error');
            } finally {
                setIsLoading(false);
            }
            break;
        
        case 'error':
            const errorText = "I'm sorry, something went wrong. Please refresh the page to try again.";
            addTranscript('bot', errorText);
            speak(errorText);
            break;
      }
    };

    processConversation();

  }, [conversationState, isClient, userData, selectedLang]);

  // Handle speech recognition results
  useEffect(() => {
    const recognition = recognitionRef.current;
    if (!recognition) return;

    const handleResult = (event: SpeechRecognitionEvent) => {
        const transcript = event.results[0][0].transcript.trim().toLowerCase();
        addTranscript('user', transcript);
        stopListening();

        if (conversationState === 'askingAge') {
            const ageNum = parseInt(transcript.match(/\d+/)?.[0] || '0');
            if (ageNum > 0) {
                setUserData(prev => ({...prev, age: ageNum}));
                setConversationState('confirmingAge');
            } else {
                speak("I didn't catch that. Please state your age clearly.", startListening);
            }
        } else if (conversationState === 'confirmingAge') {
            if (transcript.includes('yes')) {
                setConversationState('askingBloodGroup');
            } else {
                speak("My apologies. Let's try again. What is your age?", () => setConversationState('askingAge'));
            }
        } else if (conversationState === 'askingBloodGroup') {
            const bloodGroup = transcript.replace(/ /g, '').replace('positive', '+').replace('negative', '-').toUpperCase();
            const validBloodGroups = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
            if(validBloodGroups.includes(bloodGroup)){
                setUserData(prev => ({...prev, bloodGroup: bloodGroup}));
                setConversationState('confirmingBloodGroup');
            } else {
                speak("I didn't recognize that blood group. Please say it again, for example, 'A positive'.", startListening);
            }
        } else if (conversationState === 'confirmingBloodGroup') {
             if (transcript.includes('yes')) {
                setConversationState('askingSymptoms');
            } else {
                speak("My apologies. Let's try again.", () => setConversationState('askingBloodGroup'));
            }
        } else if (conversationState === 'askingSymptoms') {
            if (transcript.length > 10) {
                setUserData(prev => ({...prev, symptoms: transcript}));
                setConversationState('analyzing');
            } else {
                speak("Please describe your symptoms in a bit more detail.", startListening);
            }
        }
    };

    recognition.onresult = handleResult;
    // Clean up the listener when the component unmounts or state changes
    return () => {
        recognition.onresult = null;
    };
  }, [conversationState]);


  const playAnalysisAudio = () => {
    if (audioRef.current && result?.audioDataUri) {
        if(isPlaying) {
            audioRef.current.pause();
            audioRef.current.currentTime = 0;
        } else {
             audioRef.current.play();
        }
    }
  }
  
  const getConfidenceClass = (confidence: 'low' | 'medium' | 'high') => {
    switch (confidence) {
      case 'high':
        return 'bg-destructive/80';
      case 'medium':
        return 'bg-yellow-500';
      case 'low':
        return 'bg-green-500';
      default:
        return 'bg-secondary';
    }
  };

  if (!isClient) {
    return (
        <div className="flex items-center justify-center h-64">
            <Loader2 className="h-12 w-12 animate-spin text-primary" />
        </div>
    );
  }

  const isConversationActive = conversationState !== 'idle' && conversationState !== 'showingResults' && conversationState !== 'error';

  return (
    <div className="container mx-auto max-w-3xl">
      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <div>
              <CardTitle className="font-headline">AI-Powered Symptom Analysis</CardTitle>
              <CardDescription>
                Have a conversation with our AI assistant to get insights. This is not a medical diagnosis.
              </CardDescription>
            </div>
            <RadioGroup defaultValue="hi-IN" onValueChange={(value: Language) => setSelectedLang(value)} className="flex gap-4 rounded-full bg-secondary p-2 shadow-inner border">
              <div className="flex items-center space-x-2">
                  <RadioGroupItem value="hi-IN" id="hi-IN" />
                  <Label htmlFor="hi-IN">Hindi</Label>
              </div>
              <div className="flex items-center space-x-2">
                  <RadioGroupItem value="pa-IN" id="pa-IN" />
                  <Label htmlFor="pa-IN">Punjabi</Label>
              </div>
            </RadioGroup>
          </div>
        </CardHeader>
        <CardContent>
            {conversationState === 'idle' && (
                <div className="text-center py-12">
                    <HeartPulse className="mx-auto h-16 w-16 text-primary mb-4" />
                    <h2 className="text-xl font-semibold">Ready to start your health check?</h2>
                    <p className="text-muted-foreground mt-2 mb-6">Click the button below to begin your conversation.</p>
                    <Button onClick={() => setConversationState('greeting')} size="lg">
                        <Mic className="mr-2" /> Start Conversation
                    </Button>
                </div>
            )}

            {isConversationActive && (
                 <div className="space-y-4 min-h-[200px] flex flex-col justify-center items-center">
                    <div className="flex items-center justify-center gap-4">
                        <Button size="icon" className={cn("w-24 h-24 rounded-full", isListening ? 'bg-destructive animate-pulse' : 'bg-primary')} onClick={isListening ? stopListening : startListening}>
                            {isListening ? <Mic className="h-10 w-10" /> : <Mic className="h-10 w-10" />}
                        </Button>
                    </div>
                    <p className="text-muted-foreground text-center">
                        {isListening ? "Listening..." : (isPlaying ? "Assistant is speaking..." : "Click mic to speak")}
                    </p>
                    <div className="w-full bg-secondary/50 rounded-lg p-4 mt-6 h-48 overflow-y-auto">
                        {transcript.map((item, index) => (
                             <div key={index} className={cn("flex items-start gap-3 my-2", item.actor === 'user' ? "justify-end" : "justify-start")}>
                                {item.actor === 'bot' && <Bot className="w-5 h-5 text-primary flex-shrink-0 mt-1" />}
                                <div className={cn("rounded-lg px-4 py-2 max-w-[80%]", item.actor === 'user' ? "bg-primary text-primary-foreground" : "bg-muted")}>
                                    <p className="text-sm">{item.message}</p>
                                </div>
                                {item.actor === 'user' && <User className="w-5 h-5 text-muted-foreground flex-shrink-0 mt-1" />}
                            </div>
                        ))}
                         {isLoading && (
                            <div className="flex items-center gap-3 my-2 justify-start">
                                <Bot className="w-5 h-5 text-primary flex-shrink-0 mt-1" />
                                <div className="rounded-lg px-4 py-2 bg-muted">
                                    <Loader2 className="w-5 h-5 animate-spin" />
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            )}


          {error && (
            <Alert variant="destructive" className="mt-6">
              <TriangleAlert className="h-4 w-4" />
              <AlertTitle>Error</AlertTitle>
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {result && (
            <div className="mt-8 space-y-6">
               <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold tracking-tight text-foreground font-headline flex items-center gap-2">
                    <Lightbulb className="text-yellow-500" />
                    Analysis Results
                </h2>
                {result.audioDataUri && (
                    <Button onClick={playAnalysisAudio} variant="outline" size="icon" disabled={isLoading}>
                        {isPlaying ? <Bot className="h-5 w-5 animate-pulse" /> : <Play className="h-5 w-5" />}
                        <span className="sr-only">Play audio summary</span>
                    </Button>
                )}
              </div>

              {result.possibleConditions.map((item, index) => (
                <Card key={index} className={cn(
                  "border-l-4",
                  item.isEmergency ? "border-destructive" : "border-primary"
                )}>
                  {item.isEmergency && (
                     <Alert variant="destructive" className="rounded-b-none border-0 border-b">
                      <Siren className="h-4 w-4" />
                       <AlertTitle className="font-headline">Potential Emergency</AlertTitle>
                       <AlertDescription>
                        Based on your symptoms, this could be a medical emergency. {item.doctorRecommendation}
                       </AlertDescription>
                     </Alert>
                  )}
                  <CardHeader>
                    <div className="flex justify-between items-start gap-4">
                        <div>
                            <CardTitle className="font-headline">{item.condition}</CardTitle>
                            <CardDescription className="mt-1">{item.explanation}</CardDescription>
                        </div>
                         <Badge className={cn("capitalize text-white whitespace-nowrap", getConfidenceClass(item.confidence))}>
                           {item.confidence} Confidence
                        </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                     <div>
                        <h4 className="font-semibold mb-2 flex items-center gap-2"><ShieldCheck size={16} />Common Symptoms</h4>
                        <div className="flex flex-wrap gap-2">
                          {item.symptoms.map((symptom, i) => (
                            <Badge key={i} variant="secondary">{symptom}</Badge>                          ))}
                        </div>
                     </div>
                     <Separator />
                      <div>
                        <h4 className="font-semibold mb-2 flex items-center gap-2"><Pill size={16} />OTC Medication Suggestions</h4>
                        <div className="flex flex-wrap gap-2">
                          {item.medicationSuggestions.map((med, i) => (
                            <Badge key={i} variant="outline">{med}</Badge>
                          ))}
                        </div>
                      </div>
                    {!item.isEmergency && (
                        <>
                        <Separator />
                        <div>
                            <h4 className="font-semibold mb-2">Doctor Recommendation</h4>
                            <p className="text-sm text-muted-foreground">{item.doctorRecommendation}</p>
                        </div>
                        </>
                    )}
                  </CardContent>
                </Card>
              ))}

              <Alert variant="default" className="bg-primary/10 border-primary/50">
                <TriangleAlert className="h-4 w-4 text-primary" />
                <AlertTitle className="font-headline text-primary">Important Disclaimer</AlertTitle>
                <AlertDescription className="text-primary/80">
                  {result.disclaimer} Always consult with a qualified healthcare provider for any medical concerns.
                </AlertDescription>
              </Alert>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
