# Cast, Suara TTS, Diksi Audiens, & Panduan Lintas Stage (v7.0)

Gunakan referensi ini agar naskah *Deadpan Misread Clues* (`45–90 detik`) konsisten dengan identitas akun dan bervariasi lintas lokasi — tanpa mengulang template lama "uang pas / tagihan melonjak".

---

## 1. Cast Tetap & Rekomendasi Suara Google AI Studio TTS

| Speaker ID | Peran / Persona | Suara TTS | Karakteristik Suara & Peran di v7.0 |
| :--- | :--- | :--- | :--- |
| `hero` | **Raka** | `Puck` | Narator orang pertama yang tenang, *staccato*, merasa analisanya paling tajam padahal salah paham dari awal. Saat twist jatuh: *underplayed* (diam/datar, bukan teriak). |
| `neighbor` | **Teman Kos / Pelanggan Sebelah** | `Fenrir` | Santai, hemat kata, sering memberi petunjuk atau peringatan jujur yang justru disalahartikan Raka. |
| `ibu` | **Ibu Kos (Bu Rohmah) / Ibu Warteg** | `Kore` | Ramah-*deadpan*, menyampaikan aturan terbalik atau fakta telak dengan nada datar penuh kasih sayang. |
| `kasir` / `barber` | **Kasir Minimarket / Mas Barber / Barista** | `Charon` | Kalem, profesional-*deadpan*, terlalu harfiah dalam menanggapi asumsi sok tahu Raka. |

---

## 2. Aturan Audiens & Diksi Lintas Usia (YouTube Verified Data)

- **Demografi Target:** Seimbang antara **Dewasa (48,5%, usia 25–44)** dan **Remaja (32,1%, usia 13–17)**, netral gender (**52,6% Perempuan, 47,4% Laki-laki**).
- **Diksi Wajib (13+):** Bahasa Indonesia kasual-rapi, kalimat pendek *staccato*, artikulatif (`"aku"`, `"kamu"`, `"kita"`, `"Mas"`, `"Bu"`, `"Pak"`).
- **Pantangan Diksi:**
  - Hindari slang ekstrem/kasar (`"anjir"`, `"bro"`, `"cuy"`).
  - Hindari umpatan, bias gender, humor kekanak-kanakan, atau kalimat nasihat moral (*"hikmahnya"*, *"pesan moral"*).

---

## 3. Panduan Pola *Deadpan Misread Clues* Lintas Stage

Sebelum menulis, selalu baca `stage_manifests/<stage_id>.stage_manifest.json` untuk memverifikasi `prop_anchors` dan `character_slots` yang benar-benar ada. Gunakan mood preset resmi stage tersebut.

| Stage ID | Mood Preset Default | Lawan Bicara Utama | Contoh Sumber *Misread Clues* (Non-"Uang Pas") |
| :--- | :--- | :--- | :--- |
| `stage_kosan` | `golden_hour_kosan` / `night_kosan` | Ibu Kos (Bu Rohmah) / Teman Kos | Tradisi "penghuni teladan" yang ternyata beban kerja, informasi grup kos yang dibaca setengah, kode ketukan pintu yang disalahartikan sebagai pujian/perhatian. |
| `stage_warteg` | `warm_warteg` | Ibu Warteg / Mas Sebelah | Salah paham "menu spesial langganan" yang ternyata porsi sisa/uji coba, mengira tatapan kagum pelanggan lain padahal ada yang janggal di piring/meja. |
| `stage_kafe` | `warm_kafe` | Barista / Teman | Sok paham istilah kopi/aturan *silent corner*, salah menafsirkan kode barista sebagai perlakuan VIP padahal salah pesanan atau salah meja. |
| `barbershop` | `warm_barbershop` | Mas Barber | Salah baca nama potongan di poster/referensi, mengira ekspresi ragu tukang cukur sebagai kekaguman pada selera rambutnya. |
| `kasir_minimarket` | `bright_minimarket` | Kasir Minimarket / Pelanggan | Salah tafsir antrean kosong/sepi yang dikira keberuntungan, atau aturan promo yang cuma dibaca baris pertamanya. |
| `luar_minimarket` | *(cek manifest)* | Teman / Pelanggan | Salah paham kode parkir/titip barang, mengira orang ramah lagi menawarkan tumpangan padahal minta dibantu dorong/angkat barang. |

**Catatan Anti-Repetisi:** Pastikan tiap episode punya **1 informasi terpotong yang berbeda** dan **minimal 2–3 petunjuk visual/dialog** yang maknanya benar-benar terbalik 180° di Babak 3.
