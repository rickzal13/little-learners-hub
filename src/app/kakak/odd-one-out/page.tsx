import { MinimalHeader } from '@/components/MinimalHeader';
import { StorybookDecorations } from '@/components/StorybookDecorations';
import { OddOneOutGame } from '@/components/kakak/OddOneOutGame';

export default function KakakOddOneOutPage() {
  return (
    <main className="storybook-bg dot-pattern relative flex min-h-dvh flex-col overflow-x-hidden">
      <StorybookDecorations />
      <MinimalHeader
        title="Cari yang Berbeda"
        backHref="/kakak"
        backLabel="Ruang Kakak"
        showStars
        tone="sky"
      />
      <section className="relative z-10 flex flex-1 flex-col">
        <OddOneOutGame />
      </section>
    </main>
  );
}
