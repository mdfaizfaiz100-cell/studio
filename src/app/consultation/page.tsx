'use client';

import { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Mic, MicOff, Video, VideoOff, PhoneOff, User, Monitor } from 'lucide-react';

export default function ConsultationPage() {
  const [isMuted, setIsMuted] = useState(false);
  const [isCameraOff, setIsCameraOff] = useState(false);

  return (
    <div className="flex flex-col gap-6">
      <header>
        <h1 className="text-3xl font-bold tracking-tight text-foreground font-headline">Virtual Consultation</h1>
        <p className="mt-2 text-lg text-muted-foreground">
          Connecting with Dr. Evelyn Reed...
        </p>
      </header>

      <div className="relative aspect-video w-full">
        <Card className="w-full h-full overflow-hidden">
          <CardContent className="p-0 flex items-center justify-center bg-black h-full">
             <div className="text-center text-secondary-foreground">
                <Monitor className="w-16 h-16 mx-auto mb-4" />
                <p className="font-semibold">Provider's Video</p>
                <p className="text-sm text-muted-foreground">Waiting for provider to join...</p>
             </div>
          </CardContent>
        </Card>

        <Card className="absolute bottom-4 right-4 w-1/3 sm:w-1/4 max-w-[240px] aspect-[4/3] overflow-hidden border-2 border-primary bg-secondary">
          <CardContent className="p-0 flex items-center justify-center h-full">
            {isCameraOff ? (
                <div className="text-center text-secondary-foreground p-2">
                    <User className="w-8 h-8 md:w-10 md:h-10 mx-auto" />
                    <p className="text-sm font-semibold mt-2">You</p>
                </div>
            ) : (
                <div className="text-center text-secondary-foreground p-2">
                    <p className="text-sm font-semibold">Your video</p>
                    <p className="text-xs text-muted-foreground">(Placeholder)</p>
                </div>
            )}
          </CardContent>
        </Card>
      </div>

      <Card className="mt-4">
        <CardContent className="p-4 flex justify-center items-center gap-4">
          <Button
            variant={isMuted ? 'secondary' : 'outline'}
            size="lg"
            className="rounded-full w-16 h-16"
            onClick={() => setIsMuted(!isMuted)}
            aria-label={isMuted ? 'Unmute microphone' : 'Mute microphone'}
          >
            {isMuted ? <MicOff className="w-6 h-6" /> : <Mic className="w-6 h-6" />}
          </Button>
          <Button
            variant={isCameraOff ? 'secondary' : 'outline'}
            size="lg"
            className="rounded-full w-16 h-16"
            onClick={() => setIsCameraOff(!isCameraOff)}
            aria-label={isCameraOff ? 'Turn camera on' : 'Turn camera off'}
          >
            {isCameraOff ? <VideoOff className="w-6 h-6" /> : <Video className="w-6 h-6" />}
          </Button>
          <Button
            variant="destructive"
            size="lg"
            className="rounded-full w-16 h-16"
            aria-label="End call"
            onClick={() => alert('Call ended.')}
          >
            <PhoneOff className="w-6 h-6" />
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
