'use client';

import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { reminders } from "@/lib/mock-data";
import { Bell, Calendar, Pill, Plus } from "lucide-react";
import { format } from "date-fns";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogTrigger,
  DialogClose,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";

export default function RemindersPage() {
  const { toast } = useToast();

  const handleAddReminder = () => {
    toast({
      title: "Reminder Set",
      description: "Your new reminder has been saved.",
    });
  };

  return (
    <div className="flex flex-col gap-6">
      <header className="flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground font-headline">Reminders</h1>
          <p className="mt-2 text-lg text-muted-foreground">
            Stay on top of your appointments and medications.
          </p>
        </div>
        
        <Dialog>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Add Reminder
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>Add New Reminder</DialogTitle>
              <DialogDescription>
                Set a new reminder. This is a demo and will not persist.
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="title" className="text-right">
                  Title
                </Label>
                <Input id="title" defaultValue="Take morning medication" className="col-span-3" />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="datetime" className="text-right">
                  Date/Time
                </Label>
                <Input id="datetime" type="datetime-local" className="col-span-3" />
              </div>
            </div>
            <DialogFooter>
              <DialogClose asChild>
                <Button type="button" onClick={handleAddReminder}>Save Reminder</Button>
              </DialogClose>
            </DialogFooter>
          </DialogContent>
        </Dialog>

      </header>

      <Card>
        <CardHeader>
          <CardTitle className="font-headline flex items-center gap-2"><Bell /> Upcoming Reminders</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {reminders
              .sort((a, b) => new Date(a.datetime).getTime() - new Date(b.datetime).getTime())
              .map((reminder) => (
                <div key={reminder.id} className="flex items-center gap-4 p-3 rounded-lg border bg-card hover:bg-secondary/50 transition-colors">
                  <div className="p-2 bg-primary/10 rounded-full">
                    {reminder.type === 'appointment' ? 
                      <Calendar className="w-5 h-5 text-primary" /> : 
                      <Pill className="w-5 h-5 text-primary" />}
                  </div>
                  <div className="flex-1">
                    <p className="font-semibold">{reminder.title}</p>
                    <p className="text-sm text-muted-foreground">
                      {format(new Date(reminder.datetime), "PPP 'at' p")}
                    </p>
                  </div>
                  <Button variant="ghost" size="sm">Dismiss</Button>
                </div>
              ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
