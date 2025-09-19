
'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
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
  Bot,
  Mic,
  User,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { Separator } from '@/components/ui/separator';

type ConversationStage = 'idle' | 'askingAge' | 'askingBloodGroup' | 'askingSymptoms' | 'analyzing' | 'showingResults';
type Message = {
    sender: 'user' | 'ai';
    text: string;
};

const stagePrompts: Record<Exclude<ConversationStage, 'idle' | 'analyzing' | 'showingResults'>, string> = {
  askingAge: "Hello! I'm your AI health assistant. To start, please tell me your age.",
  askingBloodGroup: "Thank you. Now, what is your blood group?",
  askingSymptoms: "Got it. Please describe your symptoms for me.",
};

export default function SymptomCheckerPage() {
  const [result, setResult] = useState<SymptomCheckerOutput | null>(null);
  const [error, setError] = useState<string | null>(null);
  
  const [conversation, setConversation] = useState<Message[]>([]);
  const [stage, setStage] = useState<ConversationStage>('idle');

  const [age, setAge] = useState<number | null>(null);
  const [bloodGroup, setBloodGroup] = useState<string | null>(null);

  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const recognitionRef = useRef<SpeechRecognition | null>(null);

  const [isClient, setIsClient] = useState(false);
  useEffect(() => {
    setIsClient(true);
  }, []);

  const speak = useCallback((text: string) => {
    return new Promise<void>((resolve) => {
      if (!window.speechSynthesis) {
        setIsSpeaking(false);
        resolve();
        return;
      }
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.onstart = () => setIsSpeaking(true);
      utterance.onend = () => {
        setIsSpeaking(false);
        resolve();
      };
      utterance.onerror = () => {
        setIsSpeaking(false);
        resolve();
      };
      window.speechSynthesis.speak(utterance);
    });
  }, []);

  const listen = useCallback(() => {
    return new Promise<string>((resolve, reject) => {
      if (!recognitionRef.current) {
        reject("Speech recognition not available.");
        return;
      }
      
      const recognition = recognitionRef.current;
      recognition.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        resolve(transcript);
      };
      recognition.onerror = (event) => reject(event.error);
      recognition.onend = () => setIsListening(false);

      recognition.start();
      setIsListening(true);
    });
  }, []);
  
  const startConversation = useCallback(async () => {
    setConversation([]);
    setResult(null);
    setError(null);
    setStage('askingAge');
    const initialPrompt = stagePrompts['askingAge'];
    setConversation([{ sender: 'ai', text: initialPrompt }]);
    await speak(initialPrompt);

    try {
      // Ask for age
      const ageResponse = await listen();
      const parsedAge = parseInt(ageResponse.match(/\d+/)?.[0] || '', 10);
      if (!isNaN(parsedAge)) {
        setAge(parsedAge);
        setConversation(prev => [...prev, { sender: 'user', text: ageResponse }]);
        
        // Ask for blood group
        setStage('askingBloodGroup');
        const bloodGroupPrompt = stagePrompts['askingBloodGroup'];
        setConversation(prev => [...prev, { sender: 'ai', text: bloodGroupPrompt }]);
        await speak(bloodGroupPrompt);
        const bloodGroupResponse = await listen();
        setBloodGroup(bloodGroupResponse);
        setConversation(prev => [...prev, { sender: 'user', text: bloodGroupResponse }]);

        // Ask for symptoms
        setStage('askingSymptoms');
        const symptomsPrompt = stagePrompts['askingSymptoms'];
        setConversation(prev => [...prev, { sender: 'ai', text: symptomsPrompt }]);
        await speak(symptomsPrompt);
        const symptomsResponse = await listen();
        setConversation(prev => [...prev, { sender: 'user', text: symptomsResponse }]);

        // Analyze
        setStage('analyzing');
        const analysisPrompt = "Thank you. I'm analyzing your symptoms now. Please wait a moment.";
        setConversation(prev => [...prev, { sender: 'ai', text: analysisPrompt }]);
        await speak(analysisPrompt);

        const response = await symptomChecker({ age: parsedAge, bloodGroup: bloodGroupResponse, symptoms: symptomsResponse });
        setResult(response);
        setStage('showingResults');
        
        if (response.audioDataUri && audioRef.current) {
            audioRef.current.src = response.audioDataUri;
            audioRef.current.play().catch(e => console.error("Audio playback failed:", e));
        }

      } else {
        const invalidAge = "I'm sorry, I didn't catch a valid age. Please start over.";
        setConversation(prev => [...prev, {sender: 'ai', text: invalidAge}]);
        await speak(invalidAge);
        setStage('idle');
      }
    } catch(e) {
        console.error(e);
        const errorMessage = e instanceof Error && e.message === "no-speech" ? "I didn't catch that. Please try again." : "I'm sorry, an error occurred. Please try again.";
        setConversation(prev => [...prev, {sender: 'ai', text: errorMessage}]);
        speak(errorMessage);
        setError(errorMessage);
        setStage('idle');
    }
  }, [speak, listen]);

  useEffect(() => {
    if (typeof window !== 'undefined' && 'webkitSpeechRecognition' in window) {
      const recognition = new (window.webkitSpeechRecognition || window.SpeechRecognition)();
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = 'en-US';
      recognitionRef.current = recognition;
    }

    if (!audioRef.current) {
        audioRef.current = new Audio();
    }
    const currentAudioRef = audioRef.current;
    
    const onPlay = () => setIsSpeaking(true);
    const onEnded = () => setIsSpeaking(false);
    currentAudioRef.addEventListener('play', onPlay);
    currentAudioRef.addEventListener('pause', onEnded);
    currentAudioRef.addEventListener('ended', onEnded);
    
    return () => {
      if (currentAudioRef) {
        currentAudioRef.pause();
        currentAudioRef.removeEventListener('play', onPlay);
        currentAudioRef.removeEventListener('pause', onEnded);
        currentAudioRef.removeEventListener('ended', onEnded);
      }
      recognitionRef.current?.stop();
      if(window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
    }
  }, []);
  
  const getConfidenceClass = (confidence: 'low' | 'medium' | 'high') => {
    switch (confidence) {
      case 'high': return 'bg-destructive/80';
      case 'medium': return 'bg-yellow-500';
      case 'low': return 'bg-green-500';
      default: return 'bg-secondary';
    }
  };

  const isConversationActive = stage !== 'idle' && stage !== 'showingResults';

  return (
    <div className="container mx-auto max-w-3xl">
      <Card>
        <CardHeader>
          <CardTitle className="font-headline">AI-Powered Symptom Analysis</CardTitle>
          <CardDescription>
            {stage === 'idle' ? 'Press the microphone to start your voice-based health check-up.' : 'Follow the voice prompts to describe your symptoms.'} This is not a medical diagnosis.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isClient ? (
            <div className="flex flex-col items-center gap-6">
                <Button 
                    onClick={startConversation} 
                    disabled={isConversationActive || isListening || isSpeaking}
                    size="lg"
                    className={cn(
                        "rounded-full w-24 h-24 shadow-lg transition-all duration-300",
                        isListening && "bg-destructive animate-pulse",
                        isSpeaking && "bg-accent",
                        isConversationActive && "bg-gray-400"
                    )}
                >
                    {stage === 'analyzing' ? <Loader2 className="w-10 h-10 animate-spin" /> : <Mic className="w-10 h-10" />}
                </Button>

                <div className="w-full space-y-4 min-h-[100px]">
                    {conversation.map((msg, index) => (
                        <div key={index} className={cn("flex items-start gap-3", msg.sender === 'user' && "justify-end")}>
                            {msg.sender === 'ai' && <Bot className="w-6 h-6 text-primary flex-shrink-0 mt-1" />}
                            <div className={cn("p-3 rounded-lg max-w-[80%]", msg.sender === 'ai' ? 'bg-muted' : 'bg-primary text-primary-foreground')}>
                                <p>{msg.text}</p>
                            </div>
                            {msg.sender === 'user' && <User className="w-6 h-6 text-muted-foreground flex-shrink-0 mt-1" />}
                        </div>
                    ))}
                </div>
            </div>
          ) : (
            <div className="flex justify-center p-8">
              <Loader2 className="w-10 h-10 animate-spin" />
            </div>
          )}


          {error && (
            <Alert variant="destructive" className="mt-6">
              <TriangleAlert className="h-4 w-4" />
              <AlertTitle>Error</AlertTitle>
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {result && stage === 'showingResults' && (
            <div className="mt-8 space-y-6">
               <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold tracking-tight text-foreground font-headline flex items-center gap-2">
                    {isSpeaking ? <Bot className="text-primary animate-pulse" /> : <Lightbulb className="text-yellow-500" />}
                    Analysis Results
                </h2>
              </div>

              {result.possibleConditions.map((item, index) => (
                <Card key={index} className={cn( "border-l-4", item.isEmergency ? "border-destructive" : "border-primary" )}>
                  {item.isEmergency && (
                     <Alert variant="destructive" className="rounded-b-none border-0 border-b">
                      <Siren className="h-4 w-4" />
                       <AlertTitle className="font-headline">Potential Emergency</AlertTitle>
                       <AlertDescription> Based on your symptoms, this could be a medical emergency. {item.doctorRecommendation} </AlertDescription>
                     </Alert>
                  )}
                  <CardHeader>
                    <div className="flex justify-between items-start gap-4">
                        <div>
                            <CardTitle className="font-headline">{item.condition}</CardTitle>
                            <CardDescription className="mt-1">{item.explanation}</CardDescription>
                        </div>
                         <Badge className={cn("capitalize text-white whitespace-nowrap", getConfidenceClass(item.confidence))}> {item.confidence} Confidence </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                     <div>
                        <h4 className="font-semibold mb-2 flex items-center gap-2"><ShieldCheck size={16} />Common Symptoms</h4>
                        <div className="flex flex-wrap gap-2">
                          {item.symptoms.map((symptom, i) => (<Badge key={i} variant="secondary">{symptom}</Badge>))}
                        </div>
                     </div>
                     <Separator />
                      <div>
                        <h4 className="font-semibold mb-2 flex items-center gap-2"><Pill size={16} />OTC Medication Suggestions</h4>
                        <div className="flex flex-wrap gap-2">
                          {item.medicationSuggestions.map((med, i) => (<Badge key={i} variant="outline">{med}</Badge>))}
                        </div>
                      </div>
                    {!item.isEmergency && ( <> <Separator /> <div> <h4 className="font-semibold mb-2">Doctor Recommendation</h4> <p className="text-sm text-muted-foreground">{item.doctorRecommendation}</p> </div> </> )}
                  </CardContent>
                </Card>
              ))}

              <Alert variant="default" className="bg-primary/10 border-primary/50">
                <TriangleAlert className="h-4 w-4 text-primary" />
                <AlertTitle className="font-headline text-primary">Important Disclaimer</AlertTitle>
                <AlertDescription className="text-primary/80"> {result.disclaimer} Always consult with a qualified healthcare provider for any medical concerns. </AlertDescription>
              </Alert>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
