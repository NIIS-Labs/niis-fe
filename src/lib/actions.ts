"use server";

import { cookies } from "next/headers";

export async function loginAction(username: string, password: string) {
  try {
    const BASE_URL = process.env.NEXT_PUBLIC_BACKEND_URL;

    const res = await fetch(`${BASE_URL}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
    });

    const data = await res.json();

    if (!res.ok) {
      return { error: data.message || "Invalid username or password." };
    }

    const cookieStore = await cookies();

    cookieStore.set("token", data.token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24,
    });

    cookieStore.set("user_info", JSON.stringify(data.user), { path: "/" });

    return { success: true };
  } catch (error) {
    console.error("Error during login:", error);
    return { error: "Failed to connect to the server." };
  }
}
