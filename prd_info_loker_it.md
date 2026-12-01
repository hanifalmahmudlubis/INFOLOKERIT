# Product Requirements Document (PRD): Info Loker IT

**Versi:** 1.0 (MVP)  
**Status:** Draft untuk Review & Validasi  
**Penulis:** Senior Product Manager & Software Architect  
**Target Developer:** Solo Developer (Fresh Graduate — JS, PHP/Laravel, MySQL, Python)  
**Constraint Utama:** Biaya Operasional **Rp0** (Tanpa kartu kredit, tanpa layanan berbayar)

---

## 1. Ringkasan & Problem Statement

### Ringkasan Produk
**Info Loker IT** adalah web agregator lowongan kerja bidang Teknologi Informasi (Software Engineer, Data, DevOps, QA, UI/UX, Network, dll.) dengan model **Read-Only**. Situs ini mengumpulkan data lowongan secara berkala dari beberapa API publik resmi, menormalisasi formatnya, dan menyajikannya dalam antarmuka pencarian yang cepat dan bersih. Pengguna tidak perlu membuat akun; tombol **"Apply"** akan langsung mengarahkan pengguna ke halaman lowongan di situs sumber aslinya pada tab baru.

### Problem Statement
Pencari kerja di bidang IT—khususnya *fresh graduate* dan *developer* Indonesia yang juga terbuka terhadap kerja *remote* global—menghadapi fragmentasi sumber lowongan. Mereka harus membuka banyak situs berbeda (portal *remote* global seperti Remotive, RemoteOK, Himalayas, hingga agregator lokal) dengan format tampilan yang tidak seragam, *noise* dari lowongan non-IT, dan banyak iklan/formulir login yang memperlambat proses eksplorasi.

Di sisi lain, membangun agregator lowongan secara konvensional biasanya membutuhkan *backend server*, *database* berbayar, dan *scraper* yang rentan melanggar Terms of Service (ToS). **Info Loker IT** hadir sebagai solusi ringan berbasis *static site generation* (SSG) yang patuh ToS, berbiaya Rp0, dan berfokus pada kecepatan akses informasi.

---

## 2. Tujuan & Non-Goals

### Tujuan (Goals)
1. Menyediakan satu pintu pencarian lowongan kerja IT (*Remote Global + Indonesia*) yang cepat, *mobile-first*, dan bebas hambatan registrasi.
2. Memastikan seluruh data bersumber dari API resmi yang legal, dengan atribusi sumber yang jelas dan transparan.
3. Membangun arsitektur *zero-cost* (Rp0/bulan) yang dapat dikelola secara berkelanjutan oleh satu orang *developer*.
4. Menjaga kualitas data melalui normalisasi, deduplikasi lintas sumber, dan pembersihan otomatis lowongan kedaluwarsa.

### Non-Goals (Eksplisit di Luar Cakupan MVP)
- **Tanpa Autentikasi & Akun Pengguna:** Tidak ada fitur *register*, *login*, profil pengguna, atau *password reset*.
- **Tanpa Apply Internal & Upload CV:** Tidak ada formulir lamaran di dalam web, tidak ada penyimpanan CV/resume, dan tidak ada *tracking* status lamaran.
- **Tanpa Web Scraping:** Dilarang keras melakukan *scraping* HTML dari situs loker mana pun (LinkedIn, Glints, Kalibrr, JobStreet, dll.).
- **Tanpa Database di MVP:** Tidak menggunakan MySQL, PostgreSQL, MongoDB, atau Supabase pada fase MVP. Data disimpan sebagai file JSON statis di repositori Git.
- **Tanpa Layanan Berbayar:** Tidak menggunakan server VPS, *paid API*, *managed cron* berbayar, atau layanan yang mewajibkan kartu kredit.
- **Tanpa Fitur Perusahaan (Employer Portal):** Perusahaan tidak bisa mem-posting lowongan secara langsung di MVP.

---

## 3. Persona & User Stories

### Persona 1: Budi (Fresh Graduate IT — Pencari Kerja Pertama)
- **Profil:** Lulusan baru Teknik Informatika di Bandung, aktif melamar posisi Junior Frontend/Backend/QA.
- **Kebutuhan:** Ingin melihat lowongan IT di Indonesia maupun *remote* level junior tanpa harus membuat akun baru di 5 situs berbeda setiap hari.
- **Pain Point:** Lelah dengan situs loker yang penuh *pop-up* login dan lowongan lama yang sudah tutup.

### Persona 2: Sari (Mid-Level Software Engineer — Pencari Kerja Remote Global)
- **Profil:** Backend Engineer dengan pengalaman 3 tahun di Jakarta, mencari kerja *full-remote* bergaji USD/EUR dari perusahaan luar negeri.
- **Kebutuhan:** Memfilter lowongan berdasarkan *tech stack* (Node.js, Python, Go), status *remote*, dan transparansi gaji dari berbagai *remote job board* sekaligus.
- **Pain Point:** Harus mengecek RemoteOK, Remotive, Himalayas, dan Jobicy satu per satu, padahal sering kali lowongannya duplikat.

### Persona 3: Andi (Solo Developer & Maintainer — Pemilik Produk)
- **Profil:** *Fresh graduate* yang membangun produk ini sebagai portofolio sekaligus utilitas publik dengan anggaran Rp0.
- **Kebutuhan:** Sistem sinkronisasi otomatis yang tidak mudah rusak, mudah dipantau jika ada API yang gagal, dan tidak melebihi batas *free tier*.

### User Stories
- **US-01:** Sebagai pencari kerja IT, saya ingin mencari lowongan berdasarkan kata kunci (*title*, perusahaan, atau *skill/tag*), agar saya cepat menemukan posisi yang sesuai keahlian saya.
- **US-02:** Sebagai pencari kerja IT, saya ingin memfilter lowongan berdasarkan lokasi, mode kerja (*remote/onsite/hybrid*), kategori/role, tipe kerja, sumber, dan tanggal posting, agar hasil pencarian lebih relevan.
- **US-03:** Sebagai pencari kerja IT, saya ingin membaca detail deskripsi lowongan dengan tampilan yang rapi di HP maupun desktop, agar saya bisa menilai kecocokan sebelum melamar.
- **US-04:** Sebagai pencari kerja IT, saya ingin mengklik tombol "Apply" yang membuka halaman lowongan asli di tab baru, agar saya bisa langsung melamar di sumber resmi tanpa kehilangan halaman pencarian saya.
- **US-05:** Sebagai pencari kerja IT, saya ingin melihat kapan data lowongan terakhir diperbarui dan dari mana sumbernya, agar saya percaya bahwa informasi yang ditampilkan masih segar dan kredibel.
- **US-06:** Sebagai *maintainer*, saya ingin sistem otomatis menghapus lowongan lama dan menggabungkan duplikat lintas sumber, agar kualitas daftar lowongan tetap bersih tanpa intervensi manual.

