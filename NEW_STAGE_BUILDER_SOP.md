# SOP New Stage Builder Agent — Bangun Studio Dulu, Syuting Belakangan

Dokumen ini adalah prosedur permanen wajib bagi **New Stage Builder Agent** setiap kali diminta membangun lokasi/dunia 3D baru (misal: `warteg`, `kafe`, `kosan`, `spbu`, `ruang_kelas`, dll.) sebelum dipakai memproduksi episode.

> **Filosofi Wajib: "Bangun Studio Dulu, Syuting Belakangan"**  
> Jangan pernah menulis naskah episode untuk lokasi baru sebelum studionya jadi, manifest-nya lengkap, dan contact sheet studio-nya disetujui user!

---

## 1. Tiga Hasil Wajib Setiap Pembuatan Lokasi Baru

Setiap permintaan lokasi baru (`<stage_id>`) **WAJIB** menghasilkan 3 output lengkap berikut:

### A. Dunia 3D Lengkap (`engine/three/sets/<PascalName>.tsx`)
1. **3 Lapisan Kedalaman Ruang (FG – MG – BG):**
   - **Foreground:** tepi meja/teras/bingkai depan yang memberi kedalaman saat *cut*.
   - **Midground:** zona aksi karakter dan prop cerita utama.
   - **Background:** dinding tertutup 360° / latar luar ruangan bergradasi langit + awan stylized + siluet bangunan jauh (*softened saturation*).
2. **Aset 3 Tier:**
   - **Tier 1 — Hero Props:** properti pemicu konflik/twist khas lokasi (misal etalase lauk warteg, mesin kasir/menu kopi kafe, dispenser SPBU, papan tulis kelas) terhubung ke `PropIdSchema` / `StageStateSchema`.
   - **Tier 2 — Contextual Props:** pengisi ruang fungsional agar tidak steril (meja, kursi, pintu beranimasi, kulkas/etalase berkaca, papan harga/menu, tempat sampah, lampu gantung).
   - **Tier 3 — Clutter Generator:** pakai ulang helper prosedural seperti `ProceduralShelfClutter` atau scatter acak mikro untuk mengisi rak/meja dengan variasi tinggi, warna, rotasi mikro, dan label tipis.
3. **Material PBR & 3-Point Lighting + Practical Lights:**
   - Bedakan `roughness` & `metalness` (kaca reflektif `roughness: 0.06`, keramik agak mengilap, kemasan/kain/vinyl matte `roughness: 0.78–0.92`, aspal/kayu kasar).
   - Kombinasikan `HemisphereLight`, `DirectionalLight` (key + bayangan halus), `Rim/Back Light`, serta *Practical Lights* khas lokasi (lampu gantung, etalase, neon menu).
   - Gunakan `CameraRig` tanpa `shakeAmp` kasar (0 shake pada preset dilema/panik).

### B. Kontrak `StageManifest` Lengkap (`engine/three/sets/stageManifest.ts` → `stage_manifests/<stage_id>.stage_manifest.json`)
Daftarkan manifest lokasi ke `STAGE_MANIFESTS` dengan struktur baku:
1. **`zones`**: seluruh zona fungsional + bounding box `[min, max]` aman.
2. **`character_slots`**: posisi, `rotation_y`, `default_posture` (`standing` | `sitting` | `walking` | `riding`), `default_facing`, `bounding_box`, dan `min_clearance_m` (wajib anti-clipping antar aktor).
3. **`camera_roles`**: wajib memetakan ke-6 peran naratif standar:
   - `establishing_wide`
   - `hero_medium`
   - `hero_closeup_tension`
   - `counterpart_reaction`
   - `pressure_group`
   - `twist_reveal`
   *(Semua preset kamera wajib bebas terhalang dinding/rak (`occluder_free: true`) dan punya `safe_headroom_px >= 270` agar kartu UI atas tidak menabrak rambut karakter).*
4. **`prop_anchors`**: seluruh socket Hero Prop & Contextual Prop lengkap dengan `surface_height_y` (anti-floating) dan `supported_props`.
5. **`mood_presets`**: kamus mood lokasi dengan durasi transisi halus `transition_duration_sec` di rentang `0.3–0.5 detik` (`0.40s` standar).

### C. Verifikasi Studio Contact Sheet Sebelum Produksi Episode
Setelah membangun set + mendaftarkannya ke `registry.ts` & `EpisodeComp.tsx`:
1. Jalankan:
   ```powershell
   npm run typecheck
   npm run manifest
   npm run stage:qa -- <stage_id>
   ```
2. Perintah `stage:qa` otomatis menempatkan **dummy karakter** pada seluruh `character_slots` (mengikuti `default_posture` slot masing-masing) dan merender ke-6 `camera_roles` ke `stage_manifests/<stage_id>_studio_qa.png`.
3. Inspeksi visual contact sheet tersebut bersama user: pastikan tidak ada dinding penghalang, karakter tidak *clipping* dengan meja/kursi, prop menapak rapi di permukaan, dan headroom UI atas + lower-third subtitle aman **sebelum** mengizinkan Scriptwriter menulis episode pertama di lokasi tersebut.

---

## 2. Panduan Pemakaian Ulang Komponen Modular

Maksimalkan *component reuse* daripada menulis geometri dasar dari nol setiap kali membuat lokasi baru:
- **Gunakan ulang helper & pola modular yang sudah teruji:**
  - `useRoundedBox` dari [`geometry.ts`](file:///d:/Slice%20of%20Life/engine/three/geometry.ts) untuk meja, konter, kursi, bangku, kulkas, dan bangunan.
  - `ProceduralShelfClutter` & `BeverageChiller` dari [`KasirMinimarket.tsx`](file:///d:/Slice%20of%20Life/engine/three/sets/KasirMinimarket.tsx) untuk rak dagangan, etalase kulkas, atau lemari stok (cukup sesuaikan dimensi, warna, label kanvas, dan `roughness`/`metalness`).
  - Helper papan teks kanvas (`CanvasTexture`) dari [`KasirMinimarket.tsx`](file:///d:/Slice%20of%20Life/engine/three/sets/KasirMinimarket.tsx) & [`LuarMinimarket.tsx`](file:///d:/Slice%20of%20Life/engine/three/sets/LuarMinimarket.tsx) untuk papan menu warteg, daftar harga kafe, rambu SPBU, atau papan pengumuman.
  - Pintu kaca geser beranimasi (`doorState: "closed" | "opening" | "open"`), lampu soffit/neon gantung, dan sistem `SurfaceSlot` konter untuk prop anti-floating.
