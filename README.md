# MainFokus

Aplikasi web belajar interaktif yang tenang, ceria, dan offline-friendly (PWA) untuk kategori **Anak** dan **Toddler** — alternatif sehat dari menonton video pasif.

## Fitur Utama

- **Beranda Orang Tua (`/`):** Pilih **Batas Main** (`Tanpa Timer`, `10`, `15`, `20 Mnt`), atur suara, buka **Menu Orang Tua** (termasuk **Reset Koleksi Stiker & Bintang**), lalu pilih ruang bermain **Anak** atau **Toddler**.
- **Ruang Anak (`/kakak`):**
  - **Bintang Emas & Laci Koleksi Stiker** (`localStorage`).
  - **Space Math (`/kakak/math`):** Level `1–10` / `1–20`, mendukung **Solo** & **VS Split-Screen**.
  - **Cari yang Berbeda (`/kakak/odd-one-out`):** Grid `3×3` / `4×4`, mendukung **Solo** & **VS Split-Screen**.
  - **Kartu Kembar (`/kakak/memory`):** `6`/`8`/`12` kartu, Mode Gambar & Mode Cerdas, mendukung **Solo** & **VS Giliran (Turn-Based)**.
  - **Flashcard Cerita (`/kakak/story`):** Kartu 3D Flip dengan 3 pertanyaan pemahaman & accordion *"Cek Jawaban"*.
- **Ruang Toddler (`/adik`):** *Zero failure state*, target sentuh ≥ `100px × 100px`:
  - **Kartu Hewan & Benda (`/adik/flashcards`):** Filter kategori, swipe & panah besar, bunyi/TTS `id-ID`.
  - **Gelembung Ajaib (`/adik/bubbles`):** Gelembung pastel melayang dengan sparkle & nada pentatonik.
  - **Cilukba! (`/adik/peekaboo`):** 4 tempat sembunyi grid 2×2 (semak, kado, awan, pintu) dengan hewan dinamis dari DB/fallback + suara *"Cilukba!"*.
  - **Beri Makan Hewan (`/adik/feed`):** Tap makanan besar untuk menyuapi hewan lucu dengan animasi melengkung, reaksi ekstra untuk makanan favorit, & SFX kunyah lembut.
- **Portal Admin AI (`/admin-login` → `/admin`):**
  - Berbagi database Postgres dengan `personal-growth-hub` (reuse `public.users`, `public.sessions`, dan `public.admin_login_attempts`).
  - Login `super_admin` (`scrypt`) + rate-limit + **Cloudflare Turnstile CAPTCHA**.
  - **AI Generator berbasis kategori** (Gemini fallback model chain) — tanpa form CRUD manual, cukup toggle aktif/nonaktif & hapus.
- **PWA Offline:** `manifest.ts`, `public/sw.js`, indikator offline, dan halaman `/offline`.

## Menjalankan di Lokal

```bash
npm install
npm run dev
```

Buka `http://localhost:3000` (atau port yang tersedia). Mode bermain langsung berfungsi penuh menggunakan seed statis walau `DATABASE_URL` belum diisi.

## Environment Variables (`.env.local` / Vercel)

Salin `.env.example` menjadi `.env.local`:

| Variabel | Keterangan |
|---|---|
| `DATABASE_URL` | URI Postgres bersama dengan `personal-growth-hub` (opsional untuk mode anak, wajib untuk `/admin`). |
| `SESSION_TTL_DAYS` | Masa berlaku cookie sesi admin `mainfokus_session` (default `30`). |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | Site key Cloudflare Turnstile untuk `/admin-login`. |
| `TURNSTILE_SECRET_KEY` | Secret key Cloudflare Turnstile (server-only). |
| `DEEPSEEK_API_KEY` | API key DeepSeek untuk generator AI di `/admin` (cukup API key saja). |
| `DEEPSEEK_MODEL` | Model DeepSeek (default `deepseek-chat`). |
| `DEEPSEEK_BASE_URL` | Base URL DeepSeek API (default `https://api.deepseek.com`). |
| `AI_PRIMARY_PROVIDER` | Provider AI utama: `deepseek` atau `gemini` (default otomatis `deepseek` bila key tersedia). |
| `GEMINI_API_KEY` | API key Google AI Studio untuk generator AI di `/admin`. |
| `GEMINI_MODEL` | Model Gemini utama (default `gemini-4-carbon`). |
| `GEMINI_FALLBACK_MODELS` | Daftar model fallback (dipisah koma). |

## Setup Database Bersama (`personal-growth-hub`)

Jalankan skema & seed idempotent (tidak bentrok dengan 8 tabel existing di `personal-growth-hub`):

```bash
npm run seed
```

Script ini akan menjalankan `db/schema.sql` (`public.story_cards` & `public.toddler_cards` lengkap dengan RLS) lalu mengisi seed cerita (termasuk *"Miko & Tanaman Tomat"*) dan kartu toddler.

## Verifikasi

```bash
npm run test
npm run typecheck
npm run lint
npm run build
```
