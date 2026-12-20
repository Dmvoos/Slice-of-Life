# SOP World-Builder & Director Agent — Slice of Life 3D (v2.2)

Dokumen ini adalah kontrak tata ruang, katalog aset 3-tier, pencahayaan mood, dan aturan komposisi wajib bagi **Director / World-Builder AI Agent** saat menyusun `storyboard.json`.

> **Prinsip Utama:** AI Agent **DILARANG** menebak koordinat XYZ mentah secara acak. Seluruh penempatan karakter dan properti **WAJIB** menggunakan ID **Zona**, **Anchor/Slot**, dan **Katalog Aset** resmi di bawah ini (sumber kode: `engine/three/sets/spatialLayout.ts`, `engine/schema/timeline.schema.ts`, dan `MANIFEST.txt`).

---

## 1. Peta Zona & Anchor Spasial Resmi

### A. Set `kasir_minimarket` (Indoor)

| Zona | Deskripsi Fungsional | Batas Area (m) |
| :--- | :--- | :--- |
| `zona_meja_kasir` | Area transaksi utama (meja kasir, MC, Kasir, POS, EDC, toples donasi). | `X: -1.5..1.5`, `Z: -1.2..1.4` |
| `zona_antrean` | Lorong antrean di belakang MC dengan jarak aman anti-clipping `>= 1.5m`. | `X: -1.0..1.5`, `Z: 2.0..3.7` |
| `zona_rak_belakang_kasir` | Dinding rak padat di belakang kasir (`ProceduralShelfClutter`). | `X: -2.0..1.8`, `Z: -2.2..-1.75` |
| `zona_kulkas_minuman` | Etalase kulkas minuman berkaca reflektif + lampu interior lembut. | `X: -3.2..1.0`, `Z: -1.4..4.2` |
| `zona_pintu_kaca` | Pintu kaca geser otomatis minimarket + keset keluar/masuk. | `X: 2.0..3.35`, `Z: 1.1..2.9` |

#### Daftar Anchor `kasir_minimarket`

| Anchor ID | Slot / Surface ID | Role | Tinggi Permukaan (`surfaceHeightY`) | Bounding Box `[W,H,D]` (m) | Jarak Aman Min | Arah Hadap & Relasi Spasial |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `anchor_mc_kasir` | `depan_kasir` | `actor` | `0.000` | `[0.68, 1.89, 0.45]` | `0.45m` | Menghadap `-Z` (ke arah kasir). Berdiri di depan tengah meja kasir. |
| `anchor_kasir` | `belakang_kasir` | `actor` | `0.000` | `[0.62, 1.62, 0.42]` | `0.40m` | Menghadap `+Z` (ke arah pelanggan). Berdiri di belakang meja kasir. |
| `anchor_meja_tengah` | `counter_center` | `hero_prop` | `0.976` | `[0.24, 0.20, 0.24]` | `0.16m` | Di atas tengah permukaan meja kasir (`y = 0.976m`). |
| `anchor_meja_kiri` | `counter_left` | `hero_prop` | `0.976` | `[0.22, 0.20, 0.22]` | `0.16m` | Di atas meja kasir kiri (area barang belanja MC). |
| `anchor_meja_kanan` | `counter_right` | `hero_prop` | `0.976` | `[0.22, 0.20, 0.22]` | `0.16m` | Di atas meja kasir kanan (uang kembalian / kantong). |
| `anchor_toples_donasi` | `counter_far_right` | `hero_prop` | `0.976` | `[0.20, 0.22, 0.18]` | `0.16m` | Di atas meja kasir ujung kanan (`stageState.donationJar` / `toples_donasi`). |
| `anchor_pos_edc` | *(built-in)* | `contextual_prop` | `0.976` | `[0.55, 0.36, 0.32]` | `0.20m` | Di atas meja kasir sisi kiri-belakang (Monitor POS + Mesin EDC). |
| `anchor_antrean_1` | `antrean_1` | `actor` | `0.000` | `[0.64, 1.75, 0.45]` | `0.75m` | Menghadap `-Z`. Posisi `1.8m` di belakang-kiri MC (aman dari close-up MC). |
| `anchor_antrean_2` | `antrean_2` | `actor` | `0.000` | `[0.60, 1.56, 0.45]` | `0.75m` | Menghadap `-Z`. Posisi `1.3m` di belakang Antrean 1, di depan kulkas minuman. |
| `anchor_kulkas_antrean` | *(built-in)* | `contextual_prop` | `0.000` | `[1.65, 2.38, 0.68]` | `0.45m` | Menempel dinding belakang antrean (`-Z`), latar hidup `queue_pressure`. |
| `anchor_pintu_dalam` | `pintu_dalam_keluar` | `actor` | `0.000` | `[0.68, 1.89, 0.45]` | `0.50m` | Menghadap `+X` (ke pintu kaca keluar), di atas keset pintu. |

