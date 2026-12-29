export interface CreateProjectResponse {
  message: string;
  project: {
    id: string;
    name: string;
    description: string | null;
    created_by: string;
  }
  workspace: {
    id: string;
    name: string;
  }
}