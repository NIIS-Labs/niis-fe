"use client"

import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Github, MoonIcon, SunIcon, UserCircle, UserSquare } from "lucide-react"
import { useState, useEffect } from "react"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
import { useTheme } from "next-themes"

export function Header() {
  const { theme, setTheme } = useTheme()
  const [user, setUser] = useState<any>(null)
  const [isMounted, setIsMounted] = useState(false) 

  useEffect(() => {
    setIsMounted(true)
    const userInfoCookie = document.cookie
      .split('; ')
      .find(row => row.startsWith('user_info='))
      ?.split('=')[1]

    if (userInfoCookie) {
      try {
        // Nếu có, giải mã và lưu vào state `user`
        setUser(JSON.parse(decodeURIComponent(userInfoCookie)))
      } catch (e) {
        console.error("Lỗi đọc cookie user")
      }
    }
  }, [])

  return (
    <header className="fixed top-0 w-full z-50 border-b border-border bg-background/80 backdrop-blur-md">
      <div className="container mx-auto px-4 h-14 flex items-center justify-between">
        <Link href="/" className="font-bold text-xl tracking-tighter text-foreground">
          niis<span className="text-muted-foreground">.is-a.dev</span>
        </Link>

        <nav className="flex items-center gap-4">
          
          {/* Tránh lỗi Hydration bằng cách chờ component mount xong mới render nút Switch */}
          {isMounted && (
            <div className='inline-flex items-center gap-2'>
              <Switch 
                id='theme-toggle' 
                checked={theme === 'dark'} 
                onCheckedChange={(checked) => setTheme(checked ? 'dark' : 'light')} 
                aria-label='Toggle switch' 
              />
              <Label htmlFor='theme-toggle'>
                <span className='sr-only'>Toggle switch</span>
                {theme === 'dark' ? (
                  <MoonIcon className='size-4 text-muted-foreground' aria-hidden='true' />
                ) : (
                  <SunIcon className='size-4 text-muted-foreground' aria-hidden='true' />
                )}
              </Label>
            </div>
          )}

          <Link href="/blog" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
            Blog
          </Link>
          <Link href="/about" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
            About
          </Link>
          <Link href="/category" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
            Category
          </Link>
          <Link href="https://github.com/thien0709" target="_blank">
            <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-foreground hover:bg-accent">
              <Github className="h-4 w-4" />
              <span className="sr-only">GitHub</span>
            </Button>
          </Link>
          
          {isMounted && user ? (
            <Link href="/profile">
              <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-foreground hover:bg-accent">
                <UserSquare className="h-4 w-4" />
                <span className="sr-only">Profile</span>
              </Button>
            </Link>
          ) : isMounted && !user ? (
            <Link href="/auth/login">
              <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-foreground hover:bg-accent">
                <UserCircle className="h-4 w-4" />
                <span className="sr-only">Login</span>
              </Button>
            </Link>
          ) : (
            <div className="h-8 w-8"></div>
          )}

        </nav>
      </div>
    </header>
  )
}