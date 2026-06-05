
'use client';

import { useState, useEffect } from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter,
} from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import {
  Download,
  FileType,
  Calendar,
  ShieldCheck,
  MapPin,
  Phone,
  FlaskConical,
  ArrowRight,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import Link from 'next/link';
import { useToast } from '@/hooks/use-toast';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Calendar as CalendarComponent } from '@/components/ui/calendar';

// --- User-Specific Data Store ---

const userRecordsData = {
  // Default user
  "default": {
    records: [
      { id: 1, name: 'Annual Physical Exam', date: '2023-10-15', type: 'Report', doctor: 'Dr. Priya Sharma' },
      { id: 2, name: 'Blood Test Results', date: '2023-10-20', type: 'Lab Result', doctor: 'Dr. Priya Sharma' },
      { id: 3, name: 'Cardiology Consultation', date: '2023-11-05', type: 'Consultation Note', doctor: 'Dr. Priya Sharma' },
      { id: 4, name: 'Amoxicillin Prescription', date: '2024-01-22', type: 'Prescription', doctor: 'Dr. Rohan Mehra' },
      { id: 5, name: 'Follow-up Visit', date: '2024-02-10', type: 'Consultation Note', doctor: 'Dr. Rohan Mehra' },
    ],
    reports: [
      { id: 1, content: "Patient: John Doe\nDate: 2023-10-15\nDoctor: Dr. Priya Sharma\n\nANNUAL PHYSICAL EXAM REPORT...\n\nVitals:\n- Blood Pressure: 122/78 mmHg\n- Heart Rate: 70 bpm" },
      { id: 2, content: "Patient: John Doe\nDate: 2023-10-20\n\nBLOOD TEST RESULTS...\n\n- WBC: 6.5 x10^9/L (Normal)\n- LDL Cholesterol: 120 mg/dL (Desirable)" },
      { id: 3, content: "Patient: John Doe\nDate: 2023-11-05\n\nCARDIOLOGY CONSULTATION NOTE...\n\nREASON: Occasional heart palpitations. ASSESSMENT: Benign palpitations." },
      { id: 4, content: "Patient: John Doe\nDate: 2024-01-22\n\nPRESCRIPTION: Amoxicillin 500 mg for Acute Bacterial Sinusitis." },
      { id: 5, content: "Patient: John Doe\nDate: 2024-02-10\n\nFOLLOW-UP VISIT NOTE...\n\nSUBJECTIVE: Patient reports resolution of sinusitis symptoms after completing antibiotics." },
    ]
  },
  // Second pre-defined user
  "jane.smith@email.com": {
    records: [
      { id: 6, name: 'Dermatology Initial Visit', date: '2023-09-12', type: 'Consultation Note', doctor: 'Dr. Sunita Kaur' },
      { id: 7, name: 'Allergy Test Panel', date: '2023-09-20', type: 'Lab Result', doctor: 'Dr. Sunita Kaur' },
      { id: 8, name: 'Tretinoin Prescription', date: '2023-09-20', type: 'Prescription', doctor: 'Dr. Sunita Kaur' },
      { id: 9, name: 'Dermatology Follow-up', date: '2023-12-15', type: 'Consultation Note', doctor: 'Dr. Sunita Kaur' },
    ],
    reports: [
        { id: 6, content: "Patient: Jane Smith\nDate: 2023-09-12\nDoctor: Dr. Sunita Kaur\n\nDERMATOLOGY INITIAL VISIT...\n\nCHIEF COMPLAINT: Acne and uneven skin tone." },
        { id: 7, content: "Patient: Jane Smith\nDate: 2023-09-20\n\nALLERGY TEST PANEL...\n\nRESULTS: Mild reaction to dust mites. No significant food allergies detected." },
        { id: 8, content: "Patient: Jane Smith\nDate: 2023-09-20\n\nPRESCRIPTION: Tretinoin 0.025% Cream. Apply a pea-sized amount at night." },
        { id: 9, content: "Patient: Jane Smith\nDate: 2023-12-15\n\nDERMATOLOGY FOLLOW-UP...\n\nASSESSMENT: Significant improvement in acne. Patient tolerating Tretinoin well." },
    ]
  },
  // Sample data for new user 1
  "sampleUser1": {
    records: [
        { id: 10, name: 'Ophthalmology Exam', date: '2024-03-01', type: 'Report', doctor: 'Dr. Vikram Singh' },
        { id: 11, name: 'Vitamin B12 & D Test', date: '2024-03-05', type: 'Lab Result', doctor: 'Dr. Rajesh Gupta' },
        { id: 12, name: 'Paracetamol Prescription', date: '2024-04-11', type: 'Prescription', doctor: 'Dr. Rajesh Gupta'},
    ],
    reports: [
        { id: 10, content: "Patient: Sample User 1\nDate: 2024-03-01\n\nEYE CHECK-UP REPORT...\n\nVision: 20/20 in both eyes. No signs of glaucoma." },
        { id: 11, content: "Patient: Sample User 1\nDate: 2024-03-05\n\nVITAMIN D & B12 TEST...\n\nResult D: 25 ng/mL (Insufficient). Result B12: 300 pg/mL (Normal). Recommendation: D Supplementation." },
        { id: 12, content: "Patient: Sample User 1\nDate: 2024-04-11\n\nPRESCRIPTION: Paracetamol 650mg for viral fever." },
    ]
  },
  // Sample data for new user 2
  "sampleUser2": {
    records: [
        { id: 13, name: 'Dental Check-up & Cleaning', date: '2024-04-18', type: 'Report', doctor: 'Dr. Anjali Desai' },
        { id: 14, name: 'Ibuprofen Prescription', date: '2024-05-02', type: 'Prescription', doctor: 'Dr. Rohan Mehra' },
        { id: 15, name: 'ENT Consultation', date: '2024-05-20', type: 'Consultation Note', doctor: 'Dr. Rohan Mehra' },
    ],
    reports: [
        { id: 13, content: "Patient: Sample User 2\nDate: 2024-04-18\n\nDENTAL CLEANING REPORT...\n\nNotes: Minor plaque buildup. Recommended regular flossing. No cavities found." },
        { id: 14, content: "Patient: Sample User 2\nDate: 2024-05-02\n\nPRESCRIPTION: Ibuprofen 400mg for tension headache as needed." },
        { id: 15, content: "Patient: Sample User 2\nDate: 2024-05-20\n\nENT NOTE...\n\nSUBJECTIVE: Patient reports seasonal allergy symptoms. Recommended antihistamines." },
    ]
  }
};


