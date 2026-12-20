# Output Contract — `script.md` & `script.beats.json` (v7.0)

Gunakan referensi ini saat menulis `episodes/<slug>/script.md` dan `episodes/<slug>/script.beats.json` untuk episode **`ep-020+`** agar langsung lolos `pipeline/tts.ts`, `pipeline/abt-gate.ts`, dan `pipeline/validate.ts` pada percobaan pertama.

---

## 1. Struktur Wajib `script.md`

### A. Header Ringkas Episode
Cantumkan:
- **Episode ID & Judul Kerja**
- **Stage ID & Mood Preset** (wajib *Bright Feed Pop* / mood resmi dari `stage_manifests/<stage_id>.stage_manifest.json`)
- **Cast & Suara TTS**
- **Ringkasan ABT** (`AND` / `BUT` / `THEREFORE`)
- **Target Durasi** (`45–90 detik`, sweet spot `55–75 detik`) & **Hook Banner** (`<= 40` karakter, berbasis situasi/konflik tanpa spoiler)

### B. Peta Petunjuk (*Planted Clues → Reverse-Meaning Payoff*)
Cantumkan tabel ringkas sebelum AV Beat Sheet agar logika salah tafsir terverifikasi sebelum menulis dialog:

| Clue # | Detail yang Ditanam (Babak 1–2) | Tafsir Pede Raka | Arti Sebenarnya (Babak 3) |
| :--- | :--- | :--- | :--- |

### C. Tabel AV Beat Sheet (3 Babak)
Setiap beat wajib memetakan kolom berikut:

| Beat ID | Estimasi Durasi | Babak / Fungsi Clue | Speaker & Delivery | TTS Prosody Tags + Teks Verbatim | Kamera & Blocking | Acting/Ekspresi 3D & Visual Cue Prop | UI Overlay & SFX |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |

- Tulis `[prosody tags]` hanya di kolom tabel `script.md` (jangan masukkan `[...]` ke dalam `text` atau `subtitle` di JSON).
- Untuk beat *false relief* → *twist*, pecah menjadi baris terpisah per klausa (mis. `b14a` dan `b14b`) agar subtitle *punchline* tidak pernah bocor sebelum audio masuk.

### D. Paket Publikasi 4-Layer SEO (WAJIB di Bagian Bawah `script.md`)
1. **Judul SEO (Tanpa Spoiler Punchline):** Memancing rasa penasaran / ironi situasi tanpa membocorkan arti sebenarnya di akhir.
2. **Caption Singkat:** 1–2 kalimat *relatable* lintas usia.
3. **Pinned Comment:** Pertanyaan pemicu cerita/pengalaman penonton.
4. **Hashtags:** 4–6 tagar relevan (mis. `#SliceOfLife3D #AnimasiIndonesia #Shorts` + tagar tema episode).

---

## 2. Kontrak Skema `script.beats.json` (`ScriptBeatsFileSchema`)

Skema nyata di `engine/schema/timeline.schema.ts`:
- `episodeId` *(string, wajib)*: slug folder episode, mis. `"ep-020-..."`.
- `title` *(string, wajib)*: judul internal episode.
- `deliveryMode` *(wajib eksplisit)*: **`"inner_monologue_4th_wall"`** (mendukung VO orang pertama `raka_inner` + dialog in-world `raka_spoken` & `counterpart_spoken` + `silent_action`; pada `ep-020+`, `fourth_wall_stare` bersifat opsional `0–2` beat).
- `clipType` *(wajib)*: `"episode"`.
- `abtGate` *(wajib)*: objek dengan `inMediasRes0to3s: true`, `abtStructure: { andSituationDesire, butMicroObstacle, thereforeReaction }`, `ironyOrOpenEnding: true`, `noPreachyMoral: true`.
- `defaultVoices` *(wajib)*: mapping `speaker` → nama suara Google AI Studio TTS (`"Orus"` untuk `hero` Raka — otomatis *pitch* `1.14x` di `tts.ts`, `"Iapetus"` untuk `neighbor`, `"Charon"` untuk `kasir`/`barber`, `"Alnilam"` untuk NPC cowok tambahan, `"Kore"` untuk `ibu`).
- `beats` *(array, min 1; tipikal `18–28` beat untuk `45–90 detik`)*:
  - `id` *(string, wajib)*
  - `role` *(string, wajib)*: deskripsi fungsi beat & clue (mis. `"Babak 1 - Clue 1 (VO)"`, `"Babak 3 - Reverse Twist"`).
  - `speaker` *(string | null, wajib)*: `"hero"`, `"neighbor"`, `"ibu"`, `"kasir"`, `"barber"`, atau `null` untuk `silent_action`. **Dilarang `"narator"` / `"narrator"`.**
  - `deliveryType` *(wajib)*:
    - `"raka_inner"` — VO orang pertama *deadpan* Raka (`speaker: "hero"`, tanpa lip-sync).
    - `"raka_spoken"` — dialog lisan Raka (`speaker: "hero"`, lip-sync aktif).
    - `"counterpart_spoken"` — dialog lisan NPC (`speaker: "ibu" | "neighbor" | ...`, lip-sync aktif).
    - `"silent_action"` — jeda visual/hening (`speaker: null`).
  - `tags` *(opsional, array enum valid)*: hanya boleh memakai nilai berikut:
    - `"dramatic_pause"`
    - `"comedic_timing"`
    - `"plot_twist"`
    - `"irony"`
    - `"false_relief"`
    - `"visual_payoff"`
    - `"closing_cta"`
  - `style` *(string, opsional untuk `silent_action`, wajib untuk beat bicara)*: arahan gaya bicara TTS dalam bahasa Inggris. Untuk `raka_inner`, arahkan ke *calm deadpan observational Indonesian young man, crisp staccato pacing*.
  - `tempo` *(number `0.75`–`1.45`, opsional)*: `1.15–1.30` untuk VO *staccato* yang enak diikuti, `0.95–1.12` untuk kalimat *deadpan* atau *twist* yang butuh ruang bernapas.
  - `text` *(string, wajib)*: teks bersih tanpa `[prosody tags]`; `""` untuk `silent_action`.
  - `subtitle` *(string, wajib)*: **100% identik** dengan `text`; `""` untuk `silent_action`.
  - `postPauseSec` *(number `>= 0`, default `0.12`)*: `0.06–0.14` untuk ritme *staccato* alami, `0` untuk `silent_action`.
  - `silenceDurationSec` *(number `>= 0`, wajib untuk `silent_action`)*: mis. `0.30` (jeda kaget mikro), `0.55–0.75` (jeda hening `comedic_timing` / `dramatic_pause`), atau `2.00` (*closing hold* `closing_cta`).

