export type UserRole = "admin" | "user";

export interface UserInfo {
  id: string;
  username: string;
  display_name: string | null;
  role: UserRole;
  status: string;
}

export interface AuthResponse {
  token: string;
  user: UserInfo;
}

export interface LoginPayload {
  username: string;
  password: string;
}

export interface RegisterPayload {
  username: string;
  display_name?: string;
  password: string;
  confirm_password: string;
}

export interface AuthActionResult {
  success: boolean;
  user?: UserInfo;
  error?: string;
  code?: string;
}
