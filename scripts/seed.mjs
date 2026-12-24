import fs from 'node:fs';
import path from 'node:path';
import postgres from 'postgres';

function loadEnvLocal() {
  const envPath = path.join(process.cwd(), '.env.local');
  if (!fs.existsSync(envPath)) return;
  const content = fs.readFileSync(envPath, 'utf8');
  for (const line of content.split('\n')) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const idx = trimmed.indexOf('=');
    if (idx === -1) continue;
    const key = trimmed.slice(0, idx).trim();
    const value = trimmed
      .slice(idx + 1)
      .trim()
      .replace(/^["']|["']$/g, '');
    if (!(key in process.env)) {
      process.env[key] = value;
    }
  }
}

const STORY_SEEDS = [
  {
    age_group: '6-8',
    focus: 'Sebab-Akibat & Pemahaman Alur',
    title: 'Miko & Tanaman Tomat',
    illustration: '🪴🍅🚲',
    story:
      'Miko lupa menyiram tanaman tomatnya selama tiga hari karena sibuk bermain sepeda. Saat ia mengecek ke halaman, daun tanaman itu sudah layu dan menguning.',
    questions: [
      {
        id: 1,
        question: 'Mengapa daun tanaman tomat Miko menjadi layu?',
        answer: 'Karena tidak disiram selama tiga hari.',
      },
      {
        id: 2,
        question: 'Apa yang membuat Miko lupa menyiram tanamannya?',
        answer: 'Karena ia sibuk bermain sepeda.',
      },
      {
        id: 3,
        question: 'Menurutmu, apa yang harus segera dilakukan Miko sekarang?',
        answer: 'Segera mengambil air dan menyiram tanaman tomatnya.',
      },
    ],
  },
  {
    age_group: '6-8',
    focus: 'Sebab-Akibat & Pemahaman Alur',
    title: 'Payung Kuning Dara',
    illustration: '☁️☂️🌧️',
    story:
      'Pagi ini langit terlihat abu-abu dan angin bertiup kencang, jadi Dara memasukkan payung kuning ke dalam tas sekolahnya. Saat bel pulang berbunyi dan hujan turun deras, Dara tetap pulang dengan kering dan senang.',
    questions: [
      {
        id: 1,
        question: 'Mengapa Dara membawa payung kuning ke sekolah?',
        answer: 'Karena pagi itu langit terlihat abu-abu dan angin bertiup kencang.',
      },
      {
        id: 2,
        question: 'Apa yang terjadi saat bel pulang berbunyi?',
        answer: 'Hujan turun deras.',
      },
      {
        id: 3,
        question: 'Apa akibatnya karena Dara sudah menyiapkan payung sebelumnya?',
        answer: 'Dara bisa pulang ke rumah dengan kering dan senang.',
      },
    ],
  },
  {
    age_group: '6-8',
    focus: 'Sebab-Akibat & Pemahaman Alur',
    title: 'Balok Tinggi Bima & Ara',
    illustration: '🧱🏠🤝',
    story:
      'Bima menyusun menara balok setinggi dada, tetapi bagian bawahnya hanya memakai satu balok kecil sehingga langsung roboh. Adiknya, Ara, mengajak Bima membuat alas yang lebar bersama-sama, lalu menara mereka berdiri kokoh.',
    questions: [
      {
        id: 1,
        question: 'Mengapa menara balok Bima pertama kali roboh?',
        answer: 'Karena bagian bawahnya hanya memakai satu balok kecil.',
      },
      {
        id: 2,
        question: 'Siapa yang membantu Bima memperbaiki menaranya?',
        answer: 'Adiknya, Ara.',
      },
      {
        id: 3,
        question: 'Mengapa menara yang kedua bisa berdiri kokoh?',
        answer: 'Karena Bima dan Ara membuat alas yang lebar bersama-sama.',
      },
    ],
  },
  {
    age_group: '6-8',
    focus: 'Sebab-Akibat & Pemahaman Alur',
    title: 'Kue Pisang untuk Nenek',
    illustration: '🍌🧁😊',
    story:
      'Lina dan Ayah meletakkan kue pisang yang baru matang di dekat jendela agar cepat dingin. Karena lupa menutup tudung saji, seekor kucing tetangga hampir mencicipinya sebelum Lina cepat-cepat menutup kue itu dengan rapi.',
    questions: [
      {
        id: 1,
        question: 'Mengapa kue pisang diletakkan di dekat jendela?',
        answer: 'Supaya kue yang baru matang cepat dingin.',
      },
      {
        id: 2,
        question: 'Apa yang hampir terjadi karena kue lupa ditutup?',
        answer: 'Seekor kucing tetangga hampir mencicipi kue itu.',
      },
      {
        id: 3,
        question: 'Apa yang dilakukan Lina supaya kue tetap aman?',
        answer: 'Lina cepat-cepat menutup kue dengan rapi memakai tudung saji.',
      },
    ],
  },
];

const TODDLER_SEEDS = [
  { category: 'hewan', label: 'Kucing', illustration: '🐱', audio_text: 'Kucing! Meong, meong!' },
  { category: 'hewan', label: 'Gajah', illustration: '🐘', audio_text: 'Gajah! Telinganya besar!' },
  { category: 'hewan', label: 'Bebek', illustration: '🦆', audio_text: 'Bebek! Kwek, kwek, kwek!' },
  { category: 'hewan', label: 'Singa', illustration: '🦁', audio_text: 'Singa! Roar, singa yang gagah!' },
  { category: 'hewan', label: 'Sapi', illustration: '🐮', audio_text: 'Sapi! Moo, moo!' },
  { category: 'hewan', label: 'Kelinci', illustration: '🐰', audio_text: 'Kelinci! Lompat, lompat!' },
  { category: 'buah', label: 'Apel', illustration: '🍎', audio_text: 'Apel! Warnanya merah dan manis!' },
  { category: 'buah', label: 'Pisang', illustration: '🍌', audio_text: 'Pisang! Warnanya kuning dan lembut!' },
  { category: 'buah', label: 'Semangka', illustration: '🍉', audio_text: 'Semangka! Segar sekali!' },
  { category: 'buah', label: 'Jeruk', illustration: '🍊', audio_text: 'Jeruk! Bulat dan segar!' },
  { category: 'buah', label: 'Stroberi', illustration: '🍓', audio_text: 'Stroberi! Kecil, merah, dan manis!' },
  { category: 'buah', label: 'Anggur', illustration: '🍇', audio_text: 'Anggur! Banyak sekali buahnya!' },
  { category: 'kendaraan', label: 'Mobil', illustration: '🚗', audio_text: 'Mobil! Tin tin, brmm!' },
  { category: 'kendaraan', label: 'Kereta', illustration: '🚂', audio_text: 'Kereta! Tuut, tuut, gujes gujes!' },
  { category: 'kendaraan', label: 'Pesawat', illustration: '✈️', audio_text: 'Pesawat! Terbang tinggi di langit!' },
  { category: 'kendaraan', label: 'Kapal', illustration: '🚢', audio_text: 'Kapal! Berlayar di laut!' },
  { category: 'kendaraan', label: 'Sepeda', illustration: '🚲', audio_text: 'Sepeda! Kring, kring!' },
  { category: 'kendaraan', label: 'Pemadam', illustration: '🚒', audio_text: 'Mobil pemadam! Ngiung, ngiung!' },
];

async function run() {
  loadEnvLocal();

  const databaseUrl = process.env.DATABASE_URL?.trim();
  if (!databaseUrl) {
    console.error('Error: DATABASE_URL is not set.');
    process.exit(1);
  }

  const isLocal =
    databaseUrl.includes('localhost') ||
    databaseUrl.includes('127.0.0.1') ||
    databaseUrl.includes('@db:');

  const sql = postgres(databaseUrl, {
    prepare: false,
    max: 1,
    ssl: isLocal ? false : 'require',
  });

  try {
    const schemaPath = path.join(process.cwd(), 'db', 'schema.sql');
    if (fs.existsSync(schemaPath)) {
      const schemaSql = fs.readFileSync(schemaPath, 'utf8');
      await sql.unsafe(schemaSql);
      console.log('Schema verified: db/schema.sql');
    }

    let storiesInserted = 0;
    for (const story of STORY_SEEDS) {
      const existing = await sql`
        select id from public.story_cards where title = ${story.title} limit 1
      `;
      if (existing.length > 0) continue;

      await sql`
        insert into public.story_cards (age_group, focus, title, illustration, story, questions, is_active)
        values (
          ${story.age_group},
          ${story.focus},
          ${story.title},
          ${story.illustration},
          ${story.story},
          ${sql.json(story.questions)},
          true
        )
      `;
      storiesInserted += 1;
    }

    let toddlerInserted = 0;
    for (const card of TODDLER_SEEDS) {
      const existing = await sql`
        select id from public.toddler_cards
        where lower(category) = lower(${card.category})
          and lower(label) = lower(${card.label})
        limit 1
      `;
      if (existing.length > 0) continue;

      await sql`
        insert into public.toddler_cards (category, label, illustration, audio_text, is_active)
        values (${card.category}, ${card.label}, ${card.illustration}, ${card.audio_text}, true)
      `;
      toddlerInserted += 1;
    }

    console.log(
      `Seed complete! Inserted ${storiesInserted} story_cards and ${toddlerInserted} toddler_cards.`
    );
  } finally {
    await sql.end();
  }
}

run().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
