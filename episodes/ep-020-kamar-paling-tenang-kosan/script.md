# `ep-020-kamar-paling-tenang-kosan` â€” Kamar Paling Tenang

## Header Ringkas Episode
- **Episode ID:** `ep-020-kamar-paling-tenang-kosan`
- **Judul Kerja:** Kamar Paling Tenang (Evaluasi Kosan)
- **Stage ID & Mood Preset:** `stage_kosan` (`golden_hour_kosan` â†’ `comedic_freeze` â†’ `night_kosan`)
- **Delivery Mode:** `inner_monologue_4th_wall` (v7.0 *Deadpan VO + Dialog*, 4th-wall opsional)
- **Cast & Suara TTS:**
  - `hero` (**Raka** â€” `slot_kosan_desk`): `Puck`
  - `neighbor` (**Dimas / Teman Kos** â€” `slot_kosan_door`): `Fenrir`
  - `ibu` (**Bu Rohmah / Ibu Kos** â€” `slot_kosan_door`): `Kore`
- **Ringkasan ABT:**
  - **AND:** Raka cuma membaca baris awal pengumuman grup kos bahwa penghuni kamar paling tenang bebas biaya tambahan, sehingga ia mati-matian merapikan dan menenangkan kamar 07.
  - **BUT:** Tetangga sebelah memberi peringatan agar menyalakan kipas, satu lorong mendadak berisik, dan Ibu Kos memujinya "kuat mental"â€”semua bukti aneh itu justru dipelintir *confirmation bias* Raka sebagai tanda ia menang mutlak.
  - **THEREFORE:** Bu Rohmah mengumumkan Raka bebas biaya tambahan karena kamar 07 paling cocok ditempeli mesin pompa air baru tepat di balik tembok kasurnya, ditutup ironi kasur "pijat refleksi gratis" tiap jam tiga pagi.
- **Target Durasi:** `60â€“68 detik` (sweet spot v7.0 `55â€“75 detik`)
- **Hook Banner (`b01`):** `KAMAR PALING TENANG BEBAS BIAYA?!` (33 karakter)

---

## Peta Petunjuk (*Planted Clues â†’ Reverse-Meaning Payoff*)

| Clue # | Detail yang Ditanam (Babak 1â€“2) | Tafsir Pede Raka | Arti Sebenarnya (Babak 3) |
| :--- | :--- | :--- | :--- |
| **#1** | Dimas di pintu: *"Ka. Kipasnya kencengin aja. Biar ribut."* | *"Saingan terberat mulai takut kalah."* | Dimas beneran ngasih peringatan supaya Raka nggak dipilih. |
| **#2** | Jam 5 sore, satu lorong mendadak ribut (pintu dibanting, musik kenceng). | *"Mental satu lantai udah kena. Cuma kamar nol tujuh yang berkelas."* | Satu kosan lagi lomba pura-pura berisik biar lolos dari pemasangan pompa. |
| **#3** | Bu Rohmah lihat kamar sunyi lalu bilang: *"Bagus. Kuat mental."* | *"Pujian tertinggi dari Ibu Kos. Menang mutlak."* | Lega akhirnya nemu penghuni yang tahan bising mesin pompa air. |
| **#4** | Dimas tepuk tangan paling kenceng saat nama Raka disebut. | Terasa seperti apresiasi tetangga. | Dimas bersyukur tembok kamarnya selamat. |

---

## Tabel AV Beat Sheet (3 Babak)

