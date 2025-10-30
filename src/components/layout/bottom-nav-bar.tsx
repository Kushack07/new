'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Compass, Home, BookOpen, Bot, PenSquare } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useUser } from '@/firebase';

const navItems = [
  { href: '/explore', icon: Compass, label: 'Explore' },
  { href: '/my-day', icon: Home, label: 'My Day' },
  { href: '/journal', icon: PenSquare, label: 'Journal' },
  // { href: '/my-mood', icon: BarChart, label: 'My Mood' },
  // { href: '/ai-assistant', icon: Bot, label: 'Assistant' },
];

export function BottomNavBar() {
  const pathname = usePathname();
  const { user, isUserLoading } = useUser();

  if (isUserLoading || !user) {
    return null; // Don't show nav bar if user is not logged in or loading
  }

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 border-t bg-background/80 backdrop-blur-sm md:hidden">
      <div className="grid h-16 grid-cols-3">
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
                  : 'text-muted-foreground hover:text-foreground'
              )}
            >
              <item.icon className="h-6 w-6" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