---

## 4. Analisis Sumber Data

> **Catatan Kritis Arsitek:** Bagian ini memisahkan secara tegas antara **FAKTA TERVERIFIKASI** (berdasarkan dokumentasi publik & pengujian ekosistem per 2026) dan **ASUMSI / PERLU VERIFIKASI** (yang wajib Anda konfirmasi langsung sebelum rilis produksi).

### 4.1 Tabel Perbandingan API Sumber Data

| Sumber API | Endpoint Utama | Auth / API Key | Rate Limit | Field Utama Tersedia | Cakupan Geografis | Kewajiban Atribusi & Link Balik | Larangan Caching / Penyimpanan & Boleh Agregator? | Status Verifikasi |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Remotive** | `https://remotive.com/api/remote-jobs` | Tanpa API Key | **FAKTA TERVERIFIKASI:** Diblokir jika >2 req/menit; disarankan maks. **4 req/hari**. | `id`, `url`, `title`, `company_name`, `category`, `tags`, `job_type`, `publication_date`, `candidate_required_location`, `salary` (teks bebas), `description` (HTML). | Remote Global (mayoritas US/EU, sebagian *worldwide*). | **FAKTA TERVERIFIKASI:** Wajib mencantumkan Remotive sebagai sumber & *link back* ke URL Remotive. | **FAKTA TERVERIFIKASI (RISIKO TINGGI):** Data tertunda 24 jam. ToS melarang republish ke *job site* lain secara mentah. **PERLU VERIFIKASI** klausul terbaru di [Remotive API Docs](https://github.com/remotive-com/remote-jobs-api). | Sebagian Terverifikasi |
| **RemoteOK** | `https://remoteok.com/api` | Tanpa API Key | **PERLU VERIFIKASI:** Tidak ada angka resmi yang dipublikasikan (hindari *polling* agresif; 1–2x/hari aman). | Array JSON (elemen ke-0 adalah *legal notice*, wajib di-skip!). Field: `id`, `position`, `company`, `location`, `tags`, `salary_min`, `salary_max` (0 jika kosong), `description`, `url`, `apply_url`, `date`. | Remote Global (dominan US/Global). | **FAKTA TERVERIFIKASI (PENTING):** Wajib sebut "Remote OK" sebagai sumber, **wajib *followed link* (TANPA `rel="nofollow"`)** ke URL Remote OK, dan dilarang memakai logo Remote OK. | **PERLU VERIFIKASI** terkait batas durasi penyimpanan lokal/caching di [RemoteOK Terms / API Legal Notice](https://remoteok.com/api). | Sebagian Terverifikasi |
| **Arbeitnow** | `https://www.arbeitnow.com/api/job-board-api` | Tanpa API Key | **PERLU VERIFIKASI:** Header respons pernah menunjukkan batas 50 (tanpa jendela waktu eksplisit). | `slug`, `company_name`, `title`, `description` (HTML), `remote` (boolean), `url`, `tags`, `job_types`, `location`, `created_at` (Unix timestamp). Tanpa field gaji. | Eropa / Jerman (tersedia endpoint terpisah untuk UK). | **FAKTA TERVERIFIKASI:** Wajib *link back* ke Arbeitnow. | **FAKTA TERVERIFIKASI (RISIKO):** ToS situs membatasi penggunaan komersial & *public display*; untuk komersial diminta biaya bulanan. **PERLU VERIFIKASI** via email/dokumen di [Arbeitnow API Blog](https://www.arbeitnow.com/blog/job-board-api). | Sebagian Terverifikasi |
| **Jobicy** | `https://jobicy.com/api/v2/remote-jobs` (atau `/api/jobs`) | Tanpa API Key (opsional Bearer token berbayar untuk *direct ATS link*) | **FAKTA TERVERIFIKASI:** 30 req/detik per IP (kuota bersama). | `id`, `url`, `jobTitle`, `companyName`, `jobGeo`, `jobType`, `jobIndustry`, `jobLevel`, `jobExcerpt`, `jobDescription`, `pubDate`, `annualSalaryMin/Max`, `salaryCurrency`. | Remote Global. | **FAKTA TERVERIFIKASI:** Wajib atribusi & *link back* ke Jobicy. | **FAKTA TERVERIFIKASI:** Hanya melayani lowongan 7 hari terakhir (delay 3 jam). Mendukung caching sesuai header `Cache-Control`. Cek [Jobicy API Docs](https://jobicy.com/jobs-rss-feed). | Terverifikasi |
| **Himalayas** | `https://himalayas.app/jobs/api` (browse) & `/jobs/api/search` | Tanpa API Key (API Key gratis opsional untuk limit lebih tinggi) | **PERLU VERIFIKASI:** Maksimal `limit=20` per request (gunakan *cursor pagination*). Cek batas harian di [Himalayas API Docs](https://himalayas.app/docs/remote-jobs-api). | Sangat terstruktur: `title`, `companyName`, `seniority`, `employmentType`, `minSalary`, `maxSalary`, `currency`, `locationRestrictions`, `timezoneRestrictions`, `pubDate`, `expiryDate`, `applicationLink`, `description`. | Remote Global. | **PERLU VERIFIKASI:** `applicationLink` mengarah ke halaman Himalayas; cek aturan atribusi di [Himalayas OpenAPI Spec](https://himalayas.app/docs/openapi.json). | **PERLU VERIFIKASI** kebijakan penyimpanan/caching jangka panjang pada ToS Himalayas. | Sebagian Terverifikasi |
| **Careerjet** | `http://public.api.careerjet.net/search` (via SDK / HTTP) | **Wajib Affiliate ID / API Key** (Gratis via pendaftaran Publisher) | **PERLU VERIFIKASI:** Umumnya ~1.000 req/jam (cek dashboard Publisher). | `title`, `company`, `locations`, `description` (snippet pendek, bukan full HTML), `url` (affiliate redirect), `date`, `salary`. | **Indonesia (`locale_code=id_ID`)** & global. | **FAKTA TERVERIFIKASI:** Wajib menggunakan URL redirect Careerjet & atribusi "Jobs by Careerjet". | **PERLU VERIFIKASI (KRITIS):** Kebijakan afiliasi Careerjet umumnya mewajibkan *passing* `user_ip` & `user_agent` pengguna asli secara *real-time* (tidak dirancang untuk *batch caching* statis!). Cek [Careerjet Partners API](https://www.careerjet.id/partners/api). | Perlu Verifikasi Ketat |

### 4.2 Gap Analysis & Kritik Asumsi (PENTING!)

1. **Proporsi Lowongan Indonesia vs Remote Global (ASUMSI REALISTIS):**
   - Dari 5 API tanpa *key* (Remotive, RemoteOK, Arbeitnow, Jobicy, Himalayas), **95%–99% lowongan adalah Remote Global (US/EU/Worldwide)** dan **< 2% yang spesifik menyebut Indonesia**.
   - **Careerjet (`id_ID`)** adalah satu-satunya sumber lowongan lokal Indonesia. Namun, ada **dua kelemahan besar**:
     1. Deskripsi dari Careerjet biasanya hanya berupa *snippet* pendek (1–3 kalimat), bukan deskripsi lengkap.
     2. API Careerjet dirancang untuk *real-time search* dengan parameter `user_ip` dan `user_agent` pengunjung agar klik afiliasi valid. Jika di-fetch via GitHub Actions (IP GitHub) lalu disimpan ke JSON statis, **klik bisa dianggap tidak valid atau akun Publisher ditolak/dibanned**.
2. **Dampak ke Value Proposition:**
   - Jika produk dipasarkan sebagai *"Portal Loker IT Indonesia"*, pengguna lokal akan kecewa karena mayoritas lowongan berbahasa Inggris, berbasis *remote* luar negeri, atau lowongan lokalnya sangat sedikit/berupa *snippet*.
3. **Positioning yang Jujur (Rekomendasi PM):**
   - Ubah *tagline* dan *positioning* menjadi: **"Info Loker IT — Agregator Lowongan IT Remote Global & Indonesia"**.
   - Pisahkan tab/filter utama di bagian atas menjadi: **"Semua"**, **"Remote Global"**, dan **"Indonesia"** agar ekspektasi pengguna langsung terkelola sejak detik pertama.

---

## 5. Functional Requirements (FR)

Prioritas menggunakan metode **MoSCoW** (*Must have, Should have, Could have, Won't have*).

| ID | Fitur | Deskripsi Kebutuhan | Prioritas |
| :--- | :--- | :--- | :--- |
| **FR-01** | **Daftar Lowongan & Pagination** | Menampilkan daftar lowongan IT terbaru (urut berdasarkan `posted_at` menurun) dengan pagination di sisi client (misal 20 item per halaman) untuk menjaga performa DOM. | Must |
| **FR-02** | **Pencarian Keyword** | Pengguna dapat mengetik kata kunci untuk mencari kecocokan pada `title`, `company`, `tags`, dan `location` secara *real-time* (dengan *debounce* 250ms) di sisi client. | Must |
| **FR-03** | **Filter Multi-Kriteria** | Pengguna dapat memfilter berdasarkan: Lokasi (Indonesia / Worldwide / Negara), Mode Kerja (Remote / Onsite / Hybrid), Kategori/Role (Software Eng, Data, DevOps, QA, UI/UX, Network, Lainnya), Tipe Kerja (Full-time, Contract, Part-time, Internship), Sumber API, dan Tanggal Posting (24 jam, 7 hari, 30 hari). | Must |
| **FR-04** | **Halaman Detail Lowongan** | Setiap lowongan memiliki halaman detail statis (`/jobs/[id]`) yang menampilkan judul, perusahaan, lokasi, gaji (jika ada), *tags*, deskripsi lengkap (HTML tersanitasi), tanggal posting, dan info sumber. | Must |
| **FR-05** | **Tombol Apply Eksternal** | Tombol "Lamar di [Nama Sumber]" membuka `apply_url` di tab baru (`target="_blank"`). **Aturan Khusus:** Gunakan `rel="noopener noreferrer nofollow"` secara *default*, **KECUALI** untuk sumber yang mewajibkan *followed link* (seperti RemoteOK → gunakan `rel="noopener noreferrer"` saja agar patuh ToS). | Must |
| **FR-06** | **Atribusi Sumber** | Setiap kartu lowongan di halaman list dan halaman detail wajib menampilkan badge/teks nama sumber asli beserta tautan ke `source_url` sesuai ketentuan masing-masing API. | Must |
| **FR-07** | **Label "Terakhir Diperbarui"** | Menampilkan stempel waktu (*timestamp*) sinkronisasi terakhir dalam format lokal WIB/WITA/WIT (misal: *"Diperbarui 2 jam lalu"*) yang dibaca dari file `sync-status.json`. | Must |
| **FR-08** | **Deduplikasi Lintas Sumber** | Script fetcher wajib mendeteksi dan menggabungkan/melewati lowongan duplikat antar sumber berbeda menggunakan `dedup_hash` (kombinasi normalisasi `company` + `title` + `location`). | Must |
| **FR-09** | **Pembersihan Loker Kedaluwarsa** | Script fetcher otomatis menghapus lowongan yang telah melewati `expires_at` atau berusia lebih dari 30 hari sejak `posted_at` agar pengguna tidak menemukan lowongan mati. | Must |
| **FR-10** | **Empty, Loading, & Error States** | Menyediakan tampilan informatif saat: (a) hasil filter/pencarian kosong (dengan tombol "Reset Filter"), (b) data JSON sedang dimuat (*skeleton loader*), dan (c) terjadi kegagalan memuat file JSON (*fallback UI* + tombol muat ulang). | Should |
| **FR-11** | **Sinkronisasi URL Query Params** | State pencarian dan filter tercermin di URL (misal `/?q=react&remote=true&cat=frontend`) sehingga hasil filter dapat dibagikan (*shareable link*) dan aman saat tombol *Back* ditekan. | Should |

---

## 6. Non-Functional Requirements (NFR)

| ID | Kategori | Spesifikasi & Target |
| :--- | :--- | :--- |
| **NFR-01** | **Performa** | Target **LCP (Largest Contentful Paint) < 2,5 detik** pada koneksi 4G mobile. Ukuran file index JSON yang diunduh di halaman utama (`jobs-index.json`, tanpa `description_html`) wajib **< 500 KB** (terkompresi gzip/brotli < 100 KB). Deskripsi lengkap hanya dimuat pada halaman detail SSG. |
| **NFR-02** | **SEO & Structured Data** | Setiap halaman memiliki `<title>`, `<meta description>`, Open Graph tags, dan `sitemap.xml` otomatis. **Aturan Google `JobPosting` Schema (FAKTA TERVERIFIKASI):** Google mengizinkan agregator memasang JSON-LD `JobPosting` **HANYA pada halaman detail tunggal (`/jobs/[id]`)**, dilarang pada halaman list/pencarian. Wajib menyertakan `validThrough` dan menghapus halaman/markup saat lowongan kedaluwarsa (404/410) agar tidak terkena *Manual Action* Google. |
| **NFR-03** | **Aksesibilitas (WCAG 2.2 AA)** | Rasio kontras teks minimal 4.5:1, seluruh kontrol filter & pagination dapat dinavigasi dengan keyboard (`Tab`/`Enter`), atribut `aria-label` pada ikon/tombol, dan struktur *heading* (`h1`–`h3`) semantik. |
| **NFR-04** | **Mobile-First Design** | Desain responsif dimulai dari lebar layar 360px. Filter di tampilan mobile menggunakan *drawer/modal* agar tidak memakan ruang vertikal berlebihan. |
| **NFR-05** | **Keamanan (XSS & Secrets)** | Seluruh `description_html` dari API eksternal **wajib disanitasi saat proses fetch di Node.js** menggunakan *library* seperti `sanitize-html` atau `DOMPurify` (izinkan hanya tag aman: `p, br, ul, ol, li, strong, em, h2, h3, a`; hapus `script, iframe, style, on*`). API Key/Affiliate ID (seperti Careerjet) **hanya disimpan di GitHub Actions Secrets** dan tidak pernah di-bundle ke kode client Next.js. |
| **NFR-06** | **Kepatuhan ToS** | Mematuhi *rate limit* tiap API, menghormati larangan penggunaan logo pihak ketiga (RemoteOK), menerapkan atribusi wajib, serta mematuhi kebijakan non-komersial Vercel Hobby. |

---

## 7. Arsitektur Sistem

### 7.1 Diagram Alur Arsitektur (Flowchart)

```mermaid
flowchart LR
    A[GitHub Actions Cron<br/>Setiap 6–12 Jam] --> B[Node.js Fetcher Script]
    B --> C1[Remotive API]
    B --> C2[RemoteOK API]
    B --> C3[Arbeitnow API]
    B --> C4[Jobicy API]
    B --> C5[Himalayas API]
    B --> C6[Careerjet API<br/>via GitHub Secrets]

    C1 & C2 & C3 & C4 & C5 & C6 --> D[Normalisasi & Sanitasi HTML]
    D --> E[Deduplikasi & Filter IT-Only<br/>+ Hapus Kedaluwarsa]
    E --> F{Ada Perubahan Data?}
    F -- Tidak --> G[Selesai Tanpa Commit]
    F -- Ya --> H[Tulis JSON:<br/>jobs-index.json,<br/>jobs-detail/*.json,<br/>sync-status.json]
    H --> I[Git Commit & Push ke Repo]
    I --> J[Vercel Auto-Build<br/>Next.js Static Export / SSG]
    J --> K[Vercel Edge CDN]
    K --> L[Browser Pengguna<br/>Client-Side Search & Filter]
```

### 7.2 Sequence Diagram Satu Siklus Sync (Termasuk Jalur Gagal)

```mermaid
sequenceDiagram
    participant Cron as GitHub Actions (Cron)
    participant Script as Node.js Fetcher
    participant API_A as API Sumber A (Sukses)
    participant API_B as API Sumber B (Gagal/429)
    participant Git as GitHub Repo
    participant Vercel as Vercel Build

    Cron->>Script: Trigger Workflow (Scheduled / Manual)
    Script->>Script: Baca data JSON eksisting & sync-status.json

    par Fetch Paralel / Berurutan dengan Isolasi Error
        Script->>API_A: GET /jobs (Timeout 15s)
        API_A-->>Script: 200 OK (Raw JSON)
        Script->>Script: Normalisasi, Filter IT, Sanitasi HTML
    and
        Script->>API_B: GET /jobs (Timeout 15s)
        API_B-->>Script: 429 Too Many Requests / 500 Error
        Script->>API_B: Retry 1 (Backoff 2s) -> Gagal
        Script->>API_B: Retry 2 (Backoff 4s) -> Gagal
        Script->>Script: Catat error Sumber B, pertahankan data lama Sumber B (graceful degradation)
    end

    Script->>Script: Upsert Idempotent + Dedup Lintas Sumber + Prune >30 hari
    Script->>Script: Update sync-status.json (ringkasan log)

    alt Ada Perubahan pada File Data
        Script->>Git: git commit & git push
        Git->>Vercel: Webhook Trigger Build
        Vercel-->>Vercel: Next.js Build & Deploy ke CDN
    else Tidak Ada Perubahan
        Script-->>Cron: Exit 0 (Skip commit untuk hemat build Vercel)
    end

    alt Semua Sumber Gagal Total
        Script-->>Cron: Exit 1 (Trigger Email Notifikasi Gagal GitHub)
    end
```

### 7.3 Mengapa API Tidak Dipanggil Langsung dari Browser?
1. **Masalah CORS:** Sebagian besar API lowongan kerja tidak mengaktifkan header `Access-Control-Allow-Origin` untuk *browser client*.
2. **Keamanan Secret:** API Key (seperti Careerjet) akan terekspos di *DevTools* browser jika dipanggil dari sisi client.
3. **Rate Limit & Blokir IP:** Jika 500 pengguna membuka web secara bersamaan, browser akan membanjiri API sumber (misal Remotive yang memblokir >2 req/menit). Dengan *centralized fetch* di GitHub Actions, total panggilan ke API hanya 2–4 kali per hari terlepas dari jumlah pengunjung web.
4. **Performa & SEO:** Data sudah dinormalisasi, disanitasi, dan di-render menjadi HTML statis (SSG) sehingga jauh lebih cepat dan dapat diindeks Google.

---

## 8. Batasan Free Tier & Kritik Arsitektur

> **KRITIK PENTING ARSITEK (Vercel Hobby vs Careerjet Affiliate):**  
> **FAKTA TERVERIFIKASI:** Kebijakan *Fair Use* **Vercel Hobby** secara tegas **melarang penggunaan komersial**, termasuk situs yang menghasilkan pendapatan dari iklan atau **tautan afiliasi (*affiliate links*)**. Karena Careerjet adalah program afiliasi (*publisher*), menaruh tautan afiliasi Careerjet yang menghasilkan komisi di Vercel Hobby **berisiko melanggar ToS Vercel**.  
> **Alternatif Gratis (Rp0) Tanpa Batasan Non-Komersial:** Jika Anda ingin tetap memakai Careerjet atau kelak memonetisasi situs, pindahkan hosting statis ke **Cloudflare Pages** (gratis, *unlimited bandwidth*, 500 build/bulan, dan **mengizinkan penggunaan komersial**).

| Komponen / Layanan | Batasan Free Tier (2026) | Dampak ke Info Loker IT | Mitigasi di MVP | Kapan Harus Upgrade / Pindah |
| :--- | :--- | :--- | :--- | :--- |
| **Vercel Hobby** | • **Hanya non-komersial** (dilarang iklan/afiliasi berbayar).<br/>• Bandwidth: 100 GB/bulan.<br/>• Deployments: 100/hari.<br/>• Max CLI upload: 100 MB / 15.000 file. *(Sumber: [Vercel Limits](https://vercel.com/docs/limits))* | Jika commit JSON terlalu sering, memicu build berlebihan. Jika jumlah halaman detail >10.000, waktu build melambat. | • Hanya commit jika ada perubahan data.<br/>• Sync cukup 2–4x/hari.<br/>• Jaga jumlah lowongan aktif ~500–2.000 item. | Saat trafik >80 GB/bulan, atau saat mulai memasang iklan/afiliasi (pindah ke **Cloudflare Pages** gratis atau Vercel Pro $20/bln). |
| **GitHub Actions** | • **Repo Public:** Unlimited menit gratis.<br/>• **Repo Private:** 2.000 menit Linux/bulan.<br/>• **FAKTA TERVERIFIKASI:** Jadwal `cron` di repo private gratis sering dinonaktifkan/terbatas, dan di repo public baru bisa tertunda (*delay*) 1–14 jam saat beban tinggi. Workflow otomatis mati jika repo tidak aktif 60 hari. | Sinkronisasi tidak bisa diharapkan berjalan tepat menit (misal tepat jam 00:00). | • **Gunakan Repo Public** (kode & data loker memang publik; simpan secret hanya di GitHub Secrets).<br/>• Tambahkan trigger `workflow_dispatch` untuk jalankan manual.<br/>• Jangan pakai menit `:00` (pakai misal `17 */6 * * *`). | Jika butuh jadwal tepat waktu (<1 menit toleransi), gunakan *external free cron* seperti `cron-job.org` untuk memicu `workflow_dispatch`. |
| **Ukuran Repo Git & File JSON** | GitHub menyarankan ukuran repo <1 GB dan memblokir file tunggal >100 MB. | Commit file JSON besar berulang kali akan membengkakkan riwayat Git (`.git` history). | • Pisahkan `jobs-index.json` (ringkas) dan `jobs-detail.json`.<br/>• Simpan hanya lowongan aktif (<30 hari).<br/>• Lakukan *squash* atau *orphan branch* berkala jika history membesar. | Saat total lowongan aktif >5.000–10.000 item atau ukuran `jobs-index.json` >2 MB → migrasi ke **Supabase Free Tier**. |
| **Rate Limit API Sumber** | Remotive: maks 4x/hari (blokir >2/mnt). Jobicy: 30 req/dtk. Himalayas: 20 item/req. | Jika script gagal dan me-retry membabi buta, IP GitHub Actions bisa terkena HTTP 429. | Terapkan *rate limiter* / jeda antar request (misal 1–2 detik) dan batasi *pagination* Himalayas (misal maks 5–10 halaman terbaru per sync). | Tidak perlu upgrade; cukup kurangi frekuensi sync per sumber. |

---

## 9. Data Model

### 9.1 Skema Objek Job Ternormalisasi

| Field | Tipe Data | Wajib | Keterangan |
| :--- | :--- | :---: | :--- |
| `id` | `string` | Ya | ID unik internal yang stabil, misal `remotive-1928374` (`${source}-${source_job_id}`). |
| `source` | `enum` | Ya | `"remotive" \| "remoteok" \| "arbeitnow" \| "jobicy" \| "himalayas" \| "careerjet"` |
| `source_job_id` | `string` | Ya | ID asli dari API sumber. |
| `title` | `string` | Ya | Judul posisi pekerjaan (sudah di-trim). |
| `company` | `string` | Ya | Nama perusahaan. |
| `location` | `string` | Ya | Lokasi ternormalisasi (misal `"Indonesia"`, `"Worldwide"`, `"Berlin, Germany"`). |
| `is_remote` | `boolean` | Ya | `true` jika remote, `false` jika onsite/hybrid. |
| `work_mode` | `enum` | Ya | `"remote" \| "hybrid" \| "onsite" \| "unknown"` (mendukung filter FR-03). |
| `job_type` | `enum` | Ya | `"full-time" \| "part-time" \| "contract" \| "internship" \| "unknown"` |
| `category` | `enum` | Ya | `"software-engineering" \| "data" \| "devops" \| "qa" \| "ui-ux" \| "network-security" \| "other-it"` |
| `tags` | `string[]` | Ya | Array kata kunci/skill huruf kecil (maks. 8 tag), misal `["react", "typescript", "nextjs"]`. |
| `salary_min` | `number \| null` | Tidak | Angka gaji minimum (ubah `0` menjadi `null`). |
| `salary_max` | `number \| null` | Tidak | Angka gaji maksimum (ubah `0` menjadi `null`). |
| `salary_currency` | `string \| null` | Tidak | Kode mata uang ISO 4217 (misal `"USD"`, `"IDR"`, `"EUR"`). |
| `description_html` | `string` | Ya | Deskripsi lowongan dalam HTML yang **sudah disanitasi**. |
| `apply_url` | `string` | Ya | URL tujuan tombol Apply (divalidasi harus diawali `https://` atau `http://`). |
| `source_url` | `string` | Ya | URL halaman lowongan di situs sumber (untuk atribusi/link balik). |
| `posted_at` | `string` | Ya | ISO 8601 UTC timestamp (`2026-11-28T08:00:00Z`). |
| `fetched_at` | `string` | Ya | ISO 8601 UTC timestamp saat terakhir diambil oleh fetcher. |
| `expires_at` | `string` | Ya | ISO 8601 UTC timestamp (dari API jika ada, atau default `posted_at + 30 hari`). |
| `dedup_hash` | `string` | Ya | SHA-256 pendek (12 karakter) dari `normalize(company) + "|" + normalize(title) + "|" + normalize(location)`. |

### 9.2 Contoh JSON (Satu Item Lengkap)

```json
{
  "id": "himalayas-984512",
  "source": "himalayas",
  "source_job_id": "984512",
  "title": "Senior Frontend Engineer (Next.js)",
  "company": "Acme Cloud Tech",
  "location": "Worldwide",
  "is_remote": true,
  "work_mode": "remote",
  "job_type": "full-time",
  "category": "software-engineering",
  "tags": ["nextjs", "react", "typescript", "tailwindcss"],
  "salary_min": 60000,
  "salary_max": 85000,
  "salary_currency": "USD",
  "description_html": "<p>We are looking for a <strong>Senior Frontend Engineer</strong> to build scalable web apps...</p><ul><li>3+ years with React/Next.js</li></ul>",
  "apply_url": "https://himalayas.app/companies/acme-cloud/jobs/senior-frontend-engineer",
  "source_url": "https://himalayas.app/companies/acme-cloud/jobs/senior-frontend-engineer",
  "posted_at": "2026-11-29T10:30:00Z",
  "fetched_at": "2026-12-01T06:15:00Z",
  "expires_at": "2026-12-29T10:30:00Z",
  "dedup_hash": "a8f3c91e04b2"
}
```

### 9.3 Struktur Folder & File Data (Optimasi Ukuran Payload)
Agar browser pengguna tidak perlu mengunduh seluruh `description_html` (yang bisa mencapai beberapa MB) saat membuka halaman utama, data dipecah menjadi:

```text
/data
├── jobs-index.json          # Ringan! Semua field KECUALI description_html (dimuat di halaman Home/List)
├── jobs-full.json           # Lengkap dengan description_html (dibaca HANYA saat Next.js build SSG /jobs/[id])
└── sync-status.json         # Metadata waktu sync terakhir & status per sumber (ditampilkan di web)
```

---

## 10. Strategi Sinkronisasi

1. **Frekuensi per Sumber:**
   - Workflow GitHub Actions berjalan **setiap 6 jam sekali** (`17 */6 * * *` — 4x sehari). Frekuensi ini aman untuk batas 4x/hari Remotive dan cukup segar untuk semua sumber lainnya.
2. **Timeout & Retry dengan Exponential Backoff:**
   - Setiap *HTTP request* diberi `timeout: 15000` ms (15 detik).
   - Jika gagal (network error, HTTP 5xx, atau HTTP 429), lakukan maksimal **2x retry** dengan jeda *backoff* 2 detik lalu 4 detik (atau ikuti header `Retry-After` jika ada).
3. **Isolasi Kegagalan (Fault Isolation):**
   - Setiap sumber dijalankan dalam blok `try/catch` terpisah (atau `Promise.allSettled`).
   - Jika satu sumber gagal (misal RemoteOK *down*), data lama milik sumber tersebut **tetap dipertahankan** (selama belum kedaluwarsa), sementara sumber lain tetap diperbarui.
4. **Filter IT-Only:**
   - Untuk sumber yang juga memuat lowongan non-IT (seperti Arbeitnow, Himalayas, Careerjet), terapkan *whitelist* kategori/kata kunci IT (misal: *engineer, developer, software, data, devops, qa, ui/ux, frontend, backend, fullstack, sysadmin, network, cyber, cloud, mobile, android, ios*) agar daftar tetap relevan.
5. **Upsert Idempotent & Deduplikasi:**
   - **Idempotent:** Identifikasi unik primer adalah `source + source_job_id`. Jika sudah ada, perbarui field (`fetched_at`, `salary`, dll.) tanpa menggandakan entri.
   - **Dedup Lintas Sumber:** Kelompokkan berdasarkan `dedup_hash`. Jika ada lowongan identik dari dua sumber berbeda, pertahankan satu dengan prioritas: (1) memiliki informasi gaji, (2) deskripsi lebih lengkap, (3) `posted_at` lebih baru.
6. **Retensi Data:**
   - Hapus lowongan jika `now > expires_at` atau `now - posted_at > 30 hari`.
7. **Smart Commit (Hemat Build Vercel):**
   - Sebelum `git commit`, bandingkan hash konten `jobs-index.json` dan `jobs-full.json` baru vs lama (abaikan `fetched_at` jika tidak ada lowongan baru/berubah/dihapus). Jika identik, **jangan lakukan commit**.

---

## 11. Halaman & UI

### 11.1 Sitemap
1. **`/` (Home / Daftar Lowongan):** Halaman utama pencarian, filter, dan daftar kartu lowongan.
2. **`/jobs/[id]` (Detail Lowongan):** Halaman statis detail satu lowongan + tombol Apply.
3. **`/tentang` (Tentang & Sumber Data):** Penjelasan produk, daftar sumber API yang digunakan beserta tautannya, dan status sinkronisasi terakhir per sumber.
4. **`/disclaimer` (Disclaimer & Privasi):** Penafian bukan pemberi kerja dan kebijakan privasi minimal.

### 11.2 Wireframe Deskriptif

- **Halaman Home (`/`):**
  - *Header:* Logo "Info Loker IT", navigasi ("Lowongan", "Tentang", "Disclaimer"), dan badge kecil *"Diperbarui X jam lalu"*.
  - *Hero Ringkas:* Judul *"Temukan Loker IT Remote Global & Indonesia"*, Search Bar besar (input keyword + tombol Cari), dan *Quick Tabs* ("Semua", "Remote Global", "Indonesia").
  - *Main Layout (Desktop 2 Kolom / Mobile 1 Kolom + Tombol "Filter"):*
    - *Sidebar Kiri (Filter):* Dropdown/Checkbox Kategori, Mode Kerja, Tipe Kerja, Sumber, Tanggal Posting, dan tombol "Reset Filter".
    - *Area Kanan (List):* Jumlah hasil ditemukan (*"Menampilkan 1–20 dari 412 lowongan"*), daftar *Job Card*, dan kontrol *Pagination* di bawah.
- **Halaman Detail (`/jobs/[id]`):**
  - *Breadcrumb:* `Home > Software Engineering > Senior Frontend Engineer`.
  - *Header Lowongan:* Judul, Nama Perusahaan, Badge Lokasi & Mode Kerja, Badge Gaji (jika ada), Tanggal Posting, dan tombol utama **"Lamar di [Nama Sumber] ↗"**.
  - *Konten:* Deskripsi lowongan (HTML tersanitasi dengan tipografi rapi) + daftar *Tags*.
  - *Kotak Atribusi & Disclaimer Mini:* *"Lowongan ini bersumber dari [Nama Sumber]. Info Loker IT tidak memungut biaya apa pun."*

### 11.3 Daftar Komponen UI Utama
- `Navbar` & `Footer`
- `SyncStatusBadge` (membaca `sync-status.json`)
- `SearchBar` (dengan *debounce*)
- `FilterSidebar` / `MobileFilterDrawer`
- `JobCard` (judul, perusahaan, lokasi, gaji, 3–4 tag, badge sumber, waktu relatif)
- `Pagination`
- `EmptyState`, `SkeletonCard`, `ErrorFallback`
- `SanitizedJobDescription`

---

## 12. Observability (Gratis — Rp0)

1. **Ringkasan Log di GitHub Actions (`GITHUB_STEP_SUMMARY`):**
   - Script Node.js menulis tabel Markdown ringkas ke `$GITHUB_STEP_SUMMARY` setiap kali berjalan: jumlah `fetched`, `new`, `updated`, `removed`, `deduplicated`, dan `status (OK/FAIL)` per sumber API.
2. **Notifikasi Gagal Otomatis:**
   - Memanfaatkan fitur bawaan GitHub Actions: jika workflow keluar dengan *exit code* non-zero (misal semua sumber gagal atau script *crash*), GitHub otomatis mengirim **email notifikasi kegagalan** ke akun developer.
3. **Transparansi Status di Web (`sync-status.json`):**
   - File `sync-status.json` menyimpan waktu sync terakhir, total lowongan aktif, dan status (hijau/kuning/merah) tiap sumber API, lalu ditampilkan secara transparan di halaman `/tentang`.

---

## 13. Legal & Etika

- **Atribusi Wajib:** Setiap kartu dan halaman detail wajib mencantumkan nama sumber asli dan tautan balik sesuai ketentuan masing-masing API (termasuk memastikan tidak memakai `nofollow` untuk RemoteOK jika masih dipersyaratkan).
- **Disclaimer Bukan Pemberi Kerja:** Menyatakan secara jelas di footer dan halaman `/disclaimer` bahwa Info Loker IT hanya agregator informasi, bukan agen rekrutmen, tidak berafiliasi langsung dengan perusahaan pemasang lowongan, dan tidak pernah memungut biaya.
- **Kebijakan Privasi Minimal:** Situs tidak mengumpulkan data pribadi (PII), tidak menggunakan *login*, dan tidak menanamkan *tracking cookie* pihak ketiga. Jika menggunakan analitik, gunakan analitik *privacy-friendly* tanpa cookie (misal Vercel Web Analytics Free).

---

## 14. Metrik Keberhasilan MVP (Gratis Dipantau)

| Metrik | Target MVP (30 Hari Pertama) | Cara Pemantauan (Rp0) |
| :--- | :--- | :--- |
| **Sync Success Rate** | $\ge 95\%$ siklus sync berhasil tanpa error fatal. | Riwayat tab *Actions* di GitHub. |
| **Kesegaran Data** | $100\%$ lowongan aktif berusia $\le 30$ hari. | Validasi otomatis di script fetcher & `sync-status.json`. |
| **Performa Web (LCP)** | LCP $< 2,5$ detik & skor Lighthouse Performance $\ge 90$. | Google PageSpeed Insights / Vercel Speed Insights (Free). |
| **Outbound Apply Clicks (CTR)** | Minimal $10\%$ pengunjung mengklik tombol "Apply" ke sumber asli. | Event tracking ringan (Vercel Web Analytics Free / Umami Cloud Free). |
| **Pengguna Aktif Bulanan (MAU)** | 300–500 pengunjung unik/bulan (validasi awal portofolio & komunitas). | Vercel Web Analytics Free (kuota 50.000 events/bulan). |

---

## 15. Risiko & Mitigasi

| Risiko | Dampak | Probabilitas | Mitigasi |
| :--- | :--- | :---: | :--- |
| **API Sumber Mati / Format Berubah** | Data dari sumber tersebut kosong atau script *crash*. | Tinggi | Isolasi `try/catch` per sumber, validasi skema (misal pakai `zod`), pertahankan data lama saat gagal, notifikasi email GitHub. |
| **Data Loker Indonesia Sangat Minim** | Pengguna lokal kecewa karena mayoritas loker luar negeri. | Tinggi | Jujur di *positioning* ("Remote Global + Indonesia"). Evaluasi kelayakan Careerjet; jika tidak cocok untuk SSG, fokus penuh ke *Remote Global untuk Talenta IT Indonesia*. |
| **Pelanggaran ToS Vercel Hobby (Afiliasi)** | Akun Vercel ditangguhkan (*suspended*). | Sedang | Jangan pasang iklan/link afiliasi berbayar di Vercel Hobby, **atau** langsung deploy di **Cloudflare Pages** (gratis & boleh komersial). |
| **Pelanggaran ToS API (Atribusi / Caching)** | IP diblokir atau teguran legal dari penyedia API. | Sedang | Patuhi aturan atribusi per sumber (cek khusus Remotive & RemoteOK sebelum rilis), hormati *rate limit*. |
| **Loker Kedaluwarsa Masih Tampil** | Pengalaman pengguna buruk & risiko *Manual Action* Google SEO. | Sedang | Hapus otomatis loker >30 hari, pasang `validThrough` di schema `JobPosting`, dan biarkan halaman lama mengembalikan 404. |
| **Melewati Batas Free Tier** | Build gagal atau situs tidak bisa diakses. | Rendah (di MVP) | Gunakan *Smart Commit* (skip commit jika tak ada perubahan), pecah `jobs-index.json`, gunakan repo Public untuk GitHub Actions. |

---

## 16. Roadmap (Estimasi Developer Solo)

| Fase | Estimasi Waktu | Cakupan Fitur |
| :--- | :--- | :--- |
| **Fase 1: MVP** | **3–4 Minggu** (part-time 2–3 jam/hari) | • Setup Next.js SSG + Tailwind CSS.<br/>• Script Node.js fetcher untuk 4–5 API tanpa key (Remotive, RemoteOK, Arbeitnow, Jobicy, Himalayas) + normalisasi, sanitasi HTML, dedup.<br/>• GitHub Actions cron + `sync-status.json`.<br/>• Halaman Home (Search, Filter, Pagination), Detail, Tentang, Disclaimer.<br/>• Deploy ke Vercel Hobby / Cloudflare Pages. |
| **Fase 2: v1.1** | **+2 Minggu** | • Integrasi Careerjet `id_ID` (setelah verifikasi ToS & kelayakan).<br/>• Fitur **Bookmark / Simpan Loker** menggunakan `localStorage` browser (tetap tanpa login/database).<br/>• RSS Feed (`/rss.xml`) agar pengguna bisa berlangganan lowongan baru.<br/>• Peningkatan SEO (JSON-LD `JobPosting` di halaman detail + dynamic sitemap). |
| **Fase 3: v2.0** | **+3–4 Minggu** (jika data >5.000 loker) | • Migrasi penyimpanan dari JSON statis ke **Supabase Free Tier** (PostgreSQL + Full-Text Search).<br/>• Notifikasi lowongan baru via Telegram Bot / Email digest (opsional). |

---

## 17. Acceptance Criteria & Definition of Done

### Acceptance Criteria (Given / When / Then)
- **FR-01 (List & Pagination):** *Given* terdapat 45 lowongan di `jobs-index.json`, *When* pengguna membuka `/`, *Then* halaman menampilkan 20 lowongan terbaru dan tombol halaman 1, 2, 3.
- **FR-02 (Search):** *Given* pengguna berada di `/`, *When* pengguna mengetik `"python"` di kotak pencarian, *Then* daftar hanya menampilkan lowongan yang mengandung `"python"` pada judul, perusahaan, tag, atau lokasi dalam waktu <300ms.
- **FR-03 (Filter):** *Given* pengguna memilih filter Kategori `"DevOps"` dan Mode `"Remote"`, *When* filter diterapkan, *Then* hanya lowongan DevOps yang berstatus remote yang tampil, dan jumlah hasil diperbarui secara akurat.
- **FR-04 (Detail):** *Given* pengguna mengklik sebuah kartu lowongan, *When* halaman `/jobs/[id]` terbuka, *Then* seluruh detail termasuk deskripsi HTML yang aman (tanpa tag `<script>`) tampil dengan rapi.
- **FR-05 & FR-06 (Apply & Atribusi):** *Given* pengguna berada di halaman detail lowongan dari RemoteOK, *When* pengguna melihat tombol Apply, *Then* terdapat atribusi "Remote OK" dan tombol membuka `apply_url` di tab baru (`target="_blank"`) tanpa `nofollow` (khusus RemoteOK) atau dengan `rel="noopener noreferrer nofollow"` (sumber standar).
- **FR-07 (Terakhir Diperbarui):** *Given* `sync-status.json` mencatat `last_sync: "2026-12-01T06:00:00Z"`, *When* pengguna membuka web, *Then* tampil label waktu pembaruan dalam zona waktu lokal browser.
- **FR-08 & FR-09 (Dedup & Prune):** *Given* dua API mengembalikan lowongan dengan perusahaan, judul, dan lokasi sama, *When* script fetcher selesai, *Then* hanya 1 entri yang tersimpan di JSON, dan tidak ada lowongan dengan `posted_at` >30 hari.
- **FR-10 (Empty/Error States):** *Given* pengguna mencari `"xyz123abc"`, *When* tidak ada kecocokan, *Then* muncul pesan *"Lowongan tidak ditemukan"* beserta tombol *"Reset Filter"*.

### Definition of Done (DoD)
1. Seluruh fitur prioritas **Must** lolos *Acceptance Criteria* pada pengujian manual di Desktop (Chrome/Firefox) dan Mobile (viewport 360px).
2. Script fetcher berhasil berjalan otomatis via GitHub Actions minimal 3 siklus berturut-turut tanpa *unhandled exception*.
3. Tidak ada *secret/API key* yang ter-commit ke repositori atau bocor ke *client bundle*.
4. Skor Google Lighthouse di halaman Home & Detail: Performance $\ge 90$, Accessibility $\ge 90$, SEO $\ge 90$.
5. Halaman `/tentang` dan `/disclaimer` sudah terisi lengkap dan tautan atribusi seluruh sumber berfungsi.

---

## 18. Open Questions (Wajib Dijawab Sebelum Development)

1. **Hosting vs Afiliasi Careerjet:** Mengingat Vercel Hobby melarang penggunaan komersial/afiliasi, apakah Anda akan: (a) **menghapus Careerjet** di MVP dan fokus ke 5 API gratis non-afiliasi di Vercel Hobby, atau (b) **pindah hosting ke Cloudflare Pages** (tetap Rp0) agar aman secara ToS?
2. **Kepatuhan ToS Remotive & Arbeitnow:** Apakah Anda sudah membaca ulang klausul *"cannot republish to other job sites"* di Remotive dan batasan *"public display"* di Arbeitnow? Jika dirasa terlalu berisiko, apakah Anda siap memulai MVP hanya dengan **RemoteOK, Jobicy, dan Himalayas** terlebih dahulu?
3. **Strategi Konten Indonesia:** Jika Careerjet tidak bisa di-cache statis karena syarat `user_ip`/`user_agent`, apakah Anda bersedia memposisikan MVP murni sebagai **"Info Loker IT Remote (untuk Developer Indonesia)"**?
4. **Visibilitas Repositori:** Apakah Anda bersedia menjadikan repositori GitHub **Public** agar mendapatkan kuota GitHub Actions *unlimited* dan jadwal `cron` yang aktif di akun gratis?