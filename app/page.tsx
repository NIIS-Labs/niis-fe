import { Header } from "@/components/shared/Header"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import Link from "next/link"
import { ArrowRight, Terminal } from "lucide-react"
import { Button } from "@/components/ui/button"

export default function Home() {
  return (
    <div className="min-h-screen bg-zinc-950 flex flex-col font-sans text-zinc-100 selection:bg-white selection:text-black">
      <Header />

      <main className="flex-1 flex flex-col justify-center items-center pt-20 px-4">
        {/* HERO SECTION */}
        <section className="max-w-3xl text-center space-y-8 py-24">
          <div className="inline-flex items-center rounded-full border border-zinc-800 bg-zinc-900/50 px-3 py-1 text-sm text-zinc-400 backdrop-blur-xl">
            <span className="flex h-2 w-2 rounded-full bg-green-500 mr-2 animate-pulse"></span>
            Open to work & collaboration
          </div>
          
          <h1 className="text-4xl md:text-6xl font-bold tracking-tight bg-gradient-to-b from-white to-zinc-500 bg-clip-text text-transparent">
            Minimalist. Developer.<br />
            Keyboard Enthusiast.
          </h1>
          
          <p className="text-lg text-zinc-400 max-w-xl mx-auto leading-relaxed">
            Hi, I'm <span className="text-white font-medium">Niis</span> (Thien). 
            Computer Science student focusing on System Admin, Backend, and building custom mechanical keyboards.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-4">
            <Link href="/blog">
              <Button className="h-10 px-6 rounded-full bg-white text-black hover:bg-zinc-200 font-medium">
                Read my Blog
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
            <Link href="https://github.com/thien0709" target="_blank">
              <Button variant="outline" className="h-10 px-6 rounded-full border-zinc-700 hover:bg-zinc-900 text-zinc-300">
                View Github
              </Button>
            </Link>
          </div>
        </section>

        {/* FEATURED / PROJECT PREVIEW */}
        <section className="w-full max-w-4xl grid gap-6 md:grid-cols-2 pb-24">
           {/* Card 1 */}
           <Card className="bg-zinc-900/40 border-zinc-800 hover:border-zinc-700 transition-all hover:bg-zinc-900/60 group cursor-pointer">
            <CardHeader>
              <Terminal className="h-8 w-8 mb-2 text-zinc-500 group-hover:text-white transition-colors" />
              <CardTitle className="text-zinc-100">Arch Linux Config</CardTitle>
              <CardDescription className="text-zinc-500">System Administration</CardDescription>
            </CardHeader>
            <CardContent className="text-zinc-400 text-sm">
              My dotfiles setup for BSPWM, Polybar, and Neovim workflow optimization.
            </CardContent>
          </Card>

          {/* Card 2 */}
          <Card className="bg-zinc-900/40 border-zinc-800 hover:border-zinc-700 transition-all hover:bg-zinc-900/60 group cursor-pointer">
            <CardHeader>
              <div className="h-8 w-8 mb-2 flex items-center justify-center rounded bg-zinc-800 text-xs font-mono text-zinc-300">KB</div>
              <CardTitle className="text-zinc-100">Custom Keyboards</CardTitle>
              <CardDescription className="text-zinc-500">Hardware & Firmware</CardDescription>
            </CardHeader>
            <CardContent className="text-zinc-400 text-sm">
              Building split keyboards (Corne, Totem) with ZMK firmware and custom hand-wiring.
            </CardContent>
          </Card>
        </section>
      </main>
      
      {/* Footer đơn giản */}
      <footer className="border-t border-zinc-900 py-8 text-center text-sm text-zinc-600">
        <p>© 2026 Niis. Built with Next.js & Shadcn UI.</p>
      </footer>
    </div>
  )
}