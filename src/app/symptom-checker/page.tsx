
'use client';

import { useState } from 'react';
import { useForm, SubmitHandler } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { symptomChecker, SymptomCheckerInput, SymptomCheckerOutput } from '@/ai/flows/symptom-checker';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Loader2, Lightbulb, TriangleAlert, ShieldCheck, Pill, Siren } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { Separator } from '@/components/ui/separator';

const formSchema = z.object({
  symptoms: z.string().min(10, { message: 'Please describe your symptoms in at least 10 characters.' }),
  age: z.coerce.number().positive({ message: 'Please enter a valid age.' }).int(),
});

type FormSchema = z.infer<typeof formSchema>;

export default function SymptomCheckerPage() {
  const [result, setResult] = useState<SymptomCheckerOutput | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const form = useForm<FormSchema>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      symptoms: '',
      age: undefined,
    },
  });

  const onSubmit: SubmitHandler<FormSchema> = async (data) => {
    setIsLoading(true);
    setError(null);
    setResult(null);

    try {
      const response = await symptomChecker(data);
      setResult(response);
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

  return (
    <div className="container mx-auto max-w-3xl">
      <Card>
        <CardHeader>
          <CardTitle className="font-headline">Symptom Checker</CardTitle>
          <CardDescription>
            Enter your symptoms and age below to get AI-powered insights. This is not a medical diagnosis.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <div className="grid md:grid-cols-4 gap-6">
                <FormField
                  control={form.control}
                  name="age"
                  render={({ field }) => (
                    <FormItem className="md:col-span-1">
                      <FormLabel>Age</FormLabel>
                      <FormControl>
                        <Input type="number" placeholder="e.g., 35" {...field} onChange={event => field.onChange(+event.target.value)} value={field.value ?? ''} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="symptoms"
                  render={({ field }) => (
                    <FormItem className="md:col-span-3">
                      <FormLabel>Describe your symptoms</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="e.g., 'I have a persistent cough, a slight fever, and a headache.'"
                          className="min-h-[120px]"
                          {...field}
                        />
                      </FormControl>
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
              <h2 className="text-2xl font-bold tracking-tight text-foreground font-headline flex items-center gap-2">
                <Lightbulb className="text-yellow-500" />
                AI-Powered Insights
              </h2>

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
