
'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { LogOut, Wifi, User, Settings } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { AppLogo } from '@/components/app-logo';
import Link from 'next/link';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';


export default function DoctorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const { toast } = useToast();
  const [doctor, setDoctor] = useState<{fullName: string, email: string} | null>(null);

  useEffect(() => {
    const doctorDataString = localStorage.getItem('telemedicine_doctor');
    if (doctorDataString) {
      setDoctor(JSON.parse(doctorDataString));
    } else {
      router.replace('/');
    }
  }, [router]);

   const getInitials = (name: string) => {
    return name ? name.split(' ').map(n => n[0]).join('') : '';
  }

  const handleLogout = () => {
    localStorage.removeItem('telemedicine_doctor');
    toast({
      title: 'Logged Out',
      description: 'You have been successfully logged out.',
    });
    router.push('/');
  };

  if (!doctor) {
    return (
        <div className="flex min-h-screen items-center justify-center">
            <p>Loading Doctor Dashboard...</p>
        </div>
    )
  }

  return (
    <div className="min-h-screen bg-secondary/50">
      <header className="sticky top-0 z-10 flex h-16 items-center justify-between border-b bg-background px-4 md:px-8">
        <Link href="/">
            <AppLogo />
        </Link>
        <div className="flex items-center gap-4">
            <Badge variant="outline" className="text-green-600 border-green-600 gap-2 pr-3 hidden sm:flex">
                <Wifi className="h-4 w-4" /> Available
            </Badge>
           
             <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <Button variant="ghost" className="relative h-10 w-10 rounded-full">
                        <Avatar className="h-10 w-10">
                            <AvatarFallback>{doctor ? getInitials(doctor.fullName) : 'D'}</AvatarFallback>
                        </Avatar>
                    </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-56" align="end" forceMount>
                    <DropdownMenuLabel className="font-normal">
                    <div className="flex flex-col space-y-1">
                        <p className="text-sm font-medium leading-none">Dr. {doctor.fullName}</p>
                        <p className="text-xs leading-none text-muted-foreground">
                        {doctor.email}
                        </p>
                    </div>
                    </DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem>
                        <Settings className="mr-2 h-4 w-4" />
                        <span>Settings</span>
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => alert('Availability settings not implemented.')}>
                        <Wifi className="mr-2 h-4 w-4" />
                        <span>Update Availability</span>
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={handleLogout}>
                        <LogOut className="mr-2 h-4 w-4" />
                        <span>Log out</span>
                    </DropdownMenuItem>
                </DropdownMenuContent>
            </DropdownMenu>
        </div>
      </header>
      <main className="p-4 md:p-8">
        <div className="max-w-7xl mx-auto">
            <div className="mb-6">
                <h1 className="text-3xl font-bold">Welcome back, Dr. {doctor.fullName}</h1>
                <p className="text-muted-foreground">Here's an overview of your virtual clinic for today.</p>
            </div>
            {children}
        </div>
      </main>
    </div>
  );
}

    