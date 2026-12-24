import { MinimalHeader } from '@/components/MinimalHeader';
import { StorybookDecorations } from '@/components/StorybookDecorations';
import { ToddlerFlashcards } from '@/components/adik/ToddlerFlashcards';

export default function AdikFlashcardsPage() {
  return (
    <main className="storybook-bg dot-pattern relative flex min-h-dvh flex-col overflow-x-hidden">
      <StorybookDecorations />
      <MinimalHeader
        title="Kartu Hewan & Benda"
        backHref="/adik"
        backLabel="Ruang Adik"
        tone="peach"
      />
      <section className="relative z-10 flex flex-1 flex-col">
        <ToddlerFlashcards />
      </section>
    </main>
  );
}
