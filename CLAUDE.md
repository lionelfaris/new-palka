@AGENTS.md

# Kairou

Mencarikan calon pembeli luar negeri untuk eksportir Indonesia, dengan bukti yang bisa dicek.
Spesifikasi lengkap ada di SPEC.md. Baca hanya bagian yang disebut di tugas. Yang sudah dan belum dibuat ada di README.md.

## Aturan yang tidak boleh dilanggar

- Tidak ada klaim tanpa bukti. Kutipan harus persis ada di halaman sumber.
- AI mengusulkan, validator deterministik memutuskan.
- Angka di chat hanya berasal dari alat di src/server/ai/tools.ts, bukan dari AI.
- Skor kecocokan dan indikasi risiko selalu terpisah.
- Jangan menyimpan atau menampilkan nama, email, atau telepon perorangan.
- Jangan mengirim email atau pesan apa pun.
- Jangan memakai sumber yang tidak terdaftar di src/server/sources/registry.ts.
- RESEARCH_MODE=mock adalah bawaan. Test tidak memanggil internet atau AI.

## Perintah

pnpm dev, pnpm typecheck, pnpm lint, pnpm test, pnpm build, pnpm check:api

Menyusul sesuai SPEC.md: pnpm eval, pnpm db:generate, pnpm db:migrate, pnpm sync <sumber>, pnpm admin:opt-outs

## Cara kerja

- Tulis rencana dan tunggu persetujuan sebelum mengubah file.
- Satu tugas, satu branch. Jangan refactor di luar tugas.
- Jangan mengubah folder milik orang lain (SPEC.md bagian 20).
- Tanya sebelum menambah dependency atau mengubah database dan kontrak.
- Laporkan hasil test apa adanya.
