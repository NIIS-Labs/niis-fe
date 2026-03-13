"use client"

import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Github, MoonIcon, SunIcon, UserCircle, UserSquare } from "lucide-react"
import { useState, useEffect } from "react"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"

export function Header() {

  const [checked, setChecked] = useState<boolean>(true)
  const [user, setUser] = useState<any>(null) // State lưu thông tin user
  const [isMounted, setIsMounted] = useState(false) // Tránh lỗi giao diện nhấp nháy của Next.js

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
    <header className="fixed top-0 w-full z-50 border-b border-zinc-800 bg-zinc-950/80 backdrop-blur-md">
      <div className="container mx-auto px-4 h-14 flex items-center justify-between">
        <Link href="/" className="font-bold text-xl tracking-tighter text-white">
          niis<span className="text-zinc-500">.is-a.dev</span>
        </Link>

        <nav className="flex items-center gap-4">
          <div className='inline-flex items-center gap-2'>
            <Switch id='icon-label' checked={checked} onCheckedChange={setChecked} aria-label='Toggle switch' />
            <Label htmlFor='icon-label'>
              <span className='sr-only'>Toggle switch</span>
              {checked ? (
                <MoonIcon className='size-4 text-zinc-400' aria-hidden='true' />
              ) : (
                <SunIcon className='size-4 text-zinc-400' aria-hidden='true' />
              )}
            </Label>
          </div>
          <Link href="/blog" className="text-sm text-zinc-400 hover:text-white transition-colors">
            Blog
          </Link>
          <Link href="/about" className="text-sm text-zinc-400 hover:text-white transition-colors">
            About
          </Link>
          <Link href="/category" className="text-sm text-zinc-400 hover:text-white transition-colors">
            Category
          </Link>
          <Link href="https://github.com/thien0709" target="_blank">
            <Button variant="ghost" size="icon" className="h-8 w-8 text-zinc-400 hover:text-white hover:bg-zinc-800">
              <Github className="h-4 w-4" />
              <span className="sr-only">GitHub</span>
            </Button>
          </Link>
          {isMounted && user ? (
            <Link href="/profile">
              <Button variant="ghost" size="icon" className="h-8 w-8 text-zinc-400 hover:text-white hover:bg-zinc-800">
                <UserSquare className="h-4 w-4" />
                <span className="sr-only">Profile</span>
              </Button>
            </Link>
          ) : isMounted && !user ? (
            <Link href="/auth/login">
              <Button variant="ghost" size="icon" className="h-8 w-8 text-zinc-400 hover:text-white hover:bg-zinc-800">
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