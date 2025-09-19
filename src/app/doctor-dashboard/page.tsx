
'use client';

import { useState, useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  CardDescription,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { providers, patients } from '@/lib/mock-data';
import { User, Shield, Pill, List, Syringe, LogOut } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

const loginSchema = z.object({
  providerId: z.string({ required_error: 'Please select your name.' }),
  password: z.string().min(1, 'Password is required.'),
});

export default function DoctorDashboardPage() {
  const [loggedInProviderId, setLoggedInProviderId] = useState<string | null>(null);
  const { toast } = useToast();

  const form = useForm<z.infer<typeof loginSchema>>({
    resolver: zodResolver(loginSchema),
  });

  const loggedInProvider = useMemo(() => {
    if (!loggedInProviderId) return null;
    return providers.find((p) => p.id === loggedInProviderId);
  }, [loggedInProviderId]);

  const filteredPatients = useMemo(() => {
    if (!loggedInProviderId) return [];
    return patients.filter((p) => p.providerId === loggedInProviderId);
  }, [loggedInProviderId]);

  function onLogin(values: z.infer<typeof loginSchema>) {
    const provider = providers.find((p) => p.id === values.providerId);
    if (provider && provider.password === values.password) {
      setLoggedInProviderId(values.providerId);
    } else {
      toast({
        title: "Login Failed",
        description: "Invalid credentials. Please try again.",
        variant: "destructive",
      });
    }
  }

  function handleLogout() {
    setLoggedInProviderId(null);
    form.reset();
  }

  if (!loggedInProviderId) {
    return (
       <div className="flex items-center justify-center min-h-[calc(100vh-10rem)]">
        <Card className="w-full max-w-md">
           <CardHeader>
            <CardTitle className="font-headline text-2xl">Doctor Portal Login</CardTitle>
            <CardDescription>
              Please enter your credentials to access the dashboard.
            </CardDescription>
           </CardHeader>
           <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onLogin)} className="space-y-6">
                <FormField
                  control={form.control}
                  name="providerId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Provider Name</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select your name..." />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {providers.map((provider) => (
                            <SelectItem key={provider.id} value={provider.id}>
                              {provider.name} - {provider.specialty}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                 <FormField
                  control={form.control}
                  name="password"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Password</FormLabel>
                      <FormControl>
                        <Input type="password" placeholder="••••••••" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <Button type="submit" className="w-full" size="lg">Login</Button>
              </form>
            </Form>
           </CardContent>
         </Card>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <header className="flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground font-headline">
            Doctor Dashboard
          </h1>
          <p className="mt-2 text-lg text-muted-foreground">
            Welcome, {loggedInProvider?.name}. Here are your assigned patients.
          </p>
        </div>
        <Button variant="outline" onClick={handleLogout}>
          <LogOut className="mr-2" />
          Logout
        </Button>
      </header>

      {filteredPatients.length > 0 ? (
        <div className="grid gap-6 md:grid-cols-2">
          {filteredPatients.map((patient) => (
            <Card key={patient.id} className="flex flex-col">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <User className="w-6 h-6 text-primary" />
                  {patient.name}
                </CardTitle>
              </CardHeader>
              <CardContent className="flex-grow space-y-4">
                <div>
                  <h3 className="font-semibold flex items-center gap-2 mb-2"><Shield size={16} />Allergies</h3>
                  <div className="flex flex-wrap gap-2">
                    {patient.healthRecords.allergies.length > 0 ? (
                      patient.healthRecords.allergies.map((allergy) => (
                        <Badge key={allergy} variant="secondary">
                          {allergy}
                        </Badge>
                      ))
                    ) : (<p className="text-sm text-muted-foreground">None reported.</p>)}
                  </div>
                </div>
                <Separator />
                  <div>
                  <h3 className="font-semibold flex items-center gap-2 mb-2"><Pill size={16} />Medications</h3>
                    <div className="space-y-2">
                    {patient.healthRecords.medications.length > 0 ? (
                      patient.healthRecords.medications.map((med) => (
                        <div key={med.name} className="text-sm">
                          <p className="font-medium">{med.name}</p>
                          <p className="text-muted-foreground">{med.dosage} - {med.frequency}</p>
                        </div>
                      ))
                    ) : (<p className="text-sm text-muted-foreground">None reported.</p>)}
                  </div>
                </div>
                <Separator />
                  <div>
                  <h3 className="font-semibold flex items-center gap-2 mb-2"><List size={16} />Conditions</h3>
                    <div className="flex flex-wrap gap-2">
                    {patient.healthRecords.conditions.length > 0 ? (
                      patient.healthRecords.conditions.map((condition) => (
                        <Badge key={condition} variant="outline">
                          {condition}
                        </Badge>
                      ))
                    ) : (<p className="text-sm text-muted-foreground">None reported.</p>)}
                  </div>
                </div>
                  <Separator />
                  <div>
                  <h3 className="font-semibold flex items-center gap-2 mb-2"><Syringe size={16} />Immunizations</h3>
                    <div className="space-y-2">
                      {patient.healthRecords.immunizations.length > 0 ? (
                        patient.healthRecords.immunizations.map((shot) => (
                        <div key={shot.name} className="flex justify-between items-center text-sm">
                          <span className="font-medium">{shot.name}</span>
                          <span className="text-muted-foreground">{new Date(shot.date).toLocaleDateString()}</span>
                        </div>
                      ))
                      ) : (<p className="text-sm text-muted-foreground">None reported.</p>)}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card>
          <CardContent className="p-6">
            <p className="text-muted-foreground text-center">
              No patients are currently assigned to you.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
