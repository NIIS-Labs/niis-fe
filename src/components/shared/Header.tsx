"use client";

import Link from "next/link";
import { useTransition } from "react";
import {
  FileText,
  Github,
  LogOut,
  PenSquare,
  Shield,
  User,
} from "lucide-react";

import { useAuth } from "@/components/providers/AuthProvider";
import { ThemeToggle } from "@/components/shared/ThemeToggle";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

function getUserInitials(displayName: string | null, username: string): string {
  const source = (displayName || username).trim();
  if (!source) return "U";
  const parts = source.split(/\s+/);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
}

export function Header() {
  const { user, isAdmin, logout } = useAuth();
  const [isLoggingOut, startLogout] = useTransition();

  const handleLogout = () => {
    startLogout(async () => {
      await logout();
    });
  };

  return (
    <header className="fixed top-0 z-50 w-full border-b border-border bg-background/80 backdrop-blur-md">
      <div className="container mx-auto flex h-14 items-center justify-between px-4">
        <Link
          href="/"
          className="text-xl font-bold tracking-tighter text-foreground"
        >
          niis<span className="text-muted-foreground">.is-a.dev</span>
        </Link>

        <nav className="flex items-center gap-2 sm:gap-3">
          <div className="hidden items-center gap-1 sm:flex">
            <Button
              variant="ghost"
              size="sm"
              className="rounded-full text-muted-foreground hover:text-foreground"
              asChild
            >
              <Link href="/blog">Blog</Link>
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="rounded-full text-muted-foreground hover:text-foreground"
              asChild
            >
              <Link href="/about">About</Link>
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="rounded-full text-muted-foreground hover:text-foreground"
              asChild
            >
              <Link href="/category">Category</Link>
            </Button>
          </div>

          <div
            className="hidden h-4 w-px bg-border/70 sm:block"
            aria-hidden="true"
          />

          <div className="flex items-center gap-1">
            <ThemeToggle />

            <Button
              variant="ghost"
              size="icon-sm"
              className="rounded-full text-muted-foreground hover:text-foreground"
              asChild
            >
              <Link
                href="https://github.com/thien0709"
                target="_blank"
                rel="noreferrer"
              >
                <Github className="size-4" />
                <span className="sr-only">GitHub</span>
              </Link>
            </Button>
          </div>

          <div className="h-4 w-px bg-border/70" aria-hidden="true" />

          {user ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-8 gap-2 rounded-full border border-transparent px-1.5 pr-2.5 hover:border-border/60"
                  aria-label="Menu tài khoản"
                >
                  <Avatar size="sm">
                    <AvatarFallback className="text-[11px] font-semibold">
                      {getUserInitials(user.display_name, user.username)}
                    </AvatarFallback>
                  </Avatar>
                  <span className="hidden max-w-28 truncate text-xs font-medium sm:inline">
                    {user.display_name || user.username}
                  </span>
                </Button>
              </DropdownMenuTrigger>

              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel className="font-normal">
                  <div className="flex flex-col gap-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="truncate text-sm font-medium leading-none">
                        {user.display_name || user.username}
                      </p>
                      <Badge
                        variant={isAdmin ? "default" : "secondary"}
                        className="px-1.5 py-0 text-[10px] uppercase"
                      >
                        {isAdmin && <Shield className="mr-0.5 size-2.5" />}
                        {user.role}
                      </Badge>
                    </div>
                    <p className="truncate text-xs text-muted-foreground">
                      @{user.username}
                    </p>
                  </div>
                </DropdownMenuLabel>

                <DropdownMenuSeparator />

                <DropdownMenuGroup>
                  <DropdownMenuItem asChild>
                    <Link href="/blog/new" className="cursor-pointer">
                      <PenSquare className="size-4" />
                      Viết bài mới
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href="/blog/me" className="cursor-pointer">
                      <FileText className="size-4" />
                      Bài viết của tôi
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href="/profile" className="cursor-pointer">
                      <User className="size-4" />
                      Hồ sơ cá nhân
                    </Link>
                  </DropdownMenuItem>
                </DropdownMenuGroup>

                <DropdownMenuSeparator />

                <DropdownMenuItem
                  variant="destructive"
                  onClick={handleLogout}
                  disabled={isLoggingOut}
                  className="cursor-pointer"
                >
                  <LogOut className="size-4" />
                  {isLoggingOut ? "Đang đăng xuất..." : "Đăng xuất"}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <div className="flex items-center gap-1.5">
              <Button
                variant="ghost"
                size="sm"
                className="rounded-full px-3.5 text-muted-foreground hover:text-foreground"
                asChild
              >
                <Link href="/auth/login">Đăng nhập</Link>
              </Button>
              <Button
                size="sm"
                className="rounded-full px-4 shadow-xs hover:shadow-sm"
                asChild
              >
                <Link href="/auth/register">Đăng ký</Link>
              </Button>
            </div>
          )}
        </nav>
      </div>
    </header>
  );
}