const labCenters = [
  {
    id: 1,
    name: 'Lal PathLabs',
    address: 'Opp. Civil Hospital, Nabha, Punjab 147201',
    phone: '01765-500500',
  },
  {
    id: 2,
    name: 'Thyrocare Aarogyam Center',
    address: 'Patiala Gate, Nabha, Punjab 147201',
    phone: '011-3090-3090',
  },
  {
    id: 3,
    name: 'SRL Diagnostics',
    address: 'Near Bus Stand, Nabha, Punjab 147201',
    phone: '0172-504-5000',
  },
  {
    id: 4,
    name: 'Jindal Diagnostic Center',
    address: 'Jindal Hospital, Patiala Road, Nabha, Punjab 147201',
    phone: '01765-502111',
  },
  {
    id: 5,
    name: 'City Clinical Laboratory',
    address: 'Sadar Bazar, Nabha, Punjab 147201',
    phone: '98140-12345',
  },
];
type LabCenter = (typeof labCenters)[0];

const timeSlots = [
  '08:00 AM',
  '08:30 AM',
  '09:00 AM',
  '09:30 AM',
  '10:00 AM',
  '10:30 AM',
  '11:00 AM',
  '11:30 AM',
];

const getTypeBadge = (type: string) => {
  switch (type) {
    case 'Report':
      return 'default';
    case 'Lab Result':
      return 'secondary';
    case 'Prescription':
      return 'destructive';
    default:
      return 'outline';
  }
};

