
'use client';

import { useState, useMemo } from 'react';
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  CardDescription,
} from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { providers, patients } from '@/lib/mock-data';
import { User, Shield, Pill, List, Syringe } from 'lucide-react';

export default function DoctorDashboardPage() {
  const [selectedProviderId, setSelectedProviderId] = useState<string | null>(null);

  const filteredPatients = useMemo(() => {
    if (!selectedProviderId) return [];
    return patients.filter((p) => p.providerId === selectedProviderId);
  }, [selectedProviderId]);

  return (
    <div className="flex flex-col gap-6">
      <header>
        <h1 className="text-3xl font-bold tracking-tight text-foreground font-headline">
          Doctor Dashboard
        </h1>
        <p className="mt-2 text-lg text-muted-foreground">
          View patient information and health records.
        </p>
      </header>

      <Card>
        <CardHeader>
          <CardTitle>Select a Provider</CardTitle>
          <CardDescription>
            Choose your name from the list to see your assigned patients.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Select onValueChange={setSelectedProviderId}>
            <SelectTrigger className="w-full max-w-md">
              <SelectValue placeholder="Select a provider..." />
            </SelectTrigger>
            <SelectContent>
              {providers.map((provider) => (
                <SelectItem key={provider.id} value={provider.id}>
                  {provider.name} - {provider.specialty}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      {selectedProviderId && (
        <>
          <h2 className="text-2xl font-bold tracking-tight">Your Patients</h2>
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
                  No patients are currently assigned to this provider.
                </p>
              </CardContent>
            </Card>
          )}
        </>
      )}
    </div>
  );
}
