# Episode #15 — Definisi "Rapihin Dikit" (`ep-015-rapihin-dikit-barber`)

> **Serial:** Drama Barbershop (#01) — *Standar v5.0 Warteg DNA Across All Stages*  
> **Stage:** `barbershop` — **Barbershop Abang Jaya** ([`barbershop.stage_manifest.json`](file:///d:/Slice%20of%20Life/stage_manifests/barbershop.stage_manifest.json)) · Default Bright Feed Pop (`warm_barbershop`)  
> **Delivery Mode:** `inner_monologue_4th_wall` (80% Inner Monologue POV Raka + Tektokan Konflik Sosial + 20% Breaking the 4th Wall, 0 Narator Pihak Ketiga)  
> **Cast Fisik (4 Karakter Aktif):**
> - `hero` (**Raka** / `kursi_barber`, `sitting`, `accessories: ["barber_cape"]`, berubah `hairStyle: "default" → "cepak"` di klimaks!) — Google AI Studio TTS: **`Puck`** (`raka_spoken` & `raka_fourth_wall`: `lipSync: true`; `raka_inner`: `lipSync: false` + filter suara batin)
> - `barber` (**Mas Tukang Cukur** / `samping_kursi_barber`, `standing`, variant `tukang_cukur`, props `hair_clipper` → `hand_mirror`) — Google AI Studio TTS: **`Charon`** (ramah, kalem, deadpan yakin tanpa rasa bersalah)
> - `antrean_1` (`sofa_tunggu_barber`, `sitting`, `figuran_hoodie`) & `antrean_2` (`sofa_tunggu_barber_2`, `sitting`, `figuran_kemeja`) — 2 pelanggan antre tekanan sosial & saksi mata di belakang
> **ABT + Hook Gatekeeper (`abtGate`):**
> - **Cek (a) In Medias Res (0–3s):** `TRUE` — Detik `00:00.0` langsung *Face-First Crash Pull-Out* (`barber_hook_pullout`) Raka sudah duduk berkain cukur di kursi barbershop sambil memesan "rapihin dikit" + Banner `RAPIHIN DIKIT = CEPAK?!`.
> - **Cek (b) Struktur ABT:**
>   - **AND (Situasi + Keinginan):** Raka duduk di kursi barbershop dan meminta potongan "rapihin dikit" secara eksplisit: samping tipisin tipis, bagian atas jangan disentuh.
>   - **BUT (Hambatan Mikro):** Mas Barber mengiyakan dengan sangat yakin, tetapi suara mesin clipper panjang berdengung di atas ubun-ubun dengan dalih "diratain sekalian biar seimbang kanan-kiri".
>   - **THEREFORE (Reaksi / Punchline):** Saat cermin diangkat, rambut ikal Raka sudah berubah rata menjadi Cepak ABRI 04 sementara dua pelanggan antre menahan tawa; Raka pasrah menatap kamera mempertanyakan ukuran "rapihin dikit" di barbershop.
> - **Cek (c) Ironi / Open Ending (Zero Preachy Moral):** `TRUE` — Ditutup punchline 4th-wall ironis + pertanyaan terbuka pemicu komentar tanpa nasihat moral.
> **Target Durasi v5.0:** **25–28 detik** (`89 kata` verbatim, sweet spot `22–30 detik`, hard max `35 detik`, `>= 95%` wajah/interaksi karakter)

---

## Struktur Beat (`b01`–`b09` + `b09_hold`), Arahan Google AI Studio TTS, & Directing v5.0

| Beat | Fase & Estimasi | Tipe & Speaker | Arahan Google AI Studio TTS + Naskah Verbatim (100% Sama Subtitle) | Kamera (`barbershop`), Ekspresi Semi-Anime 3D, Acting v5.0, Prop & SFX |
| :--- | :--- | :--- | :--- | :--- |
| **b01** | **Face-First Hook & Setup Eksplisit** `00:00.0–03.5` | `raka_spoken` (`hero`) | `[smiling][firm]` *"Mas, rapihin dikit aja ya. Samping tipisin tipis, atasnya jangan disentuh."* | Banner: **`RAPIHIN DIKIT = CEPAK?!`**. `b01a` (`barber_hook_pullout`, `happy_arc`, `plead_hands`) → `b01b` (`barber_two_shot_chair`, Raka & Mas Barber dalam 1 frame). **UI Card Setup (`light`):** `REQUEST RAKA` \| `Samping: Tipisin Tipis` \| `Atas: JANGAN DISENTUH`. SFX: `pop_ui`. |
| **b02** | **False Comfort Mas Barber** `03.5–05.8` | `counterpart_spoken` (`barber`) | `[warm][smiling]` *"Siap, Mas. Paham banget. Cuma dirapihin dikit."* | `barber_closeup_npc`: Mas Barber `smug_lean` + `smug_arch` + `smirk_pede`, pegang `hair_clipper`. SFX: `chime_relief`. |
| **b03** | **Ekspektasi Pede Raka** `05.8–08.5` | `raka_inner` (`hero`) | `[playful][smiling]` *"Nah, enak nih tukang cukurnya nyambung. Aman lah rambut andalanku."* | `barber_hero_orbit_smug` (`orbitDeg: 11°`, `lipSync: false`): Raka `sparkle_hope` + `smug_lean` + `smirk_pede` + `sparkle_aura` (harapan gede sebelum jatuh!). |
| **b04** | **Anomali Bunyi Clipper** `08.5–11.8` | `raka_inner` (`hero`) | `[fast][serious]` *"Tunggu... kok suara mesin cukurnya panjang banget di atas ubun-ubun?!"* | **J-Cut `clipper_buzz` (`-0.18s`)!** `b04a` (`barber_hero_panic_dutch`, `tense_dilemma`, `shock_recoil`, `panic_wide`, `jaw_drop`, `sweat_drop`) → `b04b` (`barber_vertigo_panic`, `double_take`, `sweat_flood`). |
| **b05** | **Usaha Protes Canggung** `11.8–13.4` | `raka_spoken` (`hero`) | `[fast][awkward]` *"Mas... bagian atas aman, kan?"* | `barber_two_shot_chair` (`tense_dilemma`): Raka `plead_hands` + `pleading` + `grit_teeth` + `sweat_drop`, Mas Barber tenang terus mencukur. SFX: `clock_tick`. |
| **b06** | **Skakmat Tanpa Dosa Mas Barber** `13.4–16.8` | `counterpart_spoken` (`barber`) | `[calm][deadpan]` *"Aman, Mas. Tadi agak miring dikit... jadi saya ratain sekalian biar seimbang."* | `barber_barber_skakmat_low`: Mas Barber `shrug_helpless` + `deadpan` + `skeptic_right` + `smirk_pede`, pegang `hair_clipper`. SFX: `vine_boom`. |
| **b07** | **Plot Twist: Reveal Rambut Cepak 3D!** `16.8–19.4` | `counterpart_spoken` · `tags: ["plot_twist"]` (`barber`) | `[warm][smiling]` *"Nah, udah selesai! Coba lihat hasilnya, Mas."* | **2-Beat Twist:** `b07_relief` (`0.85s`, `barber_closeup_npc`, Mas Barber puas mengangkat `hand_mirror`) → **J-Cut `error_beep` (`-0.20s`) + `whip_pan`** → **`b07_payoff` (`barber_hair_tilt_reveal`, `panic_peak`, `hairStyle: "cepak"` AKTIF!)**: tilt cepat dari kepala cepak rata Raka turun ke ekspresi `shocked_dots` + `jaw_drop` + `sweat_flood`! |
| **b08** | **Bukti Katalog 04 + Reaksi Antrean** `19.4–22.3` | `raka_inner` (`hero`) | `[fast][serious]` *"Lah?! Minta nomor satu, jadinya malah nomor empat cepak begini?!"* | `b08a` (`0.90s <= 1.0s`, `barber_catalog_reveal`, poster `01 RAPIHIN DIKIT` vs `04 CEPAK ABRI`) → `b08b` (`barber_waiting_pressure`, 2 pelanggan antre `happy_arc` & `skeptic_right` menahan tawa!). **Replay-Trigger UI Card (`danger`):** **`KAMUS BARBERSHOP`** \| **`Minta: 01 Rapihin Dikit`** \| **`Hasil: 04 Cepak ABRI`**. SFX: `thud_soft`. |
| **b09** | **4th Wall Punchline (LOCKED)** `22.3–25.7` | `raka_fourth_wall` (`hero`) | `[deadpan][slowly]` *"Serius nanya... ukuran rapihin dikit di barbershop tuh sebenarnya berapa senti sih?"* | **4th Wall Lock (`barber_fourth_wall_snap`, `comedic_freeze`, `hairStyle: "cepak"`):** Raka `look_at_camera` + `blank_void` + `dark_gloom` menatap lurus ke lensa kamera. |
| **b09_hold** | **4th Wall Stare + CTA Card (LOCKED)** `25.7–27.7` | `raka_fourth_wall` · `tags: ["closing_cta"]` (`null`) | *(Hening `2.00s` — 1 kedipan pelan + slow push-in)* | Locked `barber_fourth_wall_snap` (`fourth_wall_stare`, `blank_void` + `dark_gloom` + `hairStyle: "cepak"`). SFX: `crickets_awkward`. **CTA Card (baru muncul setelah VO selesai):** *"Pernah bilang 'rapihin dikit', eh pulangnya malah jadi cepak? 👇"* |

---

## Paket Publikasi 4-Layer SEO (Bebas Spoiler)
- **Hook Judul Layar (`00:00.0`):** `RAPIHIN DIKIT = CEPAK?!`
- **Judul Video:** `Minta "Rapihin Dikit" ke Tukang Cukur, Malah Jadi Begini... 😭 | Drama Barbershop #01`
- **Caption:** Udah pesan jelas-jelas samping tipisin tipis dan bagian atas jangan disentuh, eh baru merem sebentar bunyi mesin cukurnya langsung meluncur di atas ubun-ubun... 💈✂️
- **Pinned Comment:** `Pernah nggak bilang "rapihin dikit" ke tukang cukur, eh pulangnya malah jadi cepak? Cerita pengalamanmu di bawah 👇`
- **Hashtags:** `#dramabarbershop #cukurrambut #barbershop #sliceoflife #komedi #animasi3d #shortsindonesia`