---

### B. Set `luar_minimarket` (Outdoor / Parkiran)

| Zona | Deskripsi Fungsional | Batas Area (m) |
| :--- | :--- | :--- |
| `zona_kanopi_trotoar` | Pintu kaca geser luar, kanopi 3-stripe minimarket, dan trotoar depan toko. | `X: -3.6..3.6`, `Z: -1.5..1.8` |
| `zona_parkir_motor` | Aspal parkir dengan garis marka putih, wheel stopper, dan 4 motor matic. | `X: -4.2..0.4`, `Z: -0.6..2.2` |
| `zona_papan_parkir` | Papan berdiri `"PARKIR GRATIS"` dan area berdiri Tukang Parkir di sebelah kanan. | `X: 0.9..2.8`, `Z: 0.3..2.1` |

#### Daftar Anchor `luar_minimarket`

| Anchor ID | Slot ID | Role | Tinggi Permukaan (`surfaceHeightY`) | Bounding Box `[W,H,D]` (m) | Jarak Aman Min | Arah Hadap & Relasi Spasial |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `anchor_pintu_luar` | `pintu_luar` | `actor` | `0.000` | `[0.68, 1.89, 0.45]` | `0.45m` | Menghadap `+Z`, tepat di depan pintu kaca geser luar. |
| `anchor_mc_trotoar` | `trotoar_tengah` | `actor` | `0.000` | `[0.68, 1.89, 0.45]` | `0.60m` | Menghadap `+Z` (kamera). Posisi tengah trotoar, berjarak `> 1.2m` dari motor merah. |
| `anchor_motor_utama` | *(built-in)* | `contextual_prop` | `-0.020` | `[0.66, 1.15, 1.25]` | `0.55m` | Parkir serong keluar di petak paling kanan belakang-kiri MC. |
| `anchor_papan_parkir_gratis` | *(stage prop)* | `hero_prop` | `0.000` | `[0.62, 1.25, 0.42]` | `0.40m` | Berdiri di trotoar kanan depan (`stageState.parkingSignVisible`), menghadap kamera. |
| `anchor_tukang_parkir` | `area_tukang_parkir` | `actor` | `0.000` | `[0.64, 1.72, 0.45]` | `0.55m` | Menghadap serong ke MC (`-X/+Z`), tepat di samping kanan papan `"PARKIR GRATIS"`. |

---

## 2. Katalog Aset 3-Tier

### Tier 1 — Hero Props (Wajib Dipakai untuk Konflik, Aksi, & Twist Cerita)
- **Meja Kasir & Transaksi:**
  - `uang_2000` — Lembaran Rp2.000 + koin (konflik uang pas/kembalian).
  - `uang_tunai` — Tumpukan uang kertas (transaksi besar/pembayaran tunai).
  - `toples_donasi` — Kotak/toples akrilik donasi transparan berisi uang & label `DONASI` (juga aktif otomatis via `stageState.donationJar`).
  - `dompet` — Dompet tertutup standar.
  - `dompet_kosong` — Dompet kulit terbuka berbentuk V yang jelas memperlihatkan isi kosong tanpa uang.
  - `struk_kertas`, `kartu_member`, `smartphone_qris`, `smartphone_loading`, `smartphone_error`, `smartphone_receipt`, `smartphone_5g_green`.
- **Belanjaan & Parkiran:**
  - `minuman_kaleng`, `kopi`, `roti`, `cokelat` — Barang belanjaan di atas meja kasir atau tangan.
  - `kantong_belanja_kecil` — Kantong plastik belanja kecil berisi 1 kaleng minuman (keluar pintu minimarket).
  - `kantong_belanja` — Kantong belanja ukuran penuh.
  - `kunci_motor` — Kunci motor dengan animasi *pocket-draw* saat baru diambil dari saku.
  - `kunci_dan_kantong` — Kunci motor di tangan + kantong belanja kecil tersangkut di pergelangan tangan (kontinuitas tangan saat membuka dompet).
  - `keranjang_belanja` — Keranjang merah dengan gagang tegak yang menempel di tangan NPC antrean.
  - `peluit_parkir` — Peluit oranye untuk aksi Tukang Parkir (selain peluit kalung bawaan varian `tukang_parkir` dengan aksesori `rompi_neon`, `peluit`).
  - **Papan Berdiri `"PARKIR GRATIS"`** (`stageState.parkingSignVisible`, default `true` di `luar_minimarket`).

