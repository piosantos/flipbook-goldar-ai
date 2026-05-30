# Flipbook Digital Interaktif — Golongan Darah Manusia

Paket ini berisi flipbook HTML interaktif untuk materi Biologi SMA tentang golongan darah manusia: ABO, Rhesus/Rh, antigen-antibodi, genetika, transfusi, simulasi uji darah, dan kuis.

## Isi Paket

- `src/main.jsx` — entry point React.
- `src/App.jsx` — UI flipbook, navigasi, simulasi, kuis, dan panel Tutor AI.
- `src/pages-data.js` — data 25 halaman materi.
- `src/index.css` — Tailwind dan gaya tambahan.
- `netlify/functions/tutor.js` — endpoint Tutor AI untuk deployment Netlify.
- `local-gemma-server.mjs` — bridge lokal untuk menghubungkan panel Tutor AI ke model Gemma/OpenAI-compatible.
- `netlify.toml` — konfigurasi build dan redirect `/api/tutor`.

## Cara Menjalankan Lokal

```bash
npm install
npm run dev
```

Build produksi:

```bash
npm run build
```

## Fitur

- 25 halaman materi.
- Navigasi tombol, daftar halaman, dropdown, dan keyboard panah kiri/kanan.
- Progress bar.
- Mode terang/gelap.
- Simulasi uji golongan darah dengan anti-A, anti-B, dan anti-D.
- Cek kecocokan transfusi sel darah merah secara sederhana.
- Mini-kuis dan kuis akhir dengan jawaban tersembunyi.
- Tombol cetak/simpan PDF.
- Responsif untuk laptop dan ponsel.
- Tutor AI opsional dengan mode fallback offline.
- Dukungan endpoint lokal/cloud untuk model Gemma melalui panel Tutor AI.



## UI v1.2 — Workspace Tiga Panel

Versi ini mengadaptasi konsep wireframe pembelajaran:
- Panel kiri: peta/daftar 25 halaman.
- Panel tengah: pembaca flipbook, navigasi, simulasi, dan kuis.
- Panel kanan: Tutor AI opsional dengan aksi cepat, endpoint Gemma, dan batasan edukasi.
- Pada layar kecil, urutan berubah menjadi pembaca, Tutor AI, lalu daftar halaman agar fokus belajar tetap pada konten utama.

## Cara Mengedit Materi

Buka `src/pages-data.js`, lalu edit:

```js
export const pagesData = [
  ...
];
```

Setiap objek di dalam `pages` adalah satu halaman flipbook.

Contoh struktur halaman:

```js
{
  title: "Judul Halaman",
  subtitle: "Subjudul",
  visualType: "rbc",
  visualProps: { labels: ["A"], rh: true },
  content: "<p>Isi materi</p>",
  remember: "Kalimat penting untuk kotak Ingat!"
}
```

## Catatan untuk Guru

- Cocok untuk pembelajaran konsep, diskusi, atau tugas mandiri.
- Simulasi uji darah dan tabel transfusi dibuat sebagai model edukasi, bukan panduan klinis.
- Bagian kuis dapat digunakan sebagai cek pemahaman cepat setelah siswa membaca materi.



## Tutor AI Opsional dengan Gemma di Netlify

Flipbook tetap bisa dibuka tanpa internet dan tanpa AI. Panel **Tutor AI Opsional** menambahkan lapisan interaktif untuk:

- menjelaskan halaman aktif dengan bahasa lebih sederhana;
- membuat pertanyaan cek pemahaman;
- membuat kasus latihan;
- mengecek jawaban siswa secara umum;
- menjawab pertanyaan berdasarkan konteks halaman.

Saat dibuka dari `file://`, panel memakai respons latihan bawaan agar flipbook tetap berjalan offline. Saat berjalan sebagai web app di Netlify dan endpoint dikosongkan, panel akan memakai `/api/tutor`, yang diarahkan ke `netlify/functions/tutor.js`.

Endpoint Netlify dibuat khusus untuk mastery topik golongan darah, bukan chatbot umum. Guardrail utama berada di server:

- system prompt tidak diambil dari browser;
- konteks halaman diambil dari `src/pages-data.js` berdasarkan indeks halaman;
- pertanyaan di luar topik ditolak;
- pertanyaan medis/klinis dipagari sebagai pembelajaran saja;
- jawaban dipaksa ke format JSON ringkas untuk UI Tutor AI.

### Deployment Netlify + Hugging Face

1. Hubungkan repository ke Netlify.
2. Build command: `npm run build`.
3. Publish directory: `dist`.
4. Tambahkan environment variable di Netlify:

```text
HF_TOKEN=token_hugging_face_anda
GEMMA_MODEL=google/gemma-3-4b-it
ALLOWED_ORIGIN=https://domain-netlify-anda.netlify.app
```

`HF_TOKEN` wajib jika memakai endpoint Hugging Face. `GEMMA_MODEL` opsional; gunakan model Gemma ringan yang tersedia di provider Anda. `ALLOWED_ORIGIN` opsional tetapi disarankan agar endpoint tidak terbuka untuk origin lain.

### Contoh Bridge Lokal

File `local-gemma-server.mjs` adalah contoh server Node.js sederhana yang meneruskan permintaan ke endpoint chat-compatible lokal.

Contoh penggunaan:

```bash
node local-gemma-server.mjs
```

Lalu isi endpoint di panel Tutor AI:

```text
http://localhost:8787/api/tutor
```

Konfigurasi environment lokal opsional:

```bash
MODEL_ENDPOINT=http://localhost:11434/v1/chat/completions MODEL_NAME=gemma3 node local-gemma-server.mjs
```

Catatan:
- Pastikan model/runtime lokal sudah berjalan.
- Jangan kirim data pribadi siswa ke endpoint yang tidak dipercaya.
- Tutor AI hanya untuk pembelajaran Biologi SMA, bukan diagnosis, keputusan transfusi, kehamilan, atau tindakan medis.

## Catatan Keamanan dan Privasi AI

- Panel AI tidak aktif sebagai pengganti materi utama.
- Jika endpoint dikosongkan, tidak ada permintaan jaringan untuk Tutor AI.
- Jika endpoint diisi, pertanyaan siswa dan konteks halaman akan dikirim ke endpoint tersebut.
- Hindari memasukkan nama lengkap, nomor kontak, data medis nyata, atau informasi pribadi siswa.

## Catatan Akurasi

- Tabel kecocokan transfusi di dalam flipbook adalah model sederhana untuk transfusi sel darah merah.
- Praktik medis nyata tetap memerlukan pemeriksaan laboratorium dan crossmatch.
- Untuk tugas sekolah, simulasi uji darah lebih aman daripada pengambilan darah asli.
- Jika digunakan sebagai bahan ajar resmi, cocokkan kembali dengan buku paket, modul guru, atau referensi pendidikan/medis tepercaya.

## Rujukan Konseptual

Gunakan rujukan berikut untuk verifikasi materi:

- Buku paket/modul Biologi SMA tentang sistem peredaran darah.
- OpenStax Anatomy & Physiology — blood and blood typing concepts.
- American Red Cross — blood types and donation education.
- NCBI gene resources — ABO/Rh gene background.

## Lisensi Penggunaan

Boleh diedit untuk tugas sekolah, presentasi kelas, dan media ajar non-komersial.
