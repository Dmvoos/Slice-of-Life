---
name: slice-of-life-scriptwriter
description: SOP penulisan dan revisi naskah animasi 3D Slice of Life v7.2 (`ep-021+`) berstandar Deadpan Misread Clues — Deadpan VO + Dialog (`45–60 detik`, sweet spot `48–56 detik`, narasi orang pertama Raka + dialog singkat in-world). Gunakan HANYA saat merancang premis, menulis, atau merevisi `script.md` (AV Beat Sheet + 4-Layer SEO) dan `script.beats.json`. JANGAN gunakan untuk mengedit `storyboard.json`, debugging `engine/`, atau mengubah arsip `ep-007`–`ep-020`.
---

# Scriptwriter Skill — Slice of Life 3D (v7.2 `Deadpan VO + Dialog`)

> **Kompatibilitas Versi:**
> - **`ep-021+` (Standar Aktif v7.2):** *Deadpan Misread Clues* ketat — **`45–60 detik`** (sweet spot **`48–56 detik`**, batas keras `42–65 detik`), twist jatuh di **`30–40 detik`**, pasca-twist maks **`10–14 detik`**, lawan bicara masuk **`<= 8–10 detik`**, memakai `deliveryMode: "inner_monologue_4th_wall"` (**VO `raka_inner` `Orus` `1.14x` Close-Mic Broadcast EQ + dialog in-world `raka_spoken`/`counterpart_spoken` + `silent_action`**, 4th-wall opsional `0–2` beat).
> - **`ep-020` (Arsip v7.0):** `45–90 detik` (`85,3s`). Jangan ubah aturan arsip ini.
> - **`ep-016`–`ep-019` (Arsip v6.0):** `pure_diegetic` (`22–30 detik`). Jangan ubah aturan arsip ini.

## 1. Alur Kerja Wajib (Langkah 0 → Approval Gate)

1. **Baca Konteks Sebelum Menulis:**
   - Baca `LEARNINGS.md` untuk mematuhi aturan evaluasi & Deep QC terbaru.
   - Baca `stage_manifests/<stage_id>.stage_manifest.json` untuk mengecek `zones`, `character_slots`, `default_posture`, `prop_anchors`, dan `mood_presets` lokasi tujuan.
   - Baca `references/cast-and-stage-guide.md` saat memilih cast, suara TTS, diksi audiens, dan pola *Misread Clues* lintas stage.
2. **Rancang Peta Petunjuk & Kontrak Beat:**
   - Baca `references/output-contract.md` tepat sebelum menulis `episodes/<slug>/script.md` dan `episodes/<slug>/script.beats.json`.
   - Sebelum menulis dialog, petakan dulu **1 Informasi Terpotong** + **2–4 Petunjuk Aneh (*Planted Clues*)** + **Arti Sebenarnya (180°)** agar semua kepingan puzzle klik serentak saat twist jatuh.
   - Pastikan setiap prop yang disebut dalam narasi/dialog benar-benar terdaftar di `prop_anchors` / `MANIFEST.txt`.
3. **Approval Gate (WAJIB):**
   - Tampilkan `script.md` (Peta Clue, AV Beat Sheet, + Paket Publikasi 4-Layer SEO) kepada user dan **minta persetujuan terlebih dahulu sebelum menjalankan `npm run tts`**.

## 2. Identitas Cerita v7.0: *Deadpan Misread Clues*

**DNA Cerita:** Raka bukan korban pasif "uang pas / kena tagihan". Raka adalah **narator orang pertama yang tenang, observasional, dan yakin 100% tafsirnya paling masuk akal** — padahal ia berangkat dari **1 informasi yang terpotong/keliru**. Seluruh dunia di sekitarnya berjalan normal, bahkan orang lain sempat memberi tanda atau peringatan, tetapi *confirmation bias* Raka memelintir semua bukti aneh itu agar cocok dengan teorinya sendiri — sampai 1 kalimat datar di akhir membalik makna seluruh adegan sebelumnya 180°.

