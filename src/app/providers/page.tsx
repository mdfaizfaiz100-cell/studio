'use client';

import { useState, useMemo } from 'react';
import { providers } from '@/lib/mock-data';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Phone } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import Link from 'next/link';

export default function ProvidersPage() {
  const [searchTerm, setSearchTerm] = useState('');

  const filteredProviders = useMemo(() => {
    return providers.filter(
      (provider) =>
        provider.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        provider.specialty.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [searchTerm]);

  const getImage = (imageId: string) => {
    return PlaceHolderImages.find((img) => img.id === imageId);
  };

  return (
    <div className="flex flex-col gap-6">
      <header>
        <h1 className="text-3xl font-bold tracking-tight text-foreground font-headline">Find a Provider</h1>
        <p className="mt-2 text-lg text-muted-foreground">
          Search our directory of qualified healthcare professionals.
        </p>
      </header>
      <div className="sticky top-[-1rem] md:top-[-1.5rem] lg:top-[-2rem] z-10 bg-background/80 backdrop-blur-sm pt-4 pb-2 -mt-4">
        <Input
          type="search"
          placeholder="Search by name or specialty..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="max-w-md"
        />
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {filteredProviders.map((provider) => {
          const image = getImage(provider.imageId);
          return (
            <Card key={provider.id}>
              <CardHeader className="flex flex-row items-start gap-4">
                <Avatar className="w-16 h-16 border">
                  {image && <AvatarImage src={image.imageUrl} alt={provider.name} data-ai-hint={image.imageHint} />}
                  <AvatarFallback>{provider.name.charAt(0)}</AvatarFallback>
                </Avatar>
                <div>
                  <CardTitle className="font-headline">{provider.name}</CardTitle>
                  <CardDescription className="text-primary">{provider.specialty}</CardDescription>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-sm text-muted-foreground">{provider.bio}</p>
                <div className="flex flex-wrap items-center gap-4 text-sm">
                  <div className="flex items-center gap-2">
                    <Phone className="w-4 h-4 text-muted-foreground" />
                    <span>{provider.contact}</span>
                  </div>
                  <Button asChild>
                    <Link href="/appointments">
                      Book Appointment
                    </Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
      {filteredProviders.length === 0 && (
        <Card className="text-center py-12">
          <CardContent>
            <p className="text-muted-foreground">No providers match your search.</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
