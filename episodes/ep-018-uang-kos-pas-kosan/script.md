# Episode #18 — Bayar Kos Uang Pas, Malah Kena Denda Tamu (`ep-018-uang-kos-pas-kosan`)

> **Serial:** Drama Kosan (#01 — v6.0 Pure Diegetic) — *100% Full-Dialogue In-World Escalation Sketch (`pure_diegetic`)*  
> **Stage:** `stage_kosan` — **Kamar Kosan Anak Rantau (Golden Hour)** (`slot_kosan_desk`, `slot_kosan_bed`, `slot_kosan_door`) · `golden_hour_kosan` (Bright Feed Pop, tanpa `night_kosan`)  
> **Aturan Mutlak v6.0:** Nol narator, nol *inner monologue* (`raka_inner`), nol *4th-wall* (`look_at_camera` / `fourth_wall_stare`), nol shot layar monitor teks kecil. Seluruh beat *twist* dipecah per klausa (`b02a`/`b02b`, `b06a`/`b06b`, `b09a`→`b09_react`→`b09b`) agar 0% kebocoran subtitle.  
> **ABT + Hook Gatekeeper (`abtGate`):**
> - **In Medias Res (`0–3s`):** `TRUE` — Detik `00:00.0` langsung masuk ke Raka yang dengan bangga menyodorkan uang kos pas `Rp800.000` di meja kepada Ibu Kos (Bu Rohmah).
> - **ABT Structure:** Raka sudah menyiapkan uang sewa kos pas `Rp800.000` di meja untuk Bu Rohmah (**AND**) → TETAPI lewat *misdirection* lapis pertama Bu Rohmah memuji Raka lalu menaikkan iuran listrik `Rp50.000` (`Rp850.000`), lalu lewat *misdirection* lapis kedua Teman Kos Sebelah yang sok membela malah membocorkan dirinya sering numpang menginap, mengecas, dan memasak di kamar Raka sehingga Bu Rohmah menjatuhkan denda tamu jadi `Rp1.000.000` (**BUT**) → OLEH KARENA ITU Raka panik menyangkal temannya karena uangnya cuma `Rp800.000`, dan Bu Rohmah menutup secara deadpan dengan *callback* *"khusus anak kos rapi"* menyuruh Raka bayar `Rp800.000` dulu sambil menyita galon dan kipas angin (**THEREFORE**).
> - **Irony / Open Ending & Zero Preachy Moral:** `TRUE` — Ditutup *callback* deadpan *"khusus anak kos rapi"* + sita galon & kipas angin + `blank_void` tanpa menggurui.
> **Target Durasi & Kata:** `~27–30 detik` (`94 kata` verbatim, termasuk `0.25s` jeda kaget, `0.58s` reaction cut lega, & `2.00s` closing hold)  
> **Rekomendasi Suara Google AI Studio TTS:**
> - `hero` (**Raka**, `slot_kosan_desk`): **`Puck`** (`raka_spoken`, `lipSync: true`)
> - `ibu` (**Ibu Kos Bu Rohmah**, `slot_kosan_door`): **`Kore`** (`counterpart_spoken`, ramah-*deadpan*, `lipSync: true`)
> - `friend` (**Teman Kos Sebelah**, `slot_kosan_bed`): **`Fenrir`** (`counterpart_spoken`, santai polos tak tahu diri, `lipSync: true`)

---

## AV Beat Sheet v6.0 (`b01`–`b10_hold`)

| Beat | Estimasi | Fase Komedi | Speaker & Delivery | TTS Tags + Dialog Verbatim (100% Sama Subtitle) | Kamera & Blocking (`stage_kosan`) | Acting, Ekspresi 3D & UI / SFX |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **b01** | `00:00.0–02.5` | **Hook Uang Pas (1 Shot Stabil)** | `hero` (`raka_spoken`) | `[polite][smiling]` *"Bu Rohmah, uang kos delapan ratus ribu udah pas ya!"* | 1 shot stabil `kosan_hook_pullout` (Crash Pull-Out wajah ekspresif Raka + `uang_tunai` & `kertas_tagihan_kos` di meja!) · `golden_hour_kosan` | Raka `happy_arc` + `tolak_halus` sopan menunjuk meja. **Banner:** `BAYAR KOS UANG PAS, MALAH KENA DENDA?!` · `whoosh_fast` + `pop_ui` |
| **b02a** | `02.5–03.9` | **Misdirection 1 — Bagian A (`false_relief`)** | `ibu` (`counterpart_spoken`) | `[warm][smiling]` *"Wah, Raka anak kos paling rapi..."* | `kosan_door_counterpart` (ambang pintu terbuka, headroom bersih di bawah UI!) · `golden_hour_kosan` | Bu Rohmah tersenyum ramah mengangguk memuji (`awkward_smile`). · `chime_relief` |
| **b02b** | `03.9–05.7` | **Misdirection 1 — Bagian B (`plot_twist`, `visual_payoff`)** | `ibu` (`counterpart_spoken`) | `[calm][deadpan]` *"cuma listrik bulan ini naik lima puluh ribu."* | `whip_pan` → `kosan_door_counterpart_tight` (180° lock sisi pintu yang sama, lebih rapat!) · `tense_dilemma` | Bu Rohmah `deadpan` + `smirk_pede`, tanpa rasa bersalah. **J-Cut `error_beep` (`-0.2s`)** + `whip_pan`. |
| **b03_shock** | `05.7–05.95` (`0.25s`) | **Jeda Kaget Raka** | `null` (`silent_action`) | *(Hening kaget `0.25s`)* | `kosan_dutch_panic` · `tense_dilemma` | Raka `shock_recoil` + `panic_wide` + `sweat_drop` (jeda syok `0.25s`). · `thud_soft` |
| **b03** | `05.95–08.2` | **Eskalasi 1 + Reveal Uang & Tagihan (`>= 1.3s`)** | `hero` (`raka_spoken`) | `[fast][awkward]` *"Loh?! Uangku beneran tinggal delapan ratus ribu, Bu!"* | `b03_a` (`kosan_dutch_panic`) → `b03_b` (`>= 1.3s`, `kosan_desk_macro` menyorot `uang_tunai` + `kertas_tagihan_kos` di meja!) · `tense_dilemma` | Raka gugup `pleading` + `sweat_drop`; visual modal ditahan `>= 1.3s` bersama **UI Card (`light`):** `TAGIHAN KOS RAKA \| Uang Pas: Rp800.000 \| +Listrik: Rp850.000`. |
| **b04** | `08.2–10.3` | **False Ally — Teman Kos Sok Bantu** | `friend` (`counterpart_spoken`) | `[warm][playful]` *"Santai Ka, biar aku jelasin ke Bu Rohmah!"* | `kosan_two_shot_desk_friend` (Raka di meja + Teman santai di tepi kasur, anti-clipping!) · `golden_hour_kosan` | Teman `happy_arc` + `smug_lean` pede menoleh ke Raka; Raka mulai berharap. · `pop_ui` |
| **b05** | `10.3–11.5` | **Harapan Palsu Raka** | `hero` (`raka_spoken`) | `[smiling][warm]` *"Serius? Bilang aku irit ya!"* | `kosan_hero_orbit_smug` (Lateral Parallax Orbit) · `golden_hour_kosan` | Raka berbinar lega (`sparkle_hope` + `sparkle_aura` + `happy_arc`). · `chime_relief` |
| **b06a** | `11.5–13.0` | **Misdirection 2 — Bagian A (`false_relief`)** | `friend` (`counterpart_spoken`) | `[warm][polite]` *"Bu, Raka itu paling irit di kosan..."* | `kosan_bed_pressure` (kamera menyorot pembicara aktif Teman dengan *lip-sync* jelas menghadap pintu!) · `golden_hour_kosan` | Teman sok iba berbicara sopan ke arah Bu Rohmah di pintu (`awkward_smile` + `lean_in_curious`). |
| **b06b** | `13.0–15.4` | **Misdirection 2 — Bagian B (`plot_twist`, `visual_payoff`)** | `friend` (`counterpart_spoken`) | `[playful][fast]` *"makanya aku sering numpang nginep, ngecas, sama masak di sini!"* | `whip_pan` → `kosan_two_shot_desk_friend` (`cup_mie_instan` & `mug_kopi_kos` terlihat di meja + reaksi Raka langsung di frame!) · `panic_peak` | Teman polos ceria (`happy_arc`), Raka langsung `double_take` + `jaw_drop` + `shocked_dots` + `sweat_flood`! **J-Cut `error_beep` (`-0.2s`)** + `whip_pan`. |
| **b07** | `15.4–18.3` | **Snowball #2 — Skakmat Sejuta (180° Lock Pintu)** | `ibu` (`counterpart_spoken`) | `[calm][deadpan]` *"Oh, tamu nginep? Denda tamu, totalnya pas sejuta, Ka."* | `kosan_low_angle_door` (TETAP sisi pintu yang sama, low-angle mengintimidasi, headroom aman!) · `panic_peak` | Bu Rohmah `deadpan` + `shrug_helpless`. **Replay-Trigger UI Card (`danger`):** `TOTAL KOS BULAN INI \| Sewa: Rp800.000 \| +Listrik: Rp850.000 \| +Denda Tamu: Rp1.000.000`. · `vine_boom` |
| **b08** | `18.3–21.0` | **Menyerah In-World (Panic dari Frame 1)** | `hero` (`raka_spoken`) | `[fast][desperate]` *"Bu, uangku cuma delapan ratus... dia bukan tamuku!"* | `b08_a` (`kosan_vertigo_panic`) → `b08_b` (`kosan_ots_door_to_hero`) · `panic_peak` → `tense_dilemma` | Raka **langsung `pleading` + `sweat_flood` + `plead_hands` sejak frame pertama** (tanpa senyum!). · `heartbeat_loud` |
| **b09a** | `21.0–22.4` | **Punchline Bagian A — Cut Langsung ke Bu Rohmah** | `ibu` (`counterpart_spoken`) | `[warm][calm]` *"Tenang Ka, khusus anak kos rapi..."* | `kosan_door_counterpart` (TETAP sisi pintu, medium) · `golden_hour_kosan` | Cut langsung ke Bu Rohmah dengan senyum ramah menipu (`awkward_smile`). · `chime_relief` |
| **b09_react** | `22.4–22.98` (`0.58s`) | **Reaction Cut Raka Lega (`comedic_timing`, `false_relief`)** | `null` (`silent_action`) | *(Hening `0.58s` — Raka menghela napas lega)* | `kosan_hero_closeup` · `golden_hour_kosan` | Raka menghela napas lega (`sparkle_hope` + `sparkle_aura` + `awkward_grin`) sebelum skakmat akhir. |
| **b09b** | `22.98–25.7` | **Punchline Bagian B — Callback Deadpan (`irony`, `visual_payoff`)** | `ibu` (`counterpart_spoken`) | `[deadpan][slowly]` *"delapan ratus dulu, galon sama kipasnya Ibu sita ya."* | `hard_cut` → `kosan_door_counterpart_tight` (TETAP sisi pintu, lebih rapat!) · `comedic_freeze` | Bu Rohmah `deadpan` + `smug_arch` + `smirk_pede`, tempo sedikit lebih lambat. **J-Cut `vine_boom` tipis (`-0.2s`, vol `0.42`)**. |
| **b10_hold** | `25.7–27.7` (`2.00s`) | **Closing Hold Pasrah In-World (`closing_cta`)** | `null` (`silent_action`) | *(Hening `2.00s` — tanpa menatap kamera)* | `kosan_hero_medium` (override mundur, *slow push-in* `<= 3.5%`, kepala utuh di bawah CTA, kipas & galon terlihat di latar!) · `comedic_freeze` | Raka menunduk pasrah mata spiral **`blank_void` (`◎ ◎`)**, **`autoBlink: false`**, `dark_gloom`, `lookAtCamera: false`. **CTA Card (`2.00s`):** *"Kalau teman kosmu bikin kamu kena denda Ibu Kos, suruh dia patungan atau langsung kunci pintu? 👇"* · `crickets_awkward` |

---

## Paket Publikasi 4-Layer SEO (Bebas Spoiler)

- **Judul Utama (Rekomendasi — Bebas Spoiler):**
  `Bayar Kos Uang Pas, Eh Teman Sebelah Ikut 'Membantu' Ngomong ke Ibu Kos! 😭 | Drama Kosan #01`
- **Alternatif Judul:**
  - *Versi Relate Anak Kos:* `Niat Bayar Kos Uang Pas 800 Ribu, Malah Kena Denda Gara-Gara Teman! 😅 | Drama Kosan #01`
  - *Versi Ibu Kos:* `Ibu Kos Ngetok Pintu pas Tanggal Tua, Terus Temanmu Keceplosan... 💀 | Drama Kosan #01`
- **Deskripsi (YouTube Shorts / Reels / TikTok):**
  Sudah siapin uang sewa kos pas 800 ribu di meja biar aman saat Bu Rohmah datang menagih. Eh, baru mulai ngobrol sudah kena kenaikan listrik... dan teman kos sebelah yang niat "membantu" malah keceplosan hal yang paling bikin jantung copot! 🏠💸

  Kalau kamu di posisi Raka—teman kos yang sering numpang malah bikin kamu kena denda Ibu Kos, kamu suruh dia patungan atau langsung kunci pintu kamar? Tulis di komentar! 👇

  #dramakosan #anakkos #ibukos #sliceoflife #relate #komedi #animasi3d #shortsindonesia
- **Pinned Comment:**
  `Kalau teman kos yang sering numpang malah bikin kamu kena denda Ibu Kos, kamu suruh dia patungan atau langsung kunci pintu kamar? Cerita dong 👇`
