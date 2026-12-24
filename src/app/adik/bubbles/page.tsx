import { MinimalHeader } from '@/components/MinimalHeader';
import { BubblePopGame } from '@/components/adik/BubblePopGame';

export default function AdikBubblesPage() {
  return (
    <main className="relative flex h-dvh flex-col overflow-hidden bg-sky-100">
      <MinimalHeader
        title="Gelembung Ajaib"
        backHref="/adik"
        backLabel="Ruang Adik"
        tone="peach"
      />
      <BubblePopGame />
    </main>
  );
}
