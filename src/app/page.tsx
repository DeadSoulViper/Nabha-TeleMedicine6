
'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { AppLogo } from '@/components/app-logo';
import { Stethoscope, User, AlertCircle, HeartPulse } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { useToast } from '@/hooks/use-toast';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

const specialties = [
    "Cardiologist",
    "Dermatologist",
    "General Physician",
    "Gynecologist",
    "Neurologist",
    "Oncologist",
    "Ophthalmologist",
    "Orthopedic Surgeon",
    "Pediatrician",
    "Psychiatrist",
    "Urologist"
];

// In-memory storage for demonstration
let users: any[] = [];
let doctors: any[] = [];

if (typeof window !== 'undefined') {
  // Pre-populate with some default data if it's the first visit
  if (!localStorage.getItem('telemedicine_users')) {
      const defaultUsers = [
        { email: 'jane.smith@email.com', fullName: 'Jane Smith', password: 'password', phone: '9876543210', dob: '1990-05-15', gender: 'female', aadhaar: '123456789012', address: '123 Main St, Nabha' }
      ];
      localStorage.setItem('telemedicine_users', JSON.stringify(defaultUsers));
  }
   if (!localStorage.getItem('telemedicine_doctors')) {
      const defaultDoctors = [
        { email: 'priya.sharma@email.com', fullName: 'Priya Sharma', password: 'password', specialty: 'Cardiologist', licenseNumber: 'DOC123', experience: '12' },
        { email: 'rohan.mehra@email.com', fullName: 'Rohan Mehra', password: 'password', specialty: 'Neurologist', licenseNumber: 'DOC456', experience: '15' },
      ];
      localStorage.setItem('telemedicine_doctors', JSON.stringify(defaultDoctors));
  }

  users = JSON.parse(localStorage.getItem('telemedicine_users') || '[]');
  doctors = JSON.parse(localStorage.getItem('telemedicine_doctors') || '[]');
}

const saveUsers = () => localStorage.setItem('telemedicine_users', JSON.stringify(users));
const saveDoctors = () => localStorage.setItem('telemedicine_doctors', JSON.stringify(doctors));


// Cycles through available sample data keys for new users/doctors.
function getNextSampleDataKey(existingUsers: any[], userType: 'patient' | 'doctor'): string {
    const sampleKeys = userType === 'patient' 
        ? ['sampleUser1', 'sampleUser2'] 
        : ['sampleDoctor1', 'sampleDoctor2'];
        
    const lastUserWithKey = [...existingUsers].reverse().find(u => u.sampleDataKey);

    if (!lastUserWithKey) {
        return sampleKeys[0];
    }
    
    const lastIndex = sampleKeys.indexOf(lastUserWithKey.sampleDataKey);
    const nextIndex = (lastIndex + 1) % sampleKeys.length;
    
    return sampleKeys[nextIndex];
}

function LoginForm({ userType }: { userType: 'patient' | 'doctor' }) {
    const router = useRouter();
    const { toast } = useToast();
    const [error, setError] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);

    const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setIsLoading(true);
        setError(null);

        const formData = new FormData(e.currentTarget);
        const email = formData.get('email') as string;
        const password = formData.get('password') as string;

        setTimeout(() => {
            const userStore = userType === 'patient' ? users : doctors;
            const user = userStore.find(u => u.email === email && u.password === password);

            if (user) {
                toast({
                    title: 'Login Successful',
                    description: `Welcome back, ${user.fullName}!`,
                });
                if (userType === 'patient') {
                    // Always load the latest version from storage into the session
                    const latestUsers = JSON.parse(localStorage.getItem('telemedicine_users') || '[]');
                    const latestUser = latestUsers.find((u: any) => u.email === email);
                    localStorage.setItem('telemedicine_user', JSON.stringify(latestUser || user));
                    router.push('/dashboard');
                } else {
                    // Always load the latest version from storage into the session
                    const latestDoctors = JSON.parse(localStorage.getItem('telemedicine_doctors') || '[]');
                    const latestDoctor = latestDoctors.find((d: any) => d.email === email);
                    localStorage.setItem('telemedicine_doctor', JSON.stringify(latestDoctor || user));
                    router.push('/doctor/dashboard');
                }
            } else {
                setError('Invalid email or password. Please try again.');
                setIsLoading(false);
            }
        }, 1000);
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
             {error && (
                <Alert variant="destructive">
                    <AlertCircle className="h-4 w-4" />
                    <AlertTitle>Login Failed</AlertTitle>
                    <AlertDescription>{error}</AlertDescription>
                </Alert>
            )}
            <div className="space-y-2">
                <Label htmlFor={`${userType}-email-login`}>Email</Label>
                <Input id={`${userType}-email-login`} name="email" type="email" placeholder="name@example.com" required />
            </div>
            <div className="space-y-2">
                <Label htmlFor={`${userType}-password-login`}>Password</Label>
                <Input id={`${userType}-password-login`} name="password" type="password" required />
            </div>
            <Button type="submit" className="w-full" disabled={isLoading}>
                {isLoading ? 'Logging in...' : 'Log In'}
            </Button>
        </form>
    );
}

