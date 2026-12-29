import {
  BAR_MODEL_JSON_SCHEMA,
  barModelBatchSchema,
  type BarModelProblemCandidate,
} from '../barModelSchema';
import type { BarModelCategory, BarModelDifficulty } from '../types';
import {
  runStructuredAi,
  type AiProviderName,
  type AiProviderPreference,
} from './aiProvider';
import type { GeminiRunResult, StructuredGeminiOptions } from './gemini';

export type StructuredGeminiRunner = <T>(
  options: StructuredGeminiOptions<T>
) => Promise<GeminiRunResult<T> & { providerUsed?: AiProviderName }>;

export interface GenerateBarModelProblemsOptions {
  category: BarModelCategory;
  difficulty: BarModelDifficulty;
  count: number;
  existingTitles?: string[];
  provider?: AiProviderPreference;
  runner?: StructuredGeminiRunner;
}

export interface GenerateBarModelProblemsResult {
  items: BarModelProblemCandidate[];
  providerUsed: AiProviderName;
  modelUsed: string;
  primaryModel: string;
  fellBack: boolean;
  attempts: { model: string; reason: string }[];
}

const CATEGORY_GUIDE: Record<BarModelCategory, string> = {
  'part-whole':
    'Part-Whole (Bagian-Keseluruhan): 1 baris batang (bars.length = 1) dengan 2-3 segmen. Jika totalValue diketahui maka tepat 1 segmen memiliki value: null dan isUnknown: true; jika totalValue: null maka totalIsUnknown: true dan semua segmen memiliki value angka bulat >= 0.',
  comparison:
    'Comparison (Perbandingan): WAJIB 2 baris batang sejajar (bars.length = 2) dengan differenceLabel terisi. Jika mencari selisih, kedua baris diketahui dan differenceValue: null. Jika mencari salah satu batang atau segmennya, differenceValue adalah bilangan bulat >= 0 dan tepat 1 baris memiliki 1 unknown.',
  'equal-parts':
    'Equal-Parts (Bagian Sama): 1 baris batang (bars.length = 1) yang memakai beberapa segmen sama besar atau segmen dengan units > 1 (misal 4 kantong @ 6 -> units: 4, value: 24).',
  'two-step':
    'Two-Step (Dua Langkah): 2 baris batang atau 1-2 langkah bertahap di mana murid menyelesaikan nilai antara terlebih dahulu sebelum mencari finalAnswer.',
};

const DIFFICULTY_GUIDE: Record<BarModelDifficulty, string> = {
  dasar:
    'Dasar: bilangan bulat 1 sampai 30, konteks sehari-hari sederhana, 3 langkah.',
  menengah:
    'Menengah: bilangan bulat 10 sampai 80, penjumlahan/pengurangan dua angka atau perkalian sederhana, 3 langkah.',
  tantangan:
    'Tantangan: bilangan bulat 15 sampai 150, penalaran dua langkah atau kombinasi perkalian/penjumlahan/pengurangan, 3-4 langkah.',
};

