import {
  SAKAMOTO_JSON_SCHEMA,
  sakamotoBatchSchema,
  type SakamotoProblemCandidate,
} from '../sakamotoSchema';
import type { SakamotoCategory, SakamotoDifficulty } from '../types';
import {
  runStructuredAi,
  type AiProviderName,
  type AiProviderPreference,
} from './aiProvider';
import type { GeminiRunResult, StructuredGeminiOptions } from './gemini';

export type StructuredAiRunner = <T>(
  options: StructuredGeminiOptions<T>
) => Promise<GeminiRunResult<T> & { providerUsed?: AiProviderName }>;

export interface GenerateSakamotoProblemsOptions {
  category: SakamotoCategory;
  difficulty: SakamotoDifficulty;
  count: number;
  existingTitles?: string[];
  provider?: AiProviderPreference;
  runner?: StructuredAiRunner;
}

export interface GenerateSakamotoProblemsResult {
  items: SakamotoProblemCandidate[];
  providerUsed: AiProviderName;
  modelUsed: string;
  primaryModel: string;
  fellBack: boolean;
  attempts: { model: string; reason: string }[];
}

const CATEGORY_GUIDE: Record<SakamotoCategory, string> = {
  'sum-difference':
    'Jumlah & Selisih: menghubungkan dua node (mis. A dan B) dengan relasi selisih (+ atau diff) dan optional node Total.',
  'part-whole':
    'Bagian & Utuh: memetakan alur perubahan Awal -> Tengah/Akhir dengan panah (+ atau -), termasuk berpikir terbalik mencari nilai Awal.',
  'comparison-ratio':
    'Perbandingan & Kelipatan: menggunakan node berlabel bagian (mis. "1×" dan "3×") serta relasi × atau diff/total.',
};

const DIFFICULTY_GUIDE: Record<SakamotoDifficulty, string> = {
  dasar: 'Dasar: bilangan bulat 1 sampai 30, 1 relasi panah sederhana.',
  menengah: 'Menengah: bilangan bulat 10 sampai 60, 2 relasi panah atau bagi rata sederhana.',
  tantangan: 'Tantangan: bilangan bulat 15 sampai 100, berpikir terbalik atau selisih bagian rasio.',
};

export function buildSakamotoPrompt(options: {
  category: SakamotoCategory;
  difficulty: SakamotoDifficulty;
  count: number;
  existingTitles?: string[];
}): string {
  const { category, difficulty, count, existingTitles } = options;
  const avoidTitles =
    existingTitles && existingTitles.length > 0
      ? existingTitles.slice(0, 40).join(', ')
      : '';

  return [
    `Buatkan tepat ${count} soal cerita Metode Sakamoto dalam Bahasa Indonesia.`,
    `Kategori wajib: "${category}" (${CATEGORY_GUIDE[category]})`,
    `Tingkat kesulitan wajib: "${difficulty}" (${DIFFICULTY_GUIDE[difficulty]})`,
    '',
    'ATURAN KETAT DIAGRAM & 3 LANGKAH SAKAMOTO:',
    '1. `graspFacts`: array berisi 2–3 fakta kunci pendek dari soal.',
    '2. `diagram`:',
    '   - `nodes`: 2 sampai 4 node unik (`id`, `label`, `value`, `isUnknown`, `color`).',
    '   - `relations`: 1 sampai 4 relasi panah (`id`, `fromId`, `toId`, `operator`, `label`, `value`, `isUnknown`). `fromId` dan `toId` wajib merujuk ke `node.id` yang valid.',
    '   - Ekuivalensi wajib: `isUnknown: true` JIKA DAN HANYA JIKA `value: null`. Minimal harus ada 1 node atau relasi `isUnknown: true`.',
    '3. `steps`: WAJIB tepat 3 langkah berurutan:',
    '   - id 1, `stepType: "grasp"`: memahami fakta kunci / siapa lebih banyak / apakah nilai awal lebih besar.',
    '   - id 2, `stepType: "diagram"`: memahami hubungan panah / persamaan di diagram. Sertakan `targetSlotId` yang cocok dengan node/relasi unknown utama.',
    '   - id 3, `stepType: "compute"`: menghitung nilai akhir. `correctChoice` WAJIB sama persis dengan string `finalAnswer` (contoh `"17"`).',
    '   - Setiap langkah wajib punya 3–4 `choices` unik dan `correctChoice` harus ada di dalam `choices`.',
    '4. Bahasa ramah anak, TANPA menyebut angka umur ("7+", "7 tahun", "usia 8", dll.).',
    '5. Sertakan `illustration` (2–3 emoji relevan), `unit` singkat, dan `parentTip` praktis mendampingi anak.',
    avoidTitles ? `6. Jangan mengulang judul yang sudah ada: ${avoidTitles}.` : '',
  ]
    .filter(Boolean)
    .join('\n');
}

export async function generateSakamotoProblemsBatch(
  options: GenerateSakamotoProblemsOptions
): Promise<GenerateSakamotoProblemsResult> {
  const systemInstruction = [
    'Kamu adalah guru matematika SD ahli Metode Sakamoto berbahasa Indonesia.',
    'Susun soal cerita logis dengan 3 langkah (Grasp -> Diagram Relasi Panah -> Compute) dalam JSON yang 100% akurat secara matematika.',
  ].join(' ');

  const input = buildSakamotoPrompt({
    category: options.category,
    difficulty: options.difficulty,
    count: options.count,
    existingTitles: options.existingTitles,
  });

  const result = options.runner
    ? await options.runner({
        input,
        systemInstruction,
        jsonSchema: SAKAMOTO_JSON_SCHEMA,
        validator: sakamotoBatchSchema,
      })
    : await runStructuredAi({
        input,
        systemInstruction,
        jsonSchema: SAKAMOTO_JSON_SCHEMA,
        validator: sakamotoBatchSchema,
        provider: options.provider ?? 'auto',
      });

  return {
    items: result.data.items,
    providerUsed: result.providerUsed ?? 'gemini',
    modelUsed: result.modelUsed,
    primaryModel: result.primaryModel,
    fellBack: result.fellBack,
    attempts: result.attempts,
  };
}
