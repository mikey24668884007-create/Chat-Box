export interface Attachment {
  id: string;
  type: 'image';
  data: string; // base64 data URL
  name: string;
}

export interface Message {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  createdAt: number;
  status?: 'sending' | 'streaming' | 'done' | 'error';
  attachments?: Attachment[];
}

export interface Conversation {
  id: string;
  title: string;
  messages: Message[];
  createdAt: number;
  updatedAt: number;
  pinned?: boolean;
}

export interface Settings {
  theme: 'light' | 'dark' | 'system';
  model: string;
  temperature: number;
  systemPrompt: string;
  apiKey: string;
}
