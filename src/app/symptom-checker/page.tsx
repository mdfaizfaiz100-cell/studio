
'use client';

import { useState, useRef, useEffect } from 'react';
import { useForm, SubmitHandler } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { symptomChecker, SymptomCheckerOutput } from '@/ai/flows/symptom-checker';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Loader2, Lightbulb, TriangleAlert, ShieldCheck, Pill, Siren, Mic, Bot, Play } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { Separator } from '@/components/ui/separator';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

const formSchema = z.object({
  symptoms: z.string().min(10, { message: 'Please describe your symptoms in at least 10 characters.' }),
  age: z.coerce.number().positive({ message: 'Please enter a valid age.' }).int(),
  bloodGroup: z.string().min(1, { message: 'Please select your blood group.' }),
});

type FormSchema = z.infer<typeof formSchema>;

export default function SymptomCheckerPage() {
  const [result, setResult] = useState<SymptomCheckerOutput | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isListening, setIsListening] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isClient, setIsClient] = useState(false);

  const recognitionRef = useRef<SpeechRecognition | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const form = useForm<FormSchema>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      symptoms: '',
      age: 0,
      bloodGroup: '',
    },
  });

  useEffect(() => {
    setIsClient(true);
    if (typeof window !== 'undefined' && 'webkitSpeechRecognition' in window) {
      const recognition = new webkitSpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = 'en-US';

      recognition.onstart = () => setIsListening(true);
      recognition.onend = () => setIsListening(false);
      recognition.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        form.setValue('symptoms', transcript);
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
  }, [form]);

  const toggleListening = () => {
    if (!recognitionRef.current) return;
    if (isListening) {
      recognitionRef.current.stop();
    } else {
      recognitionRef.current.start();
    }
  };

  const playAudio = () => {
    if (audioRef.current && result?.audioDataUri) {
        if(isPlaying) {
            audioRef.current.pause();
            audioRef.current.currentTime = 0;
        } else {
             audioRef.current.play();
        }
    }
  }


  const onSubmit: SubmitHandler<FormSchema> = async (data) => {
    setIsLoading(true);
    setError(null);
    setResult(null);

    try {
      const response = await symptomChecker(data);
      setResult(response);
      if (audioRef.current && response.audioDataUri) {
        audioRef.current.src = response.audioDataUri;
        audioRef.current.play();
      }
    } catch (e) {
      setError('An error occurred while checking symptoms. Please try again.');
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };
  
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
    return null;
  }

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
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <div className="grid md:grid-cols-4 gap-6 items-start">
                 <FormField
                  control={form.control}
                  name="age"
                  render={({ field }) => (
                    <FormItem className="md:col-span-1">
                      <FormLabel>Age</FormLabel>
                      <FormControl>
                        <Input type="number" placeholder="e.g., 35" {...field} onChange={e => field.onChange(e.target.value === '' ? 0 : parseInt(e.target.value, 10))} value={field.value || ''} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                 <FormField
                  control={form.control}
                  name="bloodGroup"
                  render={({ field }) => (
                    <FormItem className="md:col-span-1">
                        <FormLabel>Blood Group</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                            <SelectTrigger>
                                <SelectValue placeholder="Select" />
                            </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                                <SelectItem value="A+">A+</SelectItem>
                                <SelectItem value="A-">A-</SelectItem>
                                <SelectItem value="B+">B+</SelectItem>
                                <SelectItem value="B-">B-</SelectItem>
                                <SelectItem value="AB+">AB+</SelectItem>
                                <SelectItem value="AB-">AB-</SelectItem>
                                <SelectItem value="O+">O+</SelectItem>
                                <SelectItem value="O-">O-</SelectItem>
                            </SelectContent>
                        </Select>
                        <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="symptoms"
                  render={({ field }) => (
                    <FormItem className="md:col-span-2">
                      <FormLabel>Describe your symptoms</FormLabel>
                       <div className="relative">
                        <FormControl>
                            <Textarea
                            placeholder="e.g., 'I have a persistent cough, a slight fever, and a headache.'"
                            className="min-h-[120px] pr-12"
                            {...field}
                            />
                        </FormControl>
                         <Button
                            type="button"
                            size="icon"
                            variant={isListening ? 'destructive' : 'outline'}
                            onClick={toggleListening}
                            className="absolute right-2 top-2 h-8 w-8"
                          >
                            <Mic className="h-4 w-4" />
                          </Button>
                      </div>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <Button type="submit" disabled={isLoading}>
                {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Analyze Symptoms
              </Button>
            </form>
          </Form>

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
                    <Button onClick={playAudio} variant="outline" size="icon" disabled={isLoading}>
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
