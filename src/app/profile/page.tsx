"use client"

import { useState, useEffect } from "react" 
import { Header } from "@/components/shared/Header"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { LogOut, Settings, Edit3, Mail, Code2, Terminal, Cpu } from "lucide-react"

export default function ProfilePage() {
    const [user, setUser] = useState<{ username?: string; email?: string; avatar_url?: string } | null>(null)

    useEffect(() => {
        const userInfoCookie = document.cookie
            .split('; ')
            .find(row => row.startsWith('user_info='))
            ?.split('=')[1]

        if (userInfoCookie) {
            try {
                setUser(JSON.parse(decodeURIComponent(userInfoCookie)))
            } catch (e) {
                console.error("Lỗi đọc cookie user")
            }
        }
    }, [])

    const likedCategories = [
        { name: "Rust Backend", icon: <Terminal className="w-3 h-3" /> },
        { name: "React / Next.js", icon: <Code2 className="w-3 h-3" /> },
        { name: "System Design", icon: <Cpu className="w-3 h-3" /> }
    ]

    return (
        <div className="min-h-screen bg-background font-sans text-foreground selection:bg-primary selection:text-primary-foreground flex flex-col overflow-hidden">
            <Header />        
            
            <main className="container mx-auto px-4 py-24 max-w-5xl flex-1 flex flex-col justify-center"> 
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center mb-16">
                    
                    <div className="space-y-8 animate-in fade-in slide-in-from-left-8 duration-700 fill-mode-both">
                        
                        <div className="space-y-4">
                            <h1 className="text-4xl md:text-5xl font-bold tracking-tight bg-gradient-to-b from-foreground to-muted-foreground bg-clip-text text-transparent">
                                Hello, {user?.username || "Developer"}!
                            </h1>
                            <p className="text-lg text-muted-foreground leading-relaxed flex items-center gap-2">
                                <Mail className="w-5 h-5 text-muted-foreground" />
                                {user?.email || "thien070904@gmail.com"}
                            </p>
                            <p className="text-muted-foreground text-sm">
                                Full-stack developer & Mechanical keyboard enthusiast. I build highly scalable backend services and minimal frontend interfaces.
                            </p>
                        </div>

                        <div className="space-y-4 pt-4 border-t border-border">
                            <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
                                Favorite Topics
                            </h3>
                            <div className="flex flex-wrap gap-2">
                                {likedCategories.map((cat, idx) => (
                                    <Badge 
                                        key={idx} 
                                        variant="secondary" 
                                        className="bg-muted border-border text-muted-foreground hover:bg-accent flex items-center gap-1.5 py-1.5 px-3"
                                    >
                                        {cat.icon}
                                        {cat.name}
                                    </Badge>
                                ))}
                            </div>
                        </div>
                    </div>

                    <div className="relative flex justify-center md:justify-end items-center animate-in fade-in slide-in-from-right-8 duration-700 delay-200 fill-mode-both">
                        <div className="absolute w-64 h-64 bg-primary/10 rounded-full blur-3xl"></div>
                        
                        <div className="relative w-64 h-64 md:w-80 md:h-80 rounded-3xl overflow-hidden border border-border bg-card shadow-2xl">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img 
                                src={user?.avatar_url || "https://images.unsplash.com/photo-1555066931-4365d14bab8c?q=80&w=2070&auto=format&fit=crop"} 
                                alt="Profile Avatar" 
                                className="w-full h-full object-cover opacity-90 hover:opacity-100 hover:scale-105 transition-all duration-500"
                            />
                        </div>
                    </div>
                </div>

                <div className="flex flex-wrap items-center gap-4 pt-10 border-t border-border animate-in fade-in slide-in-from-bottom-8 duration-700 delay-300 fill-mode-both">
                    <Button>
                        <Edit3 className="w-4 h-4 mr-2" />
                        Edit Profile
                    </Button>
                    
                    <Button variant="outline">
                        <Settings className="w-4 h-4 mr-2" />
                        Settings
                    </Button>

                    <div className="flex-1"></div> 

                    <Button variant="destructive">
                        <LogOut className="w-4 h-4 mr-2" />
                        Log out
                    </Button>
                </div>

            </main>
        </div>
    )
}