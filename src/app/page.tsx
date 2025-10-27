import { AppHeader } from "@/components/layout/app-header";
import { ConversationalAgent } from "@/components/features/conversational-agent";
import { CrisisSupport } from "@/components/features/crisis-support";
import { FacialEmotionRecognition } from "@/components/features/facial-emotion-recognition";
import { GuidedExercises } from "@/components/features/guided-exercises";
import { JournalSection } from "@/components/features/journal-section";
import { PersonalizedRecommendations } from "@/components/features/personalized-recommendations";
import { ProgressOverview } from "@/components/features/progress-overview";

export default function JournalPage() {
  return (
    <div className="flex flex-col min-h-screen">
      <AppHeader />
      <main className="flex-1 p-4 md:p-6 lg:p-8">
        <div className="max-w-7xl mx-auto grid gap-6 grid-cols-1 lg:grid-cols-3">
          
          <div className="lg:col-span-2 space-y-6">
            <JournalSection />
            <ConversationalAgent />
          </div>

          <div className="space-y-6">
            <CrisisSupport />
            <ProgressOverview />
            <FacialEmotionRecognition />
          </div>
          
          <div className="lg:col-span-3">
            <GuidedExercises />
          </div>

           <div className="lg:col-span-3">
            <PersonalizedRecommendations />
          </div>
        </div>
      </main>
    </div>
  );
}
