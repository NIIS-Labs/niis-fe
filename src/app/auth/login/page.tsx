"use client"

import { useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Loader2 } from "lucide-react"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from "@/components/ui/button"

import { loginAction } from "@/lib/actions"

export default function LoginPage() {
  const router = useRouter()

  const [username, setUsername] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const [isPending, startTransition] = useTransition()

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault()
    setError("")

    startTransition(async () => {
      const result = await loginAction(username, password)

      if (result?.error) {
        setError(result.error)
      } else if (result?.success) {
        router.push("/")
        router.refresh()
      }
    })
  }

  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <Card className="w-full max-w-sm">
        <CardHeader>
          <CardTitle className="text-2xl">Login</CardTitle>
          <CardDescription>
            Enter your email or username below to login to your account
          </CardDescription>
        </CardHeader>

        <CardContent>
          <form onSubmit={handleLogin}>
            {/* Gom tất cả vào một khối grid với gap-4 để khoảng cách tự động đều nhau */}
            <div className="grid gap-4">

              {/* Error Message */}
              {error && (
                <div className="rounded-md bg-destructive/15 p-3 text-sm text-destructive">
                  {error}
                </div>
              )}

              {/* Username Input */}
              <div className="grid gap-2">
                <Label htmlFor="username">Email / Username</Label>
                <Input
                  id="username"
                  type="text"
                  placeholder="m@example.com"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  required
                />
              </div>

              {/* Password Input */}
              <div className="grid gap-2">
                <div className="flex items-center">
                  <Label htmlFor="password">Password</Label>
                  <Link href="#" className="ml-auto inline-block text-sm underline-offset-4 text-muted-foreground hover:underline hover:text-primary">
                    Forgot your password?
                  </Link>
                </div>
                <Input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>

              {/* Submit Button nằm trong grid sẽ tự động có khoảng cách chuẩn với ô Password */}
              <Button type="submit" className="w-full mt-2" disabled={isPending}>
                {isPending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Please wait...
                  </>
                ) : (
                  "Login"
                )}
              </Button>

              <div className='flex flex-wrap items-center justify-center gap-4'>
                <Button variant='outline' size='icon'>
                  <img
                    src='https://cdn.shadcnstudio.com/ss-assets/brand-logo/google-icon.png?width=20&height=20&format=auto'
                    alt='Google Icon'
                    className='size-5'
                  />
                </Button>
                <Button variant='outline' size='icon'>
                  <img
                    src='https://cdn.shadcnstudio.com/ss-assets/brand-logo/twitter-icon.png?width=20&height=20&format=auto'
                    alt='X Icon'
                    className='size-5 dark:invert'
                  />
                </Button>
                <Button variant='outline' size='icon'>
                  <img
                    src='https://cdn.shadcnstudio.com/ss-assets/brand-logo/facebook-icon.png?width=20&height=20&format=auto'
                    alt='Facebook Icon'
                    className='size-5'
                  />
                </Button>
                <Button variant='outline' size='icon'>
                  <img
                    src='https://cdn.shadcnstudio.com/ss-assets/brand-logo/github-icon.png?width=20&height=20&format=auto'
                    alt='GitHub Icon'
                    className='size-5 dark:invert'
                  />
                </Button>
              </div>
            </div>

            {/* Sign up Link */}
            <div className="mt-6 text-center text-sm text-muted-foreground">
              Don&apos;t have an account?{' '}
              <Link href="/register" className="underline underline-offset-4 hover:text-primary">
                Sign up
              </Link>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}