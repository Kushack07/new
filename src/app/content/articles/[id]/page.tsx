'use client';

import { use } from 'react';
import { AppHeader } from '@/components/layout/app-header';
import { ArticleReader } from '@/components/features/article-reader';

interface ArticlePageProps {
  params: Promise<{ id: string }>;
}

export default function ArticlePage({ params }: ArticlePageProps) {
  const { id } = use(params);

  return (
    <div className="flex flex-col min-h-screen bg-background">
      <AppHeader />
      <ArticleReader articleId={id} />
    </div>
  );
}

