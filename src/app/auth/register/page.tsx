import type { Metadata } from "next";
import { RegisterForm } from "@/components/auth/RegisterForm";

export const metadata: Metadata = {
  title: "Đăng ký | niis",
  description: "Tạo tài khoản mới trên niis.",
};

export default function RegisterPage() {
  return <RegisterForm />;
}
