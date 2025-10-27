import { Logo } from '@/components/icons/logo';

export function AppHeader() {
  return (
    <header className="px-4 py-3 sm:px-6 lg:px-8 border-b border-border/60 bg-background/90 backdrop-blur-sm sticky top-0 z-10">
      <div className="max-w-7xl mx-auto flex items-center gap-3">
        <Logo />
        <h1 className="text-xl font-bold tracking-tight text-foreground">
          SentiHeal
        </h1>
      </div>
    </header>
  );
}
