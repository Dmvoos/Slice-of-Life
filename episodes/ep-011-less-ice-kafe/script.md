# Episode #11 — 15 Detik Lalu Masih Jenius (`ep-011-less-ice-kafe`)

> **Serial:** Drama Kafe (#01)  
> **Stage:** `stage_kafe` ([`stage_kafe.stage_manifest.json`](file:///d:/Slice%20of%20Life/stage_manifests/stage_kafe.stage_manifest.json))  
> **Pola Naratif:** Non-Linear (**Aftermath → Rewind → Anticipation → Full-Circle**)  
> **Delivery Mode:** `inner_monologue_4th_wall` (Inner Monologue POV Raka + Breaking the 4th Wall *bookend*, 0 Narator Pihak Ketiga)  
> **ABT + Hook Gatekeeper (`abtGate`):**
> - **Cek (a) In Medias Res (0–3s):** `TRUE` — Detik `00:00.0` dibuka langsung dengan *Aftermath Crash Pull-Out Face-First* (`kafe_hook_pullout`, ECU `21° → 33°` dalam `0.30s`): Raka menatap pasrah ke kamera (*"Lima belas detik lalu, aku merasa paling jenius di sini."*) tanpa membocorkan konteks kopi/es/kafe di `4,5 detik` pertama, lalu di-rewind ke kilas balik.
> - **Cek (b) Struktur ABT:**
>   - **AND (Situasi + Keinginan):** Setelah *rewind*, Raka pede memesan es kopi susu regular Rp18.000 dengan request *less ice* agar mendapat kopi lebih banyak dengan harga sama, dan sempat merasa lolos saat Barista mengiyakan ramah.
>   - **BUT (Hambatan Mikro):** Begitu disajikan, gelasnya hanya terisi setengah; Barista menegaskan takaran kopi tetap (penuh wajib *extra shot* Rp8.000) sementara 3 antrean di belakang sudah mengecek jam.
>   - **THEREFORE (Keputusan/Reaksi):** Raka mengalah canggung lalu kembali *full-circle* menatap kamera menyindir dirinya sendiri yang baru saja membeli setengah gelas angin.
> - **Cek (c) Ironi / Open Ending (Zero Preachy Moral):** `TRUE` — Ditutup *full-circle* punchline ironis (*seamless loop* kembali ke `b01`) + pertanyaan terbuka pemicu komentar tanpa nasihat moral.
> **Target Durasi:** **23.5–24.5 detik** (sweet spot `18–28 detik`, 73 kata verbatim, zero dead-air mid-episode `<= 0.4s`)  
> **Suara Google AI Studio TTS:**  
> - `hero` (Raka / `slot_kafe_hero`, postur `standing`): **`Puck`** (`raka_spoken` & `raka_fourth_wall` `lipSync: true`; `raka_inner` `lipSync: false` + filter EQ suara batin)  
> - `barista` (Barista / `slot_kafe_barista`, postur `standing`): **`Charon`** (ramah-deadpan profesional tanpa dosa)  
> - `antrean_1` (`slot_kafe_antrean`), `antrean_2` (`slot_kafe_antrean_2`), `antrean_3` (`slot_kafe_antrean_3`): 3 figuran tekanan sosial antrean

---

## Ringkasan Peningkatan Pola Baru (*Aftermath → Rewind → Anticipation → Full-Circle*)

1. **Penundaan Konteks `0–4.5s` (*Curiosity Gap* Tanpa Spoiler):** Membuka dari *aftermath* `kafe_hook_pullout` (Crash Pull-Out ECU `21° → 33°` frontal `0°`, kebalikan simetris dari *snap-zoom* `b12`) tanpa menampilkan menu atau Barista (`00:00.0–02.5`) plus *flash cut rewind* `tape_rewind` ke `kafe_hero_medium` (`02.5–04.5`). Penonton dibuat penasaran *"memang 15 detik lalu ngapain?"* sebelum kata kopi/*less ice* muncul di `b03`.
2. **Jeda Bangun Ekspektasi (*Anticipation Beat*) Sebelum Twist:** Tidak langsung menabrakkan pesanan ke gelas setengah—ada `b04` (*false relief* Barista ramah + `chime_relief`) dan `b05` (Raka senyum puas *"Yes... lolos. Bentar lagi penuh nih."*) agar jatuhnya `plot_twist` di `b06` terasa alami, bukan melompat tiba-tiba.
3. **Full-Circle *Seamless Loop* (`b12–b13` → `b01`):** Ekspresi dan framing *closing* (`kafe_fourth_wall_snap`, *"Dan begitulah... aku beli setengah gelas angin."*) menyambung secara emosional kembali ke pengakuan *aftermath* di `b01` (*"Lima belas detik lalu, aku merasa paling jenius di sini."*).
4. **13 Beat Padat (`73 kata`, `23.5–24.5s`) & 11 Kamera `stage_kafe` Terverifikasi:** Seluruh 11 preset kamera `kafe_*` cocok 100% dengan `stage_kafe.stage_manifest.json`, dan aturan `lipSync` konsisten (`false` pada seluruh `raka_inner`: `b02`, `b05`, `b07`, `b10`; `true` pada dialog & *4th wall* bersuara: `b01`, `b03`, `b04`, `b06`, `b08`, `b09`, `b11`, `b12`).

---

## Struktur Beat (`b01`–`b13`), Naskah Verbatim (73 Kata), & Mapping Kamera

| Beat | Fase & Waktu (Target) | Tipe Delivery & Tag | Speaker | `lipSync` | Naskah (VO & 100% Verbatim Subtitle) | Arahan Google AI Studio, Kamera, Akting, Prop, & SFX |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **b01** | **Aftermath Hook (Crash Pull-Out)** `00:00.0–02.5` | `raka_fourth_wall` | `hero` | `true` | Lima belas detik lalu, aku merasa paling jenius di sini. | `[deadpan][slowly]` Banner layar: `15 DETIK YANG LALU...`. Kamera `kafe_hook_pullout` (Crash Pull-Out ECU mata `FOV 21°` tarik mundur cepat ke `33°` dalam `0.30s` `outExpo`, tanpa papan menu/Barista). SFX: `whoosh_fast` + `pop_ui`. |
| **b02** | **Flash Rewind (Ide Nekat)** `02.5–04.5` | `raka_inner` | `hero` | `false` | Bayar sama, tapi dapat lebih banyak. Gampang. | `[playful][fast]` **J-Cut SFX `tape_rewind` (`-0.15s`) + flash cut** ke `kafe_hero_medium` (Raka berubah senyum pede, latar jendela blinds & wainscoting, masih tanpa spoiler kopi/es). |
| **b03** | **Masuk Ruang Kafe & Order** `04.5–06.5` | `raka_spoken` | `hero` | `true` | Kopi susu regular, less ice ya, Kak. | `[smiling][firm]` Kamera `kafe_ots_barista_to_raka` (membuka ruang kafe, bahu/celemek Barista, & daftar order). UI Card (`light`): `PESANAN RAKA` \| `Es Kopi Susu (Reg): Rp18.000` \| `Request: Less Ice`. |
| **b04** | **False Relief (Barista Ramah)** `06.5–08.1` | `counterpart_spoken` | `barista` | `true` | Siap, delapan belas ribu, Kak. | `[warm][smiling]` Kamera `kafe_barista_reaction` (Barista mengiyakan ramah tanpa protes — membangun rasa aman palsu). SFX: `chime_relief`. |
| **b05** | **Anticipation (Merasa Lolos)** `08.1–09.8` | `raka_inner` | `hero` | `false` | Yes... lolos. Bentar lagi penuh nih. | `[playful][smiling]` Kamera `kafe_hero_closeup` (3/4 *off-axis* `26°`, Raka senyum puas merasa triknya berhasil). |
| **b06** | **Plot Twist (Serah Gelas Setengah)** `09.8–11.5` | `counterpart_spoken` · `tags: ["plot_twist"]` | `barista` | `true` | Ini pesanannya, Kak. | `[warm]` → `[deadpan]` **2-Beat Twist:** `b06_relief` (`0.85s`, `kafe_barista_reaction`, Barista menyerahkan gelas) → **J-Cut `error_beep` (`-0.20s`) + `whip_pan`** → `b06_payoff` (`kafe_prop_insert_macro`, gelas *less ice* cuma isi setengah di samping `mesin_edc` & Acrylic `QRIS` Stand). |
| **b07** | **Peak Panic (Dutch Angle)** `11.5–13.1` | `raka_inner` | `hero` | `false` | Hah?! Kok isinya cuma segini?! | `[fast][serious]` Kamera `kafe_dutch_panic` (`roll 7°`, `panic_peak`, `micro_tremble`, `shocked_dots`, `sweat_drop`). SFX: `thud_soft`. |
| **b08** | **Usaha Protes Canggung** `13.1–14.9` | `raka_spoken` | `hero` | `true` | Kak... takarannya nggak dikurangin, kan? | `[pause][awkward]` Kamera `kafe_hero_closeup` (3/4 *off-axis* `26°`, `tense_dilemma`, `nod_awkward`). |
| **b09** | **Skakmat Barista + Bukti Menu** `14.9–17.7` | `counterpart_spoken` | `barista` | `true` | Tetap, Kak. Mau penuh? Extra shot delapan ribu. | `[deadpan][smiling]` **2-Shot Split:** `b09a` `kafe_barista_reaction` (*"Tetap, Kak."*) → `b09b` `kafe_low_angle_menu_shock` (*"Mau penuh? Extra shot delapan ribu."*). **Replay-Trigger UI Card (`danger`):** `LOGIKA LESS ICE` \| `Es Batu: -70%` \| `Kopi: +0% (Extra Shot +8rb)`. SFX: `vine_boom`. |
| **b10** | **Tekanan Sosial 3 Antrean** `17.7–19.4` | `raka_inner` | `hero` | `false` | Antrean belakang udah cek jam semua. | `[whispers][fast]` Kamera `kafe_queue_compress` (telefoto OTS bahu Raka ke 3 NPC antrean yang cek jam tangan & melotot). SFX: `dehem_antrean`. |
| **b11** | **Pasrah Mengalah (Top-Down)** `19.4–20.7` | `raka_spoken` | `hero` | `true` | Eh... udah cukup, Kak. | `[sighs][awkward]` Kamera `kafe_top_down_counter` (bird's-eye gelas cuma setengah + `mesin_edc` + Acrylic `QRIS` Stand). |
| **b12** | **Full-Circle 4th Wall Punchline** `20.7–23.2` | `raka_fourth_wall` | `hero` | `true` | Dan begitulah... aku beli setengah gelas angin. | `[deadpan][slowly]` Kamera `kafe_fourth_wall_snap` (snap-zoom `32° → 26°`, frontal `0°`, *full-circle* kembali ke ekspresi `b01` untuk *seamless loop*, `look_at_camera`, `comedic_freeze`). **CTA Card:** `Kamu tetap tim less ice, atau pasrah normal ice aja? 👇` |
| **b13** | **4th Wall Stare + Tail CTA** `23.2–24.4` | `raka_fourth_wall` · `tags: ["closing_cta"]` | `null` | `false` | *(Hening `1.20s`)* | Locked `kafe_fourth_wall_snap` (`fourth_wall_stare`, hening `1.20s`, 1 kedipan pelan + subtle push-in, CTA Card berlanjut — total tampil `~3.7s >= 1.8s`). SFX: `crickets_awkward`. |

> **Catatan Teknis Sebelum Produksi (`validate.ts` & `Props.tsx`):**
> 1. **Sinkronisasi `script.beats.json`:** Sebelum menjalankan `npm run tts -- ep-011-less-ice-kafe`, file `script.beats.json` perlu disinkronkan ke 13 beat baru ini dengan teks 100% bersih (tanpa tag `[kurung_siku]` di kolom `text`) dan tag prosodi ditempatkan di `speech_metadata` / `style`.
> 2. **Aturan 4th-Wall Budget di `validate.ts`:** `validate.ts` saat ini membatasi `fourthWallLogicalBeats` maksimal 2 logical beat (karena sebelumnya `raka_fourth_wall` hanya di akhir) dan mencatat warning *4th Wall Lock* sejak kemunculan `raka_fourth_wall` pertama (`b01`). Saat menyusun `storyboard.json`, `b13` perlu dinamai `b12_hold` (`toLogicalBeatId` → `b12`, sehingga total logical beat 4th-wall tetap `2`: `b01` & `b12`) atau aturan `validate.ts` disesuaikan untuk mendukung pola *bookend* (*Aftermath → Rewind → Full-Circle*).
> 3. **Prop Visual Gelas Setengah (`b06_payoff` & `b11`):** Disarankan menambah varian prop `cup_kopi_less_ice` di `Props.tsx` sebelum `ep:compile` agar tinggi cairan kopi di gelas literal terlihat setengah.

---

## Paket Publikasi 4-Layer SEO (Bebas Spoiler)

- **Hook Judul Layar (`00:00.0`):** `15 DETIK YANG LALU...`
- **Judul Video (Tanpa Spoiler):** `15 Detik Lalu Masih Merasa Paling Jenius... 😅 | Drama Kafe #01`
- **Caption:** Lima belas detik sebelumnya pede banget punya trik paling jenius pas pesan di kafe—bayar sama tapi yakin bisa dapat lebih banyak. Pas pesanannya sampai di meja bar... malah bengong lihat isinya!
- **Pinned Comment / Pemicu Komentar:** `Kamu tetap tim less ice biar nggak dingin-dingin amat, atau pasrah normal ice aja? 👇`
- **Hashtags:** `#dramakafe #kopisusu #ngopi #barista #sliceoflife #komedi #shorts`
