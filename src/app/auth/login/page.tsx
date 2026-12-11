import type { Metadata } from "next";
import { LoginForm } from "@/components/auth/LoginForm";

export const metadata: Metadata = {
  title: "Đăng nhập | niis",
  description: "Đăng nhập vào tài khoản niis của bạn.",
};

export default function LoginPage() {
  return <LoginForm />;
}
