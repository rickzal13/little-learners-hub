export interface FeedFoodItem {
  id: string;
  label: string;
  emoji: string;
}

export interface FeedAnimalProfile {
  id: string;
  name: string;
  emoji: string;
  favoriteFoodId: string;
  foodIds: [string, string, string];
  favoritePhrase: string;
  happyPhrase: string;
  fullPhrase: string;
  bgClass: string;
  borderClass: string;
}

export const FEED_FOODS: Record<string, FeedFoodItem> = {
  wortel: { id: 'wortel', label: 'Wortel', emoji: '🥕' },
  apel: { id: 'apel', label: 'Apel', emoji: '🍎' },
  pisang: { id: 'pisang', label: 'Pisang', emoji: '🍌' },
  ikan: { id: 'ikan', label: 'Ikan', emoji: '🐟' },
  madu: { id: 'madu', label: 'Madu', emoji: '🍯' },
  bambu: { id: 'bambu', label: 'Bambu', emoji: '🎍' },
  jagung: { id: 'jagung', label: 'Jagung', emoji: '🌽' },
  semangka: { id: 'semangka', label: 'Semangka', emoji: '🍉' },
  stroberi: { id: 'stroberi', label: 'Stroberi', emoji: '🍓' },
  daun: { id: 'daun', label: 'Daun', emoji: '🥬' },
  kue: { id: 'kue', label: 'Roti', emoji: '🥐' },
  susu: { id: 'susu', label: 'Susu', emoji: '🥛' },
};

export const FEED_ANIMALS: FeedAnimalProfile[] = [
  {
    id: 'kelinci',
    name: 'Kelinci',
    emoji: '🐰',
    favoriteFoodId: 'wortel',
    foodIds: ['wortel', 'apel', 'pisang'],
    favoritePhrase: 'Yey, wortel! Nyam nyam, enak sekali!',
    happyPhrase: 'Nyam nyam, terima kasih!',
    fullPhrase: 'Kelinci sudah kenyang dan senang!',
    bgClass: 'from-pink-100 via-rose-50 to-amber-100',
    borderClass: 'border-b-pink-400',
  },
  {
    id: 'kucing',
    name: 'Kucing',
    emoji: '🐱',
    favoriteFoodId: 'ikan',
    foodIds: ['susu', 'ikan', 'kue'],
    favoritePhrase: 'Meong! Ikan favoritku, nyam nyam!',
    happyPhrase: 'Meong, nyam nyam enak!',
    fullPhrase: 'Kucing sudah kenyang, purr purr!',
    bgClass: 'from-amber-100 via-yellow-50 to-orange-100',
    borderClass: 'border-b-amber-400',
  },
  {
    id: 'monyet',
    name: 'Monyet',
    emoji: '🐵',
    favoriteFoodId: 'pisang',
    foodIds: ['apel', 'semangka', 'pisang'],
    favoritePhrase: 'Uuu aaa! Pisang manis, nyam nyam!',
    happyPhrase: 'Nyam nyam, manis sekali!',
    fullPhrase: 'Monyet sudah kenyang dan lompat girang!',
    bgClass: 'from-yellow-100 via-amber-50 to-lime-100',
    borderClass: 'border-b-yellow-400',
  },
  {
    id: 'panda',
    name: 'Panda',
    emoji: '🐼',
    favoriteFoodId: 'bambu',
    foodIds: ['bambu', 'daun', 'apel'],
    favoritePhrase: 'Wah, bambu segar! Nyam nyam!',
    happyPhrase: 'Nyam nyam, suka sekali!',
    fullPhrase: 'Panda sudah kenyang dan tersenyum!',
    bgClass: 'from-emerald-100 via-teal-50 to-sky-100',
    borderClass: 'border-b-emerald-400',
  },
  {
    id: 'beruang',
    name: 'Beruang',
    emoji: '🐻',
    favoriteFoodId: 'madu',
    foodIds: ['stroberi', 'madu', 'apel'],
    favoritePhrase: 'Hmm, madu manis! Nyam nyam!',
    happyPhrase: 'Nyam nyam, lezat sekali!',
    fullPhrase: 'Beruang sudah kenyang dan senang!',
    bgClass: 'from-orange-100 via-amber-50 to-yellow-100',
    borderClass: 'border-b-orange-400',
  },
  {
    id: 'bebek',
    name: 'Bebek',
    emoji: '🦆',
    favoriteFoodId: 'jagung',
    foodIds: ['semangka', 'daun', 'jagung'],
    favoritePhrase: 'Kwek kwek! Jagung enak, nyam nyam!',
    happyPhrase: 'Kwek kwek, terima kasih!',
    fullPhrase: 'Bebek sudah kenyang dan senang!',
    bgClass: 'from-sky-100 via-cyan-50 to-yellow-100',
    borderClass: 'border-b-sky-400',
  },
  {
    id: 'gajah',
    name: 'Gajah',
    emoji: '🐘',
    favoriteFoodId: 'semangka',
    foodIds: ['pisang', 'apel', 'semangka'],
    favoritePhrase: 'Wah, semangka segar! Nyam nyam!',
    happyPhrase: 'Nyam nyam, enak sekali!',
    fullPhrase: 'Gajah sudah kenyang dan gembira!',
    bgClass: 'from-violet-100 via-purple-50 to-sky-100',
    borderClass: 'border-b-violet-400',
  },
];

export function getFoodItemsForAnimal(animal: FeedAnimalProfile): FeedFoodItem[] {
  return animal.foodIds
    .map((id) => FEED_FOODS[id])
    .filter((item): item is FeedFoodItem => Boolean(item));
}
