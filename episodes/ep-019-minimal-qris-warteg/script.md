# Episode #19 — Bayar QRIS, Kena Minimal Belanja (`ep-019-minimal-qris-warteg`)

> **Serial:** Drama Warteg (#08) — *100% Full-Dialogue In-World Escalation Sketch (`pure_diegetic`)*
> **Stage:** `stage_warteg` — Warteg Bahari V2 (`slot_hero_sit: -0.42`, `slot_neighbor_sit: +0.54`, jarak aman `0.96m`) · `warm_warteg` (Bright Feed Pop) · `cashOnlySign: false`
> **Aturan Mutlak v6.0:** Nol narator, nol `raka_inner`, nol 4th-wall. Beat twist dipecah per klausa (`b02a/b02b`, `b06a/b06b`, `b09a→b09_react→b09b`).
> **ABT + Hook Gatekeeper (`abtGate`):**
> - **In Medias Res (0–3s):** `TRUE` — 00:00 Raka langsung minta bayar QRIS nasi telur Rp9.000 dengan dompet kosong di meja.
> - **AND:** Raka selesai makan, dompet kosong, saldo e-wallet pas Rp9.000, mau bayar QRIS.
> - **BUT:** Misdirection 1 — Ibu Warteg bilang QRIS bisa, lalu "minimal belanja Rp20.000". Misdirection 2 — Mas Sebelah sok bantu "genapin pesanan", malah nambah ayam bakar + es teh dua dan menulisnya atas nama Raka (total Rp35.000).
> - **THEREFORE:** Raka menyerah menawar cuci piring; Ibu menutup deadpan dengan callback "minimal dua puluh piring".
> - **Irony / Open Ending & Zero Preachy Moral:** `TRUE`.
> **Target:** `~27–29 detik` (`~88 kata`, termasuk `0.25s` jeda kaget, `0.55s` reaction cut, `2.00s` closing hold)
> **Suara TTS:** `hero` Raka = `Puck` · `ibu` Ibu Warteg = `Kore` (ramah-deadpan) · `neighbor` Mas Sebelah = `Fenrir` (santai polos tanpa dosa)
> **Banner Hook (≤40 char):** `QRIS DITOLAK, SALDO CUMA 9RB?!`
> **Prop (terdaftar di `prop_anchors`):** `piring_nasi_kosong`, `dompet_kosong`, `es_teh_manis`, `toples_kerupuk`, `piring_nasi_lauk` (milik Mas Sebelah)

---

## AV Beat Sheet v6.0

| Beat | Estimasi | Fase | Speaker & Delivery | TTS Tags + Dialog Verbatim | Kamera & Blocking | Acting / Visual Cue / UI / SFX |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **b01** | `00:00–02.4` | Hook (1 shot stabil, wajah dulu) | `hero` `raka_spoken` | `[polite][cheerful]` *"Bu, bayar QRIS ya! Nasi telur sembilan ribu, kan?"* | `warteg_hook_pullout` (`hideActors:["neighbor"]`), wajah Raka + `piring_nasi_kosong` + `dompet_kosong` di meja · `warm_warteg` | Raka `happy_arc` percaya diri, ponsel di tangan. **Banner:** `QRIS DITOLAK, SALDO CUMA 9RB?!` · `whoosh_fast` + `pop_ui` |
| **b02a** | `02.4–03.8` | Misdirection 1A (`false_relief`) | `ibu` `counterpart_spoken` | `[warm][smiling]` *"Bisa banget, Nak, QRIS aman..."* | `warteg_ibu_reaction` (sisi `-X`, headroom longgar) · `warm_warteg` | Ibu tersenyum ramah mengangguk. `chime_relief` |
| **b02b** | `03.8–05.5` | Misdirection 1B (`plot_twist`, `visual_payoff`) | `ibu` `counterpart_spoken` | `[calm][deadpan]` *"minimal belanja dua puluh ribu."* | `whip_pan` → `warteg_ibu_reaction_tight` (tetap `-X`) · `tense_dilemma` | Ibu deadpan `smirk_pede`. J-Cut `error_beep` (-0.2s) |
| **b03_shock** | `05.5–05.75` | Jeda kaget (`silent_action`, `0.25s`) | `null` | *(hening)* | `warteg_hero_panic_dutch` (`hideActors:["neighbor"]`) | Raka `shock_recoil` + `sweat_drop`. `thud_soft` |
| **b03** | `05.75–08.3` | Eskalasi 1 + reveal modal (≥1.3s) | `hero` `raka_spoken` | `[fast][awkward]` *"Hah?! Dompetku kosong, saldo cuma sembilan ribu!"* | `b03_a` `warteg_hero_panic_dutch` → `b03_b` `warteg_table_money_reveal` (≥1.3s, headroom bersih) | `dompet_kosong` ditahan ≥1.3s. **UI Card (`light`):** `TAGIHAN Rp9.000 \| MINIMAL QRIS Rp20.000 \| SALDO Rp9.000` |
| **b04** | `08.3–10.4` | False ally — Mas Sebelah | `neighbor` `counterpart_spoken` | `[warm][playful]` *"Tenang, Mas, aku bantuin genapin pesananmu!"* | `warteg_bench_two_shot` (override mundur, jarak `0.96m`) · `warm_warteg` | Mas Sebelah `smug_lean` menoleh santai, `piring_nasi_lauk` miliknya terlihat. `pop_ui` |
| **b05** | `10.4–11.7` | Harapan palsu Raka | `hero` `raka_spoken` | `[relieved][warm]` *"Serius? Makasih banget, Mas!"* | `warteg_hero_closeup` | Raka berbinar lega `pleading` → `happy_arc`. `chime_relief` |
| **b06a** | `11.7–13.6` | Misdirection 2A (`false_relief`) | `neighbor` `counterpart_spoken` | `[cheerful][casual]` *"Bu, tambahin ayam bakar sama es teh dua,"* | `warteg_neighbor_reaction` (kamera di sisi `+X` tetap) · `warm_warteg` | Mas Sebelah melambai ke Ibu; Raka tersenyum menunggu. `pop_ui` |
| **b06b** | `13.6–16.0` | Misdirection 2B (`plot_twist`, `visual_payoff`) | `neighbor` `counterpart_spoken` | `[easy][guileless]` *"tagihannya Mas ini aja, dompetku ketinggalan."* | `whip_pan` → `warteg_vertigo_panic` (Raka) · `panic_peak` | Raka `shock_recoil` + `panic_wide`. J-Cut `error_beep`. **UI Card (`danger`):** `TOTAL BARU Rp35.000` |
| **b07** | `16.0–18.0` | Ibu menutup hitungan | `ibu` `counterpart_spoken` | `[calm][deadpan]` *"Jadi tiga puluh lima ribu, Nak."* | `warteg_ibu_skakmat_low` (tetap `-X`) · `comedic_freeze` | Ibu mengetuk kalkulator santai. `vine_boom` tipis |
| **b08** | `18.0–21.0` | Raka menyerah in-world | `hero` `raka_spoken` | `[pleading][defeated]` *"Ya udah, Bu... aku cuci piring aja deh."* | `warteg_hero_panic_dutch` → `warteg_hero_defeat_high` | Raka memelas langsung sejak frame 1, `dark_gloom`. `sad_trombone` pendek |
| **b09a** | `21.0–22.6` | Callback — harapan palsu (`false_relief`) | `ibu` `counterpart_spoken` | `[warm][smiling]` *"Boleh, cuci piring aja..."* | `warteg_ibu_reaction` (`-X`) | Ibu mengangguk ramah. `chime_relief` |
| **b09_react** | `22.6–23.15` (`0.55s`) | Reaction cut lega (`comedic_timing`, `false_relief`) | `null` `silent_action` | *(hening)* | `warteg_hero_medium` | Raka menghela lega, bahu turun, senyum tipis |
| **b09b** | `23.15–25.0` | Punchline ironis (`plot_twist`, `irony`) | `ibu` `counterpart_spoken` | `[calm][deadpan][slowly]` *"minimal dua puluh piring, Nak."* | `warteg_ibu_reaction_tight` (`-X`) · `comedic_freeze` | Ibu `smug_arch`. J-Cut `vine_boom` (-0.2s) |
| **b10_hold** | `25.0–27.0` (`2.00s`) | Closing hold (`closing_cta`) | `null` `silent_action` | *(hening 2.00s, tanpa menatap kamera)* | `warteg_hero_defeat_high` (push-in ≤3.5%, kepala utuh di bawah CTA) | Raka `blank_void` `◎ ◎`, `autoBlink:false`, `lookAtCamera:false`. **CTA Card:** *"Pernah kena minimal belanja pas bayar QRIS? Ceritain 👇"* · `crickets_awkward` |

---

## Paket Publikasi 4-Layer SEO (Bebas Spoiler)

- **Judul Utama:** `Bayar QRIS di Warteg Kirain Aman, Ternyata Ada "Syarat" Lain! 😭 | Drama Warteg #08`
- **Alternatif:**
  - `Saldo Pas-pasan, Dibantu Orang Sebelah, Malah Makin Parah 😅 | Drama Warteg #08`
  - `Niat Bayar QRIS Sembilan Ribu di Warteg... Berakhir Gini 🍛 | Drama Warteg #08`
- **Caption:** Saldo pas-pasan, niat bayar QRIS sembilan ribu doang. Eh, ada aja yang bikin tagihan membengkak. 🍛💸
- **Pinned Comment:** `Pernah kena "minimal belanja" pas mau bayar QRIS di warung kecil? Ceritain di sini 👇`
- **Hashtags:** `#SliceOfLife3D #AnimasiIndonesia #Shorts #DramaWarteg #QRIS #AnakRantau`
