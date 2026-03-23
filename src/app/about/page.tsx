import { Header } from "@/components/shared/Header";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { ArrowRight, Code2, Cpu, Database, Layout, Terminal, Wrench } from "lucide-react";

export const metadata = {
  title: "About Me | Niis",
  description: "Computer Science Student, System Admin & Keyboard Builder.",
};

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-background font-sans text-foreground selection:bg-primary selection:text-primary-foreground flex flex-col">
      <Header />

      <main className="flex-1 container mx-auto px-4 py-24 max-w-4xl">
        <section className="mb-20 space-y-6 animate-in fade-in slide-in-from-bottom-8 duration-700">
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight bg-gradient-to-b from-foreground to-muted-foreground bg-clip-text text-transparent">
            About Me
          </h1>
          <div className="prose dark:prose-invert prose-lg text-muted-foreground leading-relaxed max-w-none">
            <p>
              <strong className="text-foreground">NIIS — Needless to say.</strong> Code speaks for itself.
            </p>
            <p>
              I'm Thien, a Computer Science student and full-stack developer. My approach to software is the same as my approach to my daily drivers: cut the bloat, maximize efficiency, and customize everything. This mindset led me down the rabbit hole of <strong className="text-foreground">Arch Linux</strong>, tiling window managers, and building my own ergonomic mechanical keyboards.
            </p>
            <p>
              Professionally, I focus on bridging the gap between highly scalable backend services (<strong className="text-foreground">Rust, Spring Boot</strong>) and responsive frontend interfaces. When I build, I aim for minimalism on the surface and robust architecture under the hood.
            </p>
          </div>
        </section>

        <section className="mb-20 animate-in fade-in slide-in-from-bottom-8 duration-700 delay-200 fill-mode-both">
          <h2 className="text-2xl font-bold text-foreground mb-8 flex items-center gap-2">
            <Terminal className="text-green-500" /> Technical Arsenal
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="p-6 rounded-2xl bg-card border border-border hover:border-muted-foreground transition-colors">
              <div className="w-10 h-10 bg-muted rounded-lg flex items-center justify-center mb-4 text-blue-400">
                <Database size={20} />
              </div>
              <h3 className="text-xl font-bold text-foreground mb-2">Backend & Systems</h3>
              <p className="text-muted-foreground text-sm mb-4">
                Building robust services and microservices architectures.
              </p>
              <div className="flex flex-wrap gap-2">
                {["Rust (Axum)", "Java Spring Boot", "PostgreSQL", "Docker", "Kafka"].map(tag => (
                  <span key={tag} className="px-2 py-1 bg-muted border border-border rounded text-xs text-muted-foreground font-mono">
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            <div className="p-6 rounded-2xl bg-card border border-border hover:border-muted-foreground transition-colors">
              <div className="w-10 h-10 bg-muted rounded-lg flex items-center justify-center mb-4 text-purple-400">
                <Layout size={20} />
              </div>
              <h3 className="text-xl font-bold text-foreground mb-2">Frontend & Mobile</h3>
              <p className="text-muted-foreground text-sm mb-4">
                Creating responsive and interactive user interfaces.
              </p>
              <div className="flex flex-wrap gap-2">
                {["Next.js", "React", "Tailwind CSS", "Kotlin (Jetpack Compose)", "Shadcn UI"].map(tag => (
                  <span key={tag} className="px-2 py-1 bg-muted border border-border rounded text-xs text-muted-foreground font-mono">
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            <div className="p-6 rounded-2xl bg-card border border-border hover:border-muted-foreground transition-colors">
              <div className="w-10 h-10 bg-muted rounded-lg flex items-center justify-center mb-4 text-yellow-400">
                <Wrench size={20} />
              </div>
              <h3 className="text-xl font-bold text-foreground mb-2">Hardware & Tools</h3>
              <p className="text-muted-foreground text-sm mb-4">
                My physical toolkit and workflow optimization.
              </p>
              <div className="flex flex-wrap gap-2">
                {["Neovim (LazyVim)", "Arch Linux", "ZMK Firmware", "Soldering", "Blender 3D"].map(tag => (
                  <span key={tag} className="px-2 py-1 bg-muted border border-border rounded text-xs text-muted-foreground font-mono">
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="text-center py-12 border-t border-border animate-in fade-in slide-in-from-bottom-8 duration-700 delay-300 fill-mode-both">
          <h2 className="text-3xl font-bold text-foreground mb-6">Let's build something together</h2>
          <div className="flex justify-center gap-4">
            <Link href="mailto:thien070904@gmail.com">
              <Button className="rounded-full px-8">
                Contact Me <ArrowRight className="ml-2 w-4 h-4" />
              </Button>
            </Link>
          </div>
        </section>
      </main>
    </div>
  );
}