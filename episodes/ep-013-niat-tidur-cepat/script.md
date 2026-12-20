# ep-013-niat-tidur-cepat — "Katanya Cuma 2 Menit..."

- **Stage:** `stage_kosan` (Kamar Kosan Anak Rantau — Mode Malam `nightMode: true`)
- **Delivery Mode:** `inner_monologue_4th_wall` (80% Inner Monologue POV Raka + 20% Breaking the 4th Wall)
- **Target Durasi:** `31–34 detik` (`clipType: "episode"`, lolos batas keras QA `<= 35.0s`)
- **Rekomendasi Voice (Google AI Studio TTS):** `Puck` (konsisten identitas suara Raka; alternatif lebih berat/tenang: `Charon`)
- **ABT + Hook Gatekeeper:**
  - `inMediasRes0to3s`: `true` — Detik `00:00` langsung wajah Raka duduk di tepi kasur malam hari menargetkan tidur cepat jam 10.
  - `abtStructure`:
    - **AND:** Raka duduk di tepi kasur jam 10 malam, berniat tidur cepat supaya besok bangun segar.
    - **BUT:** Begitu lampu redup, otaknya malah mempertanyakan kipas, kunci pintu, dan file kerjaan di PC yang masih menyala.
    - **THEREFORE:** Ia bangkit "cuma cek dua menit", lalu tergoda membuka satu tab—hingga sadar waktu sudah lewat empat jam ke `02:17 WIB` dengan 12 tab terbuka dan semangkuk mie instan di meja.
  - `ironyOrOpenEnding`: `true` — *4th wall deadpan punchline* + pertanyaan terbuka pemicu komentar.
  - `noPreachyMoral`: `true` — Nol nasihat menggurui soal pola tidur.

---

## Tabel Beat & Arahan Visual

| Beat | Estimasi | Tipe & Voice Tag (Google AI Studio TTS) | VO & Subtitle (100% Verbatim) | Visual, Kamera & Prop |
| :--- | :--- | :--- | :--- | :--- |
| `b01` | `00:00.0–00:03.5` | `raka_inner` (`[sighs] [whispers]`) | Jam sepuluh malam. Target hari ini: tidur cepat, besok bangun segar. | `kosan_bed_pressure` (override MCU wajah Raka di `slot_kosan_bed`, *fairy lights* + guling di BG). `sigh_heavy`, `hookBanner: "KATANYA CUMA 2 MENIT..."`. |
| `b02` | `00:03.5–00:06.4` | `raka_inner` (`[fast]`) | Tapi kenapa pas lampu redup, otak malah sibuk nanya macam-macam? | `kosan_window_golden` (override 3/4 berlawanan sisi nakas + HP charging). `head_shake_doubt`, `side_eye_left`. |
| `b03` | `00:06.4–00:10.8` | `raka_inner` (`[fast] [tense]`) | Kipas tadi udah dimatiin belum, pintu udah dikunci belum, sama file kerjaan udah di-save belum? | **Quick Evidence Montage (3 shot @ ~1.4s):** `kosan_evidence_fan_spin` → `kosan_wall_door_silence` → `kosan_evidence_pc_glow`. |
| `b04` | `00:10.8–00:14.2` | `raka_spoken` (`mumble_self_talk`, `[whispers] [firm]`) | Oke, cek sebentar aja. Dua menit. Habis itu langsung merem. | `_bed`: `kosan_bed_pressure` rapat (gumam mulut 50%) → `_walk`: `kosan_wide_establish` Raka berjalan `slot_kosan_bed → slot_kosan_center`. |
| `b05` | `00:14.2–00:19.0` | `raka_inner` (`[warm]` → `[playful]`) | Nah, aman, udah ke-save. Eh bentar... mumpung layar nyala, sekalian cek satu tab ini deh. | `_ots`: `kosan_ots_desk_screen` (`22:04 WIB — TERSIMPAN ✓`, `focus_monitor`) → `_tempt`: `kosan_hero_medium` (`awkward_grin`, klik mouse). |
| `b06` | `00:19.0–00:22.4` | `raka_inner` (`plot_twist`, `[slowly]` → `[deadpan]`) | Cuma satu tab... tahu-tahu beranak jadi dua belas tab. | `_relief` (`0.85s`, `kosan_hero_orbit_smug`) → **J-Cut SFX `-0.2s` + `whip_pan`** → `_payoff` (`kosan_pov_desk_glance`: layar **`02:17 WIB • 12 TAB`** + muncul `cup_mie_instan` & `smartphone_error`). |
| `b07` | `00:22.4–00:26.2` | `raka_inner` (`[sighs]` → `[fast]`) | Kapan juga aku sempat bikin mie? Ini udah lewat empat jam?! | `_mie`: `kosan_vertical_tilt_reveal` (wajah jatuh ke `cup_mie_instan` + `mug_kopi_kos`) → `_vertigo`: `kosan_vertigo_panic` (dolly-zoom, corkboard `Tidur < jam 11` di BG). |
| `b08` | `00:26.2–00:32.0` | `raka_fourth_wall` (`[deadpan] [pause]`) + `b08_hold` (`2.0s`) | Katanya cuma dua menit. Sekarang udah jam dua pagi. | **4th Wall Lock (`kosan_fourth_wall_snap`):** `look_at_camera` + Replay Card `NIAT vs REALITA KAMAR 07` → `b08_hold` (`fourth_wall_stare` `2.0s`, `deadpan_glance_up`, CTA baru muncul setelah VO selesai). |

---

## Paket Publikasi 4-Layer SEO

- **Judul (Tanpa Spoiler Punchline):** `Niat Tidur Jam 10 Malam di Kosan... Katanya Cuma Cek 2 Menit`
- **Caption:** `Awalnya cuma mau mastiin file udah ke-save, eh tahu-tahu layar udah penuh tab dan ada mie di meja. Siapa yang tiap malam kalah sama kalimat "sebentar aja"?`
- **Pinned Comment:** `Jam berapa rekor terparah kamu pas niat tidur cepat tapi malah kebawa "cek sebentar"? Tulis di bawah 👇`
- **Hashtags:** `#anakkos #sliceoflife #begadang #overthinking #animasi3d #shortsindonesia`
