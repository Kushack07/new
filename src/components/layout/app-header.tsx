'use client';

import Link from 'next/link';
import { Logo } from '@/components/icons/logo';
import { useAuth, useUser, useDatabase, useMemoFirebase } from '@/firebase';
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
import { ref, onValue } from 'firebase/database';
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
    const { user } = useUser();
    const [preferences, setPreferences] = useState<UserPreferences | null>(null);

    useEffect(() => {
        if (!database || !user) return;

        const preferencesRef = ref(database, `users/${user.uid}/preferences/main`);
        const unsubscribe = onValue(preferencesRef, (snapshot) => {
            if (snapshot.exists()) {
                setPreferences(snapshot.val());
            }
        });

        return () => unsubscribe();
    }, [database, user]);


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
  return (
    <header className="px-4 py-3 sm:px-6 lg:px-8 border-b sticky top-0 bg-background/95 backdrop-blur-sm z-40">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        <Link href="/" className="flex items-center gap-3">
          <Logo />
          <h1 className="text-2xl font-bold tracking-tighter text-foreground">
            SentiHeal
          </h1>
        </Link>
        <nav className="hidden md:flex gap-6 items-center">
            <NavLinks />
        </nav>
        <div className="flex items-center gap-4">
             <StreakDisplay />
             <UserNav />
             <Sheet>
              <SheetTrigger asChild>
                <Button variant="outline" size="icon" className="md:hidden">
                  <Menu className="h-6 w-6" />
                  <span className="sr-only">Toggle navigation menu</span>
                </Button>
              </SheetTrigger>
              <SheetContent side="left">
                 <Link href="/" className="flex items-center gap-3 mb-8">
                    <Logo />
                    <h1 className="text-2xl font-bold tracking-tighter text-foreground">
                        SentiHeal
                    </h1>
                </Link>
                <nav className="grid gap-6 text-lg font-medium">
                    <NavLinks />
                </nav>
              </SheetContent>
            </Sheet>
        </div>
      </div>
    </header>
  );
}
