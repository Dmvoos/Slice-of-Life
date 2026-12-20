# SOP Scriptwriter Agent — Slice of Life 3D (v7.0)

> **Single Source of Truth:** Seluruh aturan operasional, kontrak output, dan panduan cast/stage Scriptwriter Agent untuk episode baru **`ep-020+`** dikelola secara terpusat di skill modular berikut agar tidak terjadi duplikasi atau konflik aturan:
>
> - **Aturan Inti & Alur Kerja (`Deadpan VO + Dialog`, 3 Babak *Misread Clues*, `abtGate`, Approval Gate, Checklist QC):**
>   [`.agents/skills/slice-of-life-scriptwriter/SKILL.md`](.agents/skills/slice-of-life-scriptwriter/SKILL.md)
> - **Kontrak Output (`script.md` Peta Clue + AV Beat Sheet + 4-Layer SEO & Skema `script.beats.json`):**
>   [`.agents/skills/slice-of-life-scriptwriter/references/output-contract.md`](.agents/skills/slice-of-life-scriptwriter/references/output-contract.md)
> - **Cast Tetap, Suara TTS, Diksi Audiens, & Panduan Lintas Stage:**
>   [`.agents/skills/slice-of-life-scriptwriter/references/cast-and-stage-guide.md`](.agents/skills/slice-of-life-scriptwriter/references/cast-and-stage-guide.md)

## Ringkasan Cepat Standar Aktif (`ep-021+` / v7.2)
1. **Baca Langkah 0:** Selalu baca [`LEARNINGS.md`](LEARNINGS.md) dan `stage_manifests/<stage_id>.stage_manifest.json` sebelum merancang naskah.
2. **Mode Aktif (`deliveryMode: "inner_monologue_4th_wall"`):** Kombinasi **VO orang pertama *deadpan* (`raka_inner`, `Orus` `1.14x` Close-Mic Broadcast EQ) + dialog singkat *in-world* (`raka_spoken`, `counterpart_spoken`) + `silent_action`**, tanpa narator pihak ketiga (`"narator"` dilarang) dan tanpa wajib 4th-wall stare (`0–2` opsional). *(Arsip `ep-020` `45–90s`; `ep-016`–`ep-019` `pure_diegetic` `22–30s`.)*
3. **Identitas & Durasi Padat:** *Deadpan Misread Clues* (1 informasi terpotong + 2–4 petunjuk salah tafsir → *reverse-meaning twist* di `30–40s` + *button ending* kering `<= 14s`), durasi **`45–60 detik`** (sweet spot **`48–56 detik`**), lawan bicara masuk **`<= 8–10s`**, *Clause-Split* wajib di beat twist, dan `subtitle` 100% verbatim (`<= 120` karakter, ideal `<= 95`).
4. **Approval Gate:** Wajib minta persetujuan user pada `script.md` (Peta Clue + AV Beat Sheet + Paket Publikasi 4-Layer SEO) sebelum menjalankan `npm run tts`.
5. **Handoff ke Director:** Detail kamera, 180° lock, anti-clipping, `autoBlink: false`, dan loudness audio dikelola di [`DIRECTOR_SOP.md`](DIRECTOR_SOP.md).
