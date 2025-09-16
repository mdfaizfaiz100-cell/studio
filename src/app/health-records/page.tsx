import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { healthRecords } from "@/lib/mock-data";
import { Badge } from "@/components/ui/badge";
import { List, Pill, Shield, Syringe } from "lucide-react";

export default function HealthRecordsPage() {
  return (
    <div className="flex flex-col gap-6">
      <header>
        <h1 className="text-3xl font-bold tracking-tight text-foreground font-headline">Personal Health Records</h1>
        <p className="mt-2 text-lg text-muted-foreground">
          A secure overview of your medical information.
        </p>
      </header>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader className="flex flex-row items-center gap-3">
            <Shield className="w-6 h-6 text-primary" />
            <CardTitle className="font-headline">Allergies</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {healthRecords.allergies.map((allergy) => (
                <Badge key={allergy} variant="secondary">{allergy}</Badge>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center gap-3">
            <Pill className="w-6 h-6 text-primary" />
            <CardTitle className="font-headline">Medications</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {healthRecords.medications.map((med, index) => (
              <div key={med.name}>
                <div className="font-semibold">{med.name}</div>
                <div className="text-sm text-muted-foreground">
                  {med.dosage} - {med.frequency}
                </div>
                {index < healthRecords.medications.length - 1 && <Separator className="mt-4" />}
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center gap-3">
            <List className="w-6 h-6 text-primary" />
            <CardTitle className="font-headline">Conditions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {healthRecords.conditions.map((condition) => (
                <Badge key={condition} variant="outline">{condition}</Badge>
              ))}
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center gap-3">
            <Syringe className="w-6 h-6 text-primary" />
            <CardTitle className="font-headline">Immunizations</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {healthRecords.immunizations.map((shot) => (
              <div key={shot.name} className="flex justify-between items-center text-sm">
                <span className="font-medium">{shot.name}</span>
                <span className="text-muted-foreground">{new Date(shot.date).toLocaleDateString()}</span>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
