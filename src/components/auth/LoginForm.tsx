"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { AlertCircle, ArrowRight, Eye, EyeOff, Loader2 } from "lucide-react";

import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { loginAction } from "@/lib/auth-actions";
import { useAuth } from "@/components/providers/AuthProvider";
import { useLanguage } from "@/components/providers/LanguageProvider";

interface LoginFieldErrors {
  username?: string;
  password?: string;
}

function mapLoginError(isEn: boolean, code?: string, fallback?: string): string {
  switch (code) {
    case "UNAUTHORIZED":
      return isEn
        ? "Invalid username or password."
        : "Tên đăng nhập hoặc mật khẩu không chính xác.";
    case "FORBIDDEN":
      return isEn
        ? "Your account has been blocked. Please contact the administrator."
        : "Tài khoản của bạn đã bị khóa. Vui lòng liên hệ quản trị viên.";
    default:
      return (
        fallback ||
        (isEn
          ? "Sign in failed. Please try again."
          : "Đăng nhập thất bại. Vui lòng thử lại.")
      );
  }
}

export function LoginForm() {
  const router = useRouter();
  const { setUser } = useAuth();
  const { locale, t } = useLanguage();
  const isEn = locale === "en";

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<LoginFieldErrors>({});
  const [formError, setFormError] = useState("");
  const [isPending, startTransition] = useTransition();

  const validate = (): boolean => {
    const errors: LoginFieldErrors = {};

    if (!username.trim()) {
      errors.username = isEn
        ? "Please enter your username."
        : "Vui lòng nhập tên đăng nhập.";
    }

    if (!password) {
      errors.password = isEn
        ? "Please enter your password."
        : "Vui lòng nhập mật khẩu.";
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFormError("");

    if (!validate()) {
      return;
    }

    startTransition(async () => {
      const result = await loginAction({ username, password });

      if (!result.success) {
        setFormError(mapLoginError(isEn, result.code, result.error));
        return;
      }

      if (result.user) {
        setUser(result.user);
      }
      router.push("/");
      router.refresh();
    });
  };

  return (
    <Card className="w-full shadow-sm">
      <CardHeader className="space-y-1">
        <CardTitle className="text-2xl tracking-tight">
          {t.auth.loginTitle}
        </CardTitle>
        <CardDescription>{t.auth.loginDesc}</CardDescription>
      </CardHeader>

      <CardContent>
        <form onSubmit={handleSubmit} noValidate>
          <FieldGroup className="gap-5">
            {formError && (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-md border border-destructive/30 bg-destructive/10 px-3.5 py-3 text-sm text-destructive"
              >
                <AlertCircle className="mt-0.5 size-4 shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            <Field data-invalid={Boolean(fieldErrors.username)}>
              <FieldLabel htmlFor="login-username">{t.auth.username}</FieldLabel>
              <Input
                id="login-username"
                name="username"
                type="text"
                autoComplete="username"
                placeholder={isEn ? "your_username" : "nhap_username"}
                value={username}
                onChange={(e) => {
                  setUsername(e.target.value);
                  if (fieldErrors.username) {
                    setFieldErrors((prev) => ({ ...prev, username: undefined }));
                  }
                }}
                aria-invalid={Boolean(fieldErrors.username)}
                disabled={isPending}
                required
              />
              {fieldErrors.username && (
                <FieldError>{fieldErrors.username}</FieldError>
              )}
            </Field>

            <Field data-invalid={Boolean(fieldErrors.password)}>
              <FieldLabel htmlFor="login-password">{t.auth.password}</FieldLabel>
              <div className="relative">
                <Input
                  id="login-password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (fieldErrors.password) {
                      setFieldErrors((prev) => ({
                        ...prev,
                        password: undefined,
                      }));
                    }
                  }}
                  aria-invalid={Boolean(fieldErrors.password)}
                  disabled={isPending}
                  className="pr-10"
                  required
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-xs"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute top-1/2 right-2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  aria-label={
                    showPassword
                      ? isEn
                        ? "Hide password"
                        : "Ẩn mật khẩu"
                      : isEn
                        ? "Show password"
                        : "Hiện mật khẩu"
                  }
                  disabled={isPending}
                >
                  {showPassword ? (
                    <EyeOff className="size-4" />
                  ) : (
                    <Eye className="size-4" />
                  )}
                </Button>
              </div>
              {fieldErrors.password && (
                <FieldError>{fieldErrors.password}</FieldError>
              )}
            </Field>

            <Button
              type="submit"
              size="lg"
              className="group w-full rounded-lg"
              disabled={isPending}
            >
              {isPending ? (
                <>
                  <Loader2 className="size-4 animate-spin" />
                  {isEn ? "Signing in..." : "Đang đăng nhập..."}
                </>
              ) : (
                <>
                  <span>{t.auth.loginTitle}</span>
                  <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-0.5" />
                </>
              )}
            </Button>
          </FieldGroup>
        </form>
      </CardContent>

      <Separator />

      <CardFooter className="justify-center pt-6">
        <p className="text-sm text-muted-foreground">
          {t.auth.noAccount}{" "}
          <Link
            href="/auth/register"
            className="font-medium text-foreground underline underline-offset-4 hover:text-primary"
          >
            {t.nav.register}
          </Link>
        </p>
      </CardFooter>
    </Card>
  );
}
