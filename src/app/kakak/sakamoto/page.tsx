import { MascotCompanion } from '@/components/MascotCompanion';
import { MinimalHeader } from '@/components/MinimalHeader';
import { StorybookDecorations } from '@/components/StorybookDecorations';
import { SakamotoTrainer } from '@/components/sakamoto/SakamotoTrainer';
import { SAKAMOTO_GUIDE_TIPS } from '@/data/mascotGuide';

export default function SakamotoMathPage() {
  return (
    <main className="storybook-bg dot-pattern relative flex min-h-dvh flex-col overflow-x-hidden">
      <StorybookDecorations />
      <MinimalHeader
        title="Sakamoto Math"
        backHref="/kakak"
        showStars
        tone="sky"
      />

      <section className="px-safe relative z-10 flex-1 py-3 sm:px-6 sm:py-5">
        <SakamotoTrainer />
      </section>

      <MascotCompanion
        tips={SAKAMOTO_GUIDE_TIPS}
        message="Ketuk aku untuk info Metode Sakamoto! 🧭"
      />
    </main>
  );
}
