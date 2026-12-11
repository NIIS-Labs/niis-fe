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
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { registerAction } from "@/lib/auth-actions";
import { useAuth } from "@/components/providers/AuthProvider";
import { useLanguage } from "@/components/providers/LanguageProvider";

interface RegisterFieldErrors {
  username?: string;
  display_name?: string;
  password?: string;
  confirm_password?: string;
}

function mapRegisterError(isEn: boolean, code?: string, fallback?: string): string {
  switch (code) {
    case "CONFLICT":
      return isEn
        ? "Username already exists. Please choose another one."
        : "Tên đăng nhập đã tồn tại. Vui lòng chọn tên khác.";
    default:
      return (
        fallback ||
        (isEn
          ? "Registration failed. Please try again."
          : "Đăng ký thất bại. Vui lòng thử lại.")
      );
  }
}

export function RegisterForm() {
  const router = useRouter();
  const { setUser } = useAuth();
  const { locale, t } = useLanguage();
  const isEn = locale === "en";

  const [username, setUsername] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<RegisterFieldErrors>({});
  const [formError, setFormError] = useState("");
  const [isPending, startTransition] = useTransition();

  const validate = (): boolean => {
    const errors: RegisterFieldErrors = {};
    const trimmedUsername = username.trim();
    const trimmedDisplayName = displayName.trim();

    if (trimmedUsername.length < 3 || trimmedUsername.length > 50) {
      errors.username = isEn
        ? "Username must be between 3 and 50 characters."
        : "Tên đăng nhập phải từ 3 đến 50 ký tự.";
    }

    if (trimmedDisplayName.length > 100) {
      errors.display_name = isEn
        ? "Display name must not exceed 100 characters."
        : "Tên hiển thị không được vượt quá 100 ký tự.";
    }

    if (password.length < 6 || password.length > 128) {
      errors.password = isEn
        ? "Password must be between 6 and 128 characters."
        : "Mật khẩu phải từ 6 đến 128 ký tự.";
    }

    if (!confirmPassword) {
      errors.confirm_password = isEn
        ? "Please confirm your password."
        : "Vui lòng xác nhận mật khẩu.";
    } else if (password !== confirmPassword) {
      errors.confirm_password = isEn
        ? "Passwords do not match."
        : "Mật khẩu xác nhận không khớp.";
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
      const result = await registerAction({
        username,
        display_name: displayName,
        password,
        confirm_password: confirmPassword,
      });

      if (!result.success) {
        const message = mapRegisterError(isEn, result.code, result.error);
        setFormError(message);
        if (result.code === "CONFLICT") {
          setFieldErrors((prev) => ({ ...prev, username: message }));
        }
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
          {t.auth.registerTitle}
        </CardTitle>
        <CardDescription>{t.auth.registerDesc}</CardDescription>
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
              <FieldLabel htmlFor="register-username">
                {t.auth.username} <span className="text-destructive">*</span>
              </FieldLabel>
              <Input
                id="register-username"
                name="username"
                type="text"
                autoComplete="username"
                placeholder={isEn ? "example_username" : "vi_du_username"}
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
              {fieldErrors.username ? (
                <FieldError>{fieldErrors.username}</FieldError>
              ) : (
                <FieldDescription>
                  {isEn ? "3 to 50 characters." : "Từ 3 đến 50 ký tự."}
                </FieldDescription>
              )}
            </Field>

            <Field data-invalid={Boolean(fieldErrors.display_name)}>
              <FieldLabel htmlFor="register-display-name">
                {t.auth.displayName}{" "}
                <span className="font-normal text-muted-foreground">
                  ({isEn ? "optional" : "tùy chọn"})
                </span>
              </FieldLabel>
              <Input
                id="register-display-name"
                name="display_name"
                type="text"
                autoComplete="name"
                placeholder={isEn ? "Jane Doe" : "Nguyễn Văn A"}
                value={displayName}
                onChange={(e) => {
                  setDisplayName(e.target.value);
                  if (fieldErrors.display_name) {
                    setFieldErrors((prev) => ({
                      ...prev,
                      display_name: undefined,
                    }));
                  }
                }}
                aria-invalid={Boolean(fieldErrors.display_name)}
                disabled={isPending}
              />
              {fieldErrors.display_name && (
                <FieldError>{fieldErrors.display_name}</FieldError>
              )}
            </Field>

            <Field data-invalid={Boolean(fieldErrors.password)}>
              <FieldLabel htmlFor="register-password">
                {t.auth.password} <span className="text-destructive">*</span>
              </FieldLabel>
              <div className="relative">
                <Input
                  id="register-password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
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
              {fieldErrors.password ? (
                <FieldError>{fieldErrors.password}</FieldError>
              ) : (
                <FieldDescription>
                  {isEn ? "At least 6 characters." : "Tối thiểu 6 ký tự."}
                </FieldDescription>
              )}
            </Field>

            <Field data-invalid={Boolean(fieldErrors.confirm_password)}>
              <FieldLabel htmlFor="register-confirm-password">
                {t.auth.confirmPassword}{" "}
                <span className="text-destructive">*</span>
              </FieldLabel>
              <div className="relative">
                <Input
                  id="register-confirm-password"
                  name="confirm_password"
                  type={showConfirmPassword ? "text" : "password"}
                  autoComplete="new-password"
                  placeholder="••••••••"
                  value={confirmPassword}
                  onChange={(e) => {
                    setConfirmPassword(e.target.value);
                    if (fieldErrors.confirm_password) {
                      setFieldErrors((prev) => ({
                        ...prev,
                        confirm_password: undefined,
                      }));
                    }
                  }}
                  aria-invalid={Boolean(fieldErrors.confirm_password)}
                  disabled={isPending}
                  className="pr-10"
                  required
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-xs"
                  onClick={() => setShowConfirmPassword((prev) => !prev)}
                  className="absolute top-1/2 right-2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  aria-label={
                    showConfirmPassword
                      ? isEn
                        ? "Hide confirm password"
                        : "Ẩn mật khẩu xác nhận"
                      : isEn
                        ? "Show confirm password"
                        : "Hiện mật khẩu xác nhận"
                  }
                  disabled={isPending}
                >
                  {showConfirmPassword ? (
                    <EyeOff className="size-4" />
                  ) : (
                    <Eye className="size-4" />
                  )}
                </Button>
              </div>
              {fieldErrors.confirm_password && (
                <FieldError>{fieldErrors.confirm_password}</FieldError>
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
                  {isEn ? "Creating account..." : "Đang tạo tài khoản..."}
                </>
              ) : (
                <>
                  <span>{t.auth.registerTitle}</span>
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
          {t.auth.hasAccount}{" "}
          <Link
            href="/auth/login"
            className="font-medium text-foreground underline underline-offset-4 hover:text-primary"
          >
            {t.nav.login}
          </Link>
        </p>
      </CardFooter>
    </Card>
  );
}
