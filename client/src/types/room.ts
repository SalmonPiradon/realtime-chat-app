export interface Room {
  id: number;
  name: string;
  memberCount: number;
  isJoined: boolean;
  createdAt: string;
  createdById: number;
}

export interface RoomMember {
  id: number;
  username: string;
  displayName: string;
  photoUrl: string | null;
}
