import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { getCurrentUser } from "@/lib/auth-actions";
import { Button } from "@/components/ui/button";
import { LanguageSwitcher } from "@/components/shared/LanguageSwitcher";
import { T } from "@/components/shared/T";
import { ThemeToggle } from "@/components/shared/ThemeToggle";

export default async function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getCurrentUser();
  if (user) {
    redirect("/");
  }

  return (
    <div className="relative flex min-h-screen flex-col bg-background">
      <header className="w-full border-b border-border/60 bg-background/80 backdrop-blur-md">
        <div className="container mx-auto flex h-14 items-center justify-between px-4">
          <Link
            href="/"
            className="text-xl font-bold tracking-tighter text-foreground"
          >
            niis<span className="text-muted-foreground">.is-a.dev</span>
          </Link>
          <div className="flex items-center gap-2">
            <LanguageSwitcher />
            <ThemeToggle />
            <Button
              variant="ghost"
              size="sm"
              className="group rounded-full px-3 text-muted-foreground hover:text-foreground"
              asChild
            >
              <Link href="/">
                <ArrowLeft className="size-3.5 transition-transform duration-200 group-hover:-translate-x-0.5" />
                <T k="nav.home" />
              </Link>
            </Button>
          </div>
        </div>
      </header>

      <main className="flex flex-1 items-center justify-center p-4 py-10">
        <div className="w-full max-w-md">{children}</div>
      </main>
    </div>
  );
}
