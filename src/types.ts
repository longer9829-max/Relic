export interface User {
  uid: string;
  displayName: string;
  photoURL?: string;
  username?: string;
  bio?: string;
  status?: 'online' | 'offline' | 'away';
  lastSeen?: string;
  isPremium?: boolean;
}

export interface Chat {
  id: string;
  type: 'private' | 'group' | 'channel';
  participants: string[];
  title?: string;
  photoURL?: string;
  lastMessage?: Message;
  updatedAt: string;
}

export interface Message {
  id: string;
  chatId: string;
  senderId: string;
  content: string;
  type: 'text' | 'image' | 'video' | 'file' | 'voice' | 'video_note';
  fileUrl?: string;
  fileName?: string;
  fileSize?: number;
  replyTo?: string;
  reactions?: Record<string, string[]>; // emoji: userIds[]
  isRead?: boolean;
  createdAt: string;
}

export interface AuthState {
  user: User | null;
  loading: boolean;
  accessToken: string | null;
}
