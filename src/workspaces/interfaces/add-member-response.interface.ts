export interface AddMemberResponse{
  message?: string;
  member: {
    id: string;
    username: string;
    email: string;
  }
}