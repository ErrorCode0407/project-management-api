import type { UserResponse } from "../../users/interfaces/user-response.interface.js";

export interface LoginResponse {
  message?: string;
  user: UserResponse;
  token: {
    access_token: string;
    refresh_token: string;
  }
}