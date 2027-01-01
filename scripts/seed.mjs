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

const BAR_MODEL_SEEDS = [
  {
    title: 'Kelereng Raka dan Dimas',
    category: 'part-whole',
    difficulty: 'dasar',
    illustration: '🔮🤝',
    story:
      'Raka memiliki 14 kelereng biru. Dimas memberinya 9 kelereng hijau sebagai hadiah. Berapa jumlah seluruh kelereng Raka sekarang?',
    unit: 'kelereng',
    bars: [
      {
        id: 'kelereng-raka',
        rowLabel: 'Kelereng Raka',
        segments: [
          { id: 'seg-biru', label: 'Kelereng biru', value: 14, isUnknown: false, color: 'sky' },
          { id: 'seg-hijau', label: 'Kelereng hijau', value: 9, isUnknown: false, color: 'mint' },
        ],
        totalLabel: 'Semua kelereng',
        totalValue: null,
        totalIsUnknown: true,
      },
    ],
    difference_label: null,
    difference_value: null,
    steps: [
      {
        id: 1,
        prompt: 'Lihat batang di atas. Bagian mana yang sedang kita cari?',
        stepType: 'identify-model',
        hint: 'Raka sudah punya kelereng biru dan hijau, kita ingin tahu gabungannya.',
        targetSlotId: 'kelereng-raka:total',
        choices: ['Jumlah seluruh kelereng (?)', 'Kelereng biru saja', 'Kelereng yang hilang'],
        correctChoice: 'Jumlah seluruh kelereng (?)',
        explanation:
          'Benar! Dua bagian batang (14 dan 9) digabungkan untuk mencari total keseluruhannya.',
      },
      {
        id: 2,
        prompt:
          'Untuk menggabungkan dua bagian menjadi satu batang utuh, operasi apa yang kita pakai?',
        stepType: 'choose-operation',
        hint: 'Menggabungkan dua bagian artinya nilainya bertambah banyak.',
        choices: ['14 + 9', '14 - 9', '14 × 9'],
        correctChoice: '14 + 9',
        explanation:
          'Tepat! Pada model bagian–keseluruhan, seluruh batang dicari dengan menjumlahkan bagian-bagiannya.',
      },
      {
        id: 3,
        prompt: 'Jadi, berapa jumlah seluruh kelereng Raka sekarang?',
        stepType: 'calculate-answer',
        hint: 'Hitung pelan-pelan: 14 + 6 = 20, lalu tambah 3 lagi.',
        choices: ['21', '23', '24', '25'],
        correctChoice: '23',
        explanation: 'Hebat! 14 + 9 = 23 kelereng seluruhnya.',
      },
    ],
    final_answer: 23,
    parent_tip:
      'Ajak anak menunjuk dua bagian batang yang diketahui (14 dan 9), lalu tanyakan apakah gabungan keduanya menjadi lebih besar atau lebih kecil.',
  },
  {
    title: 'Stiker Bintang Sinta',
    category: 'part-whole',
    difficulty: 'dasar',
    illustration: '⭐📒',
    story:
      'Sinta punya 20 stiker bintang di bukunya. Sebanyak 7 stiker sudah ia tempel di kartu ucapan, dan sisanya masih tersimpan rapi. Berapa stiker yang masih tersisa?',
    unit: 'stiker',
    bars: [
      {
        id: 'stiker-sinta',
        rowLabel: 'Stiker Sinta',
        segments: [
          { id: 'seg-tempel', label: 'Sudah ditempel', value: 7, isUnknown: false, color: 'peach' },
          { id: 'seg-sisa', label: 'Tersisa', value: null, isUnknown: true, color: 'lemon' },
        ],
        totalLabel: 'Semua stiker',
        totalValue: 20,
        totalIsUnknown: false,
      },
    ],
    difference_label: null,
    difference_value: null,
    steps: [
      {
        id: 1,
        prompt: 'Di dalam batang total 20 stiker, bagian mana yang masih tanda tanya (?)?',
        stepType: 'identify-model',
        hint: 'Kita sudah tahu totalnya 20 dan yang ditempel 7.',
        targetSlotId: 'seg-sisa',
        choices: [
          'Stiker yang tersisa (?)',
          'Semua stiker (20)',
          'Stiker yang sudah ditempel (7)',
        ],
        correctChoice: 'Stiker yang tersisa (?)',
        explanation:
          'Betul! Batang utuh 20 stiker terbagi menjadi 7 yang sudah ditempel dan sisa yang belum diketahui.',
      },
      {
        id: 2,
        prompt: 'Totalnya 20 dan satu bagiannya 7. Bagaimana cara mencari bagian sisanya?',
        stepType: 'choose-operation',
        hint: 'Jika total sudah diketahui dan kita mencari salah satu bagian, kurangi total dengan bagian yang ada.',
        choices: ['20 - 7', '20 + 7', '20 ÷ 7'],
        correctChoice: '20 - 7',
        explanation:
          'Mantap! Bagian yang hilang dicari dengan mengurangi keseluruhan dengan bagian yang diketahui.',
      },
      {
        id: 3,
        prompt: 'Berapa banyak stiker Sinta yang masih tersisa?',
        stepType: 'calculate-answer',
        hint: 'Hitung mundur 7 langkah dari 20, atau ingat 10 - 7 = 3.',
        choices: ['12', '13', '14', '27'],
        correctChoice: '13',
        explanation: 'Keren! 20 - 7 = 13 stiker masih tersisa.',
      },
    ],
    final_answer: 13,
    parent_tip:
      'Bantu anak melihat bahwa kurung total (20) mencakup kedua kotak, sehingga kotak kuning pasti lebih kecil dari 20.',
  },
  {
    title: 'Koleksi Buku Kelas Dua',
    category: 'part-whole',
    difficulty: 'menengah',
    illustration: '📚🏫',
    story:
      'Rak baca kelas memiliki 45 buku cerita. Sebanyak 18 buku bergambar hewan, 12 buku tentang luar angkasa, dan sisanya buku dongeng nusantara. Berapa banyak buku dongeng nusantara di rak itu?',
    unit: 'buku',
    bars: [
      {
        id: 'rak-buku',
        rowLabel: 'Rak Buku Kelas',
        segments: [
          { id: 'seg-hewan', label: 'Buku hewan', value: 18, isUnknown: false, color: 'mint' },
          { id: 'seg-angkasa', label: 'Luar angkasa', value: 12, isUnknown: false, color: 'lavender' },
          { id: 'seg-dongeng', label: 'Dongeng', value: null, isUnknown: true, color: 'lemon' },
        ],
        totalLabel: 'Total buku',
        totalValue: 45,
        totalIsUnknown: false,
      },
    ],
    difference_label: null,
    difference_value: null,
    steps: [
      {
        id: 1,
        prompt: 'Bagian batang mana yang perlu kita temukan nilainya?',
        stepType: 'identify-model',
        hint: 'Buku hewan (18) dan luar angkasa (12) sudah ada di gambar.',
        targetSlotId: 'seg-dongeng',
        choices: ['Buku dongeng (?)', 'Buku hewan (18)', 'Total buku di rak (45)'],
        correctChoice: 'Buku dongeng (?)',
        explanation:
          'Bagus! Satu batang 45 buku terbagi menjadi tiga jenis buku, dan bagian dongeng yang dicari.',
      },
      {
        id: 2,
        prompt:
          'Gabungkan dulu buku hewan dan luar angkasa (18 + 12 = 30). Setelah itu, operasi apa untuk mencari buku dongeng?',
        stepType: 'choose-operation',
        hint: 'Total semua buku 45, dan dua bagian pertama berjumlah 30.',
        choices: ['45 - 30', '45 + 30', '30 - 18'],
        correctChoice: '45 - 30',
        explanation:
          'Tepat sekali! Setelah dua bagian diketahui digabung menjadi 30, kita kurangkan dari total 45.',
      },
      {
        id: 3,
        prompt: 'Berapa banyak buku dongeng nusantara di rak kelas?',
        stepType: 'calculate-answer',
        hint: '45 dikurangi 30 sama dengan puluhan 4 - 3 dan satuan tetap 5.',
        choices: ['13', '15', '17', '25'],
        correctChoice: '15',
        explanation: 'Hebat! 45 - (18 + 12) = 45 - 30 = 15 buku dongeng.',
      },
    ],
    final_answer: 15,
    parent_tip:
      'Dorong anak untuk menjumlahkan dua bagian yang sudah diketahui terlebih dahulu (18 + 12 = 30) sebelum mengurangkannya dari 45.',
  },
  {
    title: 'Pita Merah dan Pita Kuning',
    category: 'comparison',
    difficulty: 'dasar',
    illustration: '🎀📏',
    story:
      'Pita merah milik Lani panjangnya 16 cm. Pita kuning milik Nisa 5 cm lebih panjang dari pita Lani. Berapa cm panjang pita kuning milik Nisa?',
    unit: 'cm',
    bars: [
      {
        id: 'pita-lani',
        rowLabel: 'Pita Lani',
        segments: [{ id: 'seg-lani', label: 'Pita merah', value: 16, isUnknown: false, color: 'pink' }],
      },
      {
        id: 'pita-nisa',
        rowLabel: 'Pita Nisa',
        segments: [{ id: 'seg-nisa', label: 'Pita kuning', value: null, isUnknown: true, color: 'lemon' }],
      },
    ],
    difference_label: 'Lebih panjang',
    difference_value: 5,
    steps: [
      {
        id: 1,
        prompt:
          'Angka 5 cm pada soal bukan panjang seluruh pita Nisa. Apa arti angka 5 cm pada model?',
        stepType: 'identify-model',
        hint: 'Perhatikan kata "lebih panjang" di antara dua batang.',
        targetSlotId: 'difference',
        choices: [
          'Selisih kelebihan panjang (5 cm)',
          'Panjang pita Lani',
          'Total kedua pita',
        ],
        correctChoice: 'Selisih kelebihan panjang (5 cm)',
        explanation:
          'Benar! Pita Nisa sama panjang dengan pita Lani (16 cm) ditambah selisih 5 cm.',
      },
      {
        id: 2,
        prompt: 'Karena pita Nisa lebih panjang 5 cm daripada 16 cm, operasi apa yang tepat?',
        stepType: 'choose-operation',
        hint: 'Lebih panjang berarti ukurannya bertambah dari 16 cm.',
        choices: ['16 + 5', '16 - 5', '16 × 5'],
        correctChoice: '16 + 5',
        explanation:
          'Tepat! Pada model perbandingan, batang yang lebih panjang didapat dengan menambah selisihnya.',
      },
      {
        id: 3,
        prompt: 'Berapa cm panjang pita kuning milik Nisa?',
        stepType: 'calculate-answer',
        hint: '16 + 4 = 20, lalu tambah 1 lagi.',
        choices: ['11', '19', '21', '22'],
        correctChoice: '21',
        explanation: 'Bagus sekali! 16 + 5 = 21 cm.',
      },
    ],
    final_answer: 21,
    parent_tip:
      'Tanyakan pada anak: "Batang siapa yang harus digambar lebih panjang?" Jawaban ini membantu anak tahu harus menambah atau mengurangi.',
  },
  {
    title: 'Panen Stroberi Kebun Nenek',
    category: 'comparison',
    difficulty: 'menengah',
    illustration: '🍓🧺',
    story:
      'Pagi ini Dafa memetik 32 stroberi. Adiknya, Kira, memetik 14 stroberi lebih sedikit dari Dafa. Berapa banyak stroberi yang dipetik Kira?',
    unit: 'stroberi',
    bars: [
      {
        id: 'stroberi-dafa',
        rowLabel: 'Dafa',
        segments: [{ id: 'seg-dafa', label: 'Petikan Dafa', value: 32, isUnknown: false, color: 'peach' }],
      },
      {
        id: 'stroberi-kira',
        rowLabel: 'Kira',
        segments: [{ id: 'seg-kira', label: 'Petikan Kira', value: null, isUnknown: true, color: 'sky' }],
      },
    ],
    difference_label: 'Lebih sedikit',
    difference_value: 14,
    steps: [
      {
        id: 1,
        prompt: 'Batang siapa yang lebih pendek dan sedang kita cari jumlahnya?',
        stepType: 'identify-model',
        hint: 'Kira memetik lebih sedikit daripada Dafa.',
        targetSlotId: 'seg-kira',
        choices: ['Petikan Kira (?)', 'Petikan Dafa (32)', 'Selisih 14 stroberi'],
        correctChoice: 'Petikan Kira (?)',
        explanation: 'Betul! Batang Kira lebih pendek 14 stroberi dibandingkan batang Dafa.',
      },
      {
        id: 2,
        prompt:
          'Untuk mencari panjang batang Kira yang 14 lebih sedikit dari 32, operasi apa yang dipakai?',
        stepType: 'choose-operation',
        hint: 'Lebih sedikit berarti berkurang dari 32.',
        choices: ['32 - 14', '32 + 14', '32 ÷ 2'],
        correctChoice: '32 - 14',
        explanation:
          'Tepat! Batang yang lebih pendek dicari dengan mengurangi batang yang lebih panjang dengan selisihnya.',
      },
      {
        id: 3,
        prompt: 'Berapa banyak stroberi yang dipetik Kira?',
        stepType: 'calculate-answer',
        hint: '32 - 10 = 22, lalu 22 - 4.',
        choices: ['16', '18', '20', '46'],
        correctChoice: '18',
        explanation: 'Hebat! 32 - 14 = 18 stroberi.',
      },
    ],
    final_answer: 18,
    parent_tip:
      'Hati-hati dengan kata "lebih sedikit"—pastikan anak membandingkan siapa yang punya lebih banyak (Dafa) dan siapa yang lebih sedikit (Kira) sebelum memilih operasi.',
  },
  {
    title: 'Selisih Skor Lompat Tali',
    category: 'comparison',
    difficulty: 'menengah',
    illustration: '🪢🏆',
    story:
      'Dalam lomba olahraga, Tim Elang mendapat 48 poin dan Tim Merpati mendapat 29 poin. Berapa poin selisih skor antara Tim Elang dan Tim Merpati?',
    unit: 'poin',
    bars: [
      {
        id: 'tim-elang',
        rowLabel: 'Tim Elang',
        segments: [{ id: 'seg-elang', label: 'Skor Elang', value: 48, isUnknown: false, color: 'sky' }],
      },
      {
        id: 'tim-merpati',
        rowLabel: 'Tim Merpati',
        segments: [{ id: 'seg-merpati', label: 'Skor Merpati', value: 29, isUnknown: false, color: 'mint' }],
      },
    ],
    difference_label: 'Selisih skor',
    difference_value: null,
    steps: [
      {
        id: 1,
        prompt: 'Kedua skor tim sudah diketahui. Bagian mana yang menjadi pertanyaan pada model?',
        stepType: 'identify-model',
        hint: 'Perhatikan jarak kelebihan panjang batang Tim Elang dibanding Tim Merpati.',
        targetSlotId: 'difference',
        choices: [
          'Selisih panjang kedua batang (?)',
          'Skor Tim Elang (48)',
          'Skor Tim Merpati (29)',
        ],
        correctChoice: 'Selisih panjang kedua batang (?)',
        explanation: 'Benar! Selisih adalah bagian lebihnya batang 48 dibandingkan batang 29.',
      },
      {
        id: 2,
        prompt: 'Bagaimana cara menghitung selisih antara 48 dan 29?',
        stepType: 'choose-operation',
        hint: 'Potong bagian yang sama panjang (29) dari batang 48.',
        choices: ['48 - 29', '48 + 29', '48 × 2'],
        correctChoice: '48 - 29',
        explanation:
          'Tepat! Selisih dua bilangan selalu dicari dengan mengurangkan bilangan yang lebih besar dengan yang lebih kecil.',
      },
      {
        id: 3,
        prompt: 'Berapa poin selisih skor kedua tim?',
        stepType: 'calculate-answer',
        hint: '48 - 30 = 18, karena dikurangi 29 (kurang 1), tambahkan 1 menjadi...',
        choices: ['17', '19', '21', '77'],
        correctChoice: '19',
        explanation: 'Mantap! 48 - 29 = 19 poin selisihnya.',
      },
    ],
    final_answer: 19,
    parent_tip:
      'Jelaskan bahwa "selisih" berarti beda panjang di antara dua batang sejajar, bukan gabungan keduanya.',
  },
  {
    title: 'Kantong Kue Cokelat',
    category: 'equal-parts',
    difficulty: 'dasar',
    illustration: '🍪🛍️',
    story:
      'Ibu menyiapkan 4 kantong kue cokelat untuk piknik. Setiap kantong berisi 6 kue yang sama banyak. Berapa jumlah seluruh kue cokelat Ibu?',
    unit: 'kue',
    bars: [
      {
        id: 'kue-piknik',
        rowLabel: 'Kue Ibu',
        segments: [
          { id: 'seg-k1', label: 'Kantong 1', value: 6, isUnknown: false, color: 'peach' },
          { id: 'seg-k2', label: 'Kantong 2', value: 6, isUnknown: false, color: 'lemon' },
          { id: 'seg-k3', label: 'Kantong 3', value: 6, isUnknown: false, color: 'peach' },
          { id: 'seg-k4', label: 'Kantong 4', value: 6, isUnknown: false, color: 'lemon' },
        ],
        totalLabel: 'Semua kue',
        totalValue: null,
        totalIsUnknown: true,
      },
    ],
    difference_label: null,
    difference_value: null,
    steps: [
      {
        id: 1,
        prompt: 'Ada 4 kotak sama besar yang masing-masing bernilai 6. Apa yang belum kita ketahui?',
        stepType: 'identify-model',
        hint: 'Keempat kantong perlu digabung untuk mencari seluruh kue.',
        targetSlotId: 'kue-piknik:total',
        choices: ['Total seluruh kue (?)', 'Isi 1 kantong kue', 'Jumlah kantong'],
        correctChoice: 'Total seluruh kue (?)',
        explanation:
          'Betul! Keempat bagian sama besar ini akan digabung menjadi total seluruh kue.',
      },
      {
        id: 2,
        prompt:
          'Ada 4 bagian yang sama besar dan setiap bagian berisi 6. Operasi apa yang paling cepat?',
        stepType: 'choose-operation',
        hint: 'Penjumlahan berulang 6 + 6 + 6 + 6 sama artinya dengan perkalian.',
        choices: ['4 × 6', '6 + 4', '6 - 4'],
        correctChoice: '4 × 6',
        explanation:
          'Hebat! Bagian sama berulang dimodelkan dengan perkalian banyak bagian dikali isi tiap bagian.',
      },
      {
        id: 3,
        prompt: 'Berapa jumlah seluruh kue cokelat Ibu?',
        stepType: 'calculate-answer',
        hint: '6 + 6 = 12, lalu 12 + 12 = ...',
        choices: ['10', '20', '24', '28'],
        correctChoice: '24',
        explanation: 'Luar biasa! 4 × 6 = 24 kue cokelat.',
      },
    ],
    final_answer: 24,
    parent_tip:
      'Jika anak belum lancar perkalian, biarkan ia menjumlahkan kotak demi kotak (6 + 6 + 6 + 6) sambil melihat 4 kotak yang sama panjang.',
  },
  {
    title: 'Menara Balok Kakak',
    category: 'equal-parts',
    difficulty: 'menengah',
    illustration: '🧱🏰',
    story:
      'Kakak menata 5 baris mainan balok di lantai, setiap baris berisi 4 balok. Selain itu, ada 8 balok lagi di atas menara kecil. Berapa jumlah seluruh balok Kakak?',
    unit: 'balok',
    bars: [
      {
        id: 'balok-kakak',
        rowLabel: 'Balok Kakak',
        segments: [
          {
            id: 'seg-baris',
            label: '5 baris (@ 4)',
            value: 20,
            isUnknown: false,
            color: 'sky',
            units: 5,
          },
          { id: 'seg-menara', label: 'Menara kecil', value: 8, isUnknown: false, color: 'peach' },
        ],
        totalLabel: 'Semua balok',
        totalValue: null,
        totalIsUnknown: true,
      },
    ],
    difference_label: null,
    difference_value: null,
    steps: [
      {
        id: 1,
        prompt:
          'Bagian pertama terdiri dari 5 baris sama banyak, masing-masing 4 balok. Berapa nilai seluruh bagian pertama itu?',
        stepType: 'identify-model',
        hint: 'Hitung 5 × 4 untuk mengisi blok 5 baris.',
        targetSlotId: 'seg-baris',
        choices: ['20 balok (5 × 4)', '9 balok (5 + 4)', '16 balok (4 × 4)'],
        correctChoice: '20 balok (5 × 4)',
        explanation: 'Tepat! Lima unit sama besar masing-masing 4 balok berjumlah 20 balok.',
      },
      {
        id: 2,
        prompt:
          'Sekarang kita punya 20 balok di bagian baris dan 8 balok di menara kecil. Operasi apa untuk total semua balok?',
        stepType: 'choose-operation',
        hint: 'Gabungkan dua bagian batang menjadi satu keseluruhan.',
        choices: ['20 + 8', '20 - 8', '20 ÷ 4'],
        correctChoice: '20 + 8',
        explanation: 'Benar! Total seluruh balok adalah gabungan 20 balok dan 8 balok.',
      },
      {
        id: 3,
        prompt: 'Berapa jumlah seluruh balok Kakak?',
        stepType: 'calculate-answer',
        hint: 'Tambahkan 20 dengan 8.',
        choices: ['17', '24', '28', '32'],
        correctChoice: '28',
        explanation: 'Mantap! (5 × 4) + 8 = 20 + 8 = 28 balok.',
      },
    ],
    final_answer: 28,
    parent_tip:
      'Tunjukkan 5 kotak kecil di dalam batang biru: setiap kotak bernilai 4 sehingga seluruh batang biru bernilai 20, baru ditambah 8.',
  },
  {
    title: 'Rak Kereta Mainan',
    category: 'two-step',
    difficulty: 'tantangan',
    illustration: '🚂🎟️',
    story:
      'Toko mainan mempunyai 25 gerbong kereta di rak atas. Rak bawah mempunyai 10 gerbong lebih banyak daripada rak atas. Berapa jumlah seluruh gerbong kereta di kedua rak itu?',
    unit: 'gerbong',
    bars: [
      {
        id: 'rak-atas',
        rowLabel: 'Rak Atas',
        segments: [{ id: 'seg-atas', label: 'Gerbong atas', value: 25, isUnknown: false, color: 'sky' }],
        totalLabel: 'Total atas',
        totalValue: 25,
        totalIsUnknown: false,
      },
      {
        id: 'rak-bawah',
        rowLabel: 'Rak Bawah',
        segments: [
          { id: 'seg-bawah-sama', label: 'Sama rak atas', value: 25, isUnknown: false, color: 'sky' },
          { id: 'seg-bawah-lebih', label: 'Lebih banyak', value: 10, isUnknown: false, color: 'lemon' },
        ],
        totalLabel: 'Total bawah',
        totalValue: null,
        totalIsUnknown: true,
      },
    ],
    difference_label: 'Lebih banyak di rak bawah',
    difference_value: 10,
    steps: [
      {
        id: 1,
        prompt:
          'Langkah 1: Sebelum menjumlahkan kedua rak, nilai apa yang harus kita cari dulu pada baris kedua?',
        stepType: 'identify-model',
        hint: 'Rak atas sudah jelas 25, sedangkan rak bawah terdiri dari 25 dan 10.',
        targetSlotId: 'rak-bawah:total',
        choices: [
          'Jumlah gerbong Rak Bawah (25 + 10 = 35)',
          'Gerbong yang terjual',
          'Selisih rak atas saja',
        ],
        correctChoice: 'Jumlah gerbong Rak Bawah (25 + 10 = 35)',
        explanation: 'Betul! Rak bawah berjumlah 25 + 10 = 35 gerbong.',
      },
      {
        id: 2,
        prompt:
          'Langkah 2: Rak atas = 25 dan rak bawah = 35. Operasi apa untuk mencari jumlah KEDUA rak?',
        stepType: 'choose-operation',
        hint: 'Soal menanyakan jumlah seluruh gerbong di kedua rak.',
        choices: ['25 + 35', '35 - 25', '25 + 10'],
        correctChoice: '25 + 35',
        explanation: 'Tepat! Kita gabungkan jumlah gerbong rak atas (25) dan rak bawah (35).',
      },
      {
        id: 3,
        prompt: 'Berapa jumlah seluruh gerbong kereta di kedua rak itu?',
        stepType: 'calculate-answer',
        hint: '20 + 30 = 50, lalu 5 + 5 = 10, gabungkan keduanya.',
        choices: ['50', '55', '60', '65'],
        correctChoice: '60',
        explanation: 'Luar biasa! 25 + 35 = 60 gerbong seluruhnya.',
      },
    ],
    final_answer: 60,
    parent_tip:
      'Pada soal dua langkah, banyak anak berhenti di 35. Ingatkan anak untuk membaca lagi kalimat pertanyaan: "di kedua rak itu".',
  },
  {
    title: 'Bekal Apel Kelas',
    category: 'two-step',
    difficulty: 'tantangan',
    illustration: '🍎🧺',
    story:
      'Ibu guru membawa 3 keranjang apel, setiap keranjang berisi 12 apel. Di kelas, sebanyak 16 apel langsung dibagikan kepada murid. Berapa apel yang masih tersisa?',
    unit: 'apel',
    bars: [
      {
        id: 'semua-apel',
        rowLabel: 'Apel Awal',
        segments: [
          {
            id: 'seg-keranjang',
            label: '3 keranjang (@ 12)',
            value: 36,
            isUnknown: false,
            color: 'mint',
            units: 3,
          },
        ],
        totalLabel: 'Total awal',
        totalValue: 36,
        totalIsUnknown: false,
      },
      {
        id: 'apel-pakai',
        rowLabel: 'Setelah Dibagi',
        segments: [
          { id: 'seg-dibagikan', label: 'Dibagikan', value: 16, isUnknown: false, color: 'peach' },
          { id: 'seg-tersisa', label: 'Tersisa', value: null, isUnknown: true, color: 'lemon' },
        ],
        totalLabel: 'Total awal',
        totalValue: 36,
        totalIsUnknown: false,
      },
    ],
    difference_label: null,
    difference_value: null,
    steps: [
      {
        id: 1,
        prompt:
          'Langkah 1: Ada 3 keranjang yang masing-masing berisi 12 apel. Berapa total apel mula-mula?',
        stepType: 'identify-model',
        hint: 'Hitung 12 + 12 + 12 (atau 3 × 12) untuk mengetahui panjang batang awal.',
        targetSlotId: 'seg-keranjang',
        choices: ['36 apel', '15 apel', '24 apel', '48 apel'],
        correctChoice: '36 apel',
        explanation: 'Hebat! Tiga keranjang berisi 12 apel berjumlah 36 apel mula-mula.',
      },
      {
        id: 2,
        prompt:
          'Langkah 2: Dari 36 apel, sebanyak 16 apel sudah dibagikan. Bagian mana yang menjadi jawaban akhir?',
        stepType: 'identify-model',
        hint: 'Lihat bagian bertanda tanya (?) di baris kedua.',
        targetSlotId: 'seg-tersisa',
        choices: ['Apel yang tersisa (?)', 'Apel yang dibagikan (16)', 'Semua keranjang (36)'],
        correctChoice: 'Apel yang tersisa (?)',
        explanation: 'Benar! Total 36 terbagi menjadi 16 yang dibagikan dan sisa yang kita cari.',
      },
      {
        id: 3,
        prompt: 'Operasi apa yang tepat untuk mencari sisa apel?',
        stepType: 'choose-operation',
        hint: 'Total apel 36 dikurangi bagian yang sudah dibagikan (16).',
        choices: ['36 - 16', '36 + 16', '16 - 12'],
        correctChoice: '36 - 16',
        explanation: 'Tepat! Sisa didapat dengan mengurangi total awal dengan yang dibagikan.',
      },
      {
        id: 4,
        prompt: 'Jadi, berapa apel yang masih tersisa?',
        stepType: 'calculate-answer',
        hint: 'Kurangkan satuannya: 6 - 6 = 0, lalu puluhannya: 30 - 10.',
        choices: ['18', '20', '22', '24'],
        correctChoice: '20',
        explanation: 'Brilian! (3 × 12) - 16 = 36 - 16 = 20 apel tersisa.',
      },
    ],
    final_answer: 20,
    parent_tip:
      'Minta anak memecah soal menjadi dua pertanyaan kecil: "Berapa semua apel awalnya?" baru "Kalau 16 dibagikan, sisa berapa?".',
  },
];

