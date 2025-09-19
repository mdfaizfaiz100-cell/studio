
'use client';

import { useState, useRef, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { symptomChecker, SymptomCheckerOutput } from '@/ai/flows/symptom-checker';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import {
  Loader2,
  Lightbulb,
  TriangleAlert,
  ShieldCheck,
  Pill,
  Siren,
  Play,
  Bot
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { Separator } from '@/components/ui/separator';

const symptomSchema = z.object({
  symptoms: z.string().min(10, 'Please describe your symptoms in at least 10 characters.'),
  age: z.coerce.number().min(1, 'Please enter a valid age.').max(120, 'Please enter a valid age.'),
  bloodGroup: z.string().min(2, 'Please enter your blood group (e.g., A+, O-).'),
});

function SymptomCheckerForm({
    isLoading,
    onSubmit
}: {
    isLoading: boolean,
    onSubmit: (values: z.infer<typeof symptomSchema>) => void
}) {
    const form = useForm<z.infer<typeof symptomSchema>>({
        resolver: zodResolver(symptomSchema),
        defaultValues: {
            symptoms: '',
            age: undefined,
            bloodGroup: '',
        },
    });

    return (
        <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <FormField
                control={form.control}
                name="age"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Age</FormLabel>
                    <FormControl>
                      <Input type="number" placeholder="e.g., 35" {...field} value={field.value ?? ''} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="bloodGroup"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Blood Group</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., O+" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="symptoms"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Symptoms</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="e.g., I have a sore throat, headache, and a slight fever."
                        className="min-h-[100px]"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit" disabled={isLoading} className="w-full">
                {isLoading ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : null}
                Analyze Symptoms
              </Button>
            </form>
          </Form>
    )
}

export default function SymptomCheckerPage() {
  const [result, setResult] = useState<SymptomCheckerOutput | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);


  useEffect(() => {
    audioRef.current = new Audio();
    const currentAudioRef = audioRef.current;
    
    const onEnded = () => setIsPlaying(false);
    currentAudioRef.addEventListener('ended', onEnded);
    
    return () => {
      currentAudioRef.pause();
      currentAudioRef.removeEventListener('ended', onEnded);
    }
  }, []);

  async function onSubmit(values: z.infer<typeof symptomSchema>) {
    setIsLoading(true);
    setError(null);
    setResult(null);

    try {
      const response = await symptomChecker(values);
      setResult(response);
    } catch (e) {
      console.error(e);
      setError('An error occurred while analyzing your symptoms. Please try again.');
    } finally {
      setIsLoading(false);
    }
  }

  const playAnalysisAudio = () => {
    if (result?.audioDataUri && audioRef.current) {
      if(isPlaying) {
        audioRef.current.pause();
        audioRef.current.currentTime = 0;
        setIsPlaying(false);
      } else {
        audioRef.current.src = result.audioDataUri;
        audioRef.current.play();
        setIsPlaying(true);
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

  return (
    <div className="container mx-auto max-w-3xl">
      <Card>
        <CardHeader>
          <CardTitle className="font-headline">AI-Powered Symptom Analysis</CardTitle>
          <CardDescription>
            Describe your symptoms to get AI-powered insights. This is not a medical diagnosis.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isClient ? <SymptomCheckerForm isLoading={isLoading} onSubmit={onSubmit} /> : <div className="space-y-6"><div className="h-20" /><div className="h-20" /><div className="h-28" /><div className="h-10" /></div> }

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
                            <Badge key={i} variant="secondary">{symptom}</Badge>
                          ))}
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
