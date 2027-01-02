# Kairou

Mencarikan calon pembeli luar negeri untuk eksportir Indonesia, dengan bukti yang bisa dicek. Tulis produk Anda di chat, lalu hasilnya tampil sebagai tabel di sebelahnya. Rancangan lengkapnya ada di [SPEC.md](SPEC.md).

## Menjalankan

Butuh [Node.js](https://nodejs.org) 22.12 atau lebih baru, dan pnpm (`npm install -g pnpm@latest`). Bisa dicoba tanpa kunci API.

```bash
pnpm install
pnpm dev
```

Buka <http://localhost:3000>. Kalau datanya tidak muncul, jalankan `pnpm check:api` untuk melihat API mana yang tidak bisa dihubungi.

| Perintah | Guna |
| --- | --- |
| `pnpm dev` | Menjalankan aplikasi saat pengembangan |
| `pnpm test` | Test otomatis, tanpa internet dan tanpa AI |
| `pnpm check:api` | Mencoba API HMRC dan UN Comtrade yang sungguhan |
| `pnpm typecheck` dan `pnpm lint` | Memeriksa tipe dan gaya kode |
| `pnpm build` lalu `pnpm start` | Menjalankan versi produksi |

## Mengaktifkan AI

Tanpa kunci, chat hanya mengenali kata kunci dari 7 produk pilot. Untuk memakai AI:

1. Buat satu kunci API dari tabel di bawah.
2. Salin `.env.example` menjadi `.env.local`, lalu isi kunci itu.
3. Hentikan `pnpm dev`, lalu jalankan lagi.

| | Gemini | Claude |
| --- | --- | --- |
| Biaya | Ada jatah gratis | Sekitar US$0,001 per pesan (perkiraan), ditambah US$0,01 per pencarian web. Saldo awal minimal US$5, terpisah dari langganan Claude Pro |
| Produk di luar 7 produk pilot | Bisa | Bisa |
| Mencari tahu satu perusahaan di web | Tidak | Bisa, dengan tautan sumbernya |
| Kunci | [Google AI Studio](https://aistudio.google.com/apikey) | [Claude Console](https://platform.claude.com/settings/keys) |

Di jatah gratis Gemini, Google boleh memakai isi obrolan untuk memperbaiki produknya. Jangan menulis data rahasia di sana.

## Cara kerja chat

1. Pesan dikirim ke `/api/chat`. AI membaca pertanyaannya, lalu memilih alat: mencari kode HS, menampilkan importir, atau menampilkan nilai pasar.
2. Alat itu yang mengambil data dari HMRC atau UN Comtrade. AI hanya menerima ringkasannya, jadi angka di jawaban berasal dari data, bukan dari ingatan AI.
3. Hasil alat mengubah alamat halaman, misalnya `/dashboard?hs=440220&rutin=1`. Tabel membaca alamat itu. Karena itu saringan bisa diubah lewat chat maupun langsung di tabel, dan tautannya bisa dibagikan.

Perilaku AI diatur di `src/server/ai/instructions.ts`, dan alatnya di `src/server/ai/tools.ts`.

## Yang sudah dan belum ada

Sudah ada:

- Halaman depan dan layar contoh untuk alur lengkapnya, lihat [Tampilan contoh](#tampilan-contoh).
- Chat dengan Claude, Gemini, atau kata kunci saja.
- Importir Inggris dari HMRC untuk semua kode HS, dan bulan apa saja mereka tercatat.
- Nilai pasar Inggris, Belanda, dan Arab Saudi dari UN Comtrade.
- Pengambil data dengan jeda, pengulangan, dan simpanan selama satu hari.
- Aturan nama perorangan: importir yang terlihat seperti orang pribadi dihitung, tetapi namanya tidak ditampilkan dan tidak dikirim ke AI.
- Kontrak data di `src/lib/contract.ts`.

Belum ada: database, login, riwayat obrolan (hilang saat halaman dimuat ulang), daftar pembeli di luar Inggris, riset berbukti, skor, indikasi risiko, dan deploy. Urutannya ada di SPEC.md bagian 24.

Skor, risiko, daftar, pesan, laporan, login, dan dashboard admin baru ada sebagai layar contoh, belum sebagai fitur.

Selama belum ada login, chat AI dimatikan di versi produksi supaya kunci API tidak dipakai orang lain.

Sisa tugas B1 (Yermi): database, `src/lib/env.ts`, CI, dan deploy. Sisa tugas A1 (Maul): data kode HS, daftar sanksi, dan menyimpan hasil HMRC dan Comtrade ke database.

## Tampilan contoh

Halaman depan dan layar di bawah ini memakai data fiktif, supaya alurnya bisa dicoba sebelum fiturnya dibuat. Tidak ada yang dikirim ke server, dan perubahannya hilang saat halaman dimuat ulang. Yang diingat browser hanya akun contoh yang sedang masuk. Data asli tetap di `/dashboard`.

| Alamat | Isi |
| --- | --- |
| `/` | Halaman depan dengan penjelasan yang bisa diklik |
| `/harga` | Empat paket contoh dan perbandingan isinya |
| `/cari` | Pilih kode HS dan negara, lalu baca bukti, skor, dan risiko setiap prospek |
| `/daftar` | Prospek yang disimpan beserta statusnya, bisa diunduh sebagai CSV |
| `/pesan` | Draf pesan untuk satu buyer. Anda yang menyalin dan mengirimnya |
| `/laporan` | Dari yang cocok, dihubungi, dibalas, sampai meeting |
| `/masuk` | Masuk dengan akun contoh: eksportir, admin, atau email yang belum diundang |
| `/admin` | Yang menunggu keputusan, lalu kondisi web: pemakaian, biaya, layanan, dan error |
| `/admin/kurasi` | Memeriksa bukti setiap perusahaan, menyetujui atau menolaknya, lalu menerbitkan hasilnya |
| `/admin/pengguna` | Mengundang email, mengubah peran, dan mencabut akses |
| `/admin/biaya` | Biaya 14 hari, dan mencoba batas biaya atau kuota lain sebelum disimpan |
| `/admin/hapus` | Permintaan hapus dari perusahaan yang tercantum |

Layar admin hanya terbuka untuk akun admin, tetapi pemeriksaannya baru di browser dan bisa dilewati siapa saja. Sebelum memakai data asli, pindahkan ke server di setiap permintaan (SPEC.md bagian 18.1, tugas B2). SPEC.md bagian 5 juga menulis bahwa beta belum punya layar admin, jadi putuskan dulu apakah layar ini ikut dibuat.

Jangan deploy halaman depan ini dulu. Isinya menjanjikan fitur yang belum ada, dan harganya hanya contoh. Nama, harga, dan isi paket diatur di `src/components/landing/plans.ts`.

### Melihat halaman error

| Yang ingin dilihat | Caranya |
| --- | --- |
| Halaman tidak ada (404) | Buka alamat yang tidak ada, misalnya `/tidak-ada` |
| Satu halaman gagal dimuat | Buka `/uji-error` |
| Satu layar gagal, menunya tetap jalan | Di `/cari`, tulis produk dengan kata `rusak`, misalnya "kopi rusak" |
| Riset gagal | Di `/cari`, tulis produk dengan kata `gagal`, lalu tekan "Cari prospek" |
| Riset dijeda karena batas biaya | Di `/admin/biaya`, simpan batas US$2, lalu tekan "Layar eksportir" di menu kiri |
| Kuota orangnya habis | Di `/admin/biaya`, simpan kuota 1 riset, tekan "Keluar", lalu masuk sebagai eksportir |
| Email belum diundang, atau Google tidak menjawab | Di `/masuk`, tekan "Masuk dengan Google", lalu pilih salah satu |
| Bukan admin | Masuk sebagai eksportir, lalu buka `/admin` |

Saat `pnpm dev`, Next.js menambahkan tanda error miliknya sendiri di pojok bawah. Tanda itu tidak ada di `pnpm start`.

## Letak kode

```text
src/app/(public)/           halaman depan dan harga
src/app/(app)/dashboard/    halaman chat dan hasil
src/app/(dummy)/            layar contoh: cari, daftar, pesan, laporan
src/app/masuk/              tampilan masuk, juga contoh
src/app/admin/              dashboard admin, juga contoh
src/app/not-found.tsx       halaman 404
src/app/**/error.tsx        halaman error, satu untuk tiap bagian. Jaring terakhirnya global-error.tsx
src/app/api/chat/           menerima pesan dan mengalirkan jawaban
src/components/landing/     bagian halaman depan dan harga
src/components/brand/       logo Kairou
src/components/dummy/       isi layar contoh. Datanya di data.ts, ingatannya di store.ts, akunnya di session.ts
src/components/dummy/admin/ isi dashboard admin
src/components/error/       gambar dan isi halaman error
src/components/chat/        layar awal, obrolan, dan kotak pesan
src/components/dashboard/   tabel importir, nilai pasar, pilihan produk
src/lib/                    nama aplikasi, daftar produk, alamat hasil, format angka, kontrak data
src/server/ai/              instruksi, alat, dan pilihan model
src/server/hs/              pencarian kode HS
src/server/sources/         HMRC, UN Comtrade, dan daftar sumber beserta lisensinya
src/server/importers/       meringkas catatan HMRC menjadi daftar importir
src/server/markets/         angka pasar dan peringatan selisih
src/server/research/        aturan nama, nanti juga tahap riset
data/samples/               contoh respons API untuk test
```

Nama aplikasi diatur di satu tempat: `APP_NAME` di `src/lib/app.ts`.

## Data

- Data importir dan kode HS: [HMRC UK Trade Info](https://www.uktradeinfo.com/). Contains public sector information licensed under the [Open Government Licence v3.0](https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/).
- Angka pasar: [UN Comtrade](https://comtradeplus.un.org/). Endpoint tanpa kunci hanya cocok untuk pemakaian kecil. Untuk pemakaian rutin, daftar akun gratis dan pakai kunci (SPEC.md bagian 21).
- `data/samples/` disalin dari respons API pada 31 Desember 2026. Dua importir perorangan di dalamnya sudah diganti dengan nama fiktif.
- Untuk bekerja tanpa internet, isi `DATA_SOURCE=sample` di `.env.local`.
- Huruf: Plus Jakarta Sans dan IBM Plex Mono, lisensinya di `src/app/fonts/`.
