import { MinimalHeader } from '@/components/MinimalHeader';
import { StorybookDecorations } from '@/components/StorybookDecorations';
import { PeekabooGame } from '@/components/adik/PeekabooGame';

export default function AdikPeekabooPage() {
  return (
    <main className="storybook-bg dot-pattern relative flex min-h-dvh flex-col overflow-x-hidden">
      <StorybookDecorations />
      <MinimalHeader
        title="Cilukba!"
        backHref="/adik"
        backLabel="Ruang Adik"
        tone="peach"
      />
      <section className="relative z-10 flex flex-1 flex-col">
        <PeekabooGame />
      </section>
    </main>
  );
}
