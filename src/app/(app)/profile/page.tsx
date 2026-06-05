
'use client';
import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { User, Mail, Phone, Calendar, Shield, MapPin, Edit, Save, X } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

interface UserProfile {
    fullName: string;
    email: string;
    phone: string;
    dob: string;
    gender: string;
    aadhaar: string;
    address: string;
}

function InfoRow({ icon: Icon, label, value, isEditing, name, onChange }: { icon: React.ElementType, label: string, value: string, isEditing: boolean, name: string, onChange: (e: React.ChangeEvent<HTMLInputElement>) => void }) {
    return (
        <div className="grid grid-cols-3 items-center gap-4">
            <Label htmlFor={name} className="text-muted-foreground flex items-center gap-2">
                <Icon className="h-4 w-4" />
                {label}
            </Label>
            <div className="col-span-2">
                <Input id={name} name={name} readOnly={!isEditing} value={value} onChange={onChange} className={!isEditing ? 'border-none' : ''} />
            </div>
        </div>
    );
}

export default function ProfilePage() {
    const [user, setUser] = useState<UserProfile | null>(null);
    const [editableUser, setEditableUser] = useState<UserProfile | null>(null);
    const [isEditing, setIsEditing] = useState(false);
    const userImage = PlaceHolderImages.find((img) => img.id === 'user-avatar');
    const { toast } = useToast();

    useEffect(() => {
        const userDataString = localStorage.getItem('telemedicine_user');
        if (userDataString) {
            const parsedUser = JSON.parse(userDataString);
            setUser(parsedUser);
            setEditableUser(parsedUser);
        }
    }, []);
    
    const getInitials = (name: string) => {
        return name ? name.split(' ').map(n => n[0]).join('') : '';
    }

    const handleEditToggle = () => {
        setIsEditing(!isEditing);
        if (isEditing) {
            // If cancelling, reset editableUser to the original user state
            setEditableUser(user);
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setEditableUser(prev => prev ? { ...prev, [name]: value } : null);
    };

    const handleGenderChange = (value: string) => {
         setEditableUser(prev => prev ? { ...prev, gender: value } : null);
    }

    const handleSave = () => {
        if (!editableUser) return;

        // 1. Update localStorage (simulates DB)
        const storedUsers = JSON.parse(localStorage.getItem('telemedicine_users') || '[]');
        const userIndex = storedUsers.findIndex((u: any) => u.email === editableUser.email);
        
        if (userIndex !== -1) {
            // Keep the original password
            const originalPassword = storedUsers[userIndex].password;
            storedUsers[userIndex] = { ...editableUser, password: originalPassword };
            localStorage.setItem('telemedicine_users', JSON.stringify(storedUsers));
        }

        // 2. Update current session in localStorage
        localStorage.setItem('telemedicine_user', JSON.stringify(editableUser));

        // 3. Update component state
        setUser(editableUser);
        setIsEditing(false);

        toast({
            title: 'Profile Updated',
            description: 'Your information has been successfully saved.',
        });
    };

    if (!user || !editableUser) {
        return (
            <div className="max-w-4xl mx-auto space-y-8">
                <Card>
                    <CardHeader className="flex flex-col items-center text-center space-y-4">
                        <Skeleton className="h-24 w-24 rounded-full" />
                        <div className="space-y-2">
                            <Skeleton className="h-8 w-48" />
                            <Skeleton className="h-5 w-64" />
                        </div>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        <Skeleton className="h-10 w-full" />
                        <Skeleton className="h-10 w-full" />
                        <Skeleton className="h-10 w-full" />
                        <Skeleton className="h-10 w-full" />
                    </CardContent>
                </Card>
            </div>
        )
    }
    
    const formattedGender = editableUser.gender ? editableUser.gender.charAt(0).toUpperCase() + editableUser.gender.slice(1) : '';
    const formattedAadhaar = editableUser.aadhaar ? `**** **** ${editableUser.aadhaar.slice(-4)}` : 'Not Provided';

    return (
        <div className="max-w-4xl mx-auto space-y-8">
            <Card>
                <CardHeader className="flex flex-col items-center text-center space-y-4">
                     <Avatar className="h-24 w-24 border-4 border-primary">
                        <AvatarImage src={userImage?.imageUrl} data-ai-hint={userImage?.imageHint} />
                        <AvatarFallback className="text-3xl">{getInitials(user.fullName)}</AvatarFallback>
                    </Avatar>
                    <div>
                        <CardTitle className="text-3xl">{user.fullName}</CardTitle>
                        <CardDescription className="text-base">{user.email}</CardDescription>
                    </div>
                </CardHeader>
                <CardContent className="space-y-6 pt-6">
                    <InfoRow icon={User} label="Full Name" value={editableUser.fullName || ''} isEditing={isEditing} name="fullName" onChange={handleChange}/>
                    <InfoRow icon={Mail} label="Email" value={editableUser.email || ''} isEditing={false} name="email" onChange={handleChange}/>
                    <InfoRow icon={Phone} label="Phone Number" value={editableUser.phone || ''} isEditing={isEditing} name="phone" onChange={handleChange}/>
                    <InfoRow icon={Calendar} label="Date of Birth" value={editableUser.dob || ''} isEditing={isEditing} name="dob" onChange={handleChange}/>
                    
                    <div className="grid grid-cols-3 items-center gap-4">
                        <Label htmlFor="gender" className="text-muted-foreground flex items-center gap-2">
                            <User className="h-4 w-4" />
                            Gender
                        </Label>
                        <div className="col-span-2">
                           {isEditing ? (
                                 <Select name="gender" value={editableUser.gender || ''} onValueChange={handleGenderChange}>
                                  <SelectTrigger id="gender">
                                    <SelectValue placeholder="Select gender" />
                                  </SelectTrigger>
                                  <SelectContent>
                                    <SelectItem value="male">Male</SelectItem>
                                    <SelectItem value="female">Female</SelectItem>
                                    <SelectItem value="other">Other</SelectItem>
                                  </SelectContent>
                                </Select>
                           ) : (
                                <Input readOnly value={formattedGender} className="border-none" />
                           )}
                        </div>
                    </div>

                    <InfoRow icon={Shield} label="Aadhaar Number" value={isEditing ? (editableUser.aadhaar || '') : formattedAadhaar} isEditing={isEditing} name="aadhaar" onChange={handleChange} />
                    <InfoRow icon={MapPin} label="Address" value={editableUser.address || ''} isEditing={isEditing} name="address" onChange={handleChange} />

                    <div className="flex justify-end pt-4 gap-2">
                         {isEditing ? (
                            <>
                                <Button variant="ghost" onClick={handleEditToggle}>
                                    <X className="mr-2 h-4 w-4" /> Cancel
                                </Button>
                                <Button onClick={handleSave}>
                                    <Save className="mr-2 h-4 w-4" /> Save Changes
                                </Button>
                            </>
                         ) : (
                            <Button variant="outline" onClick={handleEditToggle}>
                                <Edit className="mr-2 h-4 w-4" /> Edit Profile
                            </Button>
                         )}
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}

    