### Struktur Wajib 3 Babak (`45–60 detik`, sweet spot `48–56 detik`, ~120–155 kata, 13–17 beat)
1. **Babak 1 — Setup, Informasi Terpotong, & Clue #1 Cepat (`00:00–14:00`):**
   - **Detik `0–3` (*In Medias Res* + Face-First):** Langsung buka dengan wajah ekspresif Raka (`<= 3.0s`, dilarang `*_wide_establish` jauh) + **1 informasi terpotong** yang jadi dasar keyakinan Raka.
   - **Lawan Bicara `<= Detik 6–10` (WAJIB):** Hadirkan **Petunjuk #1** dari dialog NPC dalam `6–10 detik` pertama (dilarang solo monolog/benda mati `> 10s`), lalu langsung ditafsirkan pede oleh VO Raka.
2. **Babak 2 — *Confirmation Bias* & Eskalasi Padat (`14:00–32:00`):**
   - Eskalasi cepat **Petunjuk #2 & #3** lewat interaksi aktif (nol cutaway pintu/benda mati `> 1.5s`; maks keras `2.5s`).
   - Bukannya sadar, Raka *double-down* dengan teori pintarnya, lalu beri 1 momen **harapan palsu (*false relief*, `2.0–2.8s`)**.
3. **Babak 3 — *Reverse-Meaning Twist* (`32:00–40:00`) & *Button Ending* Ketat (`<= 14 detik` pasca-twist):**
   - **Klik Serentak di Detik `30–40`:** 1 kalimat datar/polos dari NPC langsung membongkar informasi yang terpotong — membalik arti semua petunjuk dari Babak 1 & 2 sekaligus.
   - **Reaksi *Underplayed* + Konfirmasi Ringkas (`<= 6s`):** Dilarang teriak lebay dan dilarang *over-explaining* bertele-tele pasca-twist.
   - **Button Ending Kering (Nol Moral):** Tutup dengan 1 kalimat ironis singkat (`3–4s`) + *closing hold* `1.8–2.0s` (`closing_cta`).

### Lima Aturan Craft Penulisan (Wajib Dipatuhi)
1. **Ritme *Staccato* (Kalimat Pendek & Kering):** Pecah kalimat panjang menjadi potongan pendek berirama (*"Kamis. Jam enam pagi. Satu kelas remedial. Kecuali aku."*). Hindari kata sambung bertele-tele (*"kemudian pada akhirnya"*, *"ternyata sebenarnya"*).
2. **VO Jangan Menjelaskan Gambar:** `raka_inner` hanya dipakai untuk **tafsir salah, logika pede, atau ironi kering di kepala Raka** — bukan mendeskripsikan aksi yang sudah jelas terlihat di layar.
3. **Dialog NPC Hemat & Tajam (`1–8 kata` per beat):** Lawan bicara merespons santai, harfiah, atau *deadpan* (*"Kasihan."*, *"Nggak usah bersih-bersih amat."*, *"Aku bacanya sampai situ aja."*). Jangan buat NPC berpidato menjelaskan twist panjang lebar.
4. **Detail Mikro yang Membumi:** Sisipkan detail konkret yang terasa nyata (*bungkus seblak tiga bulan*, *sapu ijuk dicat emas*, *stopkontak penuh*) agar dunia cerita hidup.
5. **Anti-Template "Uang Pas":** Jangan mengulang premis "Raka uangnya pas lalu tagihan melonjak". Variasikan taruhan: gengsi, reputasi, salah paham aturan, tradisi terbalik, tanggung jawab, atau rahasia kecil.

## 3. Aturan Teknis & Anti-Halusinasi v7.0

