"use client";

import Link from "next/link";
import { useTransition } from "react";
import {
  AtSign,
  CheckCircle2,
  Loader2,
  LogOut,
  Shield,
  User,
} from "lucide-react";

import { Header } from "@/components/shared/Header";
import { useAuth } from "@/components/providers/AuthProvider";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

function getInitials(displayName: string | null, username: string): string {
  const source = (displayName || username).trim();
  if (!source) return "U";
  const parts = source.split(/\s+/);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
}

export default function ProfilePage() {
  const { user, isAdmin, logout } = useAuth();
  const [isLoggingOut, startLogout] = useTransition();

  const handleLogout = () => {
    startLogout(async () => {
      await logout();
    });
  };

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <Header />

      <main className="container mx-auto flex max-w-2xl flex-1 items-center justify-center px-4 py-24">
        {user ? (
          <Card className="w-full">
            <CardHeader className="flex flex-row items-center gap-4 space-y-0">
              <Avatar size="lg" className="size-14">
                <AvatarFallback className="text-lg font-semibold">
                  {getInitials(user.display_name, user.username)}
                </AvatarFallback>
              </Avatar>
              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <CardTitle className="truncate text-2xl">
                    {user.display_name || user.username}
                  </CardTitle>
                  <Badge variant={isAdmin ? "default" : "secondary"}>
                    {isAdmin && <Shield className="mr-1 size-3" />}
                    {user.role}
                  </Badge>
                </div>
                <CardDescription className="flex items-center gap-1.5">
                  <AtSign className="size-3.5" />
                  {user.username}
                </CardDescription>
              </div>
            </CardHeader>

            <Separator />

            <CardContent className="grid gap-4 pt-6 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">ID người dùng</span>
                <span className="font-mono text-xs">{user.id}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Tên đăng nhập</span>
                <span className="font-medium">@{user.username}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Tên hiển thị</span>
                <span className="font-medium">
                  {user.display_name || "Chưa đặt"}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Trạng thái</span>
                <Badge variant="outline" className="gap-1 capitalize">
                  <CheckCircle2 className="size-3 text-emerald-500" />
                  {user.status}
                </Badge>
              </div>
            </CardContent>

            <Separator />

            <CardFooter className="justify-end gap-3 pt-6">
              <Button
                variant="destructive"
                onClick={handleLogout}
                disabled={isLoggingOut}
              >
                {isLoggingOut ? (
                  <>
                    <Loader2 className="size-4 animate-spin" />
                    Đang đăng xuất...
                  </>
                ) : (
                  <>
                    <LogOut className="size-4" />
                    Đăng xuất
                  </>
                )}
              </Button>
            </CardFooter>
          </Card>
        ) : (
          <Card className="w-full max-w-md text-center">
            <CardHeader>
              <div className="mx-auto mb-2 flex size-12 items-center justify-center rounded-full bg-muted">
                <User className="size-6 text-muted-foreground" />
              </div>
              <CardTitle>Bạn chưa đăng nhập</CardTitle>
              <CardDescription>
                Đăng nhập để xem thông tin tài khoản và quản lý bài viết của
                bạn.
              </CardDescription>
            </CardHeader>
            <CardFooter className="justify-center gap-2.5">
              <Button className="rounded-full px-5" asChild>
                <Link href="/auth/login">Đăng nhập</Link>
              </Button>
              <Button variant="outline" className="rounded-full px-5" asChild>
                <Link href="/auth/register">Đăng ký</Link>
              </Button>
            </CardFooter>
          </Card>
        )}
      </main>
    </div>
  );
}
