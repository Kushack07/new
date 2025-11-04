'use client';

import Link from 'next/link';
import { Logo } from '@/components/icons/logo';
import { useAuth, useUser, useDatabase, useMemoFirebase } from '@/firebase';
import { redisCache } from '@/lib/redis-cache';
import { withAuth, createUserPath } from '@/lib/firebase-auth-utils';
import { Button } from '../ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Avatar, AvatarFallback } from '../ui/avatar';
import { LogOut, MapPin, Menu, GanttChart, Flame, Compass, Home, BookOpen, PenSquare } from 'lucide-react';
import { Sheet, SheetContent, SheetTrigger } from '../ui/sheet';
import { useToast } from '@/hooks/use-toast';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { ref, onValue, get } from 'firebase/database';
import type { UserPreferences } from '@/lib/definitions';
import { useEffect, useState } from 'react';


const FindTherapistLink = () => {
  const { toast } = useToast();

  const handleFindTherapist = () => {
    if (!navigator.geolocation) {
      toast({
        variant: 'destructive',
        title: 'Geolocation Not Supported',
        description: 'Your browser does not support geolocation.',
      });
      window.open(`https://www.google.com/maps/search/mental+health+therapist/`, '_blank');
      return;
    }

    toast({
      title: 'Finding Your Location',
      description: 'Please allow location access to find therapists near you.',
    });

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        window.open(
          `https://www.google.com/maps/search/mental+health+therapist/@${latitude},${longitude},14z`,
          '_blank'
        );
      },
      () => {
        toast({
          variant: 'destructive',
          title: 'Location Access Denied',
          description: 'Searching for therapists without your precise location.',
        });
        window.open(`https://www.google.com/maps/search/mental+health+therapist/`, '_blank');
      }
    );
  };

  return (
    <button onClick={handleFindTherapist} className="flex items-center text-sm font-medium text-muted-foreground transition-colors hover:text-foreground">
      Find a Therapist
    </button>
  );
};


const NavLinks = () => {
    const pathname = usePathname();
    const { user } = useUser();
    
    let links = [
        { href: '/', label: 'Home' },
        { href: '/#about', label: 'About' },
    ];

    if (user) {
        links = [
            { href: '/my-day', label: 'My Day' },
            { href: '/my-plan', label: 'My Plan' },
            { href: '/journal', label: 'Journal' },
            { href: '/explore', label: 'Explore' },
        ];
    }
    
    return (
        <>
            {links.map(link => (
                 <Link 
                    key={link.href}
                    href={link.href} 
                    className={cn(
                        "text-sm font-medium transition-colors hover:text-primary",
                        pathname === link.href ? "text-primary" : "text-muted-foreground"
                    )}
                 >
                    {link.label}
                 </Link>
            ))}
            <FindTherapistLink />
        </>
    )
}

function StreakDisplay() {
    const database = useDatabase();
    const auth = useAuth();
    const { user, isUserLoading } = useUser();
    const [preferences, setPreferences] = useState<UserPreferences | null>(null);

    useEffect(() => {
        if (isUserLoading) return;

        const loadStreak = async () => {
            try {
                await withAuth(auth, async (authenticatedUser) => {
                    // Try Redis cache first
                    const cachedStreak = await redisCache.getCachedMoodStreak(authenticatedUser.uid);
                    if (cachedStreak !== null) {
                        setPreferences({ currentStreak: cachedStreak } as UserPreferences);
                        console.log('✅ Using cached mood streak:', cachedStreak);
                        return;
                    }

                    // Fallback to Firebase with proper authentication
                    const preferencesRef = ref(database, createUserPath(authenticatedUser, 'preferences/main'));
                    const snapshot = await get(preferencesRef);
                    if (snapshot.exists()) {
                        const prefs = snapshot.val();
                        setPreferences(prefs);
                        // Cache the streak
                        if (prefs.currentStreak) {
                            await redisCache.cacheMoodStreak(authenticatedUser.uid, prefs.currentStreak);
                        }
                    }
                });
            } catch (error) {
                console.error('Failed to load streak:', error);
                // Silently fail - streak display is not critical
            }
        };

        loadStreak();
    }, [auth, isUserLoading]);


    const streak = preferences?.currentStreak ?? 0;

    if (streak === 0) {
        return null;
    }

    return (
        <div className="flex items-center gap-1 text-sm font-medium text-amber-500">
            <Flame className="w-4 h-4" />
            <span>{streak}</span>
        </div>
    );
}

function UserNav() {
  const auth = useAuth();
  const { user, isUserLoading } = useUser();

  if (isUserLoading) {
    return <div className="w-8 h-8 rounded-full bg-muted animate-pulse" />;
  }

  if (user && !user.isAnonymous) {
    const initial = user.email ? user.email.charAt(0).toUpperCase() : '?';
    return (
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" className="relative h-8 w-8 rounded-full">
            <Avatar className="h-8 w-8">
              <AvatarFallback>{initial}</AvatarFallback>
            </Avatar>
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent className="w-56" align="end" forceMount>
          <DropdownMenuLabel className="font-normal">
            <div className="flex flex-col space-y-1">
              <p className="text-sm font-medium leading-none">My Account</p>
              <p className="text-xs leading-none text-muted-foreground">
                {user.email}
              </p>
            </div>
          </DropdownMenuLabel>
          <DropdownMenuSeparator />
           <DropdownMenuItem asChild>
              <Link href="/my-plan">
                <GanttChart className="mr-2 h-4 w-4" />
                <span>My Plan</span>
              </Link>
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={() => auth.signOut()}>
            <LogOut className="mr-2 h-4 w-4" />
            <span>Sign out</span>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    );
  }

  return (
    <Button asChild>
      <Link href="/login">Get Started</Link>
    </Button>
  );
}

export function AppHeader() {
  const { user } = useUser();
  return (
    <header className="px-4 py-4 sm:px-6 lg:px-8 border-b border-border/50 sticky top-0 bg-background/80 backdrop-blur-md z-40 glass-card">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2.5 group">
          <Logo />
          <h1 className="text-xl md:text-2xl font-bold tracking-tight text-foreground group-hover:text-primary transition-colors">
            SentiHeal
          </h1>
        </Link>
        <nav className="hidden md:flex gap-8 items-center">
            <NavLinks />
        </nav>
        <div className="flex items-center gap-3">
             <StreakDisplay />
             <UserNav />
             {!user && (
              <Sheet>
                <SheetTrigger asChild>
                  <Button variant="ghost" size="icon" className="md:hidden rounded-full">
                    <Menu className="h-5 w-5" />
                    <span className="sr-only">Toggle navigation menu</span>
                  </Button>
                </SheetTrigger>
                <SheetContent side="left" className="glass-card border-r border-border/50">
                  <Link href="/" className="flex items-center gap-2.5 mb-8 pb-8 border-b border-border/50">
                      <Logo />
                      <h1 className="text-xl font-bold tracking-tight text-foreground">
                          SentiHeal
                      </h1>
                  </Link>
                  <nav className="grid gap-4 text-base font-medium">
                      <NavLinks />
                  </nav>
                </SheetContent>
              </Sheet>
            )}
        </div>
      </div>
    </header>
  );
}