### Tier 2 — Contextual Props (Pengisi Lingkungan Alami)
- **Meja Kasir:** Monitor POS (`POS KASIR #02`), mesin EDC berlayar & tombol warna + struk, rak camilan/toples permen di sisi kanan meja, stand QRIS (`hideQrisStand`), scanner barcode (`scannerActive`).
- **Area Antrean & Toko:** Kulkas minuman berkaca reflektif (`BeverageChiller`) dengan cahaya interior lembut tepat di belakang antrean (`anchor_kulkas_antrean`), pintu kaca geser beranimasi (`stageState.doorState: "closed" | "opening" | "open"`), rak gondola, papan lorong, keset pintu.
- **Parkiran:** Garis marka parkir putih, *wheel stopper* di tiap petak parkir, strip pemandu trotoar kuning, kanopi 3-stripe dengan lampu soffit hangat, bangku teras, tempat sampah dual-bin, kerucut oranye, tiang lampu jalan, dan pohon stylized berkanopi bertingkat.

### Tier 3 — Background Clutter (`ProceduralShelfClutter`)
- Mengisi otomatis rak belakang kasir dan seluruh rak gondola dengan 13 item per rak (belakang kasir) / 9 item per rak (gondola), memvariasikan tinggi (`0.86x–1.12x`), siluet (kantong snack, botol bertutup, karton susu/teh, kotak mi bertumpuk, kaleng), warna, rotasi mikro (`±0.08 rad`), jarak acak mikro, dan label harga tipis di bibir rak.

---

## 3. Kamus Mood Lighting Preset & Aturan Transisi Halus

Seluruh pergantian mood di `LightingRig.tsx` dan `FilmOverlay.tsx` **WAJIB** menggunakan interpolasi kubik halus berdurasi **`0.40 detik`** (`12` frame @ 30fps). **Dilarang keras** membuat kilatan merah kasar atau penurunan gelap mendadak yang membuat wajah karakter sulit terbaca.

