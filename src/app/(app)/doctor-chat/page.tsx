'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Star, MessageSquare } from 'lucide-react';
import { getDoctors, type Doctor } from '@/lib/services/doctors';
import { Badge } from '@/components/ui/badge';

export default function SelectDoctorChatPage() {
  const [doctors, setDoctors] = useState<Doctor[]>([]);

  useEffect(() => {
    async function fetchDoctors() {
      const fetchedDoctors = await getDoctors();
      setDoctors(fetchedDoctors);
    }
    fetchDoctors();
  }, []);

  return (
    <div className="space-y-6">
       <Card>
        <CardHeader>
          <CardTitle>Chat with a Doctor</CardTitle>
          <CardDescription>Select an available doctor to start a text consultation.</CardDescription>
        </CardHeader>
      </Card>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {doctors.map((doctor) => (
          <Card key={doctor.id} className="flex flex-col">
            <CardHeader className="flex flex-row items-center gap-4">
              <Avatar className="h-20 w-20 border">
                 <AvatarImage src={doctor.avatar} alt={doctor.name} />
                 <AvatarFallback>{doctor.name.charAt(0)}</AvatarFallback>
              </Avatar>
              <div>
                <CardTitle>{doctor.name}</CardTitle>
                <CardDescription>{doctor.specialty}</CardDescription>
                <p className="text-sm text-muted-foreground mt-1">
                  {doctor.experience} years experience
                </p>
              </div>
            </CardHeader>
            <CardContent className="flex-grow space-y-2">
               <div className="flex items-center gap-1">
                <Star className="w-5 h-5 fill-yellow-400 text-yellow-400" />
                <span className="font-semibold">{doctor.rating}</span>
                <span className="text-sm text-muted-foreground">
                  ({doctor.reviews} reviews)
                </span>
              </div>
               <div>
                {doctor.available ? (
                    <Badge variant="default">Available Now</Badge>
                ) : (
                    <Badge variant="secondary">Offline</Badge>
                )}
               </div>
            </CardContent>
            <CardFooter>
              <Button className="w-full" asChild disabled={!doctor.available}>
                 <Link href={`/doctor-chat/${doctor.id}`}>
                    <MessageSquare className="mr-2 h-4 w-4" />
                    Start Chat
                 </Link>
              </Button>
            </CardFooter>
          </Card>
        ))}
      </div>
    </div>
  );
}
