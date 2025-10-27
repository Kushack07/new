import { AppHeader } from "@/components/layout/app-header";
import { JournalSection } from "@/components/features/journal-section";
import { ProgressOverview } from "@/components/features/progress-overview";
import { GuidedExercises } from "@/components/features/guided-exercises";
import { CrisisSupport } from "@/components/features/crisis-support";
import { FacialEmotionRecognition } from "@/components/features/facial-emotion-recognition";
import { ConversationalAgent } from "@/components/features/conversational-agent";
import { PersonalizedRecommendations } from "@/components/features/personalized-recommendations";

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen">
      <AppHeader />
      <main className="flex-1 px-4 py-8 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <CrisisSupport />
          <div className="mt-8 grid gap-8 lg:grid-cols-3">
            <div className="lg:col-span-2 space-y-8">
              <JournalSection />
              <ConversationalAgent />
              <FacialEmotionRecognition />
              <GuidedExercises />
            </div>
            <div className="space-y-8">
              <ProgressOverview />
              <PersonalizedRecommendations />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
