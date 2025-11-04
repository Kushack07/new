'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Compass, Home, BookOpen, PenSquare, Wind, Music } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useUser } from '@/firebase';

const navItems = [
  { href: '/explore', icon: Compass, label: 'Explore' },
  { href: '/my-day', icon: Home, label: 'My Day' },
  { href: '/breath', icon: Wind, label: 'Breath' },
  { href: '/music', icon: Music, label: 'Music' },
  { href: '/journal', icon: PenSquare, label: 'Journal' },
];

export function BottomNavBar() {
  const pathname = usePathname();
  const { user, isUserLoading } = useUser();

  if (isUserLoading || !user) {
    return null; // Don't show nav bar if user is not logged in or loading
  }

  // Hide on onboarding pages
  if (pathname.startsWith('/welcome') || pathname === '/') {
    return null;
  }
  

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 border-t bg-background/95 backdrop-blur-sm md:hidden">
      <div className="grid h-16 grid-cols-5">
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex flex-col items-center justify-center gap-1 text-sm font-medium transition-colors',
                isActive
                  ? 'text-primary'
                  : 'text-muted-foreground hover:text-primary'
              )}
            >
              <item.icon className="h-6 w-6" />
              <span className="text-xs">{item.label}</span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
