import { MinimalHeader } from '@/components/MinimalHeader';
import { StorybookDecorations } from '@/components/StorybookDecorations';
import { StoryFlashcards } from '@/components/kakak/StoryFlashcards';

export default function KakakStoryPage() {
  return (
    <main className="storybook-bg dot-pattern relative flex min-h-dvh flex-col overflow-x-hidden">
      <StorybookDecorations />
      <MinimalHeader
        title="Flashcard Cerita"
        backHref="/kakak"
        backLabel="Ruang Kakak"
        showStars
        tone="sky"
      />
      <section className="relative z-10 flex flex-1 flex-col">
        <StoryFlashcards />
      </section>
    </main>
  );
}
