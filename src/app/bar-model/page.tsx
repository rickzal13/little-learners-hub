import { MinimalHeader } from '@/components/MinimalHeader';
import { StorybookDecorations } from '@/components/StorybookDecorations';
import { BarModelTrainer } from '@/components/bar-model/BarModelTrainer';

export default function BarModelPage() {
  return (
    <main className="storybook-bg dot-pattern relative flex min-h-dvh flex-col overflow-x-hidden">
      <StorybookDecorations />
      <MinimalHeader
        title="Singapore Math"
        backHref="/kakak"
        backLabel="Ruang Kakak"
        showStars
        tone="lavender"
      />
      <section className="relative z-10 flex flex-1 flex-col">
        <BarModelTrainer />
      </section>
    </main>
  );
}