### Contoh Minimal Hybrid VO Deadpan + Dialog & Clause-Split

```json
{
  "episodeId": "ep-020-contoh-slug",
  "title": "Judul Kerja Episode",
  "deliveryMode": "inner_monologue_4th_wall",
  "clipType": "episode",
  "abtGate": {
    "inMediasRes0to3s": true,
    "abtStructure": {
      "andSituationDesire": "Situasi konkret + 1 informasi terpotong yang diyakini Raka.",
      "butMicroObstacle": "Petunjuk aneh bermunculan namun dipelintir oleh confirmation bias Raka.",
      "thereforeReaction": "Satu kalimat datar NPC membalik semua petunjuk 180 derajat, ditutup button ending kering."
    },
    "ironyOrOpenEnding": true,
    "noPreachyMoral": true
  },
  "defaultVoices": {
    "hero": "Orus",
    "neighbor": "Iapetus",
    "ibu": "Kore"
  },
  "beats": [
    {
      "id": "b01",
      "role": "Babak 1 - In Medias Res & Informasi Terpotong (VO)",
      "speaker": "hero",
      "deliveryType": "raka_inner",
      "style": "calm deadpan observational Indonesian young man, crisp staccato cadence",
      "tempo": 1.22,
      "text": "Kamis sore. Pintu kamar diketuk. Katanya, penghuni paling rajin dapat hadiah dari Ibu Kos.",
      "subtitle": "Kamis sore. Pintu kamar diketuk. Katanya, penghuni paling rajin dapat hadiah dari Ibu Kos.",
      "postPauseSec": 0.1
    },
    {
      "id": "b02",
      "role": "Babak 1 - Clue 1 Dialog NPC Singkat",
      "speaker": "neighbor",
      "deliveryType": "counterpart_spoken",
      "style": "casual flat Indonesian young man warning briefly from doorway",
      "tempo": 1.15,
      "text": "Ka. Nggak usah rajin-rajin amat.",
      "subtitle": "Ka. Nggak usah rajin-rajin amat.",
      "postPauseSec": 0.12
    },
    {
      "id": "b14a",
      "role": "Babak 3 - Harapan Palsu (False Relief)",
      "speaker": "ibu",
      "deliveryType": "counterpart_spoken",
      "tags": ["false_relief"],
      "style": "warm polite Indonesian landlady announcing good news calmly",
      "tempo": 1.1,
      "text": "Selamat, Mas Raka. Bulan ini kamu bebas iuran kebersihan.",
      "subtitle": "Selamat, Mas Raka. Bulan ini kamu bebas iuran kebersihan.",
      "postPauseSec": 0.08
    },
    {
      "id": "b14b",
      "role": "Babak 3 - Reverse-Meaning Twist",
      "speaker": "ibu",
      "deliveryType": "counterpart_spoken",
      "tags": ["plot_twist", "irony", "visual_payoff"],
      "style": "calm deadpan Indonesian landlady delivering matter-of-fact twist",
      "tempo": 1.05,
      "text": "Karena mulai besok, kamu yang jadi koordinator nyapu lorong tiga lantai.",
      "subtitle": "Karena mulai besok, kamu yang jadi koordinator nyapu lorong tiga lantai.",
      "postPauseSec": 0.1
    },
    {
      "id": "b18_hold",
      "role": "Closing Hold & CTA",
      "speaker": null,
      "deliveryType": "silent_action",
      "tags": ["closing_cta"],
      "silenceDurationSec": 2.0,
      "text": "",
      "subtitle": "",
      "postPauseSec": 0
    }
  ]
}
```
