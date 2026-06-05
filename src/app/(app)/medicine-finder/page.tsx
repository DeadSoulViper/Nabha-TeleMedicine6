
'use client';
import { useState, useActionState, useEffect, useRef } from 'react';
import { useFormStatus } from 'react-dom';
import Image from 'next/image';
import Link from 'next/link';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Search, Pill, MapPin, Bot, AlertCircle, BellRing, Mic, ArrowRight } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { runMedicineFinder, FormState } from './actions';
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert';
import { useToast } from '@/hooks/use-toast';
import { useVoiceRecognition } from '@/hooks/use-voice-recognition';
import { cn } from '@/lib/utils';
import { PlaceHolderImages } from '@/lib/placeholder-images';

const baseResults = [
  {
    id: 1,
    pharmacy: 'Ahuja Medical Hall',
    address: 'Sadar Bazar, Nabha, Punjab 147201',
    distance: '0.8 km',
  },
  {
    id: 2,
    pharmacy: 'Nabha Wellness Pharmacy',
    distance: '1.2 km',
    address: 'Opp. Civil Hospital, Nabha, Punjab 147201',
  },
  {
    id: 3,
    pharmacy: 'Community Medicos',
    distance: '1.8 km',
    address: 'Bhavanigarh Road, Nabha, Punjab 147201',
  },
  {
    id: 4,
    pharmacy: 'Singla Medicos',
    distance: '2.1 km',
    address: 'Near Ripudaman College, Nabha, Punjab 147201',
  },
  {
    id: 5,
    pharmacy: 'City Central Meds',
    distance: '2.5 km',
    address: 'Mall Road, Nabha, Punjab 147201'
  },
  {
    id: 6,
    pharmacy: 'HealthFirst Drugstore',
    distance: '3.1 km',
    address: 'Near Bus Stand, Nabha, Punjab 147201'
  },
  {
    id: 7,
    pharmacy: 'Royal Medical Store',
    distance: '3.5 km',
    address: 'Circular Road, Nabha, Punjab 147201',
  },
  {
    id: 8,
    pharmacy: 'Greenwood Pharmacy',
    distance: '4.8 km',
    address: 'Model Town, Nabha, Punjab 147201'
  },
];

const stockStatuses = ['In Stock', 'Low Stock', 'Out of Stock'];

type SearchResult = (typeof baseResults)[0] & { status: string };

const getStatusVariant = (status: string) => {
  switch (status) {
    case 'In Stock':
      return 'default';
    case 'Low Stock':
      return 'secondary';
    case 'Out of Stock':
      return 'destructive';
  }
};

const mapImage = PlaceHolderImages.find((img) => img.id === 'map-placeholder');


function SubmitButton() {
  const { pending } = useFormStatus();
  return (
     <Button type="submit" disabled={pending}>
        {pending ? (
            <>
                <Bot className="mr-2 h-4 w-4 animate-spin" />
                Searching...
            </>
        ) : (
            <>
                <Search className="mr-2 h-4 w-4" />
                Search
            </>
        )}
    </Button>
  )
}