export default function HealthRecordsPage() {
  const { toast } = useToast();
  const [selectedLab, setSelectedLab] = useState<LabCenter | null>(null);
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date());
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const [currentUser, setCurrentUser] = useState<{ email: string } | null>(null);
  const [currentUserData, setCurrentUserData] = useState<{ records: any[], reports: any[] }>(userRecordsData.default);
  
  useEffect(() => {
    const userDataString = localStorage.getItem('telemedicine_user');
    if (userDataString) {
        const user = JSON.parse(userDataString);
        setCurrentUser(user);
        
        // Determine which data to use.
        let dataKey = 'default';
        if (userRecordsData.hasOwnProperty(user.email)) {
            dataKey = user.email;
        } else if (user.sampleDataKey && userRecordsData.hasOwnProperty(user.sampleDataKey)) {
            dataKey = user.sampleDataKey;
        }

        const userData = userRecordsData[dataKey as keyof typeof userRecordsData] || userRecordsData.default;
        setCurrentUserData(userData);
    }
  }, []);


  const handleDownload = (recordId: number, recordName: string) => {
    const report = currentUserData.reports.find((r) => r.id === recordId);
    if (report) {
      const blob = new Blob([report.content], {
        type: 'text/plain;charset=utf-8',
      });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${recordName.replace(/\s+/g, '_')}_${
        new Date().toISOString().split('T')[0]
      }.txt`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    }
  };

  const handleBookTestClick = (lab: LabCenter) => {
    setSelectedLab(lab);
    setSelectedTime(null);
  };

  const handleConfirmTestBooking = () => {
    if (selectedLab && selectedDate && selectedTime && currentUser) {
       const newAppointment = {
        id: `test_${Date.now()}`,
        userEmail: currentUser.email, // Associate appointment with user
        type: 'Lab Test' as const,
        name: selectedLab.name,
        details: 'Scheduled Lab Test',
        date: selectedDate.toISOString().split('T')[0],
        time: selectedTime,
        avatar: 'https://picsum.photos/seed/lab/100/100',
        dataAiHint: 'laboratory test tube',
      };

      const existingAppointments = JSON.parse(localStorage.getItem('telemedicine_appointments') || '[]');
      localStorage.setItem('telemedicine_appointments', JSON.stringify([...existingAppointments, newAppointment]));
      
      toast({
        title: 'Lab Test Booked!',
        description: `Your test at ${
          selectedLab.name
        } is confirmed for ${selectedDate.toLocaleDateString()} at ${selectedTime}.`,
      });
      setSelectedLab(null);
    }
  };

  return (
    <>
      <div className="space-y-12">
        <Card>
          <CardHeader>
            <CardTitle>Your Health Records</CardTitle>
            <CardDescription>
              Access your past consultations, reports, and prescriptions.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Alert className="mb-6">
              <ShieldCheck className="h-4 w-4" />
              <AlertTitle>Offline Access Enabled</AlertTitle>
              <AlertDescription>
                Your health records are securely stored on your device for access
                even without an internet connection.
              </AlertDescription>
            </Alert>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Record Name</TableHead>
                  <TableHead className="hidden md:table-cell">
                    <FileType className="inline-block mr-2 h-4 w-4" /> Type
                  </TableHead>
                  <TableHead className="hidden sm:table-cell">
                    <Calendar className="inline-block mr-2 h-4 w-4" /> Date
                  </TableHead>
                  <TableHead>Doctor</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {currentUserData.records.map((record) => (
                  <TableRow key={record.id}>
                    <TableCell className="font-medium">{record.name}</TableCell>
                    <TableCell className="hidden md:table-cell">
                      <Badge variant={getTypeBadge(record.type) as any}>
                        {record.type}
                      </Badge>
                    </TableCell>
                    <TableCell className="hidden sm:table-cell">
                      {record.date}
                    </TableCell>
                    <TableCell>{record.doctor}</TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleDownload(record.id, record.name)}
                      >
                        <Download className="h-4 w-4" />
                        <span className="sr-only">Download</span>
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <div>
          <h2 className="text-3xl font-bold tracking-tight mb-4">
            Book a Lab Test
          </h2>
          <p className="text-muted-foreground mb-6">
            Find a diagnostic center nearby to schedule your tests.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {labCenters.map((lab) => (
              <Card key={lab.id} className="flex flex-col">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <FlaskConical className="h-5 w-5 text-primary" />
                    {lab.name}
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3 flex-grow">
                  <div className="flex items-start gap-3 text-sm">
                    <MapPin className="h-4 w-4 mt-1 text-muted-foreground flex-shrink-0" />
                    <span>{lab.address}</span>
                  </div>
                  <div className="flex items-center gap-3 text-sm">
                    <Phone className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                    <Link href={`tel:${lab.phone}`} className="hover:underline">
                      {lab.phone}
                    </Link>
                  </div>
                </CardContent>
                <CardFooter className="flex flex-col sm:flex-row gap-2">
                  <Button className="w-full" onClick={() => handleBookTestClick(lab)}>
                    Book Test
                  </Button>
                  <Button variant="outline" className="w-full" asChild>
                    <Link
                      href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
                        lab.address
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      Directions <ArrowRight className="ml-2 h-4 w-4" />
                    </Link>
                  </Button>
                </CardFooter>
              </Card>
            ))}
          </div>
        </div>
      </div>
      <Dialog open={!!selectedLab} onOpenChange={() => setSelectedLab(null)}>
        <DialogContent className="sm:max-w-[650px]">
          <DialogHeader>
            <DialogTitle>Schedule Test at {selectedLab?.name}</DialogTitle>
            <DialogDescription>
              Select a date and time for your test.
            </DialogDescription>
          </DialogHeader>
          {selectedLab && (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 py-4">
                <div>
                  <CalendarComponent
                    mode="single"
                    selected={selectedDate}
                    onSelect={setSelectedDate}
                    disabled={(date) =>
                      date < new Date(new Date().setHours(0, 0, 0, 0))
                    }
                    className="rounded-md border"
                  />
                </div>
                <div className="flex flex-col gap-2">
                  <h4 className="font-medium text-center md:text-left">
                    Available Slots
                  </h4>
                  <div className="grid grid-cols-2 gap-2 max-h-64 overflow-y-auto pr-2">
                    {timeSlots.map((time) => (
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
                <Button variant="outline" onClick={() => setSelectedLab(null)}>
                  Cancel
                </Button>
                <Button
                  onClick={handleConfirmTestBooking}
                  disabled={!selectedDate || !selectedTime}
                >
                  Confirm Booking
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}

    