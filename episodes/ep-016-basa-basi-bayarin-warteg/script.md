# Episode #16 — Basa-Basi Bayarin di Warteg (`ep-016-basa-basi-bayarin-warteg`) — Deep QC Rev 2

> **Serial:** Drama Warteg (#06) — *100% Full-Dialogue In-World Escalation Sketch (`pure_diegetic`)*  
> **Stage:** `stage_warteg` — **Warteg Bahari V2** (`slot_hero_sit: -0.42`, `slot_neighbor_sit: +0.54`, jarak aman anti-clipping `0.96m`) · `warm_warteg` · `cashOnlySign: false`  
> **Aturan Mutlak:** Nol narator, nol *inner monologue* (`raka_inner`), nol *4th-wall* (`look_at_camera` / `fourth_wall_stare`).  
> **Perbaikan Deep QC Rev 2:**
> 1. Seluruh beat twist (`b02a`/`b02b`, `b06a`/`b06b`, `b09a`→`b09_react`→`b09b`) dipecah jadi beat TTS terpisah per klausa → **0% kebocoran subtitle *punchline***.
> 2. Jeda kaget `b03_shock` (`0.25s`) sebelum Raka bicara + tahan shot reveal `uang_15000` `>= 1.2s`.
> 3. *Hook* `00:00–00:03` ditahan stabil 1 shot (`warteg_hook_pullout` / `warteg_bench_two_shot`) tanpa *over-cutting*.
> 4. Jarak X Raka vs Neighbor direnggangkan ke `0.96m` & kamera *two-shot* dimundurkan → bebas *clipping* lengan & bebas kepala terpotong.
> 5. Shot macro piring kosong `b04` dihapus; diganti *two-shot* reaksi + sudut rendah etalase lauk.
> 6. Seluruh shot Ibu Warteg (`b05`, `b07`, `b09a`, `b09b`) dikunci 100% di sisi `-X` (*180-degree lock*) dengan *headroom* longgar agar UI Card bebas menabrak konde/dahi.
> 7. `b10_hold` (`2.00s`): `autoBlink: false` + `blank_void` (mata spiral `◎ ◎` terbuka penuh tanpa kedip, tanpa menatap kamera, *slow push-in* `<= 3–4%`).

---

## AV Beat Sheet Deep QC Rev 2 (`b01`–`b10_hold`)

| Beat | Estimasi | Fase Komedi | Speaker & Delivery | TTS Tags + Dialog Verbatim (100% Sama Subtitle) | Kamera & Blocking (`stage_warteg`) | Acting, Ekspresi 3D & UI / SFX |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **b01** | `00:00.0–02.2` | **Hook Basa-Basi (1 Shot Stabil)** | `hero` (`raka_spoken`) | `[smiling][warm]` *"Eh udah Mas, biar aku aja yang bayar!"* | 1 shot stabil `warteg_bench_two_shot` (override mundur anti-potong kepala) · `warm_warteg` | Raka `happy_arc` + `tolak_halus`; `uang_15000` terlihat di meja. **Banner:** `BASA-BASI BAYARIN, MALAH BENERAN?!` · `pop_ui` |
| **b02a** | `02.2–03.5` | **Misdirection 1 — Bagian A (`false_relief`)** | `neighbor` (`counterpart_spoken`) | `[warm][polite]` *"Waduh, nggak usah, nggak enak..."* | `warteg_neighbor_reaction` (override mundur, Raka utuh di kanan frame!) · `warm_warteg` | Neighbor `tolak_halus` + `awkward_smile`; Raka di kanan tersenyum pede `sparkle_hope` + `sparkle_aura`. · `chime_relief` |
| **b02b** | `03.5–05.7` | **Misdirection 1 — Bagian B (`plot_twist`, `visual_payoff`)** | `neighbor` (`counterpart_spoken`) | `[smiling][fast]` *"tapi rezeki nggak boleh ditolak! Makasih!"* | `whip_pan` → `warteg_bench_two_shot` (jarak aman `0.96m`, anti-clipping!) · `warm_warteg` | Neighbor ceria `happy_arc` + `smug_lean`; Raka mulai melongo `shocked_dots`. **J-Cut `error_beep` (`-0.2s`)** + `whip_pan`. |
| **b03_shock** | `05.7–05.95` (`0.25s`) | **Jeda Kaget Raka** | `null` (`silent_action`) | *(Hening kaget `0.25s`)* | `warteg_hero_panic_dutch` (`hideActors: ["neighbor"]`) · `tense_dilemma` | Raka `shock_recoil` + `panic_wide` + `sweat_drop` (jeda ragu `0.25s` sebelum bicara). · `thud_soft` |
| **b03** | `05.95–08.6` | **Eskalasi 1 + Reveal `uang_15000` (`>= 1.2s`)** | `hero` (`raka_spoken`) | `[awkward][hesitant]` *"Eh—iya... Mas tadi cuma nasi telur, kan?"* | `b03_a` (`warteg_hero_panic_dutch`) → `b03_b` (`>= 1.3s`, `warteg_table_money_reveal` headroom bersih!) · `tense_dilemma` | Raka gugup `pleading` + `sweat_drop`; **`uang_15000`** ditahan `>= 1.3s` bersama **UI Card (`light`):** `MODAL RAKA \| Uang di Meja: Rp15.000`. |
| **b04** | `08.6–11.8` | **Snowball #1 (Lauk Sultan — Bebas Piring Kosong)** | `neighbor` (`counterpart_spoken`) | `[warm][playful]` *"Bukan! Bu, gabung ya! Saya rendang, ayam goreng, es teh dua."* | `b04_a` (`warteg_bench_two_shot` mundur: Neighbor smug + Raka shock) → `b04_b` (`warteg_point_ots` sudut rendah ~22° ke etalase lauk Ibu!) · `tense_dilemma` | Neighbor `happy_arc` + `smug_lean`, Raka `shocked_dots` + `sweat_drop` (bukan macro piring kosong!). · `clock_tick` |
| **b05** | `11.8–14.3` | **Tagihan Lapis 1 (180° Lock Sisi `-X`)** | `ibu` (`counterpart_spoken`) | `[calm][deadpan]` *"Siap. Makan berdua empat puluh tujuh ribu, Mas."* | `warteg_ibu_reaction` (sisi `-X`, override *headroom* longgar!) · `tense_dilemma` | Ibu `deadpan` + `smirk_pede`, konde 100% aman di bawah **UI Card (`dark`):** `TAGIHAN TAHAP 1 \| Modal Raka: Rp15.000 \| Makan Berdua: Rp47.000`. · `thud_soft` |
| **b06a** | `14.3–15.3` | **Misdirection 2 — Bagian A (`false_relief`)** | `neighbor` (`counterpart_spoken`) | `[playful][warm]` *"Eh, tanggung Mas!"* | `warteg_neighbor_reaction` (override mundur, *lip-sync* jelas di Neighbor + Raka di kanan!) · `warm_warteg` | Neighbor tersenyum playful menatap Raka (tidak salah kira Raka bicara!); Raka sempat tersenyum lega `sparkle_hope`. · `chime_relief` |
| **b06b** | `15.3–17.8` | **Misdirection 2 — Bagian B (`plot_twist`, `visual_payoff`)** | `neighbor` (`counterpart_spoken`) | `[warm][fast]` *"Sekalian tambahin dua bungkus rendang buat di kos!"* | `whip_pan` → `warteg_bench_two_shot` (override mundur anti-clipping) · `panic_peak` | Neighbor ceria menunjuk etalase (`happy_arc`), Raka langsung `double_take` + `jaw_drop` + `shocked_dots` + `sweat_flood`! **J-Cut `error_beep` (`-0.2s`)** + `whip_pan`. |
| **b07** | `17.8–20.8` | **Snowball #2 (180° Lock Sisi `-X` Tight)** | `ibu` (`counterpart_spoken`) | `[calm][deadpan]` *"Oh iya, tambah dua bungkus... total sembilan puluh lima ribu, Mas."* | `warteg_ibu_skakmat_low` (TETAP sisi `-X`, tanpa *jump cut* 180°! *Headroom* aman!) · `panic_peak` | Ibu `deadpan` + `shrug_helpless` + `kantong_belanja`. **Replay-Trigger UI Card (`danger`):** `ESKALASI BASA-BASI \| Modal Raka: Rp15.000 \| Makan: Rp47.000 \| +2 Bungkus: Rp95.000`. · `vine_boom` |
| **b08** | `20.8–23.2` | **Menyerah In-World (Panic dari Frame 1)** | `hero` (`raka_spoken`) | `[fast][desperate]` *"Bu, uang aku cuma lima belas ribu... cuci piring aja, boleh?"* | `b08_a` (`warteg_vertigo_panic`) → `b08_b` (`warteg_hero_medium`) · `panic_peak` → `tense_dilemma` | Raka **langsung `pleading` + `sweat_flood` + `plead_hands` sejak frame pertama** (tanpa senyum!). · `heartbeat_loud` |
| **b09a** | `23.2–24.1` | **Punchline Bagian A — Cut Langsung ke Ibu (`-X`)** | `ibu` (`counterpart_spoken`) | `[calm]` *"Nggak usah Mas..."* | `warteg_ibu_reaction` (TETAP sisi `-X`, medium) · `warm_warteg` | Cut langsung ke Ibu saat Bagian A mulai (`awkward_smile` ramah, menipu Raka!). · `chime_relief` |
| **b09_react** | `24.1–24.68` (`0.58s`) | **Reaction Cut Raka Lega (`comedic_timing`, `false_relief`)** | `null` (`silent_action`) | *(Hening `0.58s` — Raka menghela napas lega)* | `warteg_hero_closeup` (`hideActors: ["neighbor"]`) · `warm_warteg` | Raka menghela napas lega (`sparkle_hope` + `sparkle_aura` + `awkward_grin`) sebelum kena skakmat akhir. |
| **b09b** | `24.68–27.4` | **Punchline Bagian B — Callback Deadpan (`irony`, `visual_payoff`)** | `ibu` (`counterpart_spoken`) | `[deadpan][slowly]` *"tapi tenaga gratis nggak boleh ditolak. Ke belakang ya."* | `hard_cut` → `warteg_ibu_reaction_tight` (TETAP sisi `-X`, lebih rapat!) · `comedic_freeze` | Ibu `deadpan` + `smug_arch` + `smirk_pede`, tempo diperlambat (`1.18x`). **J-Cut `vine_boom` tipis (`-0.2s`, vol `0.42`)**. |
| **b10_hold** | `27.4–29.4` (`2.00s`) | **Closing Hold Pasrah In-World (`closing_cta`)** | `null` (`silent_action`) | *(Hening `2.00s` — tanpa menatap kamera)* | `warteg_hero_defeat_high` (override mundur, *slow push-in* `<= 3.5%`, kepala utuh di bawah CTA!) · `comedic_freeze` | Raka menunduk pasrah mata spiral **`blank_void` (`◎ ◎`)**, **`autoBlink: false`**, `dark_gloom`, `lookAtCamera: false`. **CTA Card (`2.00s`):** *"Pernah kejebak basa-basi nawarin bayarin, malah kena bon berkali lipat? 👇"* · `crickets_awkward` |

---

## Paket Publikasi Final (YouTube Shorts / TikTok / Instagram Reels)

- **Judul Utama (Rekomendasi — Bebas Spoiler):**
  `Niat Basa-Basi Bayarin di Warteg, Eh Malah Beneran Diiyakan! 😭 | Drama Warteg #06`
- **Alternatif Judul:**
  - *Versi Budaya Sosial:* `Hukum Basa-Basi Indonesia yang Gagal Total di Warteg! 😅 | Drama Warteg #06`
  - *Versi Modal Tipis:* `Modal 15 Ribu Sok Basa-Basi Bayarin di Warteg, Berakhir Kacau! 😭 | Drama Warteg #06`
- **Deskripsi (YouTube Shorts / Reels / TikTok):**
  Cuma niat menjalankan sopan santun khas Indonesia—nawarin bayarin makan padahal uang di meja pas-pasan 15 ribu. Kirain bakal ditolak halus kayak biasa, eh ternyata lawannya malah lupa aturan basa-basi... dan Ibu Warteg ikut kasih penutup paling tak terduga! 🍛💸

  Pernah kejebak basa-basi nawarin bayarin, eh temennya malah langsung bilang makasih? Cerita pengalaman paling nyesekmu di kolom komentar! 👇

  #dramawarteg #warteg #basabasi #sliceoflife #relate #komedi #animasi3d #shortsindonesia
- **Pinned Comment:**
  `Pernah kejebak basa-basi nawarin bayarin, eh malah kena bon berkali lipat? Cerita kejadian paling nyesekmu di bawah 👇`
