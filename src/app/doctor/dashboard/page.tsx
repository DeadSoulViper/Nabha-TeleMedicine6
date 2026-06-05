
'use client';
import { useState, useEffect } from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Users,
  Video,
  Calendar,
  FileText,
  Search,
  Mic,
  AlertCircle,
  Phone,
  Inbox,
  Clock,
  BriefcaseMedical
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import Link from 'next/link';
import { useVoiceRecognition } from '@/hooks/use-voice-recognition';
import { cn } from '@/lib/utils';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';


const emergencyPatient = { 
    id: 'emergency', 
    name: 'Emergency Patient', 
    location: 'N/A', 
    waitTime: 'Now', 
    alert: true,
    history: {
        name: 'Emergency Patient',
        age: 58,
        gender: 'Male',
        pastConditions: ['Hypertension'],
        allergies: ['None known'],
        currentMedications: ['Unknown'],
        notes: 'Patient presented with severe chest pain radiating to left arm. Vitals: BP 180/110, HR 110. Suspected Myocardial Infarction. Requires immediate attention.'
    }
};

const allPatientsData = {
    'priya.sharma@email.com': {
        queue: [
            { 
                id: 'p1', 
                name: 'Rajesh Kumar', 
                location: 'Khera', 
                waitTime: '15 min',
                history: {
                    name: 'Rajesh Kumar',
                    age: 45,
                    gender: 'Male',
                    pastConditions: ['Hypertension', 'Type 2 Diabetes'],
                    allergies: ['Penicillin'],
                    currentMedications: ['Amlodipine 5mg', 'Metformin 500mg'],
                    notes: 'Patient has a history of high blood pressure, well-managed. Complains of seasonal allergies. Last visit: 2 months ago for a routine check-up.'
                }
            },
            { 
                id: 'p2', 
                name: 'Priya Sharma', 
                location: 'Bhadson', 
                waitTime: '8 min', 
                alert: true,
                history: {
                    name: 'Priya Sharma',
                    age: 32,
                    gender: 'Female',
                    pastConditions: ['Migraine'],
                    allergies: ['None'],
                    currentMedications: ['Sumatriptan (as needed)'],
                    notes: 'Patient reports increased frequency of migraines over the last month. History of visual aura. Needs to discuss potential triggers and preventative measures.'
                }
            },
            { 
                id: 'p3', 
                name: 'Amarjit Singh', 
                location: 'Nabha', 
                waitTime: '22 min',
                history: {
                    name: 'Amarjit Singh',
                    age: 68,
                    gender: 'Male',
                    pastConditions: ['Coronary Artery Disease', 'Osteoarthritis'],
                    allergies: ['None'],
                    currentMedications: ['Aspirin 81mg', 'Atorvastatin 20mg', 'Diclofenac Gel'],
                    notes: 'Post-stent placement (2 years ago). Stable condition. Today reports knee pain flair-up. Needs evaluation for pain management.'
                }
            },
            { id: 'p4', name: 'Sunita Devi', location: 'Baran', waitTime: '5 min', history: { name: 'Sunita Devi', age: 55, gender: 'Female', pastConditions: ['Hypothyroidism'], allergies: ['Sulfa drugs'], currentMedications: ['Levothyroxine 75mcg'], notes: 'Routine follow-up for thyroid management. Recent TFT reports uploaded by patient.'} },
            { id: 'p5', name: 'Harpreet Gill', location: 'Alhoran', waitTime: '30 min', history: { name: 'Harpreet Gill', age: 28, gender: 'Male', pastConditions: ['Asthma'], allergies: ['Dust Mites'], currentMedications: ['Salbutamol Inhaler (as needed)'], notes: 'Patient has seasonal asthma. Reports wheezing and shortness of breath.'} },
        ],
        schedule: [
            { id: 's1', name: 'Gurdeep Kaur', type: 'Follow-up', time: '2:30 PM', history: { name: 'Gurdeep Kaur', age: 42, gender: 'Female', pastConditions: ['Anemia'], allergies: ['None'], currentMedications: ['Ferrous Sulfate'], notes: 'Follow-up on iron deficiency anemia treatment. Patient to discuss recent lab results.' } },
            { id: 's2', name: 'Suresh Patel', type: 'Consultation', time: '3:00 PM', history: { name: 'Suresh Patel', age: 50, gender: 'Male', pastConditions: ['GERD'], allergies: ['None'], currentMedications: ['Omeprazole 20mg'], notes: 'New consultation for persistent acid reflux symptoms despite medication.' } },
            { id: 's3', name: 'Manjit Singh', type: 'Prescription Review', time: '3:30 PM', history: { name: 'Manjit Singh', age: 65, gender: 'Male', pastConditions: ['BPH'], allergies: ['None'], currentMedications: ['Tamsulosin'], notes: 'Annual prescription renewal and review of symptoms.' } },
        ]
    },
    'rohan.mehra@email.com': {
        queue: [
            { id: 'p6', name: 'Anjali Verma', location: 'Kakrala', waitTime: '12 min', history: { name: 'Anjali Verma', age: 38, gender: 'Female', pastConditions: ['None'], allergies: ['None'], currentMedications: ['None'], notes: 'New patient complaining of frequent headaches and dizziness.'} },
            { id: 'p7', name: 'Vikram Rathore', location: 'Nabha', waitTime: '18 min', alert: true, history: { name: 'Vikram Rathore', age: 52, gender: 'Male', pastConditions: ['Epilepsy (controlled)'], allergies: ['None'], currentMedications: ['Levetiracetam'], notes: 'Patient reports a breakthrough seizure yesterday. Needs medication adjustment review.'} },
        ],
        schedule: [
            { id: 's4', name: 'Balwinder Kaur', type: 'Consultation', time: '4:00 PM', history: { name: 'Balwinder Kaur', age: 35, gender: 'Female', pastConditions: ['None'], allergies: ['None'], currentMedications: ['None'], notes: 'New patient consultation for skin rash on arms.' } },
            { id: 's5', name: 'Ramesh Gupta', type: 'Follow-up', time: '4:15 PM', history: { name: 'Ramesh Gupta', age: 58, gender: 'Male', pastConditions: ['Gout'], allergies: ['None'], currentMedications: ['Allopurinol'], notes: 'Follow-up visit to monitor uric acid levels.' } },
            { id: 's6', name: 'Anita Verma', type: 'New Patient', time: '4:30 PM', history: { name: 'Anita Verma', age: 29, gender: 'Female', pastConditions: ['None'], allergies: ['None'], currentMedications: ['None'], notes: 'New patient consultation for general wellness check.' } },
            { id: 's7', name: 'Jaspreet Singh', type: 'Follow-up', time: '5:00 PM', history: { name: 'Jaspreet Singh', age: 33, gender: 'Male', pastConditions: ['Allergic Rhinitis'], allergies: ['Pollen'], currentMedications: ['Cetirizine'], notes: 'Seasonal allergy follow-up.' } },
            { id: 's8', name: 'Pooja Rani', type: 'Consultation', time: '5:20 PM', history: { name: 'Pooja Rani', age: 25, gender: 'Female', pastConditions: ['PCOS'], allergies: ['None'], currentMedications: ['Oral Contraceptive'], notes: 'Discussing management of PCOS symptoms.' } },
        ]
    },
    'sampleDoctor1': {
        queue: [
            { id: 'sd1_p1', name: 'Aarav Sharma', location: 'Model Town', waitTime: '10 min', history: { name: 'Aarav Sharma', age: 33, gender: 'Male', pastConditions: ['None'], allergies: ['None'], currentMedications: ['None'], notes: 'Patient reports a persistent dry cough for the last 2 weeks.' } },
            { id: 'sd1_p2', name: 'Sneha Gupta', location: 'Urban Estate', waitTime: '25 min', alert: true, history: { name: 'Sneha Gupta', age: 28, gender: 'Female', pastConditions: ['Asthma'], allergies: ['Pollen'], currentMedications: ['Inhaler'], notes: 'High pollen count today. Patient is experiencing shortness of breath.' } },
        ],
        schedule: [
            { id: 'sd1_s1', name: 'Mohan Kumar', type: 'Follow-up', time: '3:15 PM', history: { name: 'Mohan Kumar', age: 62, gender: 'Male', pastConditions: ['Hypertension'], allergies: ['None'], currentMedications: ['Lisinopril'], notes: 'Routine blood pressure check.' } },
        ]
    },
    'sampleDoctor2': {
        queue: [
            { id: 'sd2_p1', name: 'Isha Singh', location: 'Sector 7', waitTime: '5 min', history: { name: 'Isha Singh', age: 41, gender: 'Female', pastConditions: ['Iron Deficiency'], allergies: ['None'], currentMedications: ['Iron supplements'], notes: 'Follow-up on recent blood test results.' } },
            { id: 'sd2_p2', name: 'Karan Malhotra', location: 'Phase 2', waitTime: '18 min', history: { name: 'Karan Malhotra', age: 50, gender: 'Male', pastConditions: ['None'], allergies: ['Peanuts'], currentMedications: ['None'], notes: 'Patient has a mild skin rash after dining out.' } },
        ],
        schedule: [
            { id: 'sd2_s1', name: 'Riya Verma', type: 'New Patient', time: '2:45 PM', history: { name: 'Riya Verma', age: 22, gender: 'Female', pastConditions: ['None'], allergies: ['None'], currentMedications: ['None'], notes: 'General consultation and wellness check.' } },
            { id: 'sd2_s2', name: 'Sandeep Sharma', type: 'Consultation', time: '3:00 PM', history: { name: 'Sandeep Sharma', age: 48, gender: 'Male', pastConditions: ['High Cholesterol'], allergies: ['None'], currentMedications: ['Atorvastatin'], notes: 'Discussion about diet and exercise.' } },
        ]
    }
};

