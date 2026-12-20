# Episode #14 — Kalah Sama "Kayak Biasa" (`ep-014-kalah-sama-kayak-biasa`)

> **Serial:** Drama Warteg (#05) — *Arc Identitas Raka: MC Selalu Sial (30–45s)*  
> **Stage:** `stage_warteg` ([`stage_warteg.stage_manifest.json`](file:///d:/Slice%20of%20Life/stage_manifests/stage_warteg.stage_manifest.json)) · `cashOnlySign: false` · 20 Kamera Next-Gen  
> **Delivery Mode:** `inner_monologue_4th_wall` (80% Inner Monologue POV Raka + 20% Breaking the 4th Wall, 0 Narator Pihak Ketiga)  
> **Aturan Directing & QA (`ep-014+`):** Setiap shot/gerakan/posisi maksimal **`<= 2.0 detik`**, bebas pengulangan beruntun, dan kamera yang sama hanya boleh dipakai ulang setelah **minimal 3 scene (shot) berbeda** di antaranya.  
> **ABT + Hook Gatekeeper (`abtGate`):**
> - **Cek (a) In Medias Res (0–3s):** `TRUE` — Detik `00:00.0` dibuka langsung dengan Face-First Crash Pull-Out (`warteg_hook_pullout`) Raka yang apes dari pagi mengincar ayam goreng terakhir di meja kosong + Banner `DATANG PERTAMA, KENA SIAL 3X?!`.
> - **Cek (b) Struktur ABT:**
>   - **AND (Situasi + Keinginan):** Setelah hari yang sial dari pagi, Raka datang paling awal di warteg dan langsung memesan ayam goreng terakhir dengan harapan bisa makan siang dengan tenang.
>   - **BUT (Hambatan Mikro / Domino Sial 3 Lapis):** Mas Budi (pelanggan tetap) baru duduk cuma bilang *"kayak biasa"*; saat Raka kepedean bilang *"Makasih, Bu!"*, piring + ayam goreng terakhir malah meluncur ke meja Mas Budi. Saat Raka pasrah ganti telur balado, Ibu Warteg lupa pesanannya dan telurnya juga baru habis tinggal orek.
>   - **THEREFORE (Reaksi / Punchline):** Raka pasrah menatap kamera mempertanyakan apakah besok datang sebelum warteg buka pun ayam terakhirnya tetap jatuh ke Mas Budi.
> - **Cek (c) Ironi / Open Ending (Zero Preachy Moral):** `TRUE` — Ditutup punchline ironis khas MC selalu sial + pertanyaan terbuka pemicu komentar tanpa nasihat moral.
> **Target Durasi:** **34–40 detik** (`127 kata` verbatim, `clipType: "episode"`, envelope `ep-014+` `30–45 detik`)  
> **Suara Google AI Studio TTS:**  
> - `hero` (Raka / `slot_hero_sit`, postur `sitting`): **`Puck`** (`raka_inner` `lipSync: false` + filter audio batin v4.2; `raka_spoken` & `raka_fourth_wall` `lipSync: true`)  
> - `ibu` (Ibu Warteg / `slot_ibu_warteg`, postur `standing`): **`Kore`** (hangat-deadpan tanpa rasa bersalah)  
> - `neighbor` (Mas Budi / `slot_neighbor_sit`, postur `sitting`): **`Fenrir`** (santai penuh wibawa pelanggan tetap)

---

## Struktur Beat (`b01`–`b13` + `b13_hold`), Naskah Verbatim (127 Kata), & Rencana Pecah Shot (`<= 2.0s` / Shot)

| Beat | Fase & Estimasi | Tipe & Speaker | Arahan Google AI Studio + Naskah Verbatim (100% Sama Subtitle) | Strategi Visual & Pecah Shot (`<= 2.0s`, Cooldown Kamera `>= 3` Scene) |
| :--- | :--- | :--- | :--- | :--- |
| **b01** | **Hook MC Sial** `00:00.0–03.2` | `raka_inner` (`hero`) | `[sighs][fast]` *"Dari pagi udah apes terus. Minimal siang ini, ayam goreng terakhir itu punyaku."* | Dipecah 2 shot `<= 1.7s`: `b01_a` (`warteg_hook_pullout`, Face-First `sigh_heavy`, Banner `DATANG PERTAMA, KENA SIAL 3X?!`) → `b01_b` (`warteg_hero_medium`, `glance_side` ke etalase, meja Raka kosong). |
| **b02** | **Pesan Duluan** `03.2–05.8` | `raka_spoken` (`hero`) | `[smiling][firm]` *"Bu, nasi sama ayam goreng yang tinggal satu itu, ya."* | Dipecah 2 shot `<= 1.4s`: `b02_a` (`warteg_point_ots`, `point_forward` menunjuk etalase) → `b02_b` (`warteg_hero_orbit_smug`, senyum pede). |
| **b03** | **False Relief #1** `05.8–07.0` | `counterpart_spoken` (`ibu`) | `[warm]` *"Sebentar ya, Mas."* | 1 shot `<= 1.3s`: `warteg_ibu_reaction` (mengangguk ramah). SFX: `chime_relief`. |
| **b04** | **Mas Budi Datang** `07.0–08.5` | `counterpart_spoken` (`neighbor`) | `[warm][calm]` *"Bu, kayak biasa ya."* | 1 shot `<= 1.6s`: `warteg_neighbor_reaction` (Mas Budi baru duduk santai, mejanya juga kosong). |
| **b05** | **Kepedean Raka** `08.5–10.9` | `raka_inner` (`hero`) | `[playful][smiling]` *"Santai, aku datang duluan. Pesananku bentar lagi jadi kok."* | Dipecah 2 shot `<= 1.3s`: `b05_a` (`warteg_hero_closeup`, `awkward_smile` yakin) → `b05_b` (`warteg_table_money_reveal`, meja Raka kosong + `toples_kerupuk` di tengah). |
| **b06** | **Momen GR Fatal** `10.9–12.6` | `raka_spoken` (`hero`) | `[smiling][warm]` *"Wah, pas banget! Makasih, Bu!"* | 1 shot `<= 1.8s`: `warteg_bench_two_shot` (Raka melambai/senyum GR di bangku, meja kedua pelanggan masih kosong). |
| **b07** | **Sial #1 & #2 (`plot_twist`)** `12.6–16.0` | `counterpart_spoken` (`ibu`) | `[warm][smiling]` *"Ini Mas Budi, kayak biasa... pas banget ayamnya tinggal satu!"* | 3-shot twist `<= 1.6s`/shot: `b07_relief` (`0.85s`, `warteg_ibu_serve_tilt`, `false_relief`) → **J-Cut `error_beep` (`-0.2s`) + `whip_pan`** → `b07_payoff` (`<= 1.5s`, `warteg_neighbor_plate_macro`, `piring_nasi_lauk` + `es_teh_manis` meluncur mendarat di meja Mas Budi!) → `b07_payoff2` (`<= 1.3s`, `warteg_ibu_reaction_tight`, Ibu senyum puas). |
| **b08** | **Peak Panic + Malu** `16.0–19.2` | `raka_inner` (`hero`) | `[fast][serious]` *"Hah?! Itu ayam incaranku! Udah terlanjur bilang makasih lagi... malu banget!"* | Dipecah 2 shot `<= 1.7s`: `b08_a` (`warteg_hero_panic_dutch`, `panic_peak`, `micro_tremble`, `sweat_drop`) → `b08_b` (`warteg_vertigo_panic`, `blush_embarrassed`, dolly-zoom syok). |
| **b09** | **Taburan Garam** `19.2–20.5` | `counterpart_spoken` (`neighbor`) | `[warm][smiling]` *"Duluan ya, Mas."* | 1 shot `<= 1.4s`: `warteg_neighbor_reaction` (cooldown >= 8 scene! Mas Budi senyum santai depan piring penuhnya). |
| **b10** | **Usaha Pasrah Raka** `20.5–23.8` | `raka_spoken` (`hero`) | `[sighs][awkward]` *"Iya, Mas... Bu, saya pesan duluan tadi. Ganti telur balado aja deh."* | Dipecah 2 shot `<= 1.8s`: `b10_a` (`warteg_wide_establish`, kontras brutal meja Mas Budi penuh vs Raka kosong, `nod_awkward`) → `b10_b` (`warteg_hero_medium`, `pleading` memohon ke etalase). |
| **b11** | **Sial #3 (Skakmat)** `23.8–27.5` | `counterpart_spoken` (`ibu`) | `[warm][deadpan]` *"Oh iya, maaf Mas, Ibu lupa! Tapi telurnya barusan habis... tinggal orek sama kuah."* | Dipecah 2 shot `<= 1.95s`: `b11_a` (`warteg_ibu_skakmat_low`, `vine_boom`) → `b11_b` (`warteg_ibu_reaction`, **Replay-Trigger UI Card (`danger`):** `REKOR SIAL RAKA` \| `Datang #1 → Ibu Lupa` \| `Ayam Terakhir → Mas Budi` \| `Pengganti → Habis`). |
| **b12** | **Mental Kena** `27.5–30.9` | `raka_inner` (`hero`) | `[sighs][slowly]` *"Datang pertama, nunggu paling lama, kalah sama 'kayak biasa', sekarang tinggal sisa..."* | Dipecah 2 shot `<= 1.8s`: `b12_a` (`warteg_hero_defeat_high`, `dark_gloom`, `sigh_heavy`) → `b12_b` (`warteg_table_money_reveal`, tatapan kosong ke meja hampa vs `toples_kerupuk`). |
| **b13** | **4th Wall Punchline** `30.9–34.6` | `raka_fourth_wall` (`hero`) | `[deadpan][slowly]` *"Kalau besok aku datang sebelum wartegnya buka... ayam terakhirnya tetap buat Mas Budi, ya?"* | Dipecah 2 shot `<= 1.95s` (`b13a` & `b13b`): `b13a` (`warteg_fourth_wall_stare`, `look_at_camera`, deadpan) → `b13b` (`warteg_bench_two_shot`, Raka menoleh ke lensa sementara Mas Budi lahap makan di sampingnya). |
| **b13_hold** | **4th Wall Stare + CTA** `34.6–36.5` | `raka_fourth_wall` · `closing_cta` | *(Hening `1.90s` — kedipan pelan + snap push-in)* | `warteg_fourth_wall_snap` (`fourth_wall_stare`, `deadpan_glance_up`, `1.90s <= 2.0s` + **CTA Card** baru muncul setelah VO selesai). |

---

## Paket Publikasi 4-Layer SEO (Bebas Spoiler)

- **Hook Judul Layar (`00:00.0`):** `DATANG PERTAMA, KENA SIAL 3X?!`
- **Judul Video (Tanpa Spoiler):** `Udah Datang Paling Pagi di Warteg, Tetap Kalah Sama "Kayak Biasa"... 😭 | Drama Warteg #05`
- **Caption:** Dari pagi udah apes terus, niatnya siang ini cuma mau makan siang tenang dengan lauk incaran terakhir di warteg. Eh baru duduk 10 menit, datang pelanggan tetap yang cuma bilang dua kata... dan semesta langsung ikut ngerjain Raka 3 kali berturut-turut! 🍛😅
- **Pinned Comment / Pemicu Komentar:** `Pernah nggak lagi hari sial, sampai mau makan siang di warteg aja semesta ikut ngerjain? Cerita dong 👇`
- **Hashtags:** `#dramawarteg #warteg #sliceoflife #harisial #komedi #animasi3d #shortsindonesia`
