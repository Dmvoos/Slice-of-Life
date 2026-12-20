# Slice of Life 3D — Pipeline Produksi Hemat Token

## 1. Identitas Akun (Terkunci) vs Variasi Episode (Wajib Berubah)
* **Pertahankan (Identitas Akun):**
  * Visual & Material: Diorama *matte* + karakter *vinyl matte*, *ground contact shadow*, 3-layer depth, Glassmorphism HUD, zona aman `9:16` (subtitle di `60–68%`, top `14%` kosong).
  * Palet 60/30/10 (`engine/theme.ts`): *warm neutrals* + *slate/glass* + aksen tunggal `#FF5447` & hoodie hero `#446B7D`.
  * Kamera & Cahaya: 4-Stage `LightingRig` + Eye-Level `CameraRig` berinersia.
  * Hook & Pacing: `hookBanner` wajib pada `b01` (`00:00.0`, 3–5 kata, `<= 40` karakter), durasi **`45–60 detik`** (sweet-spot **`48–56 detik`**, batas keras `42–65 detik`, twist di `30–40s`, lawan bicara `< 8–10s` untuk `ep-021+`; arsip `ep-020` `40–95s`; `ep-015`–`ep-019` `22–30s`), *Clause-Split* wajib pada beat twist, minimal 1 jeda hening komedi.
  * Audio Branding (`deliveryMode: "inner_monologue_4th_wall"` untuk `ep-020+`): kombinasi **VO orang pertama *deadpan* (`raka_inner`, `lipSync: false`, Close-Mic Broadcast EQ) + dialog singkat *in-world* (`raka_spoken` & `counterpart_spoken`, `lipSync: true`) + `silent_action`** — tanpa narator pihak ketiga, 4th-wall opsional `0–2` beat *(arsip `ep-016`–`ep-019` tetap `pure_diegetic`)*. Cast suara: `hero` (`Orus`, otomatis *pitch* `1.14x`), `neighbor` (`Iapetus`), `kasir`/`barber` (`Charon`), NPC cowok tambahan (`Alnilam`), `ibu` (`Kore`); BGM signature (`minimarket_lo_fi`, `tension_drone`, `epic_panic`); loudness `-14..-16 dB` (`peak < -1.0 dB`).
  * Arketipe Cerita: *Deadpan Misread Clues* (salah tafsir sistematis + *reverse-meaning payoff*, kalimat *staccato* kering, reaksi *underplayed*, nol nasihat moral).
* **Variasikan di Setiap Episode:**
  * Premis, konflik, & *punchline* tanpa spoiler di judul SEO.
  * `scene`, `actors[].variant`, `accessories[]`, `stageState.surfaceProps`, `tentCard`, `popupBadge`, `phone_receipt_insert`.
  * Minimal `>= 3` preset kamera berbeda (*wide*, *MCU*, *OTS*, *Dutch tilt*, *ECU*, *macro HP*), dilarang mengulang kombinasi kamera+pose+lighting identik beruntun.
  * Dinamika `tempo` (`0.75–1.45`), jeda hening (`silenceDurationSec`), dan SFX kontekstual benda/aksi.

---

## 2. Alur Produksi 4 Langkah (`episodes/<slug>/`)

