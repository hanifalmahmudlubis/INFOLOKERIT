# Info Loker IT

Agregator lowongan IT (remote & yang bisa dilamar dari Indonesia). Read-only, tanpa login, tanpa database, biaya Rp0.
Situs berbahasa Inggris, satu halaman: **Dashboard → Jobs → About (footer)**, plus halaman detail `/jobs/[id]`.

## Sumber data

| Sumber | Cara | Catatan |
| :-- | :-- | :-- |
| Remotive, Remote OK, Arbeitnow, Jobicy | API publik resmi | tanpa key |
| Himalayas | API publik + pencarian `country=Indonesia` | lowongan yang **bisa dilamar dari Indonesia** (`open_to_id`) |
| Curated | file `data/manual-jobs.xlsx` | untuk lowongan lokal Indonesia yang tidak ada di API |

Tidak ada API publik gratis untuk lowongan **lokal** Indonesia (Glints, Kalibrr, JobStreet, Karirhub tidak menyediakan;
Careerjet/Jooble butuh pendaftaran publisher). Karena itu lowongan lokal diisi manual lewat XLSX.

## Lowongan manual (XLSX)

```bash
npm run manual:template        # buat data/manual-jobs.xlsx (header + sheet petunjuk)
# isi sheet "Jobs": satu baris = satu lowongan (title, company, location, apply_url, posted_at wajib)
npm run fetch-jobs -- --only=manual
```

Sumber manual bersifat otoritatif: baris yang dihapus dari XLSX ikut hilang dari situs.

### Data demo (pratinjau lokal saja)

```bash
npm run manual:sample          # data/manual-jobs.sample.xlsx berisi 60 lowongan DEMO (bukan lowongan nyata)
npm run fetch-jobs -- --only=manual --manual-file=data/manual-jobs.sample.xlsx
```

Baris demo tampil berlabel **Demo**, bertautan ke `example.com`, dan tidak diindeks. Hapus sebelum rilis:
`npm run fetch-jobs -- --only=manual` (membaca `manual-jobs.xlsx` asli dan mengganti seluruh data manual).

## Menjalankan

```bash
npm install
npm run fetch-jobs -- --only=jobicy,himalayas   # Remotive maks. 4 request/hari
npm run dev                                      # http://localhost:3000
npm test
npm run build && npm start                       # static export ke out/
```

## Deploy

1. Repo **public** di GitHub; *Settings → Actions → Workflow permissions* = Read and write.
2. Import ke Vercel (Next.js) atau Cloudflare Pages (build `npm run build`, output `out`).
3. Set `NEXT_PUBLIC_SITE_URL`.
4. Jalankan workflow **Sync lowongan** sekali secara manual. Selanjutnya otomatis tiap 6 jam.

## Catatan

- Remotive tanpa JSON-LD `JobPosting` (legal notice Remotive melarang job-nya dikirim ke Google Jobs).
- Remote OK memakai link *followed* (tanpa `nofollow`) sesuai ToS.
- Halaman Tentang & Disclaimer dihapus; atribusi sumber dan "not an employer, never charges fees" ada di footer.