type Patient = (typeof allPatientsData)['priya.sharma@email.com']['queue'][0];
type Appointment = (typeof allPatientsData)['priya.sharma@email.com']['schedule'][0];
type PatientHistory = Patient['history'];


export default function DoctorDashboardPage() {
    const [patientSearch, setPatientSearch] = useState('');
    const [appointmentSearch, setAppointmentSearch] = useState('');
    const [selectedPatientHistory, setSelectedPatientHistory] = useState<PatientHistory | null>(null);
    const [doctorData, setDoctorData] = useState<{queue: Patient[], schedule: Appointment[]} | null>(null);
    const [totalRecords, setTotalRecords] = useState(0);

    useEffect(() => {
        const doctorString = localStorage.getItem('telemedicine_doctor');
        if (doctorString) {
            const doctor = JSON.parse(doctorString);
            
            let data;
            if (allPatientsData.hasOwnProperty(doctor.email)) {
                data = allPatientsData[doctor.email as keyof typeof allPatientsData];
            } else if (doctor.sampleDataKey && allPatientsData.hasOwnProperty(doctor.sampleDataKey)) {
                data = allPatientsData[doctor.sampleDataKey as keyof typeof allPatientsData];
            } else {
                data = allPatientsData['sampleDoctor1'];
            }
            
            setDoctorData(data);

            const recordCount = (data.queue.length + data.schedule.length) + Math.floor(Math.random() * 50) + 200;
            setTotalRecords(recordCount);
        }
    }, []);

    const { isListening: isPatientListening, toggleListening: togglePatientListening } = useVoiceRecognition({
      onTranscript: setPatientSearch,
    });
    
     const { isListening: isAppointmentListening, toggleListening: toggleAppointmentListening } = useVoiceRecognition({
      onTranscript: setAppointmentSearch,
    });

    const filteredPatients = doctorData?.queue.filter(p => p.name.toLowerCase().includes(patientSearch.toLowerCase())) || [];
    const filteredAppointments = doctorData?.schedule.filter(a => a.name.toLowerCase().includes(appointmentSearch.toLowerCase())) || [];

    const stats = [
        { title: 'Waiting Patients', value: doctorData?.queue.length || 0, icon: Users, color: 'text-blue-500' },
        { title: 'Active Consultations', value: 0, icon: Video, color: 'text-green-500' },
        { title: "Today's Schedule", value: doctorData?.schedule.length || 0, icon: Calendar, color: 'text-purple-500' },
        { title: 'Patient Records', value: totalRecords, icon: FileText, color: 'text-orange-500' },
    ];

    const viewHistory = (history: PatientHistory) => {
        setSelectedPatientHistory(history);
    }

  return (
    <>
      <div className="space-y-6">
        <Card className="bg-destructive/10 border-destructive/30">
            <CardHeader className="flex flex-row items-center justify-between">
              <div className="space-y-1">
                  <CardTitle className="text-destructive flex items-center gap-2"><AlertCircle/>Emergency Consultation</CardTitle>
                  <CardDescription className="text-destructive/80 pl-8">A high-priority patient requires immediate attention.</CardDescription>
              </div>
              <div className="flex items-center gap-2">
                 <Button variant="ghost" className="text-destructive hover:bg-destructive/20" onClick={() => viewHistory(emergencyPatient.history)}>
                     View Patient History
                 </Button>
                  <Button variant="destructive" asChild>
                      <Link href="/doctor/video-call/emergency">
                          Join Emergency Call
                      </Link>
                  </Button>
              </div>
            </CardHeader>
        </Card>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
                <Card className="h-full">
                    <CardHeader>
                    <CardTitle>Patient Queue</CardTitle>
                    <CardDescription>Patients waiting for a consultation.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                        <Input 
                        placeholder="Search patients by name..." 
                        className="pl-10 pr-10" 
                        value={patientSearch}
                        onChange={(e) => setPatientSearch(e.target.value)}
                        />
                        <Button 
                        type="button"
                        variant="ghost"
                        size="icon"
                        className={cn("absolute right-1 top-1/2 -translate-y-1/2 h-8 w-8", isPatientListening && "bg-destructive text-destructive-foreground")}
                        onClick={togglePatientListening}
                        >
                        <Mic className="h-4 w-4" />
                        </Button>
                    </div>
                    
                    <ScrollArea className="h-96">
                        <div className="space-y-3 pr-4">
                        {filteredPatients.length > 0 ? filteredPatients.map((patient) => (
                        <Card key={patient.id} className={cn("hover:bg-secondary/50", patient.alert && "border-destructive/50")}>
                            <CardContent className="p-4 flex items-center justify-between">
                                <div className='flex-1'>
                                    <div className="flex items-center gap-2">
                                        {patient.alert && <AlertCircle className="h-5 w-5 text-destructive" />}
                                        <p className="font-semibold text-lg">{patient.name}</p>
                                    </div>
                                    <p className="text-sm text-muted-foreground mt-1">{patient.history.notes}</p>
                                </div>
                                <div className="flex items-center gap-2 ml-4">
                                <Badge variant="secondary" className="whitespace-nowrap"><Clock className="mr-1 h-3 w-3" />{patient.waitTime}</Badge>
                                <Button size="sm" variant="outline" onClick={() => viewHistory(patient.history)}>
                                    <FileText className="mr-2 h-4 w-4" />
                                    History
                                </Button>
                                <Button size="sm" asChild>
                                    <Link href={`/doctor/video-call/${patient.id}`}>
                                    <Video className="mr-2 h-4 w-4" />
                                    Start Call
                                    </Link>
                                </Button>
                                </div>
                            </CardContent>
                        </Card>
                        )) : (
                            <div className="flex flex-col items-center justify-center text-center text-muted-foreground h-full pt-16">
                                <Inbox className="h-12 w-12" />
                                <p className="mt-4">No patients in the queue.</p>
                            </div>
                        )}
                        </div>
                    </ScrollArea>
                    </CardContent>
                </Card>
            </div>

            <div className="space-y-6">
                 <div className="grid gap-6 grid-cols-2">
                    {stats.map((stat) => (
                        <Card key={stat.title}>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">
                            {stat.title}
                            </CardTitle>
                            <stat.icon className={`h-5 w-5 ${stat.color}`} />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{stat.value}</div>
                        </CardContent>
                        </Card>
                    ))}
                </div>

                <Card>
                    <CardHeader>
                    <CardTitle>Scheduled Appointments</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                        <Input 
                        placeholder="Search appointments..." 
                        className="pl-10 pr-10" 
                        value={appointmentSearch}
                        onChange={(e) => setAppointmentSearch(e.target.value)}
                        />
                        <Button 
                            type="button"
                            variant="ghost"
                            size="icon"
                            className={cn("absolute right-1 top-1/2 -translate-y-1/2 h-8 w-8", isAppointmentListening && "bg-destructive text-destructive-foreground")}
                            onClick={toggleAppointmentListening}
                        >
                        <Mic className="h-4 w-4" />
                        </Button>
                    </div>
                     <ScrollArea className="h-56">
                        <div className="space-y-3 pr-2">
                            {filteredAppointments.length > 0 ? filteredAppointments.map((appt) => (
                            <div key={appt.id} className="flex items-center justify-between rounded-md border p-3 hover:bg-secondary">
                                <div>
                                <p className="font-semibold">{appt.name}</p>
                                <p className="text-sm text-muted-foreground flex items-center gap-1"><BriefcaseMedical className="h-3 w-3" />{appt.type}</p>
                                </div>
                                <div className="flex items-center gap-2">
                                <p className="font-medium text-sm text-muted-foreground">{appt.time}</p>
                                <Button size="sm" variant="ghost" className='h-8 w-8 p-0' onClick={() => viewHistory(appt.history)}>
                                    <FileText className="h-4 w-4" />
                                </Button>
                                <Button size="sm" variant="outline" asChild>
                                    <Link href={`/doctor/voice-call/${appt.id}`}>
                                    <Phone className="mr-2 h-4 w-4" />
                                    Call
                                    </Link>
                                </Button>
                                </div>
                            </div>
                            )) : (
                                <div className="flex flex-col items-center justify-center text-center text-muted-foreground pt-12">
                                    <Calendar className="h-12 w-12" />
                                    <p className="mt-4">No appointments scheduled for today.</p>
                                </div>
                            )}
                        </div>
                     </ScrollArea>
                    </CardContent>
                </Card>
            </div>
        </div>

      </div>

       <Dialog open={!!selectedPatientHistory} onOpenChange={() => setSelectedPatientHistory(null)}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Medical History: {selectedPatientHistory?.name}</DialogTitle>
            <DialogDescription>
              Age: {selectedPatientHistory?.age} | Gender: {selectedPatientHistory?.gender}
            </DialogDescription>
          </DialogHeader>
          <div className="py-4 space-y-4 max-h-[60vh] overflow-y-auto pr-4">
             <div>
                <h4 className="font-semibold mb-2">Past Conditions</h4>
                <p className="text-sm text-muted-foreground">{selectedPatientHistory?.pastConditions.join(', ')}</p>
            </div>
            <Separator />
             <div>
                <h4 className="font-semibold mb-2">Allergies</h4>
                <p className="text-sm text-muted-foreground">{selectedPatientHistory?.allergies.join(', ')}</p>
            </div>
            <Separator />
            <div>
                <h4 className="font-semibold mb-2">Current Medications</h4>
                <p className="text-sm text-muted-foreground">{selectedPatientHistory?.currentMedications.join(', ')}</p>
            </div>
             <Separator />
            <div>
                <h4 className="font-semibold mb-2">Previous Consultation Notes</h4>
                <p className="text-sm text-muted-foreground">{selectedPatientHistory?.notes}</p>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setSelectedPatientHistory(null)}>Close</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

    