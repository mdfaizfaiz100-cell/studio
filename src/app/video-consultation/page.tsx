'use client';

import { useState, useRef, useEffect } from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert';
import { Video, Mic, MicOff, VideoOff, PhoneOff } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export default function VideoConsultationPage() {
  const [hasCameraPermission, setHasCameraPermission] = useState(true);
  const [isMicMuted, setIsMicMuted] = useState(false);
  const [isCamOff, setIsCamOff] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const { toast } = useToast();

  useEffect(() => {
    const getCameraPermission = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
        setHasCameraPermission(true);

        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      } catch (error) {
        console.error('Error accessing camera:', error);
        setHasCameraPermission(false);
        toast({
          variant: 'destructive',
          title: 'Camera Access Denied',
          description: 'Please enable camera permissions in your browser settings to use this feature.',
        });
      }
    };

    getCameraPermission();

    return () => {
        if (videoRef.current && videoRef.current.srcObject) {
            const stream = videoRef.current.srcObject as MediaStream;
            stream.getTracks().forEach(track => track.stop());
        }
    }
  }, [toast]);

  const toggleMic = () => {
    if(videoRef.current && videoRef.current.srcObject){
        const stream = videoRef.current.srcObject as MediaStream;
        stream.getAudioTracks().forEach(track => {
            track.enabled = !track.enabled;
            setIsMicMuted(!track.enabled);
        });
    }
  };

  const toggleCam = () => {
    if(videoRef.current && videoRef.current.srcObject){
        const stream = videoRef.current.srcObject as MediaStream;
        stream.getVideoTracks().forEach(track => {
            track.enabled = !track.enabled;
            setIsCamOff(!track.enabled);
        });
    }
  };

  const endCall = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(track => track.stop());
      videoRef.current.srcObject = null;
      toast({
        title: "Call Ended",
        description: "Your video consultation has ended.",
      });
    }
  };


  return (
    <div className="container mx-auto max-w-4xl">
      <Card>
        <CardHeader>
          <CardTitle className="font-headline">Video Consultation</CardTitle>
          <CardDescription>You are in a live video call.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="relative aspect-video bg-muted rounded-lg overflow-hidden border">
            <video ref={videoRef} className="w-full h-full object-cover" autoPlay muted playsInline />
            {!hasCameraPermission && (
              <div className="absolute inset-0 flex items-center justify-center bg-black/50">
                <Alert variant="destructive" className="w-auto">
                  <AlertTitle>Camera Access Required</AlertTitle>
                  <AlertDescription>
                    Please allow camera access to use this feature.
                  </AlertDescription>
                </Alert>
              </div>
            )}
            {isCamOff && hasCameraPermission && (
                 <div className="absolute inset-0 flex items-center justify-center bg-black/50">
                    <VideoOff className="w-16 h-16 text-white/70" />
                </div>
            )}
          </div>
          <div className="flex justify-center gap-4 mt-4">
            <Button onClick={toggleMic} variant={isMicMuted ? 'destructive' : 'outline'} size="icon" className="rounded-full w-14 h-14">
              {isMicMuted ? <MicOff /> : <Mic />}
              <span className="sr-only">{isMicMuted ? 'Unmute' : 'Mute'}</span>
            </Button>
            <Button onClick={toggleCam} variant={isCamOff ? 'destructive' : 'outline'} size="icon" className="rounded-full w-14 h-14">
              {isCamOff ? <VideoOff /> : <Video />}
               <span className="sr-only">{isCamOff ? 'Turn on camera' : 'Turn off camera'}</span>
            </Button>
             <Button onClick={endCall} variant="destructive" size="icon" className="rounded-full w-14 h-14">
              <PhoneOff />
               <span className="sr-only">End call</span>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
