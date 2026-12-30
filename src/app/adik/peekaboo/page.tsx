import { MinimalHeader } from '@/components/MinimalHeader';
import { StorybookDecorations } from '@/components/StorybookDecorations';
import { PeekabooGame } from '@/components/adik/PeekabooGame';

export default function AdikPeekabooPage() {
  return (
    <main className="storybook-bg dot-pattern relative flex h-dvh flex-col overflow-hidden">
      <StorybookDecorations />
      <MinimalHeader
        title="Cilukba!"
        backHref="/adik"
        backLabel="Ruang Adik"
        tone="peach"
      />
      <section className="relative z-10 flex min-h-0 flex-1 flex-col">
        <PeekabooGame />
      </section>
    </main>
  );
}
