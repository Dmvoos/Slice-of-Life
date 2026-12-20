# Episode #12 — Token 20 Ribu yang Nggak Pernah Habis (`ep-012-token-listrik-kosan`)

> **Serial:** Misteri Kosan (#01) — *Eksperimen Format 1 Menit (`clipType: "story_60s"`)*  
> **Stage:** `stage_kosan` ([`stage_kosan.stage_manifest.json`](file:///d:/Slice%20of%20Life/stage_manifests/stage_kosan.stage_manifest.json)) — **Opsi A Dynamic Monitor (`MALAM 23:42 WIB`) + `nightMode: true` + Flashback `golden_hour_kosan`**  
> **Pola Naratif:** Cold-Open Anomaly → Escalating Deduction → Flashback Ibu Kos → Dead-Silence 4th-Wall Cliffhanger  
> **Delivery Mode:** `inner_monologue_4th_wall` (POV Batin Raka + 1 Kilas Balik Dialog Ibu Kos + Bookend 4th Wall di `b01` & `b16`, 0 Narator Pihak Ketiga)  
> **ABT + Hook Gatekeeper (`abtGate`):**
> - **Cek (a) In Medias Res (0–3s):** `TRUE` — Detik `00:00.0` dibuka langsung dengan *Face-First Crash Pull-Out* (`kosan_hook_pullout`, ECU `21° → 33°` `night_kosan`): Raka menatap serius ke kamera (*"Tiga bulan di kamar ini... meteran listrikku nggak pernah bunyi sekali pun."*) + Banner `TOKEN 20RB, AWET 3 BULAN?!`.
> - **Cek (b) Struktur ABT:**
>   - **AND (Situasi + Keinginan):** Malam tanggal tua, Raka mengecek catatan pengeluaran di monitor dengan sisa saldo Rp47.500, berharap masih cukup sampai gajian asalkan belum waktunya beli token listrik.
>   - **BUT (Hambatan Mikro / Anomali):** Saat memeriksa riwayat transaksi, tidak ada pembelian token bulan ini maupun bulan lalu—terakhir ia beli Rp20.000 tiga bulan lalu saat pindah, padahal PC, lampu meja, dan kipas menyala tiap malam sementara kamar sebelah rutin bunyi tit-tit.
>   - **THEREFORE (Reaksi / Eskalasi):** Raka teringat ucapan janggal Ibu Kos di hari pertama (*"Kamar nol tujuh paling murah, Mas. Soal listriknya... nggak usah dipikirin"*), lalu menatap lurus ke kamera dalam keheningan total mempertanyakan kabel kamar itu sebenarnya menyambung ke mana.
> - **Cek (c) Ironi / Open Ending (Zero Preachy Moral):** `TRUE` — Ditutup *cliffhanger* pertanyaan terbuka pemicu teori komentar tanpa nasihat moral.
> **Target Durasi:** **56–60 detik** (`153 kata` verbatim, `story_60s` sweet spot `52–62 detik`, *zero dead-air* mid-episode `<= 0.4s` kecuali 1 `dramatic_pause` `0.55s` sebelum kilas balik)  
> **Rekomendasi Suara Google AI Studio TTS:**  
> - `hero` (Raka / `slot_kosan_desk`, postur `sitting`): **`Puck`** — cocok untuk narasi batin malam hari yang intim, tenang di awal, makin tegang dan dingin di puncak (*`raka_inner` `lipSync: false` + filter EQ suara batin; `raka_fourth_wall` `lipSync: true`*).  
> - `ibu_kos` (Ibu Kos Hj. Rohmah / `slot_kosan_door`, postur `standing`, hanya muncul di Flashback `b13–b14`): **`Kore`** — suara ibu-ibu ramah yang tenang, halus, tapi menyisakan kesan dingin/janggal di baris kedua.

---

## Konfigurasi Layar Monitor 3D (`stageState.monitorScreen` — Opsi A)

Agar bukti visual 100% sinkron dengan narasi misteri (*What You Say = What We See*):
- **Header OS:** `KOSAN-OS  •  MALAM 23:42 WIB` | `WiFi Kos: 1 Bar   🔋 18%`
- **File:** `catatan_pengeluaran.xlsx`
- **Saldo Utama:** `SISA SALDO REKENING (TGL 28)` → **`Rp 47.500`**
- **Daftar Transaksi:**
  1. `Sewa Kos Kamar 07` — `-Rp 1.250.000`
  2. **`Token Listrik (3 Bln Lalu)` — `-Rp 20.000`** *(Highlighted Cyan Border di `b07+`)*
  3. `Makan & Kopi Bulanan` — `-Rp 410.000`
  4. `Stok Mie Instan 1 Dus` — `-Rp 118.000`
- **Chat Panel Kanan (`Ibu Kos Hj. Rohmah`):** *"Kamar 07 paling murah, Mas. / Listrik nggak usah dipikirin."* — *`3 bulan yang lalu`*
- **Widget Musik:** `Lo-Fi Malam Kosan` — `Paused • 23:42`

---

## Struktur Beat (`b01`–`b16` + `b16_hold`), Naskah Verbatim (153 Kata), & Arahan Directing

| Beat | Fase & Waktu (Target) | Tipe Delivery & Tag | Speaker | `lipSync` | Naskah Verbatim (VO & Subtitle 100% Sama) | Arahan Google AI Studio VO, Kamera (`stage_kosan`), Lighting, BGM & SFX |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **b01** | **Cold-Open Anomaly (Face-First)** `00:00.0–00:03.8` | `raka_fourth_wall` | `hero` | `true` | Tiga bulan di kamar ini... meteran listrikku nggak pernah bunyi sekali pun. | `[serious][slowly]` Banner: `TOKEN 20RB, AWET 3 BULAN?!`. Kamera `kosan_hook_pullout` (ECU `21° → 33°`), `night_kosan` (`nightMode: true`, `doorState: "closed"`, `ibu_kos` hidden). BGM: `minimarket_lo_fi`. SFX: `whoosh_fast`, `pop_ui`. |
| **b02** | **Setup Malam Tanggal Tua** `00:03.8–00:07.1` | `raka_inner` | `hero` | `false` | Awalnya aku nggak sadar. Malam ini cuma ritual rutin tanggal tua. | `[calm][softly]` Kamera `kosan_wide_establish` (kamar kosan malam tenang, lampu meja & fairy lights menyala). SFX: `crickets_awkward`. |
| **b03** | **Rutinitas Catatan Pengeluaran** `00:07.1–00:10.3` | `raka_inner` | `hero` | `false` | Buka catatan pengeluaran, lalu berdoa semoga cukup makan sampai gajian. | `[sighs][calm]` Kamera `kosan_hero_medium` (Raka duduk di meja PC, alis sedikit berkerut). SFX: `mouse_click_soft`. |
| **b04** | **Intip Layar Saldo** `00:10.3–00:13.8` | `raka_inner` | `hero` | `false` | Sisa saldo di layar tinggal empat puluh tujuh ribu lima ratus. | `[flat][calm]` Kamera `kosan_ots_desk_screen` (mengintip dari bahu kiri Raka ke monitor `Rp 47.500`). |
| **b05** | **Harapan Aman (False Comfort)** `00:13.8–00:16.6` | `raka_inner` | `hero` | `false` | Harusnya aman... asal belum waktunya beli token listrik. | `[calm][softly]` Kamera `kosan_pov_desk_glance` (layar `Rp 47.500` jelas, belum highlight token). UI Card (`dark`): `CEK SALDO TGL 28` \| `Sisa Rekening: Rp 47.500` \| `Syarat Aman: Belum Beli Token`. SFX: `mouse_click_soft`. |
| **b06** | **Mata Turun ke Riwayat** `00:16.6–00:19.9` | `raka_inner` | `hero` | `false` | Tapi pas kulihat riwayat transaksi ke bawah... aku langsung terdiam. | `[pause][curious][slowly]` Kamera `kosan_vertical_tilt_reveal` (tilt dari wajah Raka turun ke meja/area monitor), lighting → `tense_dilemma` (`nightMode: true`). **BGM pindah ke `tension_drone`**. SFX: `clock_tick`. |
| **b07** | **Kejanggalan Utama (Plot Twist)** `00:19.9–00:23.8` | `raka_inner` · `tags: ["plot_twist"]` | `hero` | `false` | Bulan ini nggak ada token. Bulan lalu juga kosong. | `[serious][emphasized]` **2-Beat Twist:** `b07_relief` (`0.85s`, `kosan_hero_closeup`, mata menyipit `squint_sus`) → **J-Cut `error_beep` (`-0.20s`) + `whip_pan`** → `b07_payoff` (`kosan_pov_desk_glance` dengan `highlightRowIndex: 1` menyorot `Token Listrik (3 Bln Lalu) -Rp 20.000`). |
| **b08** | **Fakta Token 3 Bulan Lalu** `00:23.8–00:27.4` | `raka_inner` | `hero` | `false` | Terakhir aku beli token dua puluh ribu... tiga bulan yang lalu. | `[slowly][serious]` Kamera `kosan_desk_macro` (sudut rendah meja malam + mug kopi kos + nuansa sunyi). SFX: `electric_hum`. |
| **b09** | **Cek Pemakaian Listrik Kamar** `00:27.4–00:30.6` | `raka_inner` | `hero` | `false` | Padahal tiap malam komputer nyala, lampu hidup, kipas muter terus. | `[fast][tense]` Kamera `kosan_hero_orbit_smug` (orbit paralaks 11° mengelilingi Raka & lampu arsitek + monitor). SFX: `electric_hum`. |
| **b10** | **Eskalasi Logika (Dutch Panic)** `00:30.6–00:33.8` | `raka_inner` | `hero` | `false` | Mustahil token dua puluh ribu bisa tahan sembilan puluh hari. | `[serious][fast]` Kamera `kosan_dutch_panic` (roll `6.6°`, `panic_peak` + `nightMode: true`, `micro_tremble`). **Replay-Trigger UI Card (`danger`):** `ANOMALI KAMAR 07` \| `Token Rp20.000: 90 Hari Lalu` \| `PC + Lampu + Kipas: Nyala Tiap Malam`. SFX: `clock_tick`, `heartbeat_loud`. |
| **b11** | **Kontras Kamar Sebelah (Vertigo)** `00:33.8–00:37.2` | `raka_inner` | `hero` | `false` | Padahal kamar sebelah tiap minggu bunyi tit-tit. Kamarku? Hening total. | `[whispers][tense]` Kamera `kosan_vertigo_panic` (Hitchcock dolly-zoom `44° → 25.5°`, `electricFlicker: true`). SFX: `riser_tension`. |
| **b12** | **Pemicu Ingatan Hari Pertama** `00:37.2–00:41.1` | `raka_inner` · `tags: ["dramatic_pause"]` | `hero` | `false` | Baru sekarang aku ingat omongan Ibu Kos waktu kasih kunci. | `[serious][slowly][pause]` Kamera `kosan_hero_closeup` (`tense_dilemma`, `nightMode: true`, `postPauseSec: 0.55`). |
| **b13** | **Flashback Hari Pertama — Bagian 1** `00:41.1–00:43.4` | `counterpart_spoken` | `ibu_kos` | `true` | Kamar nol tujuh paling murah, Mas. | `[warm][smiling]` **FLASHBACK:** J-Cut `tape_rewind` (`-0.18s`), `golden_hour_kosan` (`nightMode: false`, `electricFlicker: false`, `doorState: "open"`, `ibu_kos` muncul di `slot_kosan_door`). Kamera `kosan_door_counterpart`. |
| **b14** | **Flashback Hari Pertama — Kalimat Janggal** `00:43.4–00:45.8` | `counterpart_spoken` | `ibu_kos` | `true` | Soal listriknya... nggak usah dipikirin. | `[warm][slowly][whispers]` Kamera `kosan_low_angle_door` (sudut rendah mendongak ke Ibu Kos & poster tata tertib pintu kamar 07, senyum tipis penuh tanda tanya). |
| **b15** | **Snap Back ke Malam + Pintu Tertutup** `00:45.8–00:49.0` | `raka_inner` | `hero` | `false` | Dulu aku kira cuma bonus kamar murah. Ternyata bukan. | `[cold][serious]` **SNAP BACK (`whip_pan`):** `night_kosan` (`nightMode: true`, `doorState: "closed"`, `ibu_kos` hilang!). Kamera `kosan_door_counterpart` menyorot pintu kamar 07 tertutup gelap & sunyi. **BGM langsung putus ke `'none'` (DEAD SILENCE)**. SFX: `door_creak_wood`. |
| **b16** | **4th-Wall Cliffhanger** `00:49.0–00:53.2` | `raka_fourth_wall` | `hero` | `true` | Kalau bukan aku yang bayar... kabel kamar ini nyambung ke mana? | `[deadpan][slowly][serious]` Kamera `kosan_fourth_wall_snap` (`34° → 26°` locked, `comedic_freeze` + `nightMode: true` + `electricFlicker: true`, `look_at_camera`, tatapan dingin curiga). BGM: `'none'` (Hening total). SFX: `electric_spark_short` di akhir kalimat. **CTA Card:** `Menurut kamu, kabel kamar 07 ini sebenarnya nyambung ke mana? 👇` |
| **b16_hold** | **Dead-Silence Stare + CTA Hold** `00:53.2–00:56.0` | `raka_fourth_wall` · `tags: ["closing_cta"]` | `null` | `false` | *(Hening `2.40s`)* | Locked `kosan_fourth_wall_snap` (`fourth_wall_stare`, hening `2.40s`, 1 kedipan pelan + *slow push-in*, `electricFlicker: true`, CTA Card tampil total `> 6s`). SFX: `electric_hum` (volume sangat lirih `0.22`). |

> **Catatan Teknis Sebelum Produksi (`ep-012-token-listrik-kosan`):**
> - Total kata verbatim: **153 kata** — estimasi durasi di tempo misteri (`1.00–1.18`) adalah **56–60 detik** (`clipType: "story_60s"`, batas keras validator `45–68s`, sweet spot `52–62s`). Jika hasil `npm run tts` meleset beberapa detik, cukup sesuaikan `tempo` di `script.beats.json` tanpa memakan kuota API ulang.
> - Menggunakan **14 sudut kamera `stage_kosan` unik** (`kosan_hook_pullout`, `kosan_wide_establish`, `kosan_hero_medium`, `kosan_ots_desk_screen`, `kosan_pov_desk_glance`, `kosan_vertical_tilt_reveal`, `kosan_hero_closeup`, `kosan_desk_macro`, `kosan_hero_orbit_smug`, `kosan_dutch_panic`, `kosan_vertigo_panic`, `kosan_door_counterpart`, `kosan_low_angle_door`, `kosan_fourth_wall_snap`) dengan maksimal pengulangan 2× per kamera.

---

## Paket Publikasi 4-Layer SEO (Bebas Spoiler)

- **Hook Judul Layar (`00:00.0`):** `TOKEN 20RB, AWET 3 BULAN?!`
- **Judul Video (Tanpa Spoiler):** `Token 20 Ribu yang Nggak Pernah Habis... | Misteri Kosan #01`
- **Caption:** Awalnya senang banget karena listrik kamar kos nggak pernah bunyi tit-tit selama 3 bulan. Pas dicek catatan pengeluaran tengah malam, baru sadar ada yang aneh banget sama ucapan Ibu Kos di hari pertama... 🔌🚪
- **Pinned Comment / Pemicu Komentar:** `Menurut kamu, kabel listrik kamar 07 ini sebenarnya nyambung ke mana? Tulis teorimu di bawah 👇`
- **Hashtags:** `#misterikosan #anakkos #ceritamisteri #sliceoflife #animasi3d #shorts`
