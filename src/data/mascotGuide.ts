export interface MascotTip {
  title: string;
  body: string;
  badge?: string;
}

export const HOME_GUIDE_TIPS: MascotTip[] = [
  {
    title: 'Ruang Kakak (Anak)',
    body: 'Berisi 6 permainan: Berhitung, Cari yang Berbeda, Kartu Kembar, Flashcard Cerita, Singapore Math, dan Sakamoto Math untuk melatih logika, fokus, serta membaca.',
    badge: '6 Game',
  },
  {
    title: 'Ruang Adik (Toddler)',
    body: 'Berisi 4 aktivitas sentuh & suara yang tenang tanpa status kalah: Kartu Hewan & Benda, Gelembung Ajaib, Cilukba!, dan Beri Makan Hewan.',
    badge: 'Tanpa Salah',
  },
  {
    title: 'Batas Main (Timer)',
    body: 'Pilih durasi 10, 15, atau 20 menit di bawah layar. Saat waktu habis, layar istirahat mata otomatis muncul dengan lembut.',
    badge: 'Kontrol Ortu',
  },
  {
    title: 'Detail Bintang ⭐',
    body: 'Ketuk pill bintang di header untuk membuka tab Soal & Bahasan yang sudah selesai dikerjakan beserta Koleksi Stiker.',
    badge: 'Riwayat',
  },
  {
    title: 'Menu Orang Tua (Ortu)',
    body: 'Gunakan tombol Ortu (tahan 3 detik atau jawab hitung) untuk mengatur ulang timer istirahat atau kembali ke beranda.',
    badge: 'Aman',
  },
  {
    title: 'Reset Bintang & Progres',
    body: 'Di dalam Laci Bintang atau Menu Ortu, orang tua bisa mereset bintang, stiker, riwayat soal, dan tanda selesai kembali ke 0.',
    badge: 'Khusus Ortu',
  },
  {
    title: 'Aturan Bintang',
    body: 'Space Math +1 ⭐/ronde, Cerita +1 ⭐/cerita baru, Singapore & Sakamoto Math +2 ⭐/soal baru, sedangkan Cari yang Berbeda & Kartu Kembar +0.1 ⭐ (10× = 1 ⭐).',
    badge: 'Reward',
  },
];

export const KAKAK_GUIDE_TIPS: MascotTip[] = [
  {
    title: 'Space Math 🚀',
    body: 'Latihan tambah & kurang cepat (1–10 atau 1–20) dalam 5 soal. Melatih kelincahan berhitung dasar secara menyenangkan.',
    badge: '+1 ⭐ / ronde',
  },
  {
    title: 'Cari yang Berbeda 🔍',
    body: 'Temukan 1 gambar unik di antara grid 3×3 atau 4×4 sebelum waktu habis. Melatih ketelitian & fokus pengamatan mata.',
    badge: '+0.1 ⭐ / soal',
  },
  {
    title: 'Kartu Kembar 🃏',
    body: 'Buka dan cocokkan pasangan gambar (Mode Gambar) atau soal & jawaban (Mode Cerdas). Melatih daya ingat dan konsentrasi.',
    badge: '+0.1 ⭐ / papan',
  },
  {
    title: 'Flashcard Cerita 📖',
    body: 'Baca cerita pendek lalu balik kartu 3D untuk menjawab 3 pertanyaan pemahaman. Melatih membaca & berpikir sebab-akibat.',
    badge: '+1 ⭐ / cerita baru',
  },
  {
    title: 'Singapore Math 🧱',
    body: 'Memecahkan soal cerita langkah demi langkah memakai diagram balok (Bar Model). Lengkap dengan tombol Panduan Orang Tua.',
    badge: '+2 ⭐ / soal baru',
  },
  {
    title: 'Sakamoto Math 🧭',
    body: 'Memecahkan soal cerita dengan 3 langkah Sakamoto: pahami fakta, gambar panah relasi, lalu hitung jawaban akhir.',
    badge: '+2 ⭐ / soal baru',
  },
  {
    title: 'Mode VS (2 Pemain)',
    body: 'Space Math, Cari yang Berbeda, dan Kartu Kembar bisa dimainkan berdua! Di HP portrait, gunakan tombol Putar 180° untuk main berhadapan.',
    badge: 'Solo & VS',
  },
  {
    title: 'Koleksi Stiker & Riwayat',
    body: 'Kumpulkan bintang untuk membuka 8 stiker keren! Ketuk bintang di header untuk melihat soal & bahasan yang sudah selesai.',
    badge: '8 Stiker',
  },
];