export function buildBarModelPrompt(options: {
  category: BarModelCategory;
  difficulty: BarModelDifficulty;
  count: number;
  existingTitles?: string[];
}): string {
  const { category, difficulty, count, existingTitles } = options;
  const avoidTitles =
    existingTitles && existingTitles.length > 0
      ? existingTitles.slice(0, 40).join(', ')
      : '';

  return [
    `Buatkan tepat ${count} soal cerita Singapore Math (Bar Model / Model Batang) dalam Bahasa Indonesia.`,
    `Kategori wajib: "${category}" (${CATEGORY_GUIDE[category]})`,
    `Tingkat kesulitan wajib: "${difficulty}" (${DIFFICULTY_GUIDE[difficulty]})`,
    '',
    'ATURAN KETAT MODEL BATANG & MATEMATIKA (WAJIB DIPATUHI):',
    '1. CRITICAL: `segment.value` SELALU merupakan NILAI TOTAL untuk seluruh segmen tersebut — BUKAN nilai per-unit! (Example: if a segment represents 4 equal boxes of 6, `units` = 4 and `segment.value` = 24, NEVER 6; and whenever `units > 1` and `value !== null`, `value >= units` and `value % units === 0`).',
    '2. Ekuivalensi unknown wajib konsisten:',
    '   - Untuk setiap BarSegment: `isUnknown: true` JIKA DAN HANYA JIKA `value: null`. Jika `value` adalah angka, `isUnknown` wajib `false`.',
    '   - Untuk setiap BarRow yang menyertakan `totalValue`: `totalIsUnknown: true` JIKA DAN HANYA JIKA `totalValue: null`.',
    '   - Minimal harus ada 1 bagian unknown (`segment.isUnknown: true`, `row.totalIsUnknown: true`, atau `differenceValue: null` dengan `differenceLabel`).',
    '3. Konsistensi aritmetika:',
    '   - Jika suatu baris memiliki `totalValue` angka dan semua segmennya bernilai angka, maka jumlah `segments.value` HARUS sama persis dengan `totalValue`.',
    '   - Semua perhitungan (part-whole, comparison, equal-parts, two-step) harus konsisten 100% dengan `finalAnswer` (bilangan bulat >= 0).',
    '4. Aturan `steps` (2 sampai 4 langkah bertahap dengan id 1, 2, 3...):',
    '   - Langkah `identify-model` WAJIB memiliki `targetSlotId` yang persis cocok dengan salah satu `segment.id`, `"<row.id>:total"`, atau `"difference"` (hanya jika `differenceLabel` ada).',
    '   - Langkah terakhir WAJIB memiliki `stepType: "calculate-answer"`, dan `correctChoice` pada langkah terakhir HARUS sama persis dengan string `finalAnswer` (contoh `"24"` untuk `finalAnswer: 24`).',
    '   - Setiap langkah memiliki 3 atau 4 `choices` yang unik dan tidak kosong, dan `correctChoice` HARUS salah satu elemen di `choices`.',
    '5. Bahasa & Keamanan Anak:',
    '   - Gunakan Bahasa Indonesia yang hangat, jelas, dan ramah anak.',
    '   - JANGAN mencantumkan angka usia (seperti "7+", "7 tahun", "usia 8") di judul, cerita, atau tips.',
    '   - Sertakan `illustration` berupa 2-3 emoji relevan, `unit` singkat (mis. "kelereng", "buku"), dan `parentTip` praktis untuk orang tua mendampingi anak.',
    avoidTitles
      ? `6. Jangan mengulang judul soal yang sudah ada: ${avoidTitles}.`
      : '',
  ]
    .filter(Boolean)
    .join('\n');
}

export async function generateBarModelProblemsBatch(
  options: GenerateBarModelProblemsOptions
): Promise<GenerateBarModelProblemsResult> {
  const systemInstruction = [
    'Kamu adalah guru matematika SD ahli metode Singapore Math (Bar Model / Model Drawing) berbahasa Indonesia.',
    'Tugasmu menyusun soal cerita logis beserta struktur model batang JSON yang 100% akurat secara matematika.',
    'IMPORTANT: Every `segment.value` MUST be the TOTAL value of that entire segment, never the per-unit value. Ensure all sums, differences, `targetSlotId`, `choices`, `correctChoice`, and `finalAnswer` are strictly consistent.',
  ].join(' ');

  const input = buildBarModelPrompt({
    category: options.category,
    difficulty: options.difficulty,
    count: options.count,
    existingTitles: options.existingTitles,
  });

  const result = options.runner
    ? await options.runner({
        input,
        systemInstruction,
        jsonSchema: BAR_MODEL_JSON_SCHEMA,
        validator: barModelBatchSchema,
      })
    : await runStructuredAi({
        input,
        systemInstruction,
        jsonSchema: BAR_MODEL_JSON_SCHEMA,
        validator: barModelBatchSchema,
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
