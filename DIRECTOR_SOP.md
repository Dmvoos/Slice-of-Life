# SOP Director Agent — Slice of Life 3D (v7.2 — Tight Deadpan VO + Dialog, Face-First Opening & Deep QC Framing)

Dokumen ini adalah panduan permanen wajib bagi **Director Agent** saat menerjemahkan `script.md` (AV Beat Sheet) & `audio_summary.json` menjadi `storyboard.json` lintas dunia 3D pada standar aktif **`ep-021+` (`deliveryMode: "inner_monologue_4th_wall"`, durasi ketat `45–60 detik` / sweet spot `48–56 detik`, twist di `30–40s`, lawan bicara `< 8–10s`, kombinasi VO *close-mic* `raka_inner` `Orus 1.14x` + dialog singkat *in-world* `raka_spoken`/`counterpart_spoken` + `silent_action`, 4th-wall opsional `0–2` beat)**. *(Arsip `ep-020` `45–90s`; `ep-016`–`ep-019` tetap `pure_diegetic` `22–30 detik` untuk backward compatibility.)*

> **Aturan Mutlak:** Director **DILARANG** menebak koordinat XYZ mentah. Seluruh penempatan karakter, sudut kamera, properti, dan pencahayaan **WAJIB** merujuk pada `stage_manifests/<stage_id>.stage_manifest.json` (sumber kode: [`stageManifest.ts`](file:///d:/Slice%20of%20Life/engine/three/sets/stageManifest.ts) dan [`MANIFEST.txt`](file:///d:/Slice%20of%20Life/MANIFEST.txt)).

---

## 1. Pengarahan Berbasis Kontrak `stage_manifest`

1. **Penempatan Karakter (`character_slots`) & Postur Dasar:**
   - Setiap aktor di `storyboard.json` wajib memakai `slot` yang terdaftar pada `character_slots` lokasi aktif.
   - Lapisan Postur Dasar (`posture`: `standing`, `sitting`, `walking`, `riding`) otomatis mengikuti `default_posture` dari slot di `stage_manifest`, dan bisa dioverride sementara (misal `walking` saat `walkFromSlot`).
2. **Akting Berlapis (`acting`) Terpisah dari Postur:**
   - Arahkan akting tubuh atas, tangan, kepala, dan mata secara modular memakai `acting` (aman dipakai pada semua postur `standing`, `sitting`, `walking`, maupun `riding` tanpa merusak rig kaki):
     - `micro_tremble`: getar halus cepat (0.07s attack + 0.36s decay) di kepala & bahu, lalu tenang ke pose tegang.
     - `frozen_tension`: tegang diam (bahu sedikit terangkat) setelah momen kaget.
     - `glance_side`: lirikan mata cepat ke lawan bicara/sekitar.
     - `check_pocket`: merogoh/menepuk saku mencari barang/receh.
     - `open_empty_wallet`: membuka dompet kosong ke arah kamera.
     - `nod_awkward`: anggukan canggung/pasrah.
     - `comedic_freeze`: pose beku deadpan untuk punchline akhir.
     - **`look_at_camera`**: rotasi kepala halus + fokus pupil mata Raka mengarah tepat ke lensa kamera aktif. Dipicu saat beat bertipe **`raka_fourth_wall` (berbicara)** — celetukan pendek Raka langsung ke penonton (**lip-sync mulut berjalan normal**).
     - **`fourth_wall_stare`**: Raka menoleh tepat ke kamera dengan ekspresi datar/pasrah (`deadpan` / `deadpan_glance_up` / `flat_line`) selama **`0.8–2.0 detik`** disertai **subtle slow push-in zoom** dan **1 kedipan pelan** (mulut diam). Dipicu saat puncak ironi/twist atau momen paling absurd.
     - **`focus_monitor`** *(v4.2 Anti-Statue)*: tubuh condong halus ke meja, kepala & pupil menoleh ke arah monitor, tangan kanan di area mouse (hilangkan kesan mematung lurus saat monolog batin di meja kerja).
     - **`sigh_heavy`** *(v4.2 Anti-Statue)*: bahu turun lelah + kepala menunduk tipis + kedipan mata berat panjang (sinkron untuk momen `[sighs]`).
     - **`head_shake_doubt`** *(v4.2 Anti-Statue)*: gelengan kepala ragu pelan + lirikan sekilas ke objek/monitor untuk beat ketidakpercayaan/deduksi.
     - **`listen_side_wall`** *(v4.2 Anti-Statue)*: menoleh/melirik tajam ke dinding samping/pintu (`+X`) dengan sedikit miring telinga seolah mendengar suara dari luar/kamar sebelah.
     - **`realization_turn_door`** *(v4.2 Anti-Statue)*: fokus sejenak lalu perlahan menoleh ke arah pintu kamar (`+X`) sebagai jembatan visual natural menuju *flashback* atau *door reveal*.
     - **`mumble_self_talk`** *(v4.2 Opsional Gumaman)*: boleh dipasangkan pada `raka_inner` dengan `lipSync: true` + `mouthAmplitudeScale: 0.5` (`<= 0.65`) agar Raka terlihat bergumam pelan sendiri dengan bukaan mulut 50% lebih kecil.
     - **`shock_recoil`** *(v5.0 Organic Comedy)*: tersentak mundur tajam + kedua bahu & tangan terangkat defensif di atas meja + micro squash-stretch (*snap-back overshoot*) — ideal untuk momen kaget/skakmat!
     - **`double_take`** *(v5.0 Organic Comedy)*: nengok cepat ke sumber kejanggalan → balik sejenak → **nengok patah balik** dengan *head-pop* untuk reaksi tidak percaya.
     - **`facepalm_slump`** *(v5.0 Organic Comedy)*: tangan kanan tepok jidat sementara bahu & tubuh merosot pasrah kalah telak.
     - **`plead_hands`** *(v5.0 Organic Comedy)*: kedua tangan terangkat di depan dada dengan ritme memohon/menawar/panik menjelaskan (sangat kuat saat Raka nawar ke Ibu Warteg / Ibu Kos!).
     - **`smug_lean`** *(v5.0 Organic Comedy)*: menyandar santai + dagu naik tipis + anggukan pede (mematikan untuk momen Raka GR pede sebelum jatuh, maupun Ibu Warteg / Ibu Kos / Teman Kos yang santai tanpa dosa!).
     - **`shrug_helpless`** *(v5.0 Organic Comedy)*: kedua bahu terangkat + kedua lengan terbuka pasrah + kepala miring ("ya gimana lagi...").
     - **`lean_in_curious`** *(v5.0 Organic Comedy)*: tubuh condong ke depan + kepala miring penuh curiga/penasaran (cocok dipasangkan dengan `skeptic_left`/`skeptic_right` & `squint_sharp`).
     - **Auto Conversational Gesture & Overlapping Action (Otomatis Aktif di Engine v5.0):** Setiap karakter yang berbicara otomatis mendapat aksen gestur tangan/bahu/kepala yang mengikuti ritme audio TTS (otomatis diredam pada karakter *deadpan* seperti Ibu Warteg/Ibu Kos agar tetap dingin tak berdosa), serta *bone-lag* 2–3 frame antar torso → kepala → lengan.
   - **Pustaka Ekspresi Wajah Semi-Anime 3D Komedi (v5.0 — Berlaku di `RakaV2Rig` & `ProceduralFace` NPC):**
     - **Mata (`eyes`):** `neutral`, `panic_wide`, `deadpan`, `deadpan_glance_up`, `squint_sus`, `awkward_smile`, `shocked_dots`, `pleading`, `side_eye_left`, `side_eye_right`, plus baru: **`happy_arc`** (`^ ^` ceria), **`sparkle_hope`** (berbinar optimis penuh harap sebelum jatuh), **`squint_sharp`** (sipit curiga tajam dengan kelopak bawah naik), **`blank_void`** (jiwa melayang / otak nge-freeze pasca skakmat).
     - **Alis (`brows`):** `neutral`, `worried`, `flat`, `angry`, `raised`, plus baru: **`skeptic_left`** & **`skeptic_right`** (asimetris 1 alis naik curiga), **`smug_arch`** (alis sok pede / santai tak berdosa).
     - **Mulut (`mouth`):** `auto_lipsync` (kini adaptif sesuai emosi/deadpan!), `closed_neutral`, `awkward_grin`, `open_gasp`, `flat_line`, `wavy_panic`, plus baru: **`smirk_pede`** (senyum menyamping pede/santai), **`grit_teeth`** (meringis gigi rapat nahan panik/kesal), **`jaw_drop`** (melongo rahang jatuh), **`pout`** (cemberut pasrah).
     - **Comic FX (`fx`):** `none`, `sweat_drop`, `sweat_flood` (dengan *pop-in*), `dark_gloom` (kini aktif penuh 3D di dahi Raka!), `blush_embarrassed` (dengan garis hatch), plus baru: **`anger_vein`** (urat kesal bersih di pelipis), **`sparkle_aura`** (kilau bintang lembut untuk beat pede/GR).
3. **Aturan Lip-Sync & Mode Aktif `inner_monologue_4th_wall` (`ep-020+` Default):**
   - **VO Batin (`raka_inner`):** Wajib `lipSync: false`, mulut statis (bukan `auto_lipsync`), dan `audioEffect: "inner_monologue"` aktif (kecuali opsi gumaman eksplisit `acting: "mumble_self_talk"` + `lipSync: true` + `mouthAmplitudeScale <= 0.65`). **DILARANG** memakai `speaker: "narator"` pihak ketiga.
   - **Dialog In-World (`raka_spoken` & `counterpart_spoken`):** Wajib `lipSync: true` (`mouth: "auto_lipsync"`). **Speaker-Camera Lock:** Saat hanya 1 karakter memakai `auto_lipsync`, kamera **wajib menyorot pembicara aktif** (bukan OTS pendengar diam).
   - **4th-Wall Opsional (`0–2` beat):** `look_at_camera` / `fourth_wall_stare` bersifat opsional di `ep-020+` (maks 2 beat logis). Sebelum `fourth_wall_stare`, wajib reset `slotOverride: null`.
   - **Closing Hold Anti-Blink (`2.00s`):** Pada *closing hold* pasrah, gunakan `eyes: "blank_void"` (`◎ ◎`), **`autoBlink: false`**, `fx: "dark_gloom"`, *slow push-in* `<= 3–4%`, dan kepala utuh di bawah CTA Card.
   - *(Arsip `ep-016`–`ep-019` — `pure_diegetic`: 100% dialog in-world, 0 `raka_inner`, 0 4th-wall.)*
4. **Kamera Berbasis Peran Naratif (`camera_roles`):**
   - Gunakan `cameraRole` standar lintas dunia di `storyboard.json` (atau preset tervalidasi dari `stage_manifest.camera_roles`):
     - `establishing_wide`: pembuka konteks ruangan/lokasi.
     - `hero_medium`: dialog/aksi MC dengan ruang jelas untuk properti.
     - `hero_closeup_tension`: close-up ekspresi dilema/kaget (dijamin aman di bawah kartu UI atas; ideal untuk `raka_inner` dan `look_at_camera` / `fourth_wall_stare`).
     - `counterpart_reaction`: reaksi/dialog lawan bicara.
     - `pressure_group`: tekanan sosial/antrean/suasana sekitar.
     - `twist_reveal`: pengungkapan punchline/twist penuh tanpa cropping prop kunci.
5. **Prop Socket (`prop_anchors`) & Anti-Floating:**
   - Seluruh prop meja/permukaan wajib memakai `surfaceSlot` dari `prop_anchors` lokasi terkait agar menempel tepat di `surface_height_y` + contact shadow.
   - Seluruh Hero Prop yang disebut dalam naskah wajib terpasang pada beat terkait (*Story Prop Binding*).
6. **Transisi Pencahayaan Mood (`mood_presets`) & Contrast/Rim-Light Enforcer:**
   - Hanya gunakan `mood_preset` yang terdaftar (`bright_minimarket`, `warm_warteg`, `warm_kafe`, `warm_barbershop`, `golden_hour_kosan`, `night_kosan`, `tense_dilemma`, `panic_peak`, `outdoor_parking`, `comedic_freeze`) dengan interpolasi halus `0.40s`. **Dilarang keras** memakai `shakeAmp` kamera kasar pada momen getar.
   - Material lantai, meja/konter, dan dinding wajib memiliki variasi *roughness* (`getRoughnessVariationMap`) agar tidak tampak seragam/plastik, dan setiap karakter utama aktif otomatis mendapat *rim light* tipis kontras (`CharacterRimLights`) dengan pembatas anti-overexposure saat karakter berdekatan.
7. **Zero Dead-Air & False Relief -> Subversion (`tags` & `twistBeat`):**
   - **Zero Dead-Air (`<= 0.4s`):** Jeda hening / `postPauseSec > 0.4s` tanpa tag `dramatic_pause` atau `comedic_timing` otomatis dipangkas oleh `trim_shot()` di compiler (kecuali `closing_cta` akhir). Jeda bertag `dramatic_pause`/`comedic_timing` maksimal `0.5–0.8s` sebelum twist.
   - **False Relief -> Subversion:** Setiap beat bertag `plot_twist` atau `irony` otomatis dipecah menjadi 2 beat visual (`false_relief` `0.85s` -> `visual_payoff` dengan `transition: "hard_cut" | "whip_pan"`) dan SFX J-Cut (`atOffsetSec: -0.2`) tepat `0.2s` sebelum visual twist muncul. Atur opsi detailnya lewat field `twistBeat` di `storyboard.json`.

---

## 2. Zona Aman UI & Verifikasi Pra-Render

- **Kartu Atas (`hookBanner`, `uiOverlay`, `commentPrompt`):** Tetap berada di `top: 272px` dengan headroom bersih di atas puncak rambut karakter.
- **Subtitle Lower-Third Safe Zone:** Terkunci di `subtitleBottom: 500px` (`engine/theme.ts`, di atas tombol bawah Shorts/TikTok/Reels, di bawah dagu MC dan di bawah papan Hero Prop seperti `"PARKIR GRATIS"`).
- **Wajib Lulus 6-Check Automated QA Linter (`npm run ep:prep -- <slug>`):**
  1. Verbatim Audio-Subtitle Match (100% identik dengan TTS)
  2. Manifest Integrity (`character_slots`, `camera_roles`, `prop_anchors`, `mood_presets` valid)
  3. Story Prop Binding (semua prop kunci naskah terpasang)
  4. Spatial & Anti-Clipping (jarak aman antar aktor & anti-floating)
  5. UI Safe Zone & CTA (`>= 1.8s` untuk CTA akhir)
  6. Motion, Lighting, Pacing, & `inner_monologue_4th_wall` Hygiene:
     - Bebas camera shake kasar
     - **Dilarang** kemunculan speaker `narator` pihak ketiga pada mode default
     - Seluruh beat `raka_inner` wajib memiliki `lipSync: false`, mulut non-`auto_lipsync`, dan `audioEffect: "inner_monologue"` aktif
     - 4th-wall (`look_at_camera` / `fourth_wall_stare`) bersifat **opsional `0–2` beat** di `ep-020+` *(wajib `1–2` beat khusus arsip `ep-007`–`ep-015`)*
     - **ABT + Hook Gatekeeper:** `abtGate` wajib `true` semua & bebas ending menggurui (wajib keras di `ep-008+`)
     - **Zero Dead-Air (`<= 0.4s`):** Mid-episode silence/pause `> 0.4s` tanpa tag `dramatic_pause` / `comedic_timing` ditolak (dan yang bertag maks `0.8s`)
     - **Plot Twist Subversion:** Beat `plot_twist`/`irony` wajib tersusun `false_relief` (`0.8–1.0s`) → `visual_payoff` (`hard_cut`/`whip_pan`) + J-Cut SFX (`-0.2s`)
- Inspeksi visual `qa_contact_sheet.png` **WAJIB** dilakukan sebelum menjalankan `npm run ep:ship -- <slug>`.
- Setelah video tayang dan user menyetor data analitik/CSV retensi, jalankan `npm run ep:audit -- <slug> ...` lalu catat hasilnya di [`LEARNINGS.md`](file:///d:/Slice%20of%20Life/LEARNINGS.md).

---

## Camera Cinematography Rules (3D Slice of Life 9:16 — v7.2 Face-First, Anti-Cutaway Panjang, & Konsistensi VO–Visual)
1. **Konsistensi VO–Visual, Face-First Opening, & Framing Aman 9:16 (`ep-021+` / v7.2 Aktif):**
   - **Face-First Opening (`00:00` — Tervalidasi di `validate.ts`):** Dilarang membuka `b01` dengan `*_wide_establish` jauh yang membuat Raka kecil di pojok. Buka langsung dengan `*_hook_pullout*` / `*_hero_medium` (wajah ekspresif mengisi `30–45%` frame), dan hadirkan lawan bicara dalam `6–10 detik` pertama.
   - **Anti-Dead-Cutaway (`<= 2.5s` keras, ideal `<= 1.5s`):** Dilarang menahan cutaway benda mati/pintu kosong (`kosan_wall_door_silence`, `kosan_evidence_*`, dll.) lebih dari `2.5s`.
   - **Headroom CTA & Skala NPC:** Pastikan kartu `uiOverlay` / `commentPrompt` atas (`top: 272px`) tidak menabrak jambul/konde karakter. Untuk NPC (`CharacterRig`), hindari *extreme tight closeup* (`*_tight` terlalu dekat) agar proporsi wajah tetap rapi, dan pastikan prop tangan (kertas/uang/gelas) masuk frame utuh tanpa terpotong tepi bawah.
   - **What You Say = What We See per Klausa:** Jika 1 beat VO menyebut 2 objek/aksi berurutan, **wajib pecah menjadi multi-shot** (`shots: [...]`) sesuai urutan klausa VO.
   - **Bukti Layar (`stage_kosan`):** Jika VO/subtitle menyebut membaca *chat / pesan / grup / pengumuman / notifikasi*, **wajib isi `stageState.monitorScreen`** dan arahkan minimal 1 shot ke layar memakai **`kosan_monitor_screen_clean`** (hindari `kosan_ots_desk_screen` yang rawan ketutup kepala chibi Raka di `9:16`). *(Larangan monitor teks & kuota `>= 80%` wajah v5.0 hanya berlaku untuk arsip `ep-015`–`ep-019`.)*
   - **Object-on-Screen, Spatial Anchor, & Zero Wasted Cutaway Acting:** Jangan hapus prop (`cup_mie_instan`, dll.) tepat pada shot yang sedang menyebutnya di VO—pakai **`kosan_desk_cup_speaker`** untuk sorotan cup mie + speaker meja. Buka interaksi pintu pertama dengan *spatial anchor* (`kosan_two_shot_door` / `kosan_wide_establish`) agar orientasi meja–pintu jelas, dan jangan taruh `acting` Raka (`listen_side_wall`, dll.) pada cutaway pintu kosong (`kosan_wall_door_silence`) tanpa menampilkan Raka di frame.
   - **Preset Kosan Terkalibrasi & Disiplin Prop/Slot:** Gunakan preset interaksi & framing aman (`kosan_hook_pullout_safe` untuk `b01`, `kosan_low_angle_door_balanced`, `kosan_door_counterpart_gesture`, `kosan_monitor_screen_clean`, `kosan_desk_cup_speaker`, `kosan_two_shot_door`, `kosan_two_shot_desk_friend`, `kosan_ots_hero_to_door`, `kosan_ots_door_to_hero`) daripada `*_tight` mentah saat pose gestur lebar (`nunjuk`, `melambaikan_tangan`). Lepas prop tangan (`prop: "none"`) sebelum pose ekspresif, dan reset `slotOverride: null` saat konteks berpindah / sebelum `fourth_wall_stare`.
2. **Bright Feed Pop Default:** Default pencahayaan seluruh stage direkomendasikan **terang & kontras tinggi** (`warm_warteg`, `warm_kafe`, `golden_hour_kosan`, `bright_minimarket`) agar tidak tenggelam di feed HP *(dilarang `night_kosan` / `nightMode: true` secara keras pada arsip `ep-015`–`ep-019`)*.
3. **Spatial Continuity, 180-Degree Lock, & Anti-Clipping Two-Shot (`ep-016+` Enforced):**
   - Seluruh shot satu lawan bicara/adegan (mis. semua shot Ibu Warteg di sisi `-X`) **WAJIB terkunci di sisi garis 180° yang sama** — variasikan hanya jarak (*medium* → *tight*/*low*), dilarang *jump cut* kiri–kanan (`+X` vs `-X`, seperti memotong `warteg_ibu_serve_tilt` ke `warteg_ibu_skakmat_low`).
   - Di `00:00–00:03`, **redam *over-cutting***: tahan *hook* pembuka di 1 shot stabil sebelum berpindah ke lawan bicara di `b02a`.
   - Di *two-shot* bangku/meja (`0.96m` di `stage_warteg`), hindari pose lengan melebar yang menembus/tumpang tindih dengan karakter sebelah dan mundurkan kamera secukupnya agar kepala karakter di tepi kanan/kiri tidak terpotong setengah.
   - Tahan shot reveal *visual cue* penting (seperti `uang_15000` + UI Card) minimal **`>= 1.2 detik`**, dan dilarang memakai shot *macro* piring kosong saat dialog menyebut lauk mewah.
4. **Motivated Dynamic Pacing & Zero-Static Living Camera (`ep-015+` Enforced):**
   - **Dilarang keras** ada shot kamera diam total (`0%` gerak) di scene mana pun; semua shot wajib memiliki gerak bermotivasi (*dolly*, `orbitDeg`, *tilt-reveal*, *vertigo*, atau *post-snap creep*).
   - Setup/eskalasi tetap rapat (`1.2–2.2s`), minimal **6+ sudut kamera unik** (target 7–10) per episode, dan dilarang menahan sudut identik berturut-turut `> 2.5s` (kecuali *closing 4th-wall lock*).
   - **Dialog Shot-Reverse-Shot & 4th-Wall Lock:** Aturan kaku cooldown 3 scene `ep-014` **sudah dicabut** untuk `ep-015+`. Dialog tektokan diperbolehkan *shot-reverse-shot* secara natural (variasikan skala *medium vs tight/OTS* agar tetap segar), dan segmen penutup *4th-wall punchline + stare* **dikunci 100% di satu kamera** (`*_fourth_wall_snap` / `*_fourth_wall_stare`) dengan *push-in* halus!
5. **Lens / FOV Separation & Prop Readability:** `wide_establish` `42–48°`, `medium/ots/two_shot` `36–48°`, `closeup/reaction/4th_wall` `25–34°`, `macro_proof` `~20°–25°` sudut samping-rendah. Prop reveal kunci minimal menempati `10–15%` lebar frame.
6. **Framing Hygiene & 9:16 Safe-Zone:** *Head-to-UI clearance* minimal `6%` tinggi layar di bawah Banner/UI Card/CTA, bebas *edge tangent* (prop/kepala terpotong kasar di tepi layar), dan jaga *looking room* di arah pandangan mata.
7. **Anti Double-Zoom & 9:16 Chibi Head Cap:** Dilarang memajukan jarak kamera sekaligus memperkecil FOV berlebihan tanpa maksud *Vertigo*; lebar kepala karakter chibi maksimal `75%` lebar layar pada shot non-ECU (pengecualian sadar hanya frame `0` *Crash Pull-Out Hook* `FOV 21° → 33°` dalam `0.30s`).

---

## Katalog 10 Teknik Kamera Inti (Hook & Story — 5 Dipertahankan + 5 Baru)

### 5 Teknik Dipertahankan (Terbukti di `stage_kafe` / `ep-011`)
1. **Crash Pull-Out / Reverse Snap (`[HOOK 0–3s]`):** Mulai ECU ketat (`FOV 21°`) langsung di ekspresi wajah, tarik mundur cepat (`outExpo` `0.30s`) ke `33°` + *tail glide* (`kafe_hook_pullout`).
2. **Low/Side-Angle Macro Proof (`[STORY: Visual Proof]`):** Sudut samping-rendah `20°–25°` dekat meja + `whip_pan` & J-Cut SFX `-0.20s` agar volume/angka prop terbaca instan (`kafe_prop_insert_macro`).
3. **Dutch Angle Panic (`[STORY: Peak Panic]`):** `rollRad 0.10–0.12` (`6°–7°`) + `FOV 28°–29.5°` + `micro_tremble` saat syok batin (`kafe_dutch_panic`).
4. **Low-Angle Authority / Menu Shock (`[STORY: Skakmat]`):** Sudut rendah mendongak ke papan harga/lawan bicara dengan ruang bersih di atas untuk *Replay-Trigger UI Card* (`kafe_low_angle_menu_addon` / `skakmat_low`).
5. **4th-Wall Snap-Zoom Lock (`[STORY: Punchline & Loop]`):** Frontal `0°` *snap-zoom* `34° → 25°` (`snapDurationSec: 0.22`) + *post-snap creep* + *slow push-in* saat CTA (`kafe_fourth_wall_snap`).

### 5 Teknik Baru (Wajib Diotasi di `ep-012+`)
6. **Vertigo / Dolly Zoom (`[HOOK / STORY: Detik Sadar]`):** `dollyEndPosition` mundur fisik **bersamaan** dengan `fovEnd` menyempit (`46° → 25°`) sehingga ukuran kepala tetap stabil sementara latar belakang melar/menghimpit.
7. **Vertical Tilt-Reveal (`[HOOK / STORY: 9:16 Punchline Drop]`):** Menggeser `lookAt.y → dollyEndLookAt.y` (`0.35s` `outExpo`) dari wajah pede di atas turun langsung ke prop konyol di meja/tangan (atau sebaliknya).
8. **Lateral Parallax Truck / Orbit (`[HOOK / STORY: Reveal Latar]`):** Menggunakan `orbitDeg` (`±8°..14°`) atau *lateral truck* sumbu X melewati tepi *foreground* untuk membuka wajah Raka atau menyingkap situasi di belakangnya.
9. **Double-Take Whip-Snap (`[STORY: Ritme Reaksi Komedi]`):** `whip_pan` cepat (`0.16–0.20s`) untuk jeda reaksi tanpa kata: objek janggal (`A`) → lawan bicara polos (`B`) → wajah Raka makin rapat/pasrah (`A'`).
10. **First-Person POV Glance (`[STORY / HOOK < 1.2s]`):** Kamera setinggi mata Raka melihat langsung aksi tangan/layar HP/menu dengan *handheld breathing* halus (jika dipakai di `b01`, wajib potong ke wajah Raka dalam `<= 1.2s`).
11. **Quick Evidence Montage (`[STORY: Daftar Bukti Fisik, ep-013+]`):** Saat VO menyebut 2–3 benda berurutan (mis. PC, lampu meja, kipas, colokan), pecah beat menjadi `shots: [...]` berdurasi `~1.0–1.3s` per objek dengan *subtle push-in* rapat memakai preset bukti panggung (`kosan_evidence_pc_glow`, `kosan_evidence_desk_lamp`, `kosan_evidence_fan_spin`, `kosan_evidence_power_strip`) atau `cameraOverride` per-beat (tanpa merusak preset default panggung), serta gunakan `kosan_wall_door_silence` untuk cutaway dinding/pintu hening (bukan kasur kosong).