const SAKAMOTO_SEEDS = [
  {
    title: 'Koleksi Stiker Dina & Raka',
    category: 'sum-difference',
    difficulty: 'dasar',
    illustration: '⭐📓✨',
    story:
      'Dina memiliki 12 stiker. Raka memiliki 5 stiker lebih banyak dari Dina. Berapa banyak stiker yang dimiliki Raka?',
    unit: 'stiker',
    grasp_facts: [
      'Dina punya 12 stiker.',
      'Raka punya 5 stiker lebih banyak dari Dina.',
      'Yang dicari adalah jumlah stiker Raka.',
    ],
    diagram: {
      nodes: [
        { id: 'dina', label: 'Dina', value: 12, isUnknown: false, color: 'sky' },
        { id: 'raka', label: 'Raka', value: null, isUnknown: true, color: 'mint' },
      ],
      relations: [
        {
          id: 'rel-1',
          fromId: 'dina',
          toId: 'raka',
          operator: '+',
          label: 'lebih banyak',
          value: 5,
          isUnknown: false,
        },
      ],
    },
    steps: [
      {
        id: 1,
        stepType: 'grasp',
        prompt: 'Siapa yang memiliki stiker lebih banyak?',
        hint: 'Baca kalimat kedua: "Raka memiliki 5 stiker lebih banyak dari Dina."',
        choices: ['Dina', 'Raka', 'Sama banyak'],
        correctChoice: 'Raka',
        explanation: 'Betul! Raka punya 5 stiker lebih banyak dari Dina.',
      },
      {
        id: 2,
        stepType: 'diagram',
        prompt: 'Panah dari Dina ke Raka menunjukkan hubungan apa?',
        hint: 'Raka lebih banyak, jadi nilai Dina bergerak bertambah.',
        targetSlotId: 'raka',
        choices: ['Dina + 5 = Raka', 'Dina − 5 = Raka', 'Dina × 5 = Raka'],
        correctChoice: 'Dina + 5 = Raka',
        explanation: 'Tepat! Dari 12 lalu ditambah 5 akan menghasilkan stiker Raka.',
      },
      {
        id: 3,
        stepType: 'compute',
        prompt: 'Hitung jumlah stiker Raka (12 + 5) = ?',
        hint: 'Mulai dari 12, lalu hitung maju 5 langkah.',
        choices: ['15', '17', '19', '7'],
        correctChoice: '17',
        explanation: 'Hebat! 12 + 5 = 17 stiker.',
      },
    ],
    final_answer: 17,
    parent_tip:
      'Ajak anak menggambar dua lingkaran (Dina dan Raka), lalu tarik panah "+5" dari Dina ke Raka sebelum mulai menghitung.',
  },
  {
    title: 'Perjalanan Bus Sekolah',
    category: 'part-whole',
    difficulty: 'dasar',
    illustration: '🚌👧👦',
    story:
      'Di dalam bus ada 15 murid. Di halte taman, 7 murid turun dari bus. Berapa murid yang masih ada di dalam bus sekarang?',
    unit: 'murid',
    grasp_facts: [
      'Mulai dari 15 murid di bus.',
      'Ada 7 murid yang turun (berkurang).',
      'Yang dicari adalah sisa murid di bus.',
    ],
    diagram: {
      nodes: [
        { id: 'awal', label: 'Awal', value: 15, isUnknown: false, color: 'sky' },
        { id: 'akhir', label: 'Sisa', value: null, isUnknown: true, color: 'mint' },
      ],
      relations: [
        {
          id: 'rel-turun',
          fromId: 'awal',
          toId: 'akhir',
          operator: '-',
          label: 'turun',
          value: 7,
          isUnknown: false,
        },
      ],
    },
    steps: [
      {
        id: 1,
        stepType: 'grasp',
        prompt: 'Saat 7 murid turun, jumlah murid di bus menjadi lebih sedikit atau lebih banyak?',
        hint: 'Turun berarti meninggalkan bus.',
        choices: ['Lebih sedikit', 'Lebih banyak', 'Tetap sama'],
        correctChoice: 'Lebih sedikit',
        explanation: 'Benar! Karena berkurang, panah menunjukkan tanda kurang (−).',
      },
      {
        id: 2,
        stepType: 'diagram',
        prompt: 'Persamaan yang cocok dengan panah Awal → Sisa adalah?',
        hint: 'Awal 15 lalu panah − 7 menuju Sisa.',
        targetSlotId: 'akhir',
        choices: ['15 − 7 = Sisa', '15 + 7 = Sisa', '7 − 15 = Sisa'],
        correctChoice: '15 − 7 = Sisa',
        explanation: 'Sip! Hubungan garisnya adalah 15 − 7.',
      },
      {
        id: 3,
        stepType: 'compute',
        prompt: 'Berapa sisa murid di dalam bus?',
        hint: 'Hitung mundur 7 langkah dari 15.',
        choices: ['7', '8', '9', '10'],
        correctChoice: '8',
        explanation: 'Hebat! 15 − 7 = 8 murid.',
      },
    ],
    final_answer: 8,
    parent_tip:
      'Gunakan panah alur cerita "Awal → Kejadian → Akhir" untuk membantu anak membaca soal perubahan dengan tenang.',
  },
  {
    title: 'Kebun Wortel Kelinci',
    category: 'comparison-ratio',
    difficulty: 'dasar',
    illustration: '🐰🥕🌿',
    story:
      'Kelinci Putih memiliki 6 wortel. Kelinci Cokelat memiliki 3 kali lipat wortel Kelinci Putih. Berapa wortel Kelinci Cokelat?',
    unit: 'wortel',
    grasp_facts: [
      'Kelinci Putih punya 6 wortel (1 bagian).',
      'Kelinci Cokelat punya 3 kali lipat (3 bagian).',
      'Yang dicari adalah wortel Kelinci Cokelat.',
    ],
    diagram: {
      nodes: [
        { id: 'putih', label: 'Putih (1×)', value: 6, isUnknown: false, color: 'sky' },
        { id: 'cokelat', label: 'Cokelat (3×)', value: null, isUnknown: true, color: 'peach' },
      ],
      relations: [
        {
          id: 'rel-kali',
          fromId: 'putih',
          toId: 'cokelat',
          operator: '×',
          label: '3 kali lipat',
          value: 3,
          isUnknown: false,
        },
      ],
    },
    steps: [
      {
        id: 1,
        stepType: 'grasp',
        prompt: 'Berapa banyak bagian yang dimiliki Kelinci Cokelat?',
        hint: 'Lihat frasa "3 kali lipat".',
        choices: ['2 bagian', '3 bagian', '6 bagian'],
        correctChoice: '3 bagian',
        explanation: 'Benar! Kelinci Cokelat punya 3 bagian dari 6 wortel.',
      },
      {
        id: 2,
        stepType: 'diagram',
        prompt: 'Panah dari Putih ke Cokelat menunjukkan operasi apa?',
        hint: 'Kelipatan digambarkan dengan tanda kali.',
        targetSlotId: 'cokelat',
        choices: ['6 × 3', '6 + 3', '6 ÷ 3'],
        correctChoice: '6 × 3',
        explanation: 'Tepat! Dari 1 bagian ke 3 bagian artinya dikalikan 3.',
      },
      {
        id: 3,
        stepType: 'compute',
        prompt: 'Berapa wortel Kelinci Cokelat?',
        hint: 'Hitung 6 + 6 + 6.',
        choices: ['9', '12', '18', '24'],
        correctChoice: '18',
        explanation: 'Mantap! 6 × 3 = 18 wortel.',
      },
    ],
    final_answer: 18,
    parent_tip:
      'Bantu anak mengerti "3 kali lipat" sebagai 3 lompatan panah sama besar (6 → 12 → 18).',
  },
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

    let barModelsInserted = 0;
    for (const problem of BAR_MODEL_SEEDS) {
      const existing = await sql`
        select id from public.bar_model_problems
        where lower(title) = lower(${problem.title})
        limit 1
      `;
      if (existing.length > 0) continue;

      await sql`
        insert into public.bar_model_problems (
          title,
          category,
          difficulty,
          illustration,
          story,
          unit,
          bars,
          difference_label,
          difference_value,
          steps,
          final_answer,
          parent_tip,
          is_active
        )
        values (
          ${problem.title},
          ${problem.category},
          ${problem.difficulty},
          ${problem.illustration},
          ${problem.story},
          ${problem.unit},
          ${sql.json(problem.bars)},
          ${problem.difference_label},
          ${problem.difference_value},
          ${sql.json(problem.steps)},
          ${problem.final_answer},
          ${problem.parent_tip},
          true
        )
      `;
      barModelsInserted += 1;
    }

    console.log(
      `Seed complete! Inserted ${barModelsInserted} bar_model_problems.`
    );

    let sakamotoInserted = 0;
    for (const problem of SAKAMOTO_SEEDS) {
      const existing = await sql`
        select id from public.sakamoto_problems
        where lower(title) = lower(${problem.title})
        limit 1
      `;
      if (existing.length > 0) continue;

      await sql`
        insert into public.sakamoto_problems (
          title,
          category,
          difficulty,
          illustration,
          story,
          unit,
          grasp_facts,
          diagram,
          steps,
          final_answer,
          parent_tip,
          is_active
        )
        values (
          ${problem.title},
          ${problem.category},
          ${problem.difficulty},
          ${problem.illustration},
          ${problem.story},
          ${problem.unit},
          ${sql.json(problem.grasp_facts)},
          ${sql.json(problem.diagram)},
          ${sql.json(problem.steps)},
          ${problem.final_answer},
          ${problem.parent_tip},
          true
        )
      `;
      sakamotoInserted += 1;
    }

    console.log(
      `Seed complete! Inserted ${sakamotoInserted} sakamoto_problems.`
    );
  } finally {
    await sql.end();
  }
}

run().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
