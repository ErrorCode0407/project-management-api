export interface CreateWorkspaceResponse {
  message?: string;
  workspace: {
    id: string;
    name: string;
    created_at: Date;
  }
}