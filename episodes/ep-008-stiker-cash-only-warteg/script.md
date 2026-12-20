# Episode #08 — Jebakan Stiker Cash Only (`ep-008-stiker-cash-only-warteg`)

> **Serial:** Drama Warteg (#02)  
> **Stage:** `stage_warteg` ([`stage_warteg.stage_manifest.json`](file:///d:/Slice%20of%20Life/stage_manifests/stage_warteg.stage_manifest.json))  
> **Delivery Mode:** `inner_monologue_4th_wall` (80% Inner Monologue POV Raka + 20% Breaking the 4th Wall, 0 Narator Pihak Ketiga)  
> **ABT + Hook Gatekeeper (`abtGate`):**
> - **Cek (a) In Medias Res (0–3s):** `TRUE` — Detik 00:00.0 langsung *face-first* Raka selesai makan dengan HP `smartphone_qris`, membeberkan kesalahan fatal anak *cashless* tanpa intro.
> - **Cek (b) Struktur ABT:**
>   - **AND (Situasi + Keinginan):** Raka selesai makan di warteg dan mau langsung bayar scan QRIS.
>   - **BUT (Hambatan Mikro):** Ibu Warteg menagih Rp15.000 sambil menunjuk stiker `CASH ONLY`, di tas selempang Raka cuma ada HP/saldo digital, transfer ditolak, dan ATM terdekat berjarak dua kilometer.
>   - **THEREFORE (Keputusan/Reaksi):** Raka pasrah menatap kamera menyindir era *cashless* sambil membuktikan stiker `CASH ONLY` di etalase.
> - **Cek (c) Ironi / Open Ending (Zero Preachy Moral):** `TRUE` — Ditutup punchline ironis + pertanyaan terbuka pemicu komentar tanpa nasihat moral.
> **Target Durasi:** **27–29 detik** (batas keras `<= 30 detik`, tail akhir `1.0–1.2 detik`)  
> **Suara Google AI Studio TTS:**  
> - `hero` (Raka / `slot_hero_sit`, postur `sitting`): **`Puck`** (`raka_spoken` & `raka_fourth_wall` `lipSync: true`; `raka_inner` `lipSync: false` + EQ suara batin)  
> - `ibu` (Ibu Warteg / `slot_ibu_warteg`, postur `standing`): **`Aoede`** (ramah-deadpan tanpa dosa)  
> - `neighbor` (Mas Sebelah / `slot_neighbor_sit`, postur `sitting`): **`Fenrir`** (figuran di bangku sebelah)

---

## Struktur Beat (`b01`–`b10`), Naskah Verbatim, & Story Prop Binding

| Beat | Fase & Waktu (Target) | Tipe Delivery & Tag | Speaker | Naskah (VO & 100% Verbatim Subtitle) | `camera_role`, Akting, `required_props`, & SFX |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **b01** | **Beat 1 — Hook Tajam** `00:00–00:03.5` | `raka_inner` | `hero` | Kesalahan fatal anak cashless: makan dulu di warteg, baru nyari QRIS. | Badge `JEBAKAN CASH ONLY`. Face-First `warteg_hero_medium` → `warteg_hero_closeup` (`lipSync: false`, santai/pede, `smartphone_qris` di tangan kiri, `sling_bag` di bahu). SFX: `pop_ui`. |
| **b02** | **Beat 2a — Trigger Konflik** `00:03.5–00:05.8` | `raka_spoken` | `hero` | Bu, jadi berapa? Saya scan QRIS ya. | `warteg_hero_medium` (`lipSync: true`, menoleh ke etalase sambil pegang `smartphone_qris`). SFX: `chime_relief`. |
| **b03** | **Beat 2b — False Relief → Stiker Cash Only** `00:05.8–00:09.5` | `counterpart_spoken` · `tags: ["plot_twist"]` | `ibu` | Lima belas ribu, Mas... tapi cuma terima cash. | **2-Beat Twist:** `b03_relief` (`0.85s`, `warteg_hero_medium` Raka senyum lega) → J-Cut `error_beep` (`-0.2s`) → `b03_payoff` (`whip_pan` ke `warteg_cash_only_reveal`, stiker merah `PERHATIAN: CASH ONLY • TUNAI SAJA • NO QRIS` terlihat jelas). |
| **b04** | **Beat 3a — Eskalasi 1: Cek Tas/HP** `00:09.5–00:13.2` | `raka_inner` | `hero` | Hah?! Di tas cuma ada HP sama saldo digital doang lagi! | `warteg_hero_medium` (`tense_dilemma`, syok berkeringat `sweat_drop`, tatapan ke HP `smartphone_error` & tas selempang `sling_bag`, `lipSync: false`). SFX: `thud_soft`. |
| **b05** | **Beat 3b — Usaha Negosiasi Transfer** `00:13.2–00:15.2` | `raka_spoken` | `hero` | Transfer aja boleh nggak, Bu? | `warteg_hero_medium` (`lipSync: true`, memelas `pleading`, `nod_awkward`). SFX: `clock_tick`. |
| **b06** | **Beat 3c — Penolakan Datar** `00:15.2–00:17.5` | `counterpart_spoken` | `ibu` | Nggak bisa, Mas. Cash only. | `warteg_ibu_reaction` → `warteg_cash_only_reveal` (`tense_dilemma`, ekspresi datar/deadpan menunjuk stiker). |
| **b07** | **Beat 4a — Eskalasi 2: Solusi Nekat + Red UI Card** `00:17.5–00:20.4` | `raka_spoken` | `hero` | Saya nitip HP dulu buat lari ke ATM ya, Bu? | `warteg_hero_closeup` (`panic_peak`, panik maksimal `sweat_flood`, `lipSync: true`). **Red UI Card:** `WARTEG CASH ONLY` \| `Total Makan: Rp15.000` \| `Cash: Rp0 (Cuma QRIS)`. SFX: `vine_boom`, `heartbeat_loud`. |
| **b08** | **Beat 4b — Punchline Dingin ATM** `00:20.4–00:22.5` | `counterpart_spoken` | `ibu` | ATM-nya dua kilometer, Mas. | `warteg_ibu_reaction` (`panic_peak`, datar/deadpan). **Red UI Card** tetap terbaca di kiri atas. SFX: `error_beep`. |
| **b09** | **Beat 5a — 4th-Wall Break + Visual Proof Stiker** `00:22.5–00:27.3` | `raka_fourth_wall` | `hero` | Yang bilang hidup cashless itu gampang... belum pernah diuji stiker ini. | `b09a` (`warteg_fourth_wall_stare`, `look_at_camera`, pasrah/lelah) → **CUT CEPAT** ke `b09b` (`warteg_cash_only_reveal`, stiker merah `PERHATIAN CASH ONLY` tampil penuh saat frasa *"belum pernah diuji stiker ini."* + **CTA Card** muncul). |
| **b10** | **Beat 5b — Tail Rapat + CTA** `00:27.3–00:28.4` | `raka_fourth_wall` · `tags: ["closing_cta"]` | `null` | *(Tail `1.10s`)* | `warteg_fourth_wall_stare` (`comedic_freeze`, `fourth_wall_stare` deadpan `1.1s`) + **CTA Card:** *"Tim cek QRIS dulu sebelum makan, atau nekat dulu baru panik?"*. SFX: `crickets_awkward`. |

---

## Paket Publikasi 4-Layer SEO (YouTube Shorts / TikTok / Reels)
- **Hook Judul Layar (`00:00.0`):** `JEBAKAN CASH ONLY`
- **Judul Video (Tanpa Spoiler):** `Kesalahan Fatal Anak Cashless di Warteg! 😭 | Drama Warteg #02`
- **Caption:** Pede banget makan dulu di warteg baru nyari QRIS, eh pas mau bayar baru lihat stiker keramat di etalase dan ATM-nya dua kilometer!
- **Pinned Comment / Pemicu Komentar:** `Tim cek QRIS dulu sebelum makan, atau nekat dulu baru panik?`
- **Hashtags:** `#dramawarteg #warteg #cashless #qris #sliceoflife #komedi #shorts`
