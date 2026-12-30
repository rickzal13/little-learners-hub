import { MinimalHeader } from '@/components/MinimalHeader';
import { StorybookDecorations } from '@/components/StorybookDecorations';
import { FeedAnimalGame } from '@/components/adik/FeedAnimalGame';

export default function AdikFeedPage() {
  return (
    <main className="storybook-bg dot-pattern relative flex h-dvh flex-col overflow-hidden">
      <StorybookDecorations />
      <MinimalHeader
        title="Beri Makan Hewan"
        backHref="/adik"
        backLabel="Ruang Adik"
        tone="peach"
      />
      <section className="relative z-10 flex min-h-0 flex-1 flex-col">
        <FeedAnimalGame />
      </section>
    </main>
  );
}
