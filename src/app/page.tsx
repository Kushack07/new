import { AppHeader } from "@/components/layout/app-header";
import { Hero } from "@/components/features/hero";

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen">
      <AppHeader />
      <main className="flex-1">
        <Hero />
      </main>
    </div>
  );
}
