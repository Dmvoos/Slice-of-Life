# Episode #17 — Niat Jujur Salah Hitung di Warteg (`ep-017-niat-jujur-warteg`)

> **Serial:** Drama Warteg (#07) — *100% Full-Dialogue In-World Escalation Sketch (`pure_diegetic`)*  
> **Stage:** `stage_warteg` — **Warteg Bahari V2** (`slot_hero_sit: -0.42`, `slot_neighbor_sit: +0.54`, jarak aman anti-clipping `0.96m`) · `warm_warteg` · `cashOnlySign: false`  
> **Aturan Mutlak v6.0:** Nol narator, nol *inner monologue* (`raka_inner`), nol *4th-wall* (`look_at_camera` / `fourth_wall_stare`). Seluruh beat *twist* dipecah per klausa (`b02a`/`b02b`, `b06a`/`b06b`, `b09a`→`b09_react`→`b09b`) agar 0% kebocoran subtitle.  
> **ABT + Hook Gatekeeper (`abtGate`):**
> - **In Medias Res (`0–3s`):** `TRUE` — Detik `00:00.0` langsung masuk ke Raka yang jujur meluruskan hitungan Ibu Warteg yang kemurahan (`Rp12.000`) padahal modalnya pas `Rp15.000`.
> - **ABT Structure:** Raka niat jujur meluruskan tagihan warteg `Rp12.000` karena pakai telur balado (**AND**) → TETAPI Ibu Warteg malah menaikkan jadi `Rp18.000` melewati uangnya, lalu Mas Sebelah yang sok membantu malah ikut membocorkan kerupuk dua dan es teh manis sehingga total melonjak jadi `Rp25.000` (**BUT**) → OLEH KARENA ITU Raka menyerah minta batal jujur, dan Ibu Warteg menutup secara deadpan dengan menyuruh Raka bayar `Rp15.000` dulu sambil meninggalkan KTP (**THEREFORE**).
> - **Irony / Open Ending & Zero Preachy Moral:** `TRUE` — Ditutup *callback* deadpan *"khusus anak jujur"* + `blank_void` tanpa menggurui.
> **Target Durasi & Kata:** `~27–30 detik` (`91 kata` verbatim, termasuk `0.25s` jeda kaget, `0.58s` reaction cut lega, & `2.00s` closing hold)  
> **Rekomendasi Suara Google AI Studio TTS:**
> - `hero` (**Raka**, `slot_hero_sit`): **`Puck`** (`raka_spoken`, `lipSync: true`)
> - `ibu` (**Ibu Warteg**, `slot_ibu_warteg`): **`Kore`** (`counterpart_spoken`, ramah-*deadpan*, `lipSync: true`)
> - `neighbor` (**Mas Sebelah**, `slot_neighbor_sit`): **`Fenrir`** (`counterpart_spoken`, santai polos tanpa dosa, `lipSync: true`)

---

## AV Beat Sheet v6.0 (`b01`–`b10_hold`)

| Beat | Estimasi | Fase Komedi | Speaker & Delivery | TTS Tags + Dialog Verbatim (100% Sama Subtitle) | Kamera & Blocking (`stage_warteg`) | Acting, Ekspresi 3D & UI / SFX |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **b01** | `00:00.0–02.5` | **Hook Kejujuran (1 Shot Stabil)** | `hero` (`raka_spoken`) | `[polite][smiling]` *"Bu, salah hitung! Aku pakai telur, kok dua belas ribu?"* | 1 shot stabil `warteg_hook_pullout` (Crash Pull-Out `33° → 39°`, `hideActors: ["neighbor"]`, wajah ekspresif + `piring_nasi_lauk`, `es_teh_manis`, `uang_15000` di meja!) · `warm_warteg` | Raka `happy_arc` + `tolak_halus` sopan. **Banner:** `NIAT JUJUR DI WARTEG, MALAH RUGI?!` · `whoosh_fast` + `pop_ui` |
| **b02a** | `02.5–03.9` | **Misdirection 1 — Bagian A (`false_relief`)** | `ibu` (`counterpart_spoken`) | `[warm][smiling]` *"Wah, anak jujur jarang sekarang..."* | `warteg_ibu_reaction` (sisi `-X`, headroom longgar) · `warm_warteg` | Ibu tersenyum hangat mengangguk memuji (`awkward_smile` ramah). · `chime_relief` |
| **b02b** | `03.9–05.7` | **Misdirection 1 — Bagian B (`plot_twist`, `visual_payoff`)** | `ibu` (`counterpart_spoken`) | `[calm][deadpan]` *"tambah telur jadi delapan belas ribu."* | `whip_pan` → `warteg_ibu_reaction_tight` (TETAP sisi `-X`, lebih rapat!) · `tense_dilemma` | Ibu `deadpan` + `smirk_pede`, tanpa rasa bersalah. **J-Cut `error_beep` (`-0.2s`)** + `whip_pan`. |
| **b03_shock** | `05.7–05.95` (`0.25s`) | **Jeda Kaget Raka** | `null` (`silent_action`) | *(Hening kaget `0.25s`)* | `warteg_hero_panic_dutch` (`hideActors: ["neighbor"]`) · `tense_dilemma` | Raka `shock_recoil` + `panic_wide` + `sweat_drop` (jeda syok `0.25s`). · `thud_soft` |
| **b03** | `05.95–08.1` | **Eskalasi 1 + Reveal `uang_15000` (`>= 1.3s`)** | `hero` (`raka_spoken`) | `[fast][awkward]` *"Loh?! Uang aku cuma lima belas ribu, Bu!"* | `b03_a` (`warteg_hero_panic_dutch`) → `b03_b` (`>= 1.3s`, `warteg_table_money_reveal` headroom bersih!) · `tense_dilemma` | Raka gugup `pleading` + `sweat_drop`; **`uang_15000`** ditahan `>= 1.3s` bersama **UI Card (`light`):** `MODAL RAKA \| Uang di Meja: Rp15.000 \| Koreksi Ibu: Rp18.000`. |
| **b04** | `08.1–10.3` | **False Ally — Mas Sebelah Sok Bantu** | `neighbor` (`counterpart_spoken`) | `[warm][playful]` *"Kurang tiga ribu? Tenang, aku bantuin ngomong!"* | `warteg_bench_two_shot` (override mundur, jarak aman `0.96m`, anti-clipping!) · `warm_warteg` | Neighbor `happy_arc` + `smug_lean` santai menoleh ke Raka; Raka mulai berharap. · `pop_ui` |
| **b05** | `10.3–11.5` | **Harapan Palsu Raka** | `hero` (`raka_spoken`) | `[smiling][warm]` *"Serius, Mas? Makasih!"* | `warteg_hero_orbit_smug` (Lateral Parallax Orbit `-9°`, `hideActors: ["neighbor"]`) · `warm_warteg` | Raka berbinar lega (`sparkle_hope` + `sparkle_aura` + `happy_arc`). · `chime_relief` |
| **b06a** | `11.5–13.0` | **Misdirection 2 — Bagian A (`false_relief`)** | `neighbor` (`counterpart_spoken`) | `[warm][polite]` *"Bu, kasihan Masnya uang pas..."* | `warteg_neighbor_reaction` (override mundur, *lip-sync* jelas di Neighbor + Raka utuh di kanan!) · `warm_warteg` | Neighbor sok iba berbicara ke arah etalase; Raka di kanan mengangguk penuh harap (`sparkle_hope`). |
| **b06b** | `13.0–15.3` | **Misdirection 2 — Bagian B (`plot_twist`, `visual_payoff`)** | `neighbor` (`counterpart_spoken`) | `[playful][fast]` *"tadi cuma kerupuk dua sama es teh kok!"* | `whip_pan` → `warteg_wide_establish` (override two-shot lebar, `toples_kerupuk` & `es_teh_manis` terlihat di meja!) · `panic_peak` | Neighbor polos ceria (`happy_arc` + `lean_in_curious`), Raka langsung `double_take` + `jaw_drop` + `shocked_dots` + `sweat_flood`! **J-Cut `error_beep` (`-0.2s`)** + `whip_pan`. |
| **b07** | `15.3–18.3` | **Snowball #2 — Skakmat Rp25.000 (`-X` Lock)** | `ibu` (`counterpart_spoken`) | `[calm][deadpan]` *"Oh iya lupa! Totalnya pas dua puluh lima ribu, Mas."* | `warteg_ibu_skakmat_low` (TETAP sisi `-X`, headroom aman!) · `panic_peak` | Ibu `deadpan` + `shrug_helpless`. **Replay-Trigger UI Card (`danger`):** `HARGA KEJUJURAN \| Awal: Rp12.000 \| Jujur: Rp18.000 \| Dibantu: Rp25.000`. · `vine_boom` |
| **b08** | `18.3–21.1` | **Menyerah In-World (Panic dari Frame 1)** | `hero` (`raka_spoken`) | `[fast][desperate]` *"Bu, uangku cuma lima belas ribu... nggak jadi jujur aja boleh?"* | `b08_a` (`warteg_vertigo_panic`) → `b08_b` (`warteg_hero_medium`) · `panic_peak` → `tense_dilemma` | Raka **langsung `pleading` + `sweat_flood` + `plead_hands` sejak frame pertama** (tanpa senyum!). · `heartbeat_loud` |
| **b09a** | `21.1–22.5` | **Punchline Bagian A — Cut Langsung ke Ibu (`-X`)** | `ibu` (`counterpart_spoken`) | `[warm][calm]` *"Tenang Mas, khusus anak jujur..."* | `warteg_ibu_reaction` (TETAP sisi `-X`, medium) · `warm_warteg` | Cut langsung ke Ibu dengan senyum ramah menipu (`awkward_smile`). · `chime_relief` |
| **b09_react** | `22.5–23.08` (`0.58s`) | **Reaction Cut Raka Lega (`comedic_timing`, `false_relief`)** | `null` (`silent_action`) | *(Hening `0.58s` — Raka menghela napas lega)* | `warteg_hero_closeup` (`hideActors: ["neighbor"]`) · `warm_warteg` | Raka menghela napas lega (`sparkle_hope` + `sparkle_aura` + `awkward_grin`) sebelum skakmat akhir. |
| **b09b** | `23.08–25.7` | **Punchline Bagian B — Callback Deadpan (`irony`, `visual_payoff`)** | `ibu` (`counterpart_spoken`) | `[deadpan][slowly]` *"lima belas ribu dulu, KTP-nya tinggal sini ya."* | `hard_cut` → `warteg_ibu_reaction_tight` (TETAP sisi `-X`, lebih rapat!) · `comedic_freeze` | Ibu `deadpan` + `smug_arch` + `smirk_pede`, tempo sedikit diperlambat. **J-Cut `vine_boom` tipis (`-0.2s`, vol `0.42`)**. |
| **b10_hold** | `25.7–27.7` (`2.00s`) | **Closing Hold Pasrah In-World (`closing_cta`)** | `null` (`silent_action`) | *(Hening `2.00s` — tanpa menatap kamera)* | `warteg_hero_defeat_high` (override mundur, *slow push-in* `<= 3.5%`, kepala utuh di bawah CTA!) · `comedic_freeze` | Raka menunduk pasrah mata spiral **`blank_void` (`◎ ◎`)**, **`autoBlink: false`**, `dark_gloom`, `lookAtCamera: false`. **CTA Card (`2.00s`):** *"Kalau Ibu Warteg salah hitung kemurahan, kamu jujur atau langsung kabur? 👇"* · `crickets_awkward` |

---

## Paket Publikasi 4-Layer SEO (Bebas Spoiler)

- **Judul Utama (Rekomendasi — Bebas Spoiler):**
  `Niat Jujur Saat Ibu Warteg Salah Hitung, Eh Malah Berakhir Apes! 😭 | Drama Warteg #07`
- **Alternatif Judul:**
  - *Versi Dilema Moral:* `Ibu Warteg Salah Hitung Kemurahan: Mending Jujur atau Diem Aja? 😅 | Drama Warteg #07`
  - *Versi Modal Tipis:* `Modal 15 Ribu Niat Jujur di Warteg, Malah Dibantu Orang Sebelah! 😭 | Drama Warteg #07`
- **Deskripsi (YouTube Shorts / Reels / TikTok):**
  Cuma mau jadi pelanggan jujur saat Ibu Warteg salah hitung kemurahan di angka 12 ribu. Kirain bakal aman dan berkah dengan uang pas 15 ribu di meja, eh malah kena koreksi harga... dan orang di sebelah ikut "membantu" dengan cara paling bikin panik! 🍛💸

  Kalau kamu di posisi Raka—Ibu Warteg salah hitung kemurahan, tim jujur langsung bilang atau tim langsung bayar terus kabur? Tulis di komentar! 👇

  #dramawarteg #warteg #sliceoflife #relate #komedi #animasi3d #shortsindonesia
- **Pinned Comment:**
  `Kalau Ibu Warteg salah hitung kemurahan, kamu tim jujur langsung bilang atau tim langsung bayar terus kabur? Cerita dong 👇`
