# Episode #07 — Kalkulator Gaib (`ep-007-kalkulator-gaib-warteg`)

> **Serial:** Drama Warteg (#01)  
> **Stage:** `stage_warteg` (`stage_manifests/stage_warteg.stage_manifest.json`)  
> **Delivery Mode:** `inner_monologue_4th_wall` (80% Inner Monologue POV Raka + 20% Breaking the 4th Wall, 0 Narator Pihak Ketiga)  
> **Anti-Halusinasi Cerita:** 1 Premis Tunggal (*menu sama persis, harga beda jauh*) · Face-First Hook (`00:00.0`) · What You Say = What We See · Setup Eksplisit (`Rp15.000` vs `Rp27.000`) · Strict Prop Relevance (`cashOnlySign: false`)  
> **Target Durasi:** **21–24 detik** (~58 kata, batas keras `< 26 detik`)  
> **Suara Google AI Studio TTS:**  
> - `hero` (Raka / `slot_hero_sit`, postur `sitting`): **`Puck`** (`raka_spoken` & `raka_fourth_wall` pakai `lipSync: true`; `raka_inner` pakai `lipSync: false` + filter audio suara batin)  
> - `neighbor` (Mas Sebelah / `slot_neighbor_sit`, postur `sitting`): **`Fenrir`** (santai, cepat)  
> - `ibu` (Ibu Warteg / `slot_ibu_warteg`, postur `standing`): **`Aoede`** (hangat, ramah-deadpan tanpa dosa)

---

## Struktur Beat (`b01`–`b09`), Naskah Verbatim, & Story Prop Binding

| Beat | Fase & Waktu | Tipe Delivery | Speaker | Naskah (VO & 100% Verbatim Subtitle) | `camera_role`, Akting, `required_props`, & SFX |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **b01** | **Beat 1 (Face-First Hook & Setup Eksplisit)** `0.0–2.8s` | `counterpart_spoken` | `neighbor` | Bu, nasi, ayam, orek, es teh. Berapa? | Hook `KALKULATOR GAIB WARTEG`. `pressure_group` (`warteg_neighbor_reaction`, wajah Mas Sebelah + `piring_nasi_lauk` & `es_teh_manis` terlihat jelas dari depan/samping, BUKAN punggung). `cashOnlySign: false`. SFX: `pop_ui`. |
| **b02** | **Beat 2 (Patokan Harga A)** `2.8–4.4s` | `counterpart_spoken` | `ibu` | Lima belas ribu, Mas. | `counterpart_reaction` (`warteg_ibu_reaction`): Ibu Warteg di balik etalase lauk menjawab santai tanpa daftar harga. `required_props`: etalase lauk (`cashOnlySign: false`). SFX: `chime_relief`. |
| **b03** | **Beat 3 (Reaksi Batin & Setup Kartu UI)** `4.4–8.0s` | `raka_inner` | `hero` | Mantap, lauk gue persis sama. Aman lah lima belas ribu. | `hero_medium` (`warteg_hero_medium`, lirik piring sendiri di meja) → `hero_closeup_tension` (`warteg_hero_closeup`, senyum lega, `lipSync: false`). **Kartu UI Setup:** `LAUK SAMA PERSIS` \| `Harusnya: Rp15.000`. `required_props`: `piring_nasi_lauk`, `es_teh_manis`. SFX: `thud_soft`. |
| **b04** | **Beat 4 (Pancingan Ibu Warteg)** `8.0–9.6s` | `counterpart_spoken` | `ibu` | Masnya pakai apa aja? | `counterpart_reaction` (`warteg_ibu_reaction`): Ibu Warteg bertanya santai dari balik etalase. SFX: `clock_tick`. |
| **b05** | **Beat 5 (Menu Sama Persis + Jeda Tatap 0.5s)** `9.6–13.0s` | `raka_spoken` | `hero` | Sama persis, Bu. Nasi, ayam, orek, es teh. | `hero_medium` (`warteg_hero_medium`, `lipSync: true`, pede, `piring_nasi_lauk` & `es_teh_manis` terlihat jelas di atas meja) → `holdTail` `0.50s` cut ke `counterpart_reaction` (`tense_dilemma`): Ibu Warteg diam memandang Raka. `required_props`: `piring_nasi_lauk`, `es_teh_manis`. |
| **b06** | **Beat 6 (Konsekuensi Harga B)** `13.0–15.4s` | `counterpart_spoken` | `ibu` | Dua puluh tujuh ribu, Mas. | `counterpart_reaction` (`warteg_ibu_reaction`, `tense_dilemma`): Ibu Warteg menjawab santai tanpa dosa. SFX: `error_beep`. |
| **b07** | **Beat 7 (Klimaks + Replay-Trigger UI Card)** `15.4–18.4s` | `raka_inner` | `hero` | Hah?! Lauknya sama persis, bedanya di mana?! | `hero_closeup_tension` (`warteg_hero_closeup`, `panic_peak`): `micro_tremble` + smooth decay, `panic_wide`, `wavy_panic`, `sweat_flood`, `lipSync: false`. **Replay-Trigger UI Card (`glass_overthinking_card`):** **`KALKULATOR WARTEG`** \| **`Mas Sebelah: Rp15.000`** \| **`Raka (Lauk Sama): Rp27.000`**. `required_props`: `piring_nasi_lauk`, `es_teh_manis`. SFX: `vine_boom`, `heartbeat_loud`. |
| **b08** | **Beat 8 (4th Wall Punchline)** `18.4–21.5s` | `raka_fourth_wall` | `hero` | Serius nanya... rumus harga warteg tuh pakai ilmu apa sih? | `twist_reveal` (`warteg_fourth_wall_stare`, `comedic_freeze`, `hideActors: ["neighbor"]`): Raka menoleh ke kamera (`look_at_camera`, `deadpan`, `lipSync: true`). `required_props`: `piring_nasi_lauk`, `es_teh_manis`. |
| **b09** | **Beat 9 (Fourth Wall Stare + CTA)** `21.5–23.5s` | `raka_fourth_wall` | `null` | *(Hening deadpan 2.00s)* | `twist_reveal` (`warteg_fourth_wall_stare`, `comedic_freeze`): `fourth_wall_stare` (diam datar 2.0s, 1 kedipan pelan, slow push-in) + CTA `commentPrompt` (`2.00s`): *"Pernah ngalamin harga warteg beda padahal lauk sama?"*. SFX: `crickets_awkward`. |

---

## Paket Publikasi 4-Layer SEO (YouTube Shorts / TikTok / Reels)
- **Hook Judul Layar (`00:00.0`):** `KALKULATOR GAIB WARTEG`
- **Judul Video (Tanpa Spoiler):** `Lauknya Persis Sama, Kok Harganya Beda Jauh?! 😭 | Drama Warteg #01`
- **Caption:** Pesan nasi, ayam, orek, sama es teh yang sama persis kayak mas sebelah, eh pas bayar totalnya langsung melesat pakai rumus matematika gaib warteg!
- **Pinned Comment / Pemicu Komentar:** `Pernah ngalamin harga warteg beda padahal lauk sama?`
- **Hashtags:** `#dramawarteg #warteg #sliceoflife #relate #komedi #shorts`
