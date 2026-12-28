#!/usr/bin/env zsh
set -euo pipefail

# Generate warm, expressive Indonesian Toddler voiceovers using gemini-api CLI
# (same pipeline as parenting-video: gemini-3.8-flash-tts + ffmpeg polish)
#
# Usage:
#   zsh scripts/generate_toddler_audio.sh
#
# Optional env overrides:
#   VOICE=Sulafat  (Sulafat=warm, Aoede=breezy, Puck=upbeat, Kore=firm)
#   MODEL=gemini-3.8-flash-tts
#   ONLY_MISSING=1 (skip already-generated .mp3 files)

if ! command -v gemini-api >/dev/null 2>&1; then
  echo "Error: gemini-api CLI belum terpasang."
  exit 1
fi
if ! command -v ffmpeg >/dev/null 2>&1; then
  echo "Error: ffmpeg belum terpasang."
  exit 1
fi

MODEL="${MODEL:-gemini-3.8-flash-lite-tts}"
FALLBACK_MODEL="${FALLBACK_MODEL:-gemini-3.8-flash-tts}"
VOICE="${VOICE:-Sulafat}"
ONLY_MISSING="${ONLY_MISSING:-1}"
PACE_SECONDS="${PACE_SECONDS:-2}"
STYLE="warm, gentle, playful, cheerful Indonesian storyteller talking to a toddler, clear articulation"

TMP_DIR="/tmp/mainfokus_tts_wav"
mkdir -p "$TMP_DIR" public/audio/cards public/audio/peekaboo public/audio/feed

generate_clip() {
  local out_mp3="$1"
  local text="$2"
  local style_override="${3:-$STYLE}"

  if [[ "$ONLY_MISSING" == "1" && -s "$out_mp3" ]]; then
    echo "-> Skip (exists): $out_mp3"
    return 0
  fi

  local wav_path="$TMP_DIR/$(echo "$out_mp3" | tr '/' '_').wav"
  local attempt=1
  local max_attempts=6
  local active_model="$MODEL"

  while (( attempt <= max_attempts )); do
    echo "-> Generating ($active_model, try $attempt): $out_mp3"
    local err_out
    if err_out=$(gemini-api tts "$text" \
      -m "$active_model" \
      -v "$VOICE" \
      --language id-ID \
      --style "$style_override" \
      --out "$wav_path" 2>&1); then
      break
    fi

    if echo "$err_out" | grep -q "per day"; then
      echo "   Daily free-tier quota reached on $active_model."
      if [[ "$active_model" == "$MODEL" && "$FALLBACK_MODEL" != "$MODEL" ]]; then
        active_model="$FALLBACK_MODEL"
        attempt=$((attempt + 1))
        continue
      fi
      echo "   Stopping cleanly (rerun tomorrow with ONLY_MISSING=1, or use edge-tts)."
      exit 2
    fi

    if echo "$err_out" | grep -q "429"; then
      echo "   Rate limited on $active_model; waiting 22s before retry..."
      if [[ "$active_model" == "$MODEL" && "$FALLBACK_MODEL" != "$MODEL" ]]; then
        active_model="$FALLBACK_MODEL"
      else
        active_model="$MODEL"
      fi
      sleep 22
      attempt=$((attempt + 1))
      continue
    fi

    echo "Error generating $out_mp3: $err_out"
    exit 1
  done

  if [[ ! -s "$wav_path" ]]; then
    echo "Error: failed to generate $out_mp3 after $max_attempts attempts."
    exit 1
  fi

  # Trim trailing/leading silence gently, normalize loudness, encode compact mono MP3
  ffmpeg -y -loglevel error -i "$wav_path" \
    -af "silenceremove=start_periods=1:start_threshold=-42dB:start_silence=0.05,loudnorm=I=-16:TP=-1.5:LRA=11" \
    -ac 1 -ar 24000 -b:a 64k "$out_mp3"

  sleep "$PACE_SECONDS"
}

echo "=== MainFokus Toddler TTS ($MODEL | voice: $VOICE) ==="

# 1. Toddler Flashcards (18 cards)
generate_clip "public/audio/cards/toddler-hewan-01.mp3" "Kucing! <short pause> Meong, meong!"
generate_clip "public/audio/cards/toddler-hewan-02.mp3" "Gajah! <short pause> Telinganya besar!"
generate_clip "public/audio/cards/toddler-hewan-03.mp3" "Bebek! <short pause> Kwek, kwek, kwek!"
generate_clip "public/audio/cards/toddler-hewan-04.mp3" "Singa! <short pause> Roar, singa yang gagah!"
generate_clip "public/audio/cards/toddler-hewan-05.mp3" "Sapi! <short pause> Moo, moo!"
generate_clip "public/audio/cards/toddler-hewan-06.mp3" "Kelinci! <short pause> Lompat, lompat!"

generate_clip "public/audio/cards/toddler-buah-01.mp3" "Apel! <short pause> Warnanya merah dan manis!"
generate_clip "public/audio/cards/toddler-buah-02.mp3" "Pisang! <short pause> Warnanya kuning dan lembut!"
generate_clip "public/audio/cards/toddler-buah-03.mp3" "Semangka! <short pause> Segar sekali!"
generate_clip "public/audio/cards/toddler-buah-04.mp3" "Jeruk! <short pause> Bulat dan segar!"
generate_clip "public/audio/cards/toddler-buah-05.mp3" "Stroberi! <short pause> Kecil, merah, dan manis!"
generate_clip "public/audio/cards/toddler-buah-06.mp3" "Anggur! <short pause> Banyak sekali buahnya!"