| Beat ID | Est. Durasi | Babak / Fungsi Clue | Speaker & Delivery | TTS Prosody Tags + Teks Verbatim | Kamera & Blocking | Acting/Ekspresi 3D & Visual Cue Prop | UI Overlay & SFX |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `b01` | 3.8s | Babak 1 â€” In Medias Res (VO) | `hero` (`raka_inner`) | `[calm deadpan, crisp staccato]` Kamis sore. Evaluasi kamar kos. Semalam Bu Rohmah kirim pengumuman di grup. | `kosan_hook_pullout` (Raka duduk di `slot_kosan_desk`, `golden_hour_kosan`) | Raka `focus_monitor` / melirik `smartphone_loading` di meja, ekspresi tenang serius (`neutral`). | Hook Banner: `KAMAR PALING TENANG BEBAS BIAYA?!` + SFX `whoosh_fast` |
| `b02` | 4.2s | Babak 1 â€” Informasi Terpotong (VO) | `hero` (`raka_inner`) | `[calm confident, staccato]` Penghuni kamar paling tenang, bulan depan bebas biaya tambahan. Itu cuma satu kalimat yang aku baca. | `kosan_desk_macro` â†’ `kosan_hero_medium` | Raka senyum yakin (`smirk_pede`), `laptop_terbuka` & `smartphone_loading` di meja. | UI Badge info: `BEBAS BIAYA TAMBAHAN` + SFX `pop_ui` |
| `b03` | 4.2s | Babak 1 â€” Setup Aksi Raka (VO) | `hero` (`raka_inner`) | `[matter-of-fact, brisk]` Cup mie aku singkirin. Speaker aku matiin. Kipas aku turunin ke nomor satu. Kamar nol tujuh siap menang. | `kosan_evidence_fan_spin` â†’ `kosan_hero_orbit_smug` | `cup_mie_instan` di pinggir meja, kipas berputar pelan, Raka `smug_lean` (`sparkle_hope`). | SFX `click_switch` |
| `b04` | 2.6s | Babak 1 â€” Clue #1 (Dialog NPC) | `neighbor` (`counterpart_spoken`) | `[casual flat, brief warning]` Ka. Kipasnya kencengin aja. Biar ribut. | `kosan_door_counterpart` (Dimas berdiri di `slot_kosan_door`, pintu terbuka) | Dimas `idle` santai, wajah datar (`deadpan`), melirik kipas. | SFX `door_creak` |
| `b05` | 4.0s | Babak 1 â€” Salah Tafsir #1 (VO) | `hero` (`raka_inner`) | `[dry smug, staccato]` Kamar sebelah mulai panik. Dia nyuruh aku bikin bising. Jelas saingan terberat mulai takut kalah. | `kosan_hero_closeup` | Raka `smug_lean`, alis terangkat (`smug_arch`, `smirk_pede`). | â€” |
| `b06` | 4.2s | Babak 2 â€” Clue #2 (VO) | `hero` (`raka_inner`) | `[observational deadpan]` Jam lima sore, satu lorong mendadak ribut. Pintu dibanting. Ada yang nyetel musik kenceng banget. | `kosan_wall_door_silence` (menyorot pintu kamar 07 tertutup, lorong terdengar ramai) | Raka `listen_side_wall` di meja PC, tetap tenang. | SFX `door_slam_distant` + `muffled_chatter` |
| `b07` | 3.5s | Babak 2 â€” Confirmation Bias (VO) | `hero` (`raka_inner`) | `[calm superior, staccato]` Mental satu lantai udah kena. Cuma kamar nol tujuh yang tetap tenang dan berkelas. | `kosan_hero_orbit_smug` | Raka duduk tegap rapi di depan `laptop_terbuka` & `mug_kopi_kos`, `happy_arc`. | â€” |
| `b08` | 3.0s | Babak 2 â€” Kedatangan Juri (VO) | `hero` (`raka_inner`) | `[quiet tense, staccato]` Jam setengah enam. Bu Rohmah berhenti di depan pintu. Bawa papan catatan. | `kosan_low_angle_door` (Bu Rohmah di `slot_kosan_door`, `neighbor` hidden) | Bu Rohmah berdiri tenang memegang `kertas_tagihan_kos`, memindai ruangan. | SFX `door_knock_3x` |
| `b09` | 2.8s | Babak 2 â€” Clue #3 (Dialog NPC) | `ibu` (`counterpart_spoken`) | `[warm flat deadpan, impressed]` Sunyi ya, Mas Raka. Bagus. Kuat mental. | `kosan_door_counterpart_tight` | Bu Rohmah mengangguk pelan (`nod_awkward`), wajah ramah datar (`neutral`). | SFX `pen_scribble` |
| `b10` | 3.8s | Babak 2 â€” Salah Tafsir #3 (VO) | `hero` (`raka_inner`) | `[proud deadpan, staccato]` Kuat mental. Itu bukan kata sembarangan dari Ibu Kos. Itu pujian tertinggi. Menang mutlak. | `kosan_hero_closeup` | Raka `sparkle_hope`, `smirk_pede`, `fx: sparkle_aura`. | SFX `chime_relief` |
| `b11a` | 3.2s | Babak 3 â€” False Relief | `ibu` (`counterpart_spoken`) | `[warm polite, announcing]` Selamat ya, Mas Raka. Mulai bulan depan kamu resmi bebas biaya tambahan. | `kosan_door_counterpart` (`golden_hour_kosan`) | Bu Rohmah tersenyum ramah (`awkward_smile`), mengangkat `kertas_tagihan_kos`. | UI Card hijau: `BEBAS BIAYA TAMBAHAN` |
| `b11b` | 4.8s | Babak 3 â€” Reverse-Meaning Twist | `ibu` (`counterpart_spoken`) | `[calm matter-of-fact deadpan]` Karena besok pagi, mesin pompa air baru kita pasang nempel persis di balik tembok kasur kamar nol tujuh. | `kosan_door_counterpart_tight` (`whip_pan`, mood â†’ `comedic_freeze`) | Bu Rohmah datar tanpa dosa (`deadpan`), menunjuk arah tembok kasur (`point_forward`). | UI Card `danger`: `MESIN POMPA DI TEMBOK KASUR` + SFX `thud_soft` |
| `b12_pause` | 0.6s | Babak 3 â€” Comedic Freeze | `null` (`silent_action`) | *(hening total)* | `kosan_hero_closeup` (`comedic_freeze`) | Raka membeku datar (`blank_void`, `autoBlink: false`, mulut `flat_line`), melirik ke kasur. | BGM cut (`none`) |
| `b13` | 3.2s | Babak 3 â€” Konfirmasi Clue #2 | `ibu` (`counterpart_spoken`) | `[calm reassuring, flat]` Kamar lain semua ngeluh berisik. Cuma kamar kamu yang tenang. | `kosan_two_shot_door` | Bu Rohmah santai (`idle`), Raka masih kaku di kursi. | â€” |
| `b14` | 2.6s | Babak 3 â€” Clue #4 & Konfrontasi (VO) | `hero` (`raka_inner`) | `[dry flat, staccato]` Dari lorong, Dimas tepuk tangan paling kenceng. Aku cuma nanya satu hal. | `kosan_ots_hero_to_door` (`ibu` hidden, Dimas muncul lagi di `slot_kosan_door`) | Raka menoleh datar ke pintu (`deadpan`), tidak teriak. | SFX `clap_distant` |
| `b15` | 2.4s | Babak 3 â€” Pertanyaan Tenang | `hero` (`raka_spoken`) | `[flat tired deadpan]` Dim. Pengumuman semalam bunyinya gimana, persisnya? | `kosan_hero_medium` | Raka duduk datar (`idle`), `deadpan`. | â€” |
| `b16` | 4.0s | Babak 3 â€” Pembongkaran Informasi Terpotong | `neighbor` (`counterpart_spoken`) | `[casual honest, unbothered]` Panjang, Ka. Di bawahnya ada tulisan khusus yang mau ditempel pompa. Aku kira kamu baca. | `kosan_door_counterpart_tight` | Dimas santai (`shrug_helpless`), `neutral`. | â€” |
| `b18` | 5.2s | Babak 3 â€” Button Ending Kering (VO) | `hero` (`raka_inner`) | `[ultra-dry deadpan, slow staccato]` Bonusnya air kamar aku paling kenceng. Bener. Kasurnya juga ikut pijat refleksi. Gratis. Tiap jam tiga pagi. | `kosan_bed_pressure` â†’ `kosan_hero_closeup` (mood â†’ `night_kosan`, `electricFlicker: true` halus) | Raka duduk diam di kamar malam, mata datar (`blank_void`), kasur & lampu meja bergetar halus. | SFX `pump_hum_loop` (dengung mesin pelan) |
| `b19_hold` | 2.0s | Closing Hold & CTA | `null` (`silent_action`) | *(closing hold 2 detik + dengung pompa halus)* | `kosan_hero_closeup` (`night_kosan`) | Raka tetap `blank_void` tanpa berkedip (`autoBlink: false`). | CTA Card: `Pernah menang tapi malah rugi? Cerita di komen!` |

---

## Paket Publikasi 4-Layer SEO

1. **Judul SEO (Tanpa Spoiler Punchline):**
   `Niat Jadi Anak Kos Paling Tenang Biar Bebas Biaya, Endingnya Malah Begini...`
2. **Caption Singkat:**
   `Pelajaran penting hidup di kosan: sebelum semangat ikut pengumuman grup, pastikan selalu klik "Baca selengkapnya".`
3. **Pinned Comment:**
   `Kamu tipe yang langsung baca chat grup sampai habis, atau baru sadar pas udah terlanjur maju kayak Raka? Cerita dong pengalaman paling apes di kosan!`
4. **Hashtags:**
   `#SliceOfLife3D #AnimasiIndonesia #CeritaAnakKos #Kosan #Shorts`

