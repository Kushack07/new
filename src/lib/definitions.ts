export type GuidedExercise = {
  id: string;
  title: string;
  description: string;
  Icon: React.ElementType;
  imageId: string;
};

export type JournalAnalysis = {
  emotion: string;
  sentimentScore: number;
  response: string;
  subject?: string;
  summary?: string;
  isCrisis?: boolean;
};

export type PersonalizedRecommendation = {
  id: string;
  title: string;
  description: string;
  Icon: React.ElementType;
  link: string;
  reason: string;
  videoId?: string;
};

export type BlogPost = {
  id: string;
  category: string;
  title: string;
  description: string;
  imageId: string;
  link: string;
};
