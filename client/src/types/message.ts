export interface Message {
    id: number;
    roomId: number;
    userId: number;
    username: string;
    displayName: string;
    photoUrl: string | null;
    content: string;
    sentAt: string;
  }