export type UserRole = "admin" | "user";

export interface UserInfo {
  id: string;
  username: string;
  display_name: string | null;
  avatar_url?: string | null;
  bio?: string | null;
  role: UserRole;
  status: string;
}

export interface UpdateProfilePayload {
  display_name?: string;
  bio?: string;
  avatar_url?: string;
}

export interface PublicUserProfile {
  id: string;
  username: string;
  display_name: string | null;
  avatar_url: string | null;
  bio: string | null;
  role: UserRole;
  created_at: string | null;
  post_count: number;
  total_likes: number;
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
