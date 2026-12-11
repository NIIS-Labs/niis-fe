"use server";

import { cookies } from "next/headers";
import type {
  ApiResponse,
  AuthActionResult,
  AuthResponse,
  LoginPayload,
  RegisterPayload,
  UserInfo,
} from "@/types";

const TOKEN_COOKIE_NAME = "token";
const USER_COOKIE_NAME = "user_info";
const COOKIE_MAX_AGE = 60 * 60 * 24; // 1 day (matches JWT expiration in niis-be)

function getBackendBaseUrl(): string {
  const baseUrl = process.env.NEXT_PUBLIC_BACKEND_URL;
  if (!baseUrl) {
    throw new Error("NEXT_PUBLIC_BACKEND_URL is not configured");
  }
  return baseUrl.replace(/\/+$/, "");
}

async function setAuthCookies(authData: AuthResponse) {
  const cookieStore = await cookies();
  const isProduction = process.env.NODE_ENV === "production";

  cookieStore.set(TOKEN_COOKIE_NAME, authData.token, {
    httpOnly: true,
    secure: isProduction,
    sameSite: "lax",
    path: "/",
    maxAge: COOKIE_MAX_AGE,
  });

  cookieStore.set(USER_COOKIE_NAME, JSON.stringify(authData.user), {
    httpOnly: false,
    secure: isProduction,
    sameSite: "lax",
    path: "/",
    maxAge: COOKIE_MAX_AGE,
  });
}

export async function loginAction(
  payload: LoginPayload
): Promise<AuthActionResult> {
  try {
    const baseUrl = getBackendBaseUrl();

    const res = await fetch(`${baseUrl}/auth/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        username: payload.username.trim(),
        password: payload.password,
      }),
      cache: "no-store",
    });

    const body = (await res.json()) as ApiResponse<AuthResponse>;

    if (!res.ok || !body.success) {
      const errorDetail = !body.success ? body.error : undefined;
      return {
        success: false,
        code: errorDetail?.code,
        error: errorDetail?.message || "Đăng nhập thất bại. Vui lòng thử lại.",
      };
    }

    await setAuthCookies(body.data);

    return {
      success: true,
      user: body.data.user,
    };
  } catch (error) {
    console.error("Login action error:", error);
    return {
      success: false,
      code: "NETWORK_ERROR",
      error: "Không thể kết nối đến máy chủ. Vui lòng thử lại sau.",
    };
  }
}

export async function registerAction(
  payload: RegisterPayload
): Promise<AuthActionResult> {
  try {
    const baseUrl = getBackendBaseUrl();
    const trimmedDisplayName = payload.display_name?.trim();

    const res = await fetch(`${baseUrl}/auth/register`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        username: payload.username.trim(),
        display_name: trimmedDisplayName ? trimmedDisplayName : undefined,
        password: payload.password,
        confirm_password: payload.confirm_password,
      }),
      cache: "no-store",
    });

    const body = (await res.json()) as ApiResponse<AuthResponse>;

    if (!res.ok || !body.success) {
      const errorDetail = !body.success ? body.error : undefined;
      return {
        success: false,
        code: errorDetail?.code,
        error: errorDetail?.message || "Đăng ký thất bại. Vui lòng thử lại.",
      };
    }

    await setAuthCookies(body.data);

    return {
      success: true,
      user: body.data.user,
    };
  } catch (error) {
    console.error("Register action error:", error);
    return {
      success: false,
      code: "NETWORK_ERROR",
      error: "Không thể kết nối đến máy chủ. Vui lòng thử lại sau.",
    };
  }
}

export async function logoutAction(): Promise<{ success: boolean }> {
  const cookieStore = await cookies();
  cookieStore.delete(TOKEN_COOKIE_NAME);
  cookieStore.delete(USER_COOKIE_NAME);
  return { success: true };
}

export async function syncUserCookieAction(user: UserInfo): Promise<void> {
  const cookieStore = await cookies();
  const token = cookieStore.get(TOKEN_COOKIE_NAME)?.value;
  if (!token) return;

  const isProduction = process.env.NODE_ENV === "production";
  cookieStore.set(USER_COOKIE_NAME, JSON.stringify(user), {
    httpOnly: false,
    secure: isProduction,
    sameSite: "lax",
    path: "/",
    maxAge: COOKIE_MAX_AGE,
  });
}

export async function getCurrentUser(): Promise<UserInfo | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(TOKEN_COOKIE_NAME)?.value;
  const rawUser = cookieStore.get(USER_COOKIE_NAME)?.value;

  if (!token || !rawUser) {
    return null;
  }

  try {
    return JSON.parse(rawUser) as UserInfo;
  } catch {
    return null;
  }
}