### Langkah 1 — Naskah & Kontrak Beat (**ABT Gatekeeper + Approval Gate**)
Ikuti panduan wajib di [`LEARNINGS.md`](file:///d:/Slice%20of%20Life/LEARNINGS.md), [`SCRIPTWRITER_SOP.md`](file:///d:/Slice%20of%20Life/SCRIPTWRITER_SOP.md) (Langkah 0 baca `LEARNINGS.md` & `stage_manifest`, gerbang biner **ABT + Hook Gatekeeper**, Zero Dead-Air `<= 0.4s`, & Twist Subversion), serta [`DIRECTOR_SOP.md`](file:///d:/Slice%20of%20Life/DIRECTOR_SOP.md) dan [`NEW_STAGE_BUILDER_SOP.md`](file:///d:/Slice%20of%20Life/NEW_STAGE_BUILDER_SOP.md) bila membuat lokasi baru.
Buat di `episodes/<slug>/`:
1. `script.md` — Tabel beat (timestamp desimal `00:00.0`, speaker, VO, subtitle zona aman, catatan visual) + Paket Publikasi 4-Layer SEO (Judul tanpa spoiler, Caption, Pinned Comment, Hashtags).
2. `script.beats.json` — Kontrak TTS (`ScriptBeatsFileSchema`), wajib menyertakan `abtGate` (3 cek biner wajib `true` pada `ep-008` ke atas) dan tag beat (`dramatic_pause`, `comedic_timing`, `plot_twist`, `irony`, `closing_cta`). Jaga `subtitle` 100% verbatim dengan `text` TTS.
> **WAJIB:** Minta persetujuan user pada `script.md` sebelum menjalankan `npm run tts`.

### Langkah 2 — Studio Suara (*Audio-First*)
```powershell
npm run tts -- <slug>
```
* Memakai cache `.wav` lokal (ubah `tempo` atau `postPauseSec` tanpa memakan kuota API ulang; gunakan `--force` hanya jika teks berubah & perlu regenerate paksa).
* **Hemat Token:** AI cukup membaca `episodes/<slug>/audio/audio_summary.json` (`< 1 KB`). **DILARANG** membaca `audio_manifest.json` atau `timeline.json` (berisi array float `lipSyncEnvelope`).

### Langkah 3 — *Delta Storyboard* & Prep QA
1. Cek enum valid terbaru di `MANIFEST.txt` (hasil `npm run manifest`) serta panduan tata ruang, Anchor, Katalog Aset 3-Tier, dan Mood Preset di [`WORLD_BUILDER_SOP.md`](file:///d:/Slice%20of%20Life/WORLD_BUILDER_SOP.md).
2. Tulis `episodes/<slug>/storyboard.json` (~60–100 baris):
   * Deklarasikan `actors`, `initialActors`, `initialStageState` 1× di root.
   * Tiap beat cukup menulis **delta perubahan** (`camera`, `lighting`, `actors`, `stageState`, `uiOverlay`, `sfx`) — state lain otomatis diwariskan dari shot sebelumnya!
   * Untuk pecah beat multi-shot, pakai `shots: [...]` dengan `durationSec` / `ratio` opsional + `holdTail` di beat terakhir.
   * Pakai `onlyActors: ["hero"]` atau `hideActors: [...]` saat pindah lokasi/blocking punchline.
3. **Aturan Wajib Konsistensi `storyboard.json` (`ep-021+`, Tervalidasi oleh `ep:prep`):**
   * **What You Say = What We See per Klausa:** Jika 1 beat VO menyebut 2 objek/aksi berurutan (mis. *cup mie → kipas*, atau *reaksi → bukti di tembok*), **wajib pecah beat menjadi multi-shot** (`shots: [...]` dengan `ratio`/`durationSec`) sesuai urutan VO.
   * **Bukti Layar (`monitorScreen`):** Jika VO/subtitle menyebut membaca *chat / pesan / grup / pengumuman / notifikasi* (di `stage_kosan`), **wajib isi `stageState.monitorScreen`** dan arahkan minimal 1 shot ke layar memakai **`kosan_monitor_screen_clean`** (hindari `kosan_ots_desk_screen` yang rawan ketutup kepala chibi Raka di `9:16`).
   * **Pembicara = Subjek Kamera:** Saat karakter berbicara (`mouth: "auto_lipsync"`), kamera **wajib menyorot pembicara tersebut**, bukan OTS karakter pendengar yang diam (mis. jangan pakai `kosan_ots_door_to_hero` saat `neighbor` bicara).
   * **Disiplin `slotOverride`, Object-on-Screen, & Prop Tangan:** Karakter yang berbagi zona pintu tetap wajib memiliki `slot` default berbeda di `actors[]`; pindah ke `slot_kosan_door` pakai `slotOverride` **hanya pada shot aktif**, dan **wajib reset `slotOverride: null`** saat konteks berpindah atau sebelum shot `fourth_wall_stare`. Jangan hapus prop (mis. `cup_mie_instan`) pada shot yang sedang menyebutnya di VO (pakai `kosan_desk_cup_speaker` untuk cup mie + speaker meja), dan jangan pasang `acting` Raka pada cutaway pintu kosong (`kosan_wall_door_silence`) tanpa menampilkan Raka. Lepas prop tangan (`prop: "none"`) sebelum pose gestur ekspresif (`nunjuk`, `melambaikan_tangan`), dan pakai preset terkalibrasi (`kosan_hook_pullout_safe`, `kosan_low_angle_door_balanced`, `kosan_door_counterpart_gesture`, `kosan_monitor_screen_clean`, `kosan_desk_cup_speaker`).
4. Jalankan 1 perintah prep (compile + Critic Gate + render Contact Sheet):
```powershell
npm run ep:prep -- <slug>
```

### Langkah 4 — Inspeksi Visual & One-Shot GPU Render
1. Inspeksi 1 gambar `episodes/<slug>/qa_contact_sheet.png` (hand-socket/anti-clipping, mulut narator tertutup, safe zone subtitle `60–68%`, blocking punchline, keterbacaan HP/HUD).
2. Jika ada cacat, edit `storyboard.json` lalu ulang `npm run ep:prep -- <slug>` sampai bersih.
3. Jalankan **1× render final RTX 3060 + audit audio otomatis + spotcheck MP4**:
```powershell
npm run ep:ship -- <slug>
```
*(Otomatis cek `ffmpeg volumedetect`, ekstrak `ship_check_start.png` & `ship_check_end.png`, membersihkan `check_frame_*.png`, dan menyalin hasil ke `hasil/`.)*

### Langkah 5 — Siklus Belajar Pasca-Tayang (`LEARNINGS.md`)
Setiap kali user memberikan data analitik atau CSV retensi video setelah episode tayang:
1. Jalankan korelasi otomatis detik *drop-off* ke shot di `timeline.json` & `storyboard.json`:
```powershell
npm run ep:audit -- <slug> <detikDropOff>
# atau dari file CSV:
npm run ep:audit -- <slug> --csv <path/retention.csv>
```
2. Diagnosa akar masalah pada shot terkait, lalu catat aturan perbaikannya di [`LEARNINGS.md`](file:///d:/Slice%20of%20Life/LEARNINGS.md) agar otomatis dipatuhi pada episode berikutnya.

---

## 3. Aturan Inti Engine (*Read-Only* saat Produksi Rutin)
* Produksi episode rutin **dilarang** mengubah file di `engine/`.
* Hanya saat cerita butuh **set TKP 3D, prop, atau kamera baru**, perbarui `engine/three/sets/` / `Props.tsx` / `CameraRig.tsx` + `engine/schema/timeline.schema.ts`, lalu jalankan:
```powershell
npm run typecheck
npm run manifest
```