function PatientSignUpForm({ onSwitchToLogin }: { onSwitchToLogin: () => void }) {
    const { toast } = useToast();
    const [error, setError] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);

    const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setIsLoading(true);
        setError(null);

        const formData = new FormData(e.currentTarget);
        const password = formData.get('password') as string;
        const confirmPassword = formData.get('confirmPassword') as string;

        if (password !== confirmPassword) {
            setError('Passwords do not match.');
            setIsLoading(false);
            return;
        }

        const newUser = {
            fullName: formData.get('fullName') as string,
            email: formData.get('email') as string,
            password: password,
            phone: formData.get('phone') as string,
            dob: '',
            gender: '',
            aadhaar: '',
            address: '',
            sampleDataKey: getNextSampleDataKey(users, 'patient'),
        };

        setTimeout(() => {
            // Re-fetch users from localStorage inside timeout to get latest state
            const currentUsers = JSON.parse(localStorage.getItem('telemedicine_users') || '[]');
            if (currentUsers.some((u: any) => u.email === newUser.email)) {
                setError('A user with this email already exists.');
                setIsLoading(false);
                return;
            }
            users = [...currentUsers, newUser];
            saveUsers();
            toast({
                title: 'Account Created!',
                description: 'You can now log in with your credentials.',
            });
            onSwitchToLogin();
            setIsLoading(false);
        }, 1000);
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
             {error && (
                <Alert variant="destructive">
                    <AlertCircle className="h-4 w-4" />
                    <AlertTitle>Signup Failed</AlertTitle>
                    <AlertDescription>{error}</AlertDescription>
                </Alert>
            )}
            <div className="space-y-2">
                <Label htmlFor="patient-fullName-signup">Full Name</Label>
                <Input id="patient-fullName-signup" name="fullName" placeholder="e.g., John Doe" required />
            </div>
            <div className="space-y-2">
                <Label htmlFor="patient-email-signup">Email</Label>
                <Input id="patient-email-signup" name="email" type="email" placeholder="name@example.com" required />
            </div>
            <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                    <Label htmlFor="patient-password-signup">Password</Label>
                    <Input id="patient-password-signup" name="password" type="password" required />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="patient-confirmPassword-signup">Confirm Password</Label>
                    <Input id="patient-confirmPassword-signup" name="confirmPassword" type="password" required />
                </div>
            </div>
            <div className="space-y-2">
                <Label htmlFor="patient-phone-signup">Mobile Number</Label>
                <Input id="patient-phone-signup" name="phone" type="tel" placeholder="e.g., 9876543210" required />
            </div>
            <Button type="submit" className="w-full" disabled={isLoading}>
                {isLoading ? 'Creating Account...' : 'Sign Up'}
            </Button>
        </form>
    );
}

function DoctorSignUpForm({ onSwitchToLogin }: { onSwitchToLogin: () => void }) {
    const { toast } = useToast();
    const [error, setError] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);

    const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setIsLoading(true);
        setError(null);
        
        const formData = new FormData(e.currentTarget);
        const password = formData.get('password') as string;
        const confirmPassword = formData.get('confirmPassword') as string;

        if (password !== confirmPassword) {
            setError('Passwords do not match.');
            setIsLoading(false);
            return;
        }
        
        const newDoctor = {
            fullName: formData.get('fullName') as string,
            email: formData.get('email') as string,
            password: password,
            phone: formData.get('phone') as string,
            specialty: formData.get('specialty') as string,
            licenseNumber: formData.get('licenseNumber') as string,
            experience: formData.get('experience') as string,
            sampleDataKey: getNextSampleDataKey(doctors, 'doctor'),
        };
        
        setTimeout(() => {
            const currentDoctors = JSON.parse(localStorage.getItem('telemedicine_doctors') || '[]');
            if (currentDoctors.some((d: any) => d.email === newDoctor.email)) {
                setError('A doctor with this email already exists.');
                setIsLoading(false);
                return;
            }

            doctors = [...currentDoctors, newDoctor];
            saveDoctors();
            toast({
                title: 'Registration Successful',
                description: `Thank you, Dr. ${newDoctor.fullName}. You can now log in.`,
            });
            onSwitchToLogin();
            setIsLoading(false);
        }, 1000);
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
             {error && (
                <Alert variant="destructive">
                    <AlertCircle className="h-4 w-4" />
                    <AlertTitle>Registration Failed</AlertTitle>
                    <AlertDescription>{error}</AlertDescription>
                </Alert>
            )}
            <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                    <Label htmlFor="doctor-fullName-signup">Full Name</Label>
                    <Input id="doctor-fullName-signup" name="fullName" placeholder="Dr. Jane Smith" required />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="doctor-phone-signup">Mobile Number</Label>
                    <Input id="doctor-phone-signup" name="phone" type="tel" required />
                </div>
            </div>
            <div className="space-y-2">
                <Label htmlFor="doctor-email-signup">Email</Label>
                <Input id="doctor-email-signup" name="email" type="email" placeholder="doctor@example.com" required />
            </div>
            <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                    <Label htmlFor="doctor-password-signup">Password</Label>
                    <Input id="doctor-password-signup" name="password" type="password" required />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="doctor-confirmPassword-signup">Confirm Password</Label>
                    <Input id="doctor-confirmPassword-signup" name="confirmPassword" type="password" required />
                </div>
            </div>
             <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                    <Label htmlFor="specialty">Specialty</Label>
                    <Select name="specialty" required>
                        <SelectTrigger id="specialty">
                            <SelectValue placeholder="Select specialty" />
                        </SelectTrigger>
                        <SelectContent>
                            {specialties.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                        </SelectContent>
                    </Select>
                </div>
                <div className="space-y-2">
                    <Label htmlFor="licenseNumber">Medical License No.</Label>
                    <Input id="licenseNumber" name="licenseNumber" required />
                </div>
            </div>
            <div className="space-y-2">
                <Label htmlFor="experience">Years of Experience</Label>
                <Input id="experience" name="experience" type="number" required />
            </div>
            <Button type="submit" className="w-full" disabled={isLoading}>
                 {isLoading ? 'Creating Account...' : 'Create Professional Account'}
            </Button>
        </form>
    );
}


