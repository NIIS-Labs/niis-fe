import { Header } from "@/components/shared/Header"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import Link from "next/link"
import { ArrowRight, Terminal, Keyboard } from "lucide-react"
import { Button } from "@/components/ui/button"

export default function Home() {
  return (
    <div className="min-h-screen bg-zinc-950 flex flex-col font-sans text-zinc-100 selection:bg-white selection:text-black">
      <Header />

      <main className="flex-1 flex flex-col justify-center items-center pt-20 px-4">
        {/* HERO SECTION */}
        <section className="max-w-3xl text-center space-y-8 py-24 animate-in fade-in slide-in-from-bottom-8 duration-700">
          <div className="inline-flex items-center rounded-full border border-zinc-800 bg-zinc-900/50 px-3 py-1 text-sm text-zinc-400 backdrop-blur-xl">
            <span className="flex h-2 w-2 rounded-full bg-green-500 mr-2 animate-pulse"></span>
            Open to work & collaboration
          </div>
          
          <h1 className="text-4xl md:text-6xl font-bold tracking-tight bg-gradient-to-b from-white to-zinc-500 bg-clip-text text-transparent">
            Minimalist. Developer.<br />
            Keyboard Enthusiast.
          </h1>
          
          {/* Đã cập nhật phần text giới thiệu đồng bộ với About Page */}
          <p className="text-lg text-zinc-400 max-w-2xl mx-auto leading-relaxed">
            <strong className="text-white font-bold">NIIS — Needless to say.</strong> Code speaks for itself. <br className="hidden md:block" />
            I'm Thien, a Computer Science student and full-stack developer. My approach is simple: cut the bloat, maximize efficiency, and customize everything—from Arch Linux workflows to high-performance backends.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-4 pt-4">
            <Link href="/about">
              <Button className="h-10 px-6 rounded-full bg-white text-black hover:bg-zinc-200 font-medium transition-transform active:scale-95">
                More About Me
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
            <Link href="https://github.com/thien0709" target="_blank">
              <Button variant="outline" className="h-10 px-6 rounded-full border-zinc-700 hover:bg-zinc-900 text-zinc-300 transition-transform active:scale-95">
                View Github
              </Button>
            </Link>
          </div>
        </section>

        {/* FEATURED / PROJECT PREVIEW */}
        <section className="w-full max-w-4xl grid gap-6 md:grid-cols-2 pb-24 animate-in fade-in slide-in-from-bottom-8 duration-700 delay-200 fill-mode-both">
           
           {/* Card 1: Arch Linux -> Trỏ về GitHub List Dotfiles */}
           <Link 
             href="https://github.com/stars/thien0709/lists/dotfile" 
             target="_blank" 
             className="block h-full"
           >
             <Card className="h-full bg-zinc-900/40 border-zinc-800 hover:border-zinc-600 transition-all hover:bg-zinc-900/80 group cursor-pointer hover:-translate-y-1">
              <CardHeader>
                <div className="flex justify-between items-start">
                  <Terminal className="h-8 w-8 mb-2 text-zinc-500 group-hover:text-white transition-colors" />
                  {/* Icon mũi tên nhỏ báo hiệu link ra ngoài */}
                  <ArrowRight className="h-4 w-4 text-zinc-600 group-hover:text-zinc-400 -rotate-45 transition-colors" />
                </div>
                <CardTitle className="text-zinc-100 group-hover:text-green-400 transition-colors">Arch Linux Config</CardTitle>
                <CardDescription className="text-zinc-500">System Administration</CardDescription>
              </CardHeader>
              <CardContent className="text-zinc-400 text-sm">
                My curated collection of tools and dotfiles for BSPWM, Polybar, and Neovim workflow.
              </CardContent>
            </Card>
           </Link>

          {/* Card 2: Keyboards -> Trỏ về GitHub List Keyboard */}
          <Link 
            href="https://github.com/stars/thien0709/lists/keyboard" 
            target="_blank" 
            className="block h-full"
          >
            <Card className="h-full bg-zinc-900/40 border-zinc-800 hover:border-zinc-600 transition-all hover:bg-zinc-900/80 group cursor-pointer hover:-translate-y-1">
              <CardHeader>
                <div className="flex justify-between items-start">
                  <Keyboard className="h-8 w-8 mb-2 text-zinc-500 group-hover:text-white transition-colors" />
                  <ArrowRight className="h-4 w-4 text-zinc-600 group-hover:text-zinc-400 -rotate-45 transition-colors" />
                </div>
                <CardTitle className="text-zinc-100 group-hover:text-blue-400 transition-colors">Custom Keyboards</CardTitle>
                <CardDescription className="text-zinc-500">Hardware & Firmware</CardDescription>
              </CardHeader>
              <CardContent className="text-zinc-400 text-sm">
                Resources for split keyboards (Corne, Totem), ZMK firmware and custom hand-wiring guides.
              </CardContent>
            </Card>
          </Link>
        </section>
      </main>
      
      <footer className="border-t border-zinc-900 py-8 text-center text-sm text-zinc-600">
        <p>© 2026 Niis. Built with Next.js & Shadcn UI.</p>
      </footer>
    </div>
  )
}