'use client';

import Link from "next/link";
import { Logo } from "../icons/logo";

export function Footer() {
    return (
        <footer className="w-full py-16 md:py-20 bg-gradient-to-b from-background to-secondary/10 border-t border-border/50">
            <div className="container max-w-7xl mx-auto px-6">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-12 md:gap-8">
                    <div className="flex flex-col gap-4 col-span-2 md:col-span-1">
                         <Link href="/" className="flex items-center gap-2.5 mb-2 group">
                            <Logo />
                            <h1 className="text-xl font-bold tracking-tight text-foreground group-hover:text-primary transition-colors">
                                SentiHeal
                            </h1>
                        </Link>
                        <p className="text-muted-foreground text-sm leading-relaxed max-w-xs">
                            Your personal guide to emotional wellness and mental health.
                        </p>
                    </div>
                    <div className="grid gap-3">
                        <h3 className="font-semibold text-sm uppercase tracking-wider text-foreground">Company</h3>
                        <div className="flex flex-col gap-2">
                            <Link href="/#about" className="text-muted-foreground hover:text-primary text-sm transition-colors" scroll={true}>About Us</Link>
                            <Link href="/explore" className="text-muted-foreground hover:text-primary text-sm transition-colors">Services</Link>
                            <button 
                                onClick={() => {
                                    const section = document.getElementById('about');
                                    if (section) {
                                        section.scrollIntoView({ behavior: 'smooth' });
                                    }
                                }}
                                className="text-left text-muted-foreground hover:text-primary text-sm transition-colors"
                            >
                                Contact Us
                            </button>
                        </div>
                    </div>
                    <div className="grid gap-3">
                        <h3 className="font-semibold text-sm uppercase tracking-wider text-foreground">Resources</h3>
                        <div className="flex flex-col gap-2">
                            <Link href="/explore" className="text-muted-foreground hover:text-primary text-sm transition-colors">Blog</Link>
                            <Link href="https://www.mentalhealth.gov/get-help/immediate-help" target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-primary text-sm transition-colors">FAQ</Link>
                            <Link href="https://www.mentalhealth.gov/get-help/immediate-help" target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-primary text-sm transition-colors">Help Center</Link>
                        </div>
                    </div>
                     <div className="grid gap-3">
                        <h3 className="font-semibold text-sm uppercase tracking-wider text-foreground">Legal</h3>
                        <div className="flex flex-col gap-2">
                            <Link href="https://www.example.com/privacy" target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-primary text-sm transition-colors">Privacy Policy</Link>
                            <Link href="https://www.example.com/terms" target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-primary text-sm transition-colors">Terms of Service</Link>
                        </div>
                    </div>
                </div>
                 <div className="mt-12 pt-8 border-t border-border/50 text-center">
                    <p className="text-xs text-muted-foreground">
                        © {new Date().getFullYear()} SentiHeal. All rights reserved. This is a fictional service for demonstration purposes.
                    </p>
                </div>
            </div>
        </footer>
    )
}
