import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Stethoscope, Users, Calendar, FileText, Bell, Video } from "lucide-react";
import Link from 'next/link';

const features = [
  {
    title: "Symptom Checker",
    description: "Get insights on your symptoms.",
    href: "/symptom-checker",
    icon: <Stethoscope className="w-8 h-8 text-primary" />,
  },
  {
    title: "Find a Provider",
    description: "Search for healthcare professionals.",
    href: "/providers",
    icon: <Users className="w-8 h-8 text-primary" />,
  },
  {
    title: "Book Appointment",
    description: "Schedule your next virtual visit.",
    href: "/appointments",
    icon: <Calendar className="w-8 h-8 text-primary" />,
  },
  {
    title: "Health Records",
    description: "Manage your medical information.",
    href: "/health-records",
    icon: <FileText className="w-8 h-8 text-primary" />,
  },
  {
    title: "Reminders",
    description: "Track appointments and medications.",
    href: "/reminders",
    icon: <Bell className="w-8 h-8 text-primary" />,
  },
  {
    title: "Video Consultation",
    description: "Start a video call with a provider.",
    href: "/video-consultation",
    icon: <Video className="w-8 h-8 text-primary" />,
  },
];

export default function Home() {
  return (
    <div className="flex flex-col gap-8">
      <header>
        <h1 className="text-3xl font-bold tracking-tight text-foreground md:text-4xl font-headline">
          Welcome to TeleMedicine
        </h1>
        <p className="mt-2 text-lg text-muted-foreground">
          Your trusted partner in virtual healthcare.
        </p>
      </header>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {features.map((feature) => (
          <Link href={feature.href} key={feature.title} className="group">
            <Card className="h-full transition-all duration-200 group-hover:border-primary group-hover:shadow-lg">
              <CardHeader className="flex flex-row items-center gap-4">
                {feature.icon}
                <div>
                  <CardTitle className="font-headline">{feature.title}</CardTitle>
                  <CardDescription>{feature.description}</CardDescription>
                </div>
              </CardHeader>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
