export enum Role {
  USER = 'user',
  MODEL = 'model'
}

export interface Attachment {
  name: string;
  mimeType: string;
  data: string; // Base64 string
  previewUrl?: string; // For images to display in UI
}

export interface Message {
  id: string;
  role: Role;
  text: string;
  attachments: Attachment[];
  timestamp: Date;
  isError?: boolean;
}

export interface ChatSession {
  id: string;
  name: string;
  lastMessage: string;
  timestamp: Date;
  unreadCount: number;
  avatar: string;
}
