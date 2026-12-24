import { MinimalHeader } from '@/components/MinimalHeader';
import { StorybookDecorations } from '@/components/StorybookDecorations';
import { MemoryMatchGame } from '@/components/kakak/MemoryMatchGame';

export default function KakakMemoryPage() {
  return (
    <main className="storybook-bg dot-pattern relative flex min-h-dvh flex-col overflow-x-hidden">
      <StorybookDecorations />
      <MinimalHeader
        title="Kartu Kembar"
        backHref="/kakak"
        backLabel="Ruang Kakak"
        showStars
        tone="sky"
      />
      <section className="relative z-10 flex flex-1 flex-col">
        <MemoryMatchGame />
      </section>
    </main>
  );
}
