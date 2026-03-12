"use server" // BẮT BUỘC: Dòng này báo cho Next.js biết toàn bộ code dưới đây chạy ngầm trên Server

import { cookies } from "next/headers"

export async function loginAction(username: string, password: string) {
  try {
     const res = await fetch("http://localhost:3000/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
    })

    const data = await res.json()

     if (!res.ok) {
      return { error: data.message || "Sai tài khoản hoặc mật khẩu!" }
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
    console.error("Lỗi khi login:", error);
    return { error: "Lỗi kết nối đến máy chủ." }
  }
}