export default function MedicineFinderPage() {
    const initialState: FormState = {
        message: '',
        isError: false,
    };
    const [state, formAction] = useActionState(runMedicineFinder, initialState);
    const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
    const [searchQuery, setSearchQuery] = useState('');
    const { toast } = useToast();
    const inputRef = useRef<HTMLInputElement>(null);

    const { isListening, toggleListening } = useVoiceRecognition({
      onTranscript: (text) => {
        setSearchQuery(text);
        if (inputRef.current) {
          inputRef.current.value = text;
        }
      },
    });

    useEffect(() => {
        if (state?.validationResult?.isGenuine) {
            // Generate dynamic stock statuses only once per successful search
            const dynamicResults = baseResults.map(pharmacy => ({
                ...pharmacy,
                // Assign a stock status. Force some to be 'Out of Stock' to test the feature.
                status: stockStatuses[Math.floor(Math.random() * stockStatuses.length)]
            })).sort((a, b) => {
                if (a.status === 'Out of Stock') return 1;
                if (b.status === 'Out of Stock') return -1;
                return 0;
            });
            setSearchResults(dynamicResults);
        } else {
            // Clear results if search is not genuine or there's an error
            setSearchResults([]);
        }
    }, [state]);

    const handleNotifyClick = (medicineName: string, pharmacyName: string) => {
        const newSubscription = {
            id: `sub_${Date.now()}`,
            medicineName,
            pharmacyName,
        };

        const existingSubscriptions = JSON.parse(localStorage.getItem('medicine_subscriptions') || '[]');
        
        // Prevent duplicate subscriptions
        const alreadySubscribed = existingSubscriptions.some(
            (sub: any) => sub.medicineName === medicineName && sub.pharmacyName === pharmacyName
        );

        if (!alreadySubscribed) {
            localStorage.setItem('medicine_subscriptions', JSON.stringify([...existingSubscriptions, newSubscription]));
            toast({
                title: 'Subscription Confirmed!',
                description: `We'll notify you on the dashboard when "${medicineName}" is back in stock at ${pharmacyName}.`,
            });
        } else {
            toast({
                variant: 'default',
                title: 'Already Subscribed',
                description: `You are already subscribed to notifications for "${medicineName}" at ${pharmacyName}.`,
            });
        }
    }


  return (
    <div className="space-y-8">
      <Card>
        <CardHeader>
          <CardTitle>Medicine Availability</CardTitle>
          <CardDescription>
            Search for medicines and check their availability in nearby pharmacies. Our AI will verify the medicine name first.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form action={formAction} className="flex items-center gap-2">
            <div className="relative flex-grow">
              <Input
                ref={inputRef}
                name="medicineName"
                type="text"
                placeholder="e.g., Dolo or use voice search"
                className="flex-grow pr-10"
                required
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className={cn("absolute right-1 top-1/2 -translate-y-1/2 h-8 w-8", isListening && "bg-destructive text-destructive-foreground")}
                  onClick={toggleListening}
                >
                  <Mic className="h-4 w-4" />
                </Button>
            </div>
            <SubmitButton />
          </form>
            {state?.isError && (
                <Alert variant="destructive" className="mt-4">
                  <AlertCircle className="h-4 w-4" />
                  <AlertTitle>Validation Error</AlertTitle>
                  <AlertDescription>{state.message}</AlertDescription>
                </Alert>
             )}
        </CardContent>
      </Card>

      {searchResults.length > 0 && state?.validationResult?.isGenuine ? (
        <div>
            <h2 className="text-2xl font-semibold mb-4 flex items-center gap-2">
                <Pill className="h-6 w-6 text-primary" />
                <span>Results for "{state.originalQuery}"</span>
            </h2>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-1 space-y-4">
                    {searchResults.map((result) => (
                    <Card key={result.id}>
                        <CardHeader>
                            <div className="flex items-center justify-between">
                                <CardTitle>{result.pharmacy}</CardTitle>
                                {result.status === 'Out of Stock' ? (
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={() => handleNotifyClick(state.validationResult!.correctedName, result.pharmacy)}
                                    >
                                        <BellRing className="mr-2 h-4 w-4" />
                                        Notify Me
                                    </Button>
                                ) : (
                                    <Badge variant={getStatusVariant(result.status) as any} className="text-sm px-3 py-1">
                                        {result.status}
                                    </Badge>
                                )}
                            </div>
                            <CardDescription className="flex items-center gap-2 pt-1">
                                <MapPin className="h-4 w-4" />
                                {result.distance} away
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                             <p className="text-sm text-muted-foreground mb-4">{result.address}</p>
                             <Button variant="outline" className="w-full" asChild>
                                  <Link
                                    href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
                                      result.address
                                    )}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                  >
                                    Get Directions <ArrowRight className="ml-2 h-4 w-4" />
                                  </Link>
                                </Button>
                        </CardContent>
                    </Card>
                    ))}
                </div>
                 <div className="lg:col-span-2">
                    <Card className="sticky top-4">
                        <CardContent className="p-2">
                             {mapImage && (
                                <Image
                                    src={mapImage.imageUrl}
                                    alt={mapImage.description}
                                    width={800}
                                    height={600}
                                    className="rounded-md w-full aspect-[4/3] object-cover"
                                    data-ai-hint={mapImage.imageHint}
                                />
                            )}
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
      ) : (
        <div className="text-center text-muted-foreground mt-16">
            <Pill className="mx-auto h-12 w-12"/>
            <p className="mt-4">{state?.message || 'Search for a medicine to see availability.'}</p>
        </div>
      )}
    </div>
  );
}