1. **`deliveryMode` & `deliveryType`:**
   - Set `"deliveryMode": "inner_monologue_4th_wall"` secara eksplisit di `script.beats.json`.
   - **DILARANG** memakai `speaker: "narator"` / `"narrator"` (pihak ketiga). Narasi orang pertama WAJIB memakai `speaker: "hero"`, `deliveryType: "raka_inner"` (`lipSync: false`).
   - **5 `deliveryType` valid (`BeatDeliveryTypeSchema`):**
     - `raka_inner` (`speaker: "hero"`, `lipSync: false`, Close-Mic Broadcast EQ + `Orus 1.14x`) — VO orang pertama *deadpan* di kepala Raka.
     - `raka_spoken` (`speaker: "hero"`, `lipSync: true`, `Orus 1.14x`) — dialog lisan Raka ke lawan bicara.
     - `raka_fourth_wall` (`speaker: "hero"`, `lipSync: true`, opsional `0–2` beat) — celetukan pendek Raka langsung ke kamera (`look_at_camera`).
     - `counterpart_spoken` (`speaker: "neighbor" | "ibu" | "kasir" | "barber" | ...`, `lipSync: true`, pitch `1.00x`) — dialog lisan NPC.
     - `silent_action` (`speaker: null`, `text: ""`, `subtitle: ""`) — jeda hening terukur (`<= 0.40s` biasa, `0.50–0.80s` bertag `comedic_timing`/`dramatic_pause`, atau `1.80–2.00s` bertag `closing_cta`).
   - `fourth_wall_stare` / `look_at_camera` bersifat **opsional (`0–2` beat)** — tidak wajib dipakai jika *in-world deadpan* lebih kuat.
2. **ABT + Hook Gatekeeper (`abtGate` wajib lolos `pipeline/abt-gate.ts`):**
   - `inMediasRes0to3s: true`, `abtStructure` lengkap (`andSituationDesire` → `butMicroObstacle` → `thereforeReaction`), `ironyOrOpenEnding: true`, `noPreachyMoral: true`.
3. **Zero Subtitle Leakage, Batas 120 Karakter, & Verbatim:**
   - **Batas Keras `<= 120` Karakter per Beat (Ideal `<= 95` Karakter):** Skema `ScriptBeatInputSchema` & `TimelineBeatSchema` menolak `subtitle` > 120 karakter. Pecah beat VO panjang menjadi 2 beat pendek (`2.5–4.0s` per beat).
   - **Clause-Split Wajib:** Setiap momen *false relief* → *twist* wajib dipecah ke beat TTS terpisah (`false_relief` vs `plot_twist` / `irony`) agar subtitle *punchline* tidak bocor lebih dulu.
   - **100% Verbatim:** `subtitle` di `script.beats.json` wajib identik 100% dengan `text` TTS (tanpa `[prosody tags]`).
   - **What You Say = What We See:** Setiap prop atau aksi yang disebut VO/dialog wajib ada di `stage_manifest` dan sinkron dengan catatan visual AV Beat Sheet.

> **Handoff ke Director:** Detail teknis kamera, 180-degree lock, jarak anti-clipping, `autoBlink: false`, dan loudness audio (`-14..-16 dB`) dikelola di `DIRECTOR_SOP.md` saat menyusun `storyboard.json`.

## 4. Checklist Self-Audit Sebelum Serah Terima

- [ ] Target durasi **`45–60 detik`** (sweet spot **`48–56 detik`**), twist jatuh di **`30–40s`**, pasca-twist `<= 14s`, memakai `deliveryMode: "inner_monologue_4th_wall"` tanpa `speaker: "narator"`.
- [ ] Lawan bicara (`counterpart_spoken`) sudah masuk **`<= detik 8–10`**, dan tidak ada beat `subtitle` > `120` karakter (ideal `<= 95` karakter).
- [ ] Peta **1 Informasi Terpotong + 2–4 *Planted Clues* → *Reverse-Meaning Payoff*** lengkap dan semuanya klik di Babak 3.
- [ ] Ritme kalimat *staccato* kering, dialog NPC hemat, reaksi *underplayed* (nol teriakan melodrama), dan bebas template "uang pas".
- [ ] Seluruh 3 cek `abtGate` bernilai `true` dan ending berupa *button ending* ironis (nol nasihat moral).
- [ ] Semua beat *twist* di-split per klausa, `subtitle` 100% verbatim dengan `text`, dan `tempo` dalam rentang `1.20–1.35` (VO Raka) / `1.05–1.25` (NPC/twist).
- [ ] Semua prop yang disebut ada di `stage_manifest` / `MANIFEST.txt`, cast suara memakai `Orus` (`hero`), `Iapetus` (`neighbor`), `Charon` (`kasir`/`barber`), `Alnilam` (NPC tambahan), `Kore` (`ibu`).
- [ ] Menunggu persetujuan user pada `script.md` sebelum menjalankan `npm run tts`.
