
'use client';
import Image from 'next/image';
import { useState, useEffect } from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Star, CreditCard, ShieldCheck } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import { getDoctors, type Doctor } from '@/lib/services/doctors';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';

const timeSlots = [
  '09:00 AM',
  '09:30 AM',
  '10:00 AM',
  '10:30 AM',
  '11:00 AM',
  '02:00 PM',
  '02:30 PM',
  '03:00 PM',
];

type BookingStep = 'schedule' | 'payment' | 'confirmation';

export default function AppointmentsPage() {
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [selectedDoctor, setSelectedDoctor] = useState<Doctor | null>(null);
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date());
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const [bookingStep, setBookingStep] = useState<BookingStep>('schedule');
  const [paymentMethod, setPaymentMethod] = useState('card');
  const [isProcessing, setIsProcessing] = useState(false);
  const { toast } = useToast();
  const [currentUser, setCurrentUser] = useState<{ email: string } | null>(null);

  useEffect(() => {
    async function fetchDoctors() {
      const fetchedDoctors = await getDoctors();
      setDoctors(fetchedDoctors);
    }
    fetchDoctors();
    
    const userString = localStorage.getItem('telemedicine_user');
    if (userString) {
        setCurrentUser(JSON.parse(userString));
    }
  }, []);

  const handleBookNow = (doctor: Doctor) => {
    setSelectedDoctor(doctor);
    setSelectedTime(null);
    setBookingStep('schedule');
  };

  const handleProceedToPayment = () => {
    if (selectedDate && selectedTime) {
      setBookingStep('payment');
    }
  };

  const handlePayment = () => {
    setIsProcessing(true);
    setTimeout(() => {
      if (selectedDoctor && selectedDate && selectedTime && currentUser) {
        const newAppointment = {
          id: `appt_${Date.now()}`,
          userEmail: currentUser.email, // Associate appointment with user
          type: 'Doctor' as const,
          name: selectedDoctor.name,
          details: selectedDoctor.specialty,
          date: selectedDate.toISOString().split('T')[0],
          time: selectedTime,
          avatar: selectedDoctor.avatar,
          dataAiHint: selectedDoctor.dataAiHint,
          doctorId: selectedDoctor.id,
        };

        const existingAppointments = JSON.parse(localStorage.getItem('telemedicine_appointments') || '[]');
        localStorage.setItem('telemedicine_appointments', JSON.stringify([...existingAppointments, newAppointment]));
        
        toast({
          title: 'Appointment Booked!',
          description: `Your consultation with ${selectedDoctor.name} is confirmed for ${selectedDate.toLocaleDateString()} at ${selectedTime}.`,
        });
        setBookingStep('confirmation');
      }
      setIsProcessing(false);
    }, 2000); // Simulate payment processing delay
  };

  const closeDialog = () => {
    setSelectedDoctor(null);
    // Reset to initial state after a small delay to allow animation
    setTimeout(() => {
      setBookingStep('schedule');
      setIsProcessing(false);
    }, 300);
  }

  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {doctors.map((doctor) => (
          <Card key={doctor.id} className="flex flex-col">
            <CardHeader className="flex flex-row items-center gap-4">
              <Image
                src={doctor.avatar}
                alt={doctor.name}
                width={80}
                height={80}
                className="rounded-full border-2 border-primary"
                data-ai-hint={doctor.dataAiHint}
              />
              <div>
                <CardTitle>{doctor.name}</CardTitle>
                <CardDescription>{doctor.specialty}</CardDescription>
                <p className="text-sm text-muted-foreground mt-1">
                  {doctor.experience} years of experience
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
               <p className="text-lg font-bold text-primary">₹{doctor.consultationFee}</p>
            </CardContent>
            <CardFooter>
              <Button
                className="w-full"
                onClick={() => handleBookNow(doctor)}
                disabled={!doctor.available}
              >
                {doctor.available ? 'Book Consultation' : 'Unavailable'}
              </Button>
            </CardFooter>
          </Card>
        ))}
      </div>
      <Dialog open={!!selectedDoctor} onOpenChange={closeDialog}>
        <DialogContent className="sm:max-w-4xl">
          {selectedDoctor && bookingStep === 'schedule' && (
            <>
              <DialogHeader>
                <DialogTitle>Schedule with {selectedDoctor?.name}</DialogTitle>
                <DialogDescription>
                  Select a date and time for your consultation. Fee: ₹{selectedDoctor.consultationFee}
                </DialogDescription>
              </DialogHeader>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 py-4">
                <div>
                  <Calendar
                    mode="single"
                    selected={selectedDate}
                    onSelect={setSelectedDate}
                    disabled={(date) => date < new Date(new Date().setHours(0,0,0,0))}
                    className="rounded-md border"
                  />
                </div>
                <div className="flex flex-col gap-2">
                    <h4 className="font-medium text-center md:text-left">Available Slots</h4>
                    <div className="grid grid-cols-2 gap-2 max-h-64 overflow-y-auto pr-2">
                        {timeSlots.map(time => (
                            <Button 
                                key={time}
                                variant={selectedTime === time ? 'default' : 'outline'}
                                onClick={() => setSelectedTime(time)}
                            >
                                {time}
                            </Button>
                        ))}
                    </div>
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={closeDialog}>Cancel</Button>
                <Button onClick={handleProceedToPayment} disabled={!selectedDate || !selectedTime}>
                    Proceed to Pay ₹{selectedDoctor.consultationFee}
                </Button>
              </DialogFooter>
            </>
          )}

          {selectedDoctor && bookingStep === 'payment' && (
              <>
                 <DialogHeader>
                    <DialogTitle>Complete Your Payment</DialogTitle>
                    <DialogDescription>
                        You are booking a consultation with {selectedDoctor.name} for {selectedDate?.toLocaleDateString()} at {selectedTime}.
                    </DialogDescription>
                </DialogHeader>

                 <div className="grid md:grid-cols-2 gap-8 py-4">
                    <div className="space-y-4">
                        <h3 className="font-semibold">Payment Method</h3>
                        <RadioGroup defaultValue="card" value={paymentMethod} onValueChange={setPaymentMethod} className="space-y-2">
                            <Label htmlFor="payment-card" className="flex items-center gap-3 rounded-md border p-4 hover:bg-accent cursor-pointer has-[:checked]:border-primary has-[:checked]:bg-primary/5">
                                <RadioGroupItem value="card" id="payment-card" />
                                <CreditCard className="h-5 w-5" />
                                <span>Credit / Debit Card</span>
                            </Label>
                            <Label htmlFor="payment-upi" className="flex items-center gap-3 rounded-md border p-4 hover:bg-accent cursor-pointer has-[:checked]:border-primary has-[:checked]:bg-primary/5">
                                 <RadioGroupItem value="upi" id="payment-upi" />
                                 <Image src="https://www.vectorlogo.zone/logos/upi/upi-icon.svg" alt="UPI" width={20} height={20} />
                                 <span>UPI / QR Code</span>
                            </Label>
                        </RadioGroup>
                    </div>
                    <div className="bg-secondary/50 rounded-lg p-6 space-y-4">
                        <h3 className="font-semibold">Order Summary</h3>
                        <div className="flex justify-between">
                            <span className="text-muted-foreground">Consultation Fee</span>
                            <span>₹{selectedDoctor.consultationFee}.00</span>
                        </div>
                         <div className="flex justify-between">
                            <span className="text-muted-foreground">Booking Fee</span>
                            <span className="text-green-600">FREE</span>
                        </div>
                        <div className="border-t pt-4 flex justify-between font-bold text-lg">
                            <span>Total Amount</span>
                            <span>₹{selectedDoctor.consultationFee}.00</span>
                        </div>
                        <Button className="w-full" onClick={handlePayment} disabled={isProcessing}>
                           {isProcessing ? 'Processing...' : `Pay ₹${selectedDoctor.consultationFee}`}
                        </Button>
                    </div>
                </div>

                 <DialogFooter className="sm:justify-start">
                    <Button variant="ghost" onClick={() => setBookingStep('schedule')}>Go Back</Button>
                </DialogFooter>
              </>
          )}

          {selectedDoctor && bookingStep === 'confirmation' && (
              <div className="flex flex-col items-center justify-center text-center py-16 gap-4">
                <ShieldCheck className="h-16 w-16 text-green-500" />
                <h2 className="text-2xl font-bold">Payment Successful!</h2>
                <p className="text-muted-foreground max-w-sm">
                    Your appointment with {selectedDoctor.name} is confirmed. You can view the details on your dashboard.
                </p>
                <Button onClick={closeDialog} className="mt-4">
                    Back to Appointments
                </Button>
              </div>
          )}

        </DialogContent>
      </Dialog>
    </>
  );
}

    