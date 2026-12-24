import { MinimalHeader } from '@/components/MinimalHeader';
import { StorybookDecorations } from '@/components/StorybookDecorations';
import { SpaceMathGame } from '@/components/kakak/SpaceMathGame';

export default function KakakMathPage() {
  return (
    <main className="storybook-bg dot-pattern relative flex min-h-dvh flex-col overflow-x-hidden">
      <StorybookDecorations />
      <MinimalHeader
        title="Space Math"
        backHref="/kakak"
        backLabel="Ruang Kakak"
        showStars
        tone="sky"
      />
      <section className="relative z-10 flex flex-1 flex-col">
        <SpaceMathGame />
      </section>
    </main>
  );
}