- **Contrast & Rim-Light Enforcer:**
  - Material latar (meja, lantai, dinding) **WAJIB** menggunakan variasi micro-roughness (`getRoughnessVariationMap` di `engine/three/materials.ts`) agar tidak tampak seragam/plastik.
  - Setiap karakter utama aktif otomatis mendapatkan **thin back/side rim light** (`CharacterRimLights`) dengan warna kontras halus terhadap latar dan attenuasi jarak (*proximity cap*) agar tidak menumpuk/*overexposed* saat 2 karakter berdiri/duduk berdekatan.

| Mood Preset Standar | Karakter Pencahayaan 3-Titik + Practical | Kapan Dipakai |
| :--- | :--- | :--- |
| `bright_minimarket` | Terang merata 5500K, bayangan lembut, lampu lorong & kulkas penuh (`vignette: 0.22`). | Pembukaan scene kasir, transaksi normal, interaksi santai. |
| `tense_dilemma` | Kontras dingin terfokus, spotlight lembut ke area kasir-MC, cahaya lorong turun halus (`vignette: 0.42`). | Momen dilema batin, tekanan antrean, lirikan canggung. |
| `panic_peak` | Tensi puncak dengan rim light hangat-koral lembut (`#FF7A6E`) tanpa kedip/flash kasar (`vignette: 0.46`). | Klimaks overthinking, kepanikan maksimal, tagihan mengejutkan. |
| `comedic_freeze` | Netral-dingin deadpan dengan kontras sedang agar ekspresi wajah terbaca tajam (`vignette: 0.36`). | Jeda hening komedi, reaksi pasrah/gloom, punchline kasir. |
| `outdoor_parking` | Cahaya matahari sore hangat, bayangan jelas di aspal, langit gradasi + awan stylized (`vignette: 0.22`). | Seluruh adegan luar minimarket & parkiran siang/sore. |

*(Preset lama `minimarket_normal`, `dramatic_spotlight`, `panic_red_pulse`, `freeze_awkward`, `outdoor_daylight`, `pressure_vignette`, `interrogation_spotlight`, `outdoor_phone_glow` tetap didukung penuh dan otomatis terpetakan ke kamus transisi halus 0.40s).*

---

## 4. Aturan Wajib Komposisi 3 Lapisan Ruang (FG – MG – BG)

Setiap preset kamera **WAJIB** mempertahankan kedalaman 3 lapisan ruang agar tidak ada frame yang terlihat datar/kosong:
1. **Shot MC Kasir (`medium_hero`, `closeup_face_panic`, `closeup_hero_sweat`, `dutch_tilt_chaos`):**
   - **Foreground:** Bibir meja kasir & prop meja (`toples_donasi` / scanner / produk).
   - **Midground:** MC (`anchor_mc_kasir`) + prop di tangan.
   - **Background:** Rak gondola, kulkas minuman bercahaya, dan dinding lorong 3-stripe.
2. **Shot Kasir (`ots_kasir_tight`, `kasir_push_in`, `kasir_deadpan`):**
   - **Foreground:** Bahu MC (`ots_kasir_tight`) + scanner/struk di atas meja kasir.
   - **Midground:** Kasir (`anchor_kasir`) + monitor POS / EDC.
   - **Background:** Rak belakang kasir penuh clutter kemasan + label harga tipis.
3. **Shot Antrean (`queue_pressure`, `whip_pan_queue`):**
   - **Foreground:** `antre_1` (`anchor_antrean_1`, jam tangan/ekspresi).
   - **Midground:** `antre_2` (`anchor_antrean_2`, `keranjang_belanja` menempel di tangan).
   - **Background:** Kulkas minuman berkaca reflektif yang menyala lembut (`anchor_kulkas_antrean`) + rak snack.
4. **Shot Parkiran (`outdoor_wide_exit`, `outdoor_punchline_shock`, `outdoor_parkir_gratis`):**
   - **Foreground:** Trotoar dengan strip kuning / papan berdiri `"PARKIR GRATIS"` (`anchor_papan_parkir_gratis`).
   - **Midground:** MC (`anchor_mc_trotoar`) dan/atau Tukang Parkir (`anchor_tukang_parkir`) + deretan motor matic (`anchor_motor_utama`).
   - **Background:** Fasad toko + kanopi 3-stripe + pohon multi-tier + siluet ruko + langit gradasi & awan stylized.

---

## 5. Aturan Wajib Story Prop Binding

Setiap benda fisik yang disebut dalam naskah (`script.md` / `script.beats.json`) **WAJIB** dipetakan ke aset Tier-1 Hero Prop pada beat terkait:
- Jika naskah menyebut **uang Rp2.000 / kembalian**, pasang `uang_2000` atau `uang_tunai` pada tangan Kasir/MC atau `surfaceProps` (`counter_center` / `counter_right`).
- Jika naskah menyebut **donasi**, pastikan `toples_donasi` aktif di meja kasir (`donationJar: true` atau `counter_far_right`).
- Jika naskah menyebut **dompet kosong**, wajib gunakan `dompet_kosong` (bukan `dompet` tertutup).
- Jika naskah menyebut **keluar pintu setelah belanja**, wajib bawa `kantong_belanja_kecil` (atau `kunci_dan_kantong` jika tangan satunya membuka `dompet_kosong`) dan aktifkan `doorState: "opening"` / `"open"` saat berjalan keluar.
- Jika naskah menyebut **parkir gratis / tukang parkir**, gunakan set `luar_minimarket` dengan `parkingSignVisible: true`, aktor `variant: "tukang_parkir"` di slot `area_tukang_parkir`, dan kamera `outdoor_parkir_gratis`.

---

## 6. Aturan Batas Aman Anti-Clipping & Anti-Floating

1. **Anti-Floating Prop Meja:** Semua prop meja wajib memakai `SurfaceSlotId` (`counter_center`, `counter_left`, `counter_right`, `counter_far_left`, `counter_far_right`) agar otomatis bertumpu tepat di `surfaceHeightY = 0.976m` + *contact shadow* meja.
2. **Jarak Aman Antrean:** `antrean_1` (`z = 2.45`) dan `antrean_2` (`z = 3.42`) berada `> 1.5m` di belakang MC (`z = 0.92`) dan `> 0.9m` satu sama lain — dilarang menempatkan figuran di slot `depan_kasir` atau `pintu_dalam_keluar` saat kamera hero close-up aktif tanpa menyembunyikan aktor tersebut (`hideActors`).
3. **Jarak Aman Motor Parkiran:** Slot `trotoar_tengah` (`[0.24, 0, 1.02]`) berjarak aman dari `anchor_motor_utama` (`[-1.18, -0.02, 0.18]`) agar tangan/prop MC tidak menembus spion atau setang motor.
4. **Clearance Kamera vs Rak Belakang Kasir:** Rak belakang kasir berada di `z = -2.09 .. -1.81` (`y = 0.95 .. 1.92`). Seluruh kamera sisi `-Z` yang menghadap MC **WAJIB** ditempatkan di `z >= -1.68` agar near-plane kamera tidak pernah memotong bibir rak.
5. **Headroom Safe Zone UI:** Kartu UI atas berada pada `y = 272..440px`; seluruh preset kamera karakter wajib menjaga `lookAt.y` dan jarak kamera agar puncak rambut MC berada di bawah `y = 480px`.
