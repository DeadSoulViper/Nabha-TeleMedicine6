
'use client';
import { useState, useRef, useEffect } from 'react';
import { useParams } from 'next/navigation';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Paperclip, Send, User } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { ScrollArea } from '@/components/ui/scroll-area';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { getDoctors, type Doctor } from '@/lib/services/doctors';
import { getChatMessages, saveChatMessages, type Message } from '@/lib/services/chat';
import { Skeleton } from '@/components/ui/skeleton';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';


const userImage = PlaceHolderImages.find(img => img.id === 'user-avatar');


export default function DoctorChatPage() {
  const params = useParams();
  const doctorId = params.doctorId as string;
  const [doctor, setDoctor] = useState<Doctor | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [currentUser, setCurrentUser] = useState<{ email: string } | null>(null);
  const [input, setInput] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  
  useEffect(() => {
    const userString = localStorage.getItem('telemedicine_user');
    if (userString) {
      setCurrentUser(JSON.parse(userString));
    }
  }, []);

  useEffect(() => {
    async function fetchDoctorAndMessages() {
      if (!doctorId || !currentUser) return;

      const allDoctors = await getDoctors();
      const currentDoctor = allDoctors.find(d => d.id.toString() === doctorId);
      
      if (currentDoctor) {
        setDoctor(currentDoctor);
        const history = await getChatMessages(
          currentUser.email, 
          doctorId, 
          currentDoctor.avatar, 
          currentDoctor.name
        );
        setMessages(history);
      }
    }
    fetchDoctorAndMessages();
  }, [doctorId, currentUser]);


  useEffect(() => {
    // Scroll to the bottom when new messages are added
    if (scrollAreaRef.current) {
      scrollAreaRef.current.scrollTo({ top: scrollAreaRef.current.scrollHeight });
    }
  }, [messages]);


  const handleSendMessage = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (input.trim() === '' || !doctor || !currentUser) return;

    const newMessage: Message = {
      id: messages.length + 1,
      text: input,
      sender: 'user',
      avatar: userImage?.imageUrl || '',
    };
    
    const updatedMessages = [...messages, newMessage];
    setMessages(updatedMessages);
    setInput('');
    
    await saveChatMessages(currentUser.email, doctorId, updatedMessages);
    
    // Simulate doctor's reply
    setTimeout(async () => {
        const replyMessage: Message = {
            id: updatedMessages.length + 1,
            text: 'Thank you for your message. I am reviewing your request and will get back to you shortly.',
            sender: 'doctor',
            avatar: doctor.avatar
        };
        const finalMessages = [...updatedMessages, replyMessage];
        setMessages(finalMessages);
        await saveChatMessages(currentUser.email, doctorId, finalMessages);
    }, 1500);

  };
  
  const handleAttachment = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && currentUser && doctor) {
      const newAttachmentMessage: Message = {
        id: messages.length + 1,
        text: `Shared an attachment: ${file.name}`,
        sender: 'user',
        avatar: userImage?.imageUrl || '',
        attachment: {
          name: file.name,
          url: URL.createObjectURL(file),
        },
      };
      const updatedMessages = [...messages, newAttachmentMessage];
      setMessages(updatedMessages);
      await saveChatMessages(currentUser.email, doctorId, updatedMessages);
    }
  };
  
  if (!doctor) {
     return (
        <div className="flex h-[calc(100vh-8rem)] flex-col">
            <Card className="flex h-full flex-col">
                 <CardHeader className="flex flex-row items-center border-b">
                    <Skeleton className="h-12 w-12 rounded-full" />
                    <div className="ml-4 space-y-2">
                        <Skeleton className="h-4 w-[150px]" />
                        <Skeleton className="h-4 w-[100px]" />
                    </div>
                </CardHeader>
                <CardContent className="flex-1 justify-center items-center flex">
                    <p>Loading chat...</p>
                </CardContent>
            </Card>
        </div>
     )
  }


  return (
    <div className="flex h-[calc(100vh-8rem)] flex-col">
      <Card className="flex h-full flex-col">
        <CardHeader className="flex flex-row items-center border-b">
           <Button variant="ghost" size="icon" className="mr-2" asChild>
                <Link href="/doctor-chat"><ArrowLeft /></Link>
            </Button>
          <div className="flex items-center space-x-4">
             <Avatar>
                <AvatarImage src={doctor.avatar} alt={doctor.name} />
                <AvatarFallback>{doctor.name.charAt(0)}</AvatarFallback>
            </Avatar>
            <div>
              <CardTitle>{doctor.name}</CardTitle>
              <CardDescription>{doctor.specialty}</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="flex-1 p-0">
          <ScrollArea className="h-full p-6" ref={scrollAreaRef}>
             <div className="space-y-6">
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={`flex items-end gap-2 ${
                    message.sender === 'user' ? 'justify-end' : ''
                  }`}
                >
                  {message.sender === 'doctor' && (
                    <Avatar className="h-8 w-8">
                       <AvatarImage src={message.avatar} />
                       <AvatarFallback><User /></AvatarFallback>
                    </Avatar>
                  )}
                  <div
                    className={`max-w-xs rounded-lg p-3 text-sm lg:max-w-md ${
                      message.sender === 'user'
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-muted'
                    }`}
                  >
                    {message.attachment ? (
                      <a
                        href={message.attachment.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-2 underline"
                      >
                        <Paperclip className="h-4 w-4" />
                        {message.attachment.name}
                      </a>
                    ) : (
                      <p>{message.text}</p>
                    )}
                  </div>
                   {message.sender === 'user' && (
                    <Avatar className="h-8 w-8">
                      <AvatarImage src={message.avatar} />
                       <AvatarFallback>ME</AvatarFallback>
                    </Avatar>
                  )}
                </div>
              ))}
            </div>
          </ScrollArea>
        </CardContent>
        <div className="border-t p-4">
          <form onSubmit={handleSendMessage} className="relative">
            <Input
              placeholder="Type your message..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              className="pr-24"
            />
            <div className="absolute inset-y-0 right-0 flex items-center">
               <input
                type="file"
                ref={fileInputRef}
                onChange={handleAttachment}
                className="hidden"
              />
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => fileInputRef.current?.click()}
              >
                <Paperclip className="h-5 w-5" />
              </Button>
              <Button type="submit" variant="ghost" size="icon">
                <Send className="h-5 w-5" />
              </Button>
            </div>
          </form>
        </div>
      </Card>
    </div>
  );
}
