// =================================================================
// == DATABASE INTEGRATION POINT (FOR CHAT)
// =================================================================
// In a real-world application, this is where you would integrate with a
// real-time database like Firestore to manage chat messages.
//
// 1. IMPORT your database client.
//    `import { db } from '@/lib/db';`
//
// 2. IMPLEMENT functions to fetch and save messages for a specific
//    conversation between a user and a doctor.
//    `getChatMessages(userId, doctorId)` would fetch from a 'chats' collection.
//    `saveChatMessage(userId, doctorId, message)` would add a new message.
//
// For this prototype, we use localStorage to simulate this persistence.
// This is not suitable for production but demonstrates the functionality.
// =================================================================

export interface Message {
  id: number;
  text: string;
  sender: 'user' | 'doctor';
  avatar: string;
  attachment?: {
    name: string;
    url: string;
  };
}

export type ChatHistory = {
  [userEmail: string]: {
    [doctorId: string]: Message[];
  };
};

// IMPORTANT: This function is designed for client-side execution only,
// as it directly interacts with localStorage.
export async function getChatMessages(
  userEmail: string,
  doctorId: string,
  doctorAvatar: string,
  doctorName: string
): Promise<Message[]> {
  const allChatsString = localStorage.getItem('telemedicine_chats');
  const allChats: ChatHistory = allChatsString ? JSON.parse(allChatsString) : {};

  if (allChats[userEmail] && allChats[userEmail][doctorId]) {
    return allChats[userEmail][doctorId];
  }

  // If no history, create a default welcome message
  const defaultMessage: Message = {
    id: 1,
    text: `Hello! I am ${doctorName}. How can I help you today?`,
    sender: 'doctor',
    avatar: doctorAvatar,
  };
  
  if (!allChats[userEmail]) {
    allChats[userEmail] = {};
  }
  allChats[userEmail][doctorId] = [defaultMessage];
  
  localStorage.setItem('telemedicine_chats', JSON.stringify(allChats));

  return [defaultMessage];
}

// IMPORTANT: This function is designed for client-side execution only.
export async function saveChatMessages(
  userEmail: string,
  doctorId: string,
  messages: Message[]
): Promise<void> {
  const allChatsString = localStorage.getItem('telemedicine_chats');
  const allChats: ChatHistory = allChatsString ? JSON.parse(allChatsString) : {};
  
  if (!allChats[userEmail]) {
    allChats[userEmail] = {};
  }

  allChats[userEmail][doctorId] = messages;

  localStorage.setItem('telemedicine_chats', JSON.stringify(allChats));
}
