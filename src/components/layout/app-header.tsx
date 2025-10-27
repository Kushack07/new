'use client';

import Link from 'next/link';
import { Logo } from '@/components/icons/logo';
import { useAuth, useUser } from '@/firebase';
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
import { LogOut } from 'lucide-react';
import { Sheet, SheetContent, SheetTrigger } from '../ui/sheet';
import { Menu } from 'lucide-react';

const NavLinks = () => (
    <>
        <Link href="/" className="text-sm font-medium text-foreground underline-offset-4 underline">Home</Link>
        <Link href="#" className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground">About Us</Link>
        <Link href="#" className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground">Services</Link>
        <Link href="#" className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground">Contact Us</Link>
    </>
)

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
          <DropdownMenuItem onClick={() => auth.signOut()}>
            <LogOut className="mr-2 h-4 w-4" />
            <span>Sign out</span>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    );
  }

  return (
    <Button asChild variant="outline">
      <Link href="/login">Login</Link>
    </Button>
  );
}

export function AppHeader() {
  return (
    <header className="px-4 py-3 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        <Link href="/" className="flex items-center gap-3">
          <Logo />
          <h1 className="text-2xl font-bold tracking-tighter text-foreground">
            Sentiheal
          </h1>
        </Link>
        <nav className="hidden md:flex gap-6 items-center">
            <NavLinks />
        </nav>
        <div className="flex items-center gap-4">
             <UserNav />
             <Sheet>
              <SheetTrigger asChild>
                <Button variant="outline" size="icon" className="md:hidden">
                  <Menu className="h-6 w-6" />
                  <span className="sr-only">Toggle navigation menu</span>
                </Button>
              </SheetTrigger>
              <SheetContent side="left">
                <nav className="grid gap-6 text-lg font-medium mt-10">
                    <NavLinks />
                </nav>
              </SheetContent>
            </Sheet>
        </div>
      </div>
    </header>
  );
}
