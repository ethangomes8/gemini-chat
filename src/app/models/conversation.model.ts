import { Message } from './message.model';

export interface Conversation {
  id: string;
  username: string;
  title: string;
  createdAt: string;
  updatedAt: string;
  messages: Message[];
}
