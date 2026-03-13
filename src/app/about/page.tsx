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
    <div className="min-h-screen bg-zinc-950 font-sans text-zinc-100 selection:bg-white selection:text-black flex flex-col">
      <Header />

      <main className="flex-1 container mx-auto px-4 py-24 max-w-4xl">
        <section className="mb-20 space-y-6 animate-in fade-in slide-in-from-bottom-8 duration-700">
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight bg-gradient-to-b from-white to-zinc-500 bg-clip-text text-transparent">
            About Me
          </h1>
          <div className="prose prose-invert prose-lg text-zinc-400 leading-relaxed max-w-none">
            <p>
              <strong className="text-white">NIIS — Needless to say.</strong> Code speaks for itself.
            </p>
            <p>
              I'm Thien, a Computer Science student and full-stack developer. My approach to software is the same as my approach to my daily drivers: cut the bloat, maximize efficiency, and customize everything. This mindset led me down the rabbit hole of <strong className="text-white">Arch Linux</strong>, tiling window managers, and building my own ergonomic mechanical keyboards.
            </p>
            <p>
              Professionally, I focus on bridging the gap between highly scalable backend services (<strong className="text-white">Rust, Spring Boot</strong>) and responsive frontend interfaces. When I build, I aim for minimalism on the surface and robust architecture under the hood.
            </p>
          </div>
        </section>
        {/* Tech Stack Grid */}
        <section className="mb-20 animate-in fade-in slide-in-from-bottom-8 duration-700 delay-200 fill-mode-both">
          <h2 className="text-2xl font-bold text-white mb-8 flex items-center gap-2">
            <Terminal className="text-green-500" /> Technical Arsenal
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Backend */}
            <div className="p-6 rounded-2xl bg-zinc-900/40 border border-zinc-800 hover:border-zinc-700 transition-colors">
              <div className="w-10 h-10 bg-zinc-800 rounded-lg flex items-center justify-center mb-4 text-blue-400">
                <Database size={20} />
              </div>
              <h3 className="text-xl font-bold text-zinc-100 mb-2">Backend & Systems</h3>
              <p className="text-zinc-400 text-sm mb-4">
                Building robust services and microservices architectures.
              </p>
              <div className="flex flex-wrap gap-2">
                {["Rust (Axum)", "Java Spring Boot", "PostgreSQL", "Docker", "Kafka"].map(tag => (
                  <span key={tag} className="px-2 py-1 bg-zinc-900 border border-zinc-700 rounded text-xs text-zinc-300 font-mono">
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            {/* Frontend */}
            <div className="p-6 rounded-2xl bg-zinc-900/40 border border-zinc-800 hover:border-zinc-700 transition-colors">
              <div className="w-10 h-10 bg-zinc-800 rounded-lg flex items-center justify-center mb-4 text-purple-400">
                <Layout size={20} />
              </div>
              <h3 className="text-xl font-bold text-zinc-100 mb-2">Frontend & Mobile</h3>
              <p className="text-zinc-400 text-sm mb-4">
                Creating responsive and interactive user interfaces.
              </p>
              <div className="flex flex-wrap gap-2">
                {["Next.js", "React", "Tailwind CSS", "Kotlin (Jetpack Compose)", "Shadcn UI"].map(tag => (
                  <span key={tag} className="px-2 py-1 bg-zinc-900 border border-zinc-700 rounded text-xs text-zinc-300 font-mono">
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            {/* Hardware & Tools */}
            <div className="p-6 rounded-2xl bg-zinc-900/40 border border-zinc-800 hover:border-zinc-700 transition-colors">
              <div className="w-10 h-10 bg-zinc-800 rounded-lg flex items-center justify-center mb-4 text-yellow-400">
                <Wrench size={20} />
              </div>
              <h3 className="text-xl font-bold text-zinc-100 mb-2">Hardware & Tools</h3>
              <p className="text-zinc-400 text-sm mb-4">
                My physical toolkit and workflow optimization.
              </p>
              <div className="flex flex-wrap gap-2">
                {["Neovim (LazyVim)", "Arch Linux", "ZMK Firmware", "Soldering", "Blender 3D"].map(tag => (
                  <span key={tag} className="px-2 py-1 bg-zinc-900 border border-zinc-700 rounded text-xs text-zinc-300 font-mono">
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Contact CTA */}
        <section className="text-center py-12 border-t border-zinc-900 animate-in fade-in slide-in-from-bottom-8 duration-700 delay-300 fill-mode-both">
          <h2 className="text-3xl font-bold text-white mb-6">Let's build something together</h2>
          <div className="flex justify-center gap-4">
            <Link href="mailto:thien070904@gmail.com">
              <Button className="rounded-full px-8 bg-white text-black hover:bg-zinc-200">
                Contact Me <ArrowRight className="ml-2 w-4 h-4" />
              </Button>
            </Link>
          </div>
        </section>
      </main>
    </div>
  );
}