export default function AuthPage() {
    const [patientTab, setPatientTab] = useState('login');
    const [doctorTab, setDoctorTab] = useState('login');

    return (
        <div className="grid md:grid-cols-2 min-h-screen w-full">
            <div className="hidden md:flex flex-col items-center justify-center bg-primary text-primary-foreground p-8 space-y-8">
                <AppLogo variant="bright" />
                <div className="border-t border-primary-foreground/20 pt-8 w-full max-w-xs text-center text-primary-foreground/70">
                    <p>Designed for India</p>
                </div>
            </div>
            
            <div className="flex flex-col items-center justify-center p-4 sm:p-8 bg-secondary/50">
                 <div className="md:hidden mb-8 text-center">
                    <AppLogo variant="bright" />
                </div>

                <Tabs defaultValue="patient" className="w-full max-w-md">
                    <TabsList className="grid w-full grid-cols-2 h-12">
                        <TabsTrigger value="patient" className="h-full text-base">
                            <User className="mr-2" /> Patient
                        </TabsTrigger>
                        <TabsTrigger value="doctor" className="h-full text-base">
                            <Stethoscope className="mr-2" /> Doctor
                        </TabsTrigger>
                    </TabsList>
                    
                    <TabsContent value="patient">
                        <Card className="border-0 shadow-none sm:border sm:shadow-sm">
                            <CardHeader>
                                <CardTitle>Patient Portal</CardTitle>
                                <CardDescription>Access your health records and book appointments.</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <Tabs value={patientTab} onValueChange={setPatientTab} className="w-full">
                                    <TabsList className="grid w-full grid-cols-2">
                                        <TabsTrigger value="login">Login</TabsTrigger>
                                        <TabsTrigger value="signup">Sign Up</TabsTrigger>
                                    </TabsList>
                                    <TabsContent value="login" className="pt-4">
                                        <LoginForm userType="patient" />
                                    </TabsContent>
                                    <TabsContent value="signup" className="pt-4">
                                        <PatientSignUpForm onSwitchToLogin={() => setPatientTab('login')} />
                                    </TabsContent>
                                </Tabs>
                            </CardContent>
                        </Card>
                    </TabsContent>

                    <TabsContent value="doctor">
                        <Card className="border-0 shadow-none sm:border sm:shadow-sm">
                            <CardHeader>
                                <CardTitle>Doctor Portal</CardTitle>
                                <CardDescription>Manage your patients and consultations.</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <Tabs value={doctorTab} onValueChange={setDoctorTab} className="w-full">
                                    <TabsList className="grid w-full grid-cols-2">
                                        <TabsTrigger value="login">Login</TabsTrigger>
                                        <TabsTrigger value="signup">Register</TabsTrigger>
                                    </TabsList>
                                    <TabsContent value="login" className="pt-4">
                                        <LoginForm userType="doctor" />
                                    </TabsContent>
                                    <TabsContent value="signup" className="pt-4">
                                        <DoctorSignUpForm onSwitchToLogin={() => setDoctorTab('login')} />
                                    </TabsContent>
                                </Tabs>
                            </CardContent>
                        </Card>
                    </TabsContent>
                </Tabs>
            </div>
        </div>
    );
}