export const ADIK_GUIDE_TIPS: MascotTip[] = [
  {
    title: 'Kartu Hewan & Benda 🐱',
    body: 'Kartu besar bergambar hewan, buah, dan kendaraan. Ketuk untuk mendengar suara alami Bahasa Indonesia & geser kiri/kanan.',
    badge: 'Kosakata',
  },
  {
    title: 'Gelembung Ajaib 🫧',
    body: 'Ketuk gelembung warna-warni yang mengambang untuk memecahkannya dengan nada pentatonik lembut. Melatih koordinasi mata & jari.',
    badge: 'Motorik',
  },
  {
    title: 'Cilukba! 🎁',
    body: 'Ketuk semak, kado, awan, atau pintu untuk menemukan teman hewan lucu yang bersembunyi sambil mendengar sapaan Cilukba.',
    badge: 'Sebab-Akibat',
  },
  {
    title: 'Beri Makan Hewan 🥕',
    body: 'Pilih makanan untuk menyuapi hewan lucu sampai kenyang. Ada reaksi spesial saat diberi makanan favoritnya!',
    badge: 'Interaktif',
  },
  {
    title: 'Tenang Tanpa Salah 💛',
    body: 'Semua permainan Ruang Adik dirancang tanpa timer, tanpa nilai salah, dan pas 1 layar agar nyaman untuk si kecil.',
    badge: 'Bebas Stres',
  },
];

export const BAR_MODEL_GUIDE_TIPS: MascotTip[] = [
  {
    title: 'Apa itu Bar Model?',
    body: 'Metode menggambar soal cerita menjadi balok persegi panjang agar anak melihat hubungan angka secara visual, bukan menebak.',
    badge: 'Visual',
  },
  {
    title: 'Langkah Bertahap',
    body: 'Kerjakan berurutan: kenali bagian yang dicari (?), pilih operasi (+, −, ×, ÷), lalu hitung jawaban akhirnya.',
    badge: '3–4 Langkah',
  },
  {
    title: 'Panduan Orang Tua',
    body: 'Klik tombol Panduan Orang Tua kapan saja untuk melihat contoh 4 pola utama, tips khusus soal ini, dan pertanyaan pemantik.',
    badge: 'Pendamping',
  },
  {
    title: 'Aturan Bintang',
    body: 'Setiap soal baru yang tuntas memberi +2 ⭐ (diklaim 1× per soal). Mengulang soal tetap bisa dilakukan sebagai latihan.',
    badge: '+2 ⭐ / soal baru',
  },
];

export const SAKAMOTO_GUIDE_TIPS: MascotTip[] = [
  {
    title: 'Apa itu Metode Sakamoto?',
    body: 'Metode belajar soal cerita lewat 3 langkah rapi: pahami fakta kunci, lihat diagram panah relasi, lalu hitung jawaban akhir.',
    badge: '3 Langkah',
  },
  {
    title: 'Tanda Panah Relasi',
    body: 'Setiap panah menunjukkan hubungan antar angka (+, −, ×, selisih, atau total). Kalau nilai awal kosong, balik arah panahnya!',
    badge: 'Logika',
  },
  {
    title: 'Panduan Orang Tua',
    body: 'Ketuk tombol Panduan Orang Tua untuk tips khusus mendampingi anak mengerjakan soal yang sedang aktif.',
    badge: 'Pendamping',
  },
  {
    title: 'Aturan Bintang',
    body: 'Setiap soal Sakamoto baru yang selesai memberi +2 ⭐ (1× klaim per soal). Mengulang soal tetap seru untuk latihan!',
    badge: '+2 ⭐ / soal baru',
  },
];
