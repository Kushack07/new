import { AppHeader } from "@/components/layout/app-header";
import { Construction } from "lucide-react";

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen bg-background">
      <AppHeader />
      <main className="flex-1 flex flex-col items-center justify-center text-center p-4">
        <div className="space-y-4">
          <Construction className="w-16 h-16 mx-auto text-primary" />
          <h1 className="text-4xl font-bold tracking-tighter sm:text-5xl">
            Updates in Progress
          </h1>
          <p className="max-w-[600px] text-muted-foreground md:text-xl">
            We're currently making some improvements to SentiHeal. Please check back soon!
          </p>
        </div>
      </main>
    </div>
  );
}
