"use server" 

import { cookies } from "next/headers"

export async function loginAction(username: string, password: string) {
  try {
    const res = await fetch("http://127.0.0.1:8080/api/v1/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
    })

    const data = await res.json()

    if (!res.ok) {
      return { error: data.message || "Invalid username or password." }
    }

    const cookieStore = await cookies(); 

    cookieStore.set("token", data.token, {
      httpOnly: true, 
      secure: process.env.NODE_ENV === "production", 
      sameSite: "lax",
      path: "/", 
      maxAge: 60 * 60 * 24, 
    })

    cookieStore.set("user_info", JSON.stringify(data.user), { path: "/" })

    return { success: true }
  } catch (error) {
    console.error("Error during login:", error);
    return { error: "Failed to connect to the server." }
  }
}