generate_clip "public/audio/cards/toddler-kendaraan-01.mp3" "Mobil! <short pause> Tin tin, brmm!"
generate_clip "public/audio/cards/toddler-kendaraan-02.mp3" "Kereta! <short pause> Tuut, tuut, gujes gujes!"
generate_clip "public/audio/cards/toddler-kendaraan-03.mp3" "Pesawat! <short pause> Terbang tinggi di langit!"
generate_clip "public/audio/cards/toddler-kendaraan-04.mp3" "Kapal! <short pause> Berlayar di laut!"
generate_clip "public/audio/cards/toddler-kendaraan-05.mp3" "Sepeda! <short pause> Kring, kring!"
generate_clip "public/audio/cards/toddler-kendaraan-06.mp3" "Mobil pemadam! <short pause> Ngiung, ngiung!"

# 2. Cilukba! (6 hewan)
PEEK_STYLE="excited, surprised, joyful, warm Indonesian storyteller playing peek-a-boo with a toddler"
generate_clip "public/audio/peekaboo/toddler-hewan-01.mp3" "Cilukba! <short pause> Kucing! Meong, meong!" "$PEEK_STYLE"
generate_clip "public/audio/peekaboo/toddler-hewan-02.mp3" "Cilukba! <short pause> Gajah! Telinganya besar!" "$PEEK_STYLE"
generate_clip "public/audio/peekaboo/toddler-hewan-03.mp3" "Cilukba! <short pause> Bebek! Kwek, kwek, kwek!" "$PEEK_STYLE"
generate_clip "public/audio/peekaboo/toddler-hewan-04.mp3" "Cilukba! <short pause> Singa! Roar, singa yang gagah!" "$PEEK_STYLE"
generate_clip "public/audio/peekaboo/toddler-hewan-05.mp3" "Cilukba! <short pause> Sapi! Moo, moo!" "$PEEK_STYLE"
generate_clip "public/audio/peekaboo/toddler-hewan-06.mp3" "Cilukba! <short pause> Kelinci! Lompat, lompat!" "$PEEK_STYLE"

# 3. Beri Makan Hewan (7 animals x 3 phrases)
FEED_STYLE="warm, cheerful, delighted, gentle Indonesian storyteller talking to a toddler"
generate_clip "public/audio/feed/kelinci-favorite.mp3" "Yey, wortel! <chuckle> Nyam nyam, enak sekali!" "$FEED_STYLE"
generate_clip "public/audio/feed/kelinci-happy.mp3" "Nyam nyam, terima kasih!" "$FEED_STYLE"
generate_clip "public/audio/feed/kelinci-full.mp3" "Kelinci sudah kenyang dan senang!" "$FEED_STYLE"

generate_clip "public/audio/feed/kucing-favorite.mp3" "Meong! <chuckle> Ikan favoritku, nyam nyam!" "$FEED_STYLE"
generate_clip "public/audio/feed/kucing-happy.mp3" "Meong, nyam nyam enak!" "$FEED_STYLE"
generate_clip "public/audio/feed/kucing-full.mp3" "Kucing sudah kenyang, purr purr!" "$FEED_STYLE"

generate_clip "public/audio/feed/monyet-favorite.mp3" "Uuu aaa! <chuckle> Pisang manis, nyam nyam!" "$FEED_STYLE"
generate_clip "public/audio/feed/monyet-happy.mp3" "Nyam nyam, manis sekali!" "$FEED_STYLE"
generate_clip "public/audio/feed/monyet-full.mp3" "Monyet sudah kenyang dan lompat girang!" "$FEED_STYLE"

generate_clip "public/audio/feed/panda-favorite.mp3" "Wah, bambu segar! <chuckle> Nyam nyam!" "$FEED_STYLE"
generate_clip "public/audio/feed/panda-happy.mp3" "Nyam nyam, suka sekali!" "$FEED_STYLE"
generate_clip "public/audio/feed/panda-full.mp3" "Panda sudah kenyang dan tersenyum!" "$FEED_STYLE"

generate_clip "public/audio/feed/beruang-favorite.mp3" "Hmm, madu manis! <chuckle> Nyam nyam!" "$FEED_STYLE"
generate_clip "public/audio/feed/beruang-happy.mp3" "Nyam nyam, lezat sekali!" "$FEED_STYLE"
generate_clip "public/audio/feed/beruang-full.mp3" "Beruang sudah kenyang dan senang!" "$FEED_STYLE"

generate_clip "public/audio/feed/bebek-favorite.mp3" "Kwek kwek! <chuckle> Jagung enak, nyam nyam!" "$FEED_STYLE"
generate_clip "public/audio/feed/bebek-happy.mp3" "Kwek kwek, terima kasih!" "$FEED_STYLE"
generate_clip "public/audio/feed/bebek-full.mp3" "Bebek sudah kenyang dan senang!" "$FEED_STYLE"

generate_clip "public/audio/feed/gajah-favorite.mp3" "Wah, semangka segar! <chuckle> Nyam nyam!" "$FEED_STYLE"
generate_clip "public/audio/feed/gajah-happy.mp3" "Nyam nyam, enak sekali!" "$FEED_STYLE"
generate_clip "public/audio/feed/gajah-full.mp3" "Gajah sudah kenyang dan gembira!" "$FEED_STYLE"

echo "=== Done! Total audio size: ==="
du -sh public/audio public/audio/*
