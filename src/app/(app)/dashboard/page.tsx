
'use client';
import Image from 'next/image';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter,
} from '@/components/ui/card';
import {
  ArrowRight,
  User,
  Clock,
  Video,
  HeartPulse,
  Pill,
  MapPin,
  CalendarPlus,
  Siren,
  Lightbulb,
  Mic,
  MessageSquare,
  FlaskConical,
  BellRing,
  X,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  ResponsiveContainer,
  AreaChart,
  XAxis,
  YAxis,
  Area,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import Link from 'next/link';
import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { isToday, isTomorrow, parseISO, format } from 'date-fns';
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert';


const quickActions = [
  {
    labelKey: 'checkSymptoms',
    icon: HeartPulse,
    href: '/symptom-checker',
  },
  {
    labelKey: 'findMedicine',
    icon: Pill,
    href: '/medicine-finder',
  },
   {
    labelKey: 'chatDoctor',
    icon: MessageSquare,
    href: '/doctor-chat',
  },
  {
    labelKey: 'newAppointment',
    icon: CalendarPlus,
    href: '/appointments',
  },
   {
    labelKey: 'ambulanceNearby',
    icon: Siren,
    href: '/ambulance-nearby',
  },
];

const chartData = [
  { month: 'Jan', score: 75 },
  { month: 'Feb', score: 78 },
  { month: 'Mar', score: 82 },
  { month: 'Apr', score: 80 },
  { month: 'May', score: 85 },
  { month: 'Jun', score: 88 },
];

const healthTips = [
    "Stay hydrated by drinking at least 8 glasses of water a day.",
    "A balanced diet is key to good health. Include a variety of fruits and vegetables.",
    "Get at least 30 minutes of moderate exercise most days of the week.",
    "Aim for 7-9 hours of quality sleep per night for better physical and mental health.",
    "Practice mindfulness or meditation to reduce stress levels."
];

interface Appointment {
  id: string;
  userEmail: string;
  type: 'Doctor' | 'Lab Test';
  name: string;
  details: string;
  date: string;
  time: string;
  avatar: string;
  dataAiHint: string;
  doctorId?: string | number;
}

interface StockNotification {
  id: string;
  medicineName: string;
  pharmacyName: string;
}


export default function DashboardPage() {
    const [healthTip, setHealthTip] = useState('');
    const [appointments, setAppointments] = useState<Appointment[]>([]);
    const [stockNotifications, setStockNotifications] = useState<StockNotification[]>([]);
    const { t } = useTranslation();

    useEffect(() => {
        setHealthTip(healthTips[Math.floor(Math.random() * healthTips.length)]);

        // Load user-specific appointments from localStorage
        const userString = localStorage.getItem('telemedicine_user');
        if (userString) {
            const currentUser = JSON.parse(userString);
            const allAppointments = JSON.parse(localStorage.getItem('telemedicine_appointments') || '[]');
            const userAppointments = allAppointments.filter((appt: Appointment) => appt.userEmail === currentUser.email);
            const sortedAppointments = userAppointments.sort((a: Appointment, b: Appointment) => new Date(a.date).getTime() - new Date(b.date).getTime());
            setAppointments(sortedAppointments);
        }

        // Check for medicine stock subscriptions
        const subscriptions = JSON.parse(localStorage.getItem('medicine_subscriptions') || '[]');
        const activeNotifications: StockNotification[] = [];

        subscriptions.forEach((sub: StockNotification) => {
            // Simulate a 20% chance of the medicine being back in stock
            if (Math.random() > 0.8) {
                activeNotifications.push(sub);
            }
        });
        
        if (activeNotifications.length > 0) {
            setStockNotifications(activeNotifications);
        }

    }, []);
    
    const dismissNotification = (notificationId: string) => {
        // Remove from component state
        setStockNotifications(prev => prev.filter(n => n.id !== notificationId));

        // Remove from localStorage
        const updatedSubscriptions = JSON.parse(localStorage.getItem('medicine_subscriptions') || '[]').filter((sub: StockNotification) => sub.id !== notificationId);
        localStorage.setItem('medicine_subscriptions', JSON.stringify(updatedSubscriptions));
    };

    const formatDateLabel = (dateString: string) => {
        const date = parseISO(dateString);
        if (isToday(date)) return t('today');
        if (isTomorrow(date)) return t('tomorrow');
        return format(date, 'PPP');
    }
    
    const getIconForType = (type: string) => {
        switch (type) {
            case 'Doctor':
                return <User className="mr-2 h-4 w-4" />;
            case 'Lab Test':
                return <FlaskConical className="mr-2 h-4 w-4" />;
            default:
                return <User className="mr-2 h-4 w-4" />;
        }
    }

  return (
    <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">

             {stockNotifications.map(notification => (
                <Alert key={notification.id} variant="default" className="bg-green-50 border-green-200 dark:bg-green-950 dark:border-green-800">
                    <BellRing className="h-4 w-4 text-green-600" />
                    <AlertTitle className="text-green-800 dark:text-green-300">Back in Stock!</AlertTitle>
                    <AlertDescription className="text-green-700 dark:text-green-400">
                        <span className="font-semibold">{notification.medicineName}</span> is now available at {notification.pharmacyName}.
                    </AlertDescription>
                    <Button variant="ghost" size="icon" className="absolute top-2 right-2 h-6 w-6" onClick={() => dismissNotification(notification.id)}>
                        <X className="h-4 w-4" />
                    </Button>
                </Alert>
            ))}

            <Card>
            <CardHeader>
                <CardTitle>{t('upcomingAppointments')}</CardTitle>
                <CardDescription>
                 {appointments.length > 0
                    ? t('upcomingConsultations', { count: appointments.length })
                    : 'You have no upcoming appointments.'}
                </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                {appointments.length > 0 ? appointments.map((appt) => (
                <div
                    key={appt.id}
                    className="flex items-center space-x-4 rounded-lg border p-4 transition-all hover:bg-secondary"
                    data-date={appt.date}
                >
                    <Image
                        src={appt.avatar}
                        alt={`Avatar for ${appt.name}`}
                        width={64}
                        height={64}
                        className="rounded-full"
                        data-ai-hint={appt.dataAiHint}
                    />
                    <div className="flex-1">
                    <p className="font-semibold text-lg">{appt.name}</p>
                    <p className="text-sm text-muted-foreground flex items-center">
                        {getIconForType(appt.type)}
                        {appt.details}
                    </p>
                    <p className="text-sm text-muted-foreground flex items-center">
                        <Clock className="mr-2 h-4 w-4" />
                        {formatDateLabel(appt.date)}, {appt.time}
                    </p>
                    </div>
                    {appt.type === 'Doctor' && appt.doctorId && (
                        <div className="flex items-center gap-2">
                            <Button size="sm" variant="outline" asChild>
                                <Link href={`/voice-call/${appt.doctorId}`}>
                                    <Mic className="mr-2 h-4 w-4" />
                                    {t('voiceCall')}
                                </Link>
                            </Button>
                            <Button size="sm" asChild>
                                <Link href={`/video-call/${appt.doctorId}`}>
                                    <Video className="mr-2 h-4 w-4" />
                                    {t('joinCall')}
                                </Link>
                            </Button>
                        </div>
                    )}
                </div>
                )) : (
                     <div className="text-center text-muted-foreground py-10">
                        <CalendarPlus className="mx-auto h-12 w-12" />
                        <p className="mt-4">No appointments scheduled.</p>
                        <Button variant="link" asChild className="mt-2">
                             <Link href="/appointments">Book a new appointment</Link>
                        </Button>
                    </div>
                )}
            </CardContent>
            <CardFooter>
                <Button variant="outline" className="w-full" asChild>
                    <Link href="/appointments">
                        {t('viewAllAppointments')} <ArrowRight className="ml-2 h-4 w-4" />
                    </Link>
                </Button>
            </CardFooter>
            </Card>

             <Card>
                <CardHeader className="flex-row items-center gap-4">
                    <Lightbulb className="w-8 h-8 text-yellow-400" />
                    <CardTitle>{t('healthTip')}</CardTitle>
                </CardHeader>
                <CardContent>
                    <p className="text-muted-foreground">{healthTip || 'Loading health tip...'}</p>
                </CardContent>
            </Card>

        </div>


      <div className="lg:col-span-1 space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>{t('quickActions')}</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-2 gap-4">
            {quickActions.map((action) => (
              <Link key={action.href} href={action.href} className="text-center">
                <div className="flex flex-col items-center justify-center gap-2 rounded-lg border p-4 transition-all hover:bg-accent hover:text-accent-foreground hover:shadow-md h-full">
                  <action.icon className="h-8 w-8 text-primary" />
                  <p className="font-semibold text-sm">{t(action.labelKey)}</p>
                </div>
              </Link>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>{t('monthlyWellnessScore')}</CardTitle>
            <CardDescription>
              {t('wellnessTrend')}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[200px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData}>
                  <defs>
                    <linearGradient id="colorScore" x1="0" y1="0" x2="0" y2="1">
                      <stop
                        offset="5%"
                        stopColor="hsl(var(--primary))"
                        stopOpacity={0.8}
                      />
                      <stop
                        offset="95%"
                        stopColor="hsl(var(--primary))"
                        stopOpacity={0}
                      />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis
                    dataKey="month"
                    stroke="hsl(var(--muted-foreground))"
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                  />
                  <YAxis
                    stroke="hsl(var(--muted-foreground))"
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                    domain={[60, 100]}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'hsl(var(--background))',
                      borderColor: 'hsl(var(--border))',
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="score"
                    stroke="hsl(var(--primary))"
                    fillOpacity={1}
                    fill="url(#colorScore)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

    