import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Github } from "lucide-react" // Icon có sẵn khi cài shadcn

export function Header() {
  return (
    <header className="fixed top-0 w-full z-50 border-b border-zinc-800 bg-zinc-950/80 backdrop-blur-md">
      <div className="container mx-auto px-4 h-14 flex items-center justify-between">
        {/* Logo / Tên */}
        <Link href="/" className="font-bold text-xl tracking-tighter text-white">
          niis<span className="text-zinc-500">.is-a.dev</span>
        </Link>

        {/* Menu bên phải */}
        <nav className="flex items-center gap-4">
          <Link href="/blog" className="text-sm text-zinc-400 hover:text-white transition-colors">
            Blog
          </Link>
          <Link href="/about" className="text-sm text-zinc-400 hover:text-white transition-colors">
            About
          </Link>
          
          {/* Nút Github icon */}
          <Link href="https://github.com/thien0709" target="_blank">
            <Button variant="ghost" size="icon" className="h-8 w-8 text-zinc-400 hover:text-white hover:bg-zinc-800">
              <Github className="h-4 w-4" />
              <span className="sr-only">GitHub</span>
            </Button>
          </Link>
        </nav>
      </div>
    </header>
  )
}