# Design System & Spesifikasi UI/UX: Info Loker IT

**Versi:** 1.0 (MVP)  
**Tema Visual:** Bright, Clean, & Modern (Light Mode First)  
**Framework Styling:** Tailwind CSS (Next.js)  
**Standar Aksesibilitas:** WCAG 2.2 AA (Rasio Kontras $\ge 4.5:1$ untuk teks normal)

---

## 1. Arah Visual & Prinsip Desain

Agar **Info Loker IT** terasa profesional, cepat dipindai (*scannable*), dan tidak melelahkan mata saat membaca puluhan lowongan, desain mengikuti 4 prinsip utama:

1. **Bright & Airy (Terang & Lega):** Menggunakan latar belakang putih bersih (`#FFFFFF`) dan abu-abu sangat muda (`#F8FAFC`) dengan *whitespace* yang cukup agar konten lowongan menjadi fokus utama.
2. **Modern Tech Aesthetic:** Memadukan warna biru indigo/elektrik yang segar sebagai warna utama (*trust & tech*) dengan aksen *emerald* (hijau zamrud) untuk indikator positif seperti status *Remote*, gaji, dan status *sync* aktif.
3. **Scannable Hierarchy:** Pencari kerja hanya butuh 3–5 detik per kartu untuk memutuskan apakah sebuah lowongan relevan. Judul posisi, perusahaan, mode kerja, dan *tech stack tags* harus langsung menonjol.
4. **Mobile-First & Zero Friction:** Area klik (*touch target*) minimal `44x44px`, filter mobile menggunakan *drawer*, dan tombol **Apply** selalu mudah dijangkau.

---

## 2. Palet Warna (Bright & Modern)

Kombinasi warna ini dirancang khusus untuk tampilan terang (*Light Mode*) yang segar dan modern, terinspirasi dari estetika produk SaaS modern (seperti Linear Light, Stripe, dan Vercel).

### 2.1 Warna Utama & Aksen

| Peran Warna | Nama & Kode Hex | Tailwind Class | Penggunaan |
| :--- | :--- | :--- | :--- |
| **Primary** | **Electric Indigo** `#4F46E5` | `indigo-600` | Tombol utama ("Cari", "Lamar Sekarang"), link aktif, *focus ring*, aksen brand. |
| **Primary Hover** | **Deep Indigo** `#4338CA` | `indigo-700` | State *hover* pada tombol utama. |
| **Primary Soft** | **Soft Indigo** `#EEF2FF` | `indigo-50` | Latar belakang *badge* aktif, tab terpilih, *highlight* ringan. |
| **Secondary / Accent** | **Vibrant Sky** `#0EA5E9` | `sky-500` | Gradien halus di Hero section, ikon dekoratif, *badge* kategori teknologi. |

### 2.2 Warna Netral & Permukaan (Surfaces)

| Peran Warna | Nama & Kode Hex | Tailwind Class | Penggunaan |
| :--- | :--- | :--- | :--- |
| **Page Background** | **Cool Alabaster** `#F8FAFC` | `slate-50` | Latar belakang utama halaman agar kartu putih terlihat kontras & bersih. |
| **Card / Surface** | **Pure White** `#FFFFFF` | `white` | Latar belakang *Job Card*, *Filter Sidebar*, *Navbar*, dan halaman Detail. |
| **Border / Divider** | **Soft Slate** `#E2E8F0` | `slate-200` | Garis tepi kartu, *input field*, dan pembatas antar bagian. |
| **Text Primary** | **Deep Slate** `#0F172A` | `slate-900` | Judul lowongan, *heading*, teks utama (Kontras sangat tinggi: 17.4:1). |
| **Text Secondary** | **Muted Slate** `#475569` | `slate-600` | Nama perusahaan, lokasi, deskripsi, label filter (Kontras: 7.5:1 — lulus AA). |
| **Text Muted** | **Light Slate** `#64748B` | `slate-500` | Timestamp (*"2 jam lalu"*), teks atribusi sumber, *placeholder* input. |

### 2.3 Warna Semantik & Badge Status

| Status / Konteks | Background | Text / Border | Penggunaan |
| :--- | :--- | :--- | :--- |
| **Success / Remote / Gaji** | `#ECFDF5` (`emerald-50`) | `#047857` (`emerald-700`) | Badge **"Remote"**, badge **Gaji**, indikator *"Sync Berhasil"* (titik hijau). |
| **Info / Indonesia** | `#F0F9FF` (`sky-50`) | `#0369A1` (`sky-700`) | Badge lokasi **"Indonesia"**, badge **"Hybrid"**. |
| **Warning / Delayed** | `#FFFBEB` (`amber-50`) | `#B45309` (`amber-700`) | Status sync parsial (ada 1 sumber gagal), badge **"Contract/Internship"**. |
| **Error / Offline** | `#FEF2F2` (`red-50`) | `#B91C1C` (`red-700`) | *Error state* gagal memuat data JSON, status sumber API sedang *down*. |
| **Neutral Tag (Skill)** | `#F1F5F9` (`slate-100`) | `#334155` (`slate-700`) | Tag *tech stack* (`react`, `python`, `devops`, `docker`). |

---

## 3. Tipografi

Menggunakan kombinasi font modern dari **Google Fonts** (gratis dan otomatis dioptimasi oleh `next/font/google`):

- **Heading & UI Display:** **Plus Jakarta Sans** (tegas, modern, geometris, sangat cocok untuk *tech job board*).
- **Body & Deskripsi Lowongan:** **Inter** (sangat nyaman dibaca untuk paragraf panjang di layar HP maupun desktop).
- **Monospace (Opsional untuk Gaji/Timestamp/Tag Kode):** **JetBrains Mono** atau `font-mono` bawaan sistem.

### Skala Tipografi

| Elemen | Ukuran (Desktop / Mobile) | Weight | Line Height | Tailwind Class |
| :--- | :--- | :--- | :--- | :--- |
| **Hero Title (`h1`)** | `36px` / `28px` | Bold (700) | `1.2` | `text-3xl md:text-4xl font-bold tracking-tight` |
| **Job Detail Title (`h1`)** | `28px` / `22px` | Bold (700) | `1.25` | `text-2xl md:text-3xl font-bold` |
| **Job Card Title (`h2`)** | `18px` / `16px` | SemiBold (600) | `1.35` | `text-base md:text-lg font-semibold` |
| **Section Heading (`h2/h3`)** | `16px` | SemiBold (600) | `1.4` | `text-base font-semibold` |
| **Body Text** | `15px`–`16px` | Regular (400) | `1.6` | `text-[15px] md:text-base leading-relaxed` |
| **Meta / Badge / Caption** | `12px`–`13px` | Medium (500) | `1.4` | `text-xs font-medium` |

---

## 4. Layout, Spacing, Radius & Elevation

- **Max Container Width:** `1200px` (`max-w-6xl mx-auto px-4 sm:px-6 lg:px-8`).
- **Grid Halaman Home (Desktop $\ge 1024\text{px}$):**
  - Sidebar Filter (Kiri): Lebar tetap `280px` (`w-72 shrink-0`), *sticky* saat di-scroll (`sticky top-20`).
  - Daftar Lowongan (Kanan): Fleksibel (`flex-1`), *gap* antar kartu `16px` (`space-y-4`).
- **Border Radius (Modern & Ramah):**
  - Kartu (*Job Card* & Panel Filter): `12px` (`rounded-xl`).
  - Input Search & Tombol Utama: `10px` (`rounded-lg`).
  - Badge & Skill Tags: `9999px` (`rounded-full`) untuk status, atau `6px` (`rounded-md`) untuk *tech tags*.
- **Elevation (Shadow Halus):**
  - Default Card: Border tipis `1px solid #E2E8F0` + `shadow-xs` (sangat halus, tidak berat).
  - Hover Card: Border berubah ke `#C7D2FE` (`indigo-200`) + `shadow-md` + transisi halus `transition-all duration-200`.

---

## 5. Spesifikasi Komponen Utama

### 5.1 Navbar (Sticky Top)
- **Tinggi:** `64px` (`h-16`), latar belakang `bg-white/90 backdrop-blur-md border-b border-slate-200`.
- **Kiri:** Logo teks **"Info Loker IT"** (ikon terminal/briefcase berwarna `#4F46E5` + teks tebal `#0F172A`).
- **Tengah/Kanan:** Menu navigasi ringkas: `Lowongan`, `Tentang & Sumber`, `Disclaimer`.
- **Kanan (Badge Status):** Pil kecil `bg-emerald-50 text-emerald-700 border border-emerald-200` dengan titik hijau berdenyut halus (`animate-pulse`): *"Diperbarui 2 jam lalu"*.

### 5.2 Hero & Search Bar (Halaman Home)
- **Latar Belakang:** Putih dengan gradien radial sangat halus di bagian atas (`bg-gradient-to-b from-indigo-50/70 via-white to-slate-50`).
- **Konten:**
  - Headline: *"Temukan Loker IT Remote Global & Indonesia"*
  - Sub-headline: *"Agregator lowongan kerja IT dari sumber resmi. Tanpa login, langsung lamar ke situs asli."*
  - **Search Bar:** Kotak putih besar (`rounded-xl shadow-sm border border-slate-200 p-1.5 flex items-center`) dengan ikon kaca pembesar, input teks (*"Cari posisi, perusahaan, atau skill (mis. React, Python, DevOps)..."*), dan tombol **"Cari"** (`bg-indigo-600 text-white`).
  - **Quick Filter Tabs:** 3 pil di bawah search bar: `Semua` | `🌍 Remote Global` | `🇮🇩 Indonesia`.

### 5.3 Job Card (Komponen Terpenting)
Dirancang agar mudah dipindai dalam satu pandangan:

```text
+-----------------------------------------------------------------------+
|  [Software Eng]  [🟢 Remote]  [💰 $60k–$85k/yr]           2 jam lalu  |
|                                                                       |
|  Senior Frontend Engineer (Next.js)                                   |
|  Acme Cloud Tech  •  Worldwide                                        |
|                                                                       |
|  #nextjs  #react  #typescript  #tailwindcss                           |
|  -------------------------------------------------------------------  |
|  Sumber: Himalayas                                  Lihat Detail  →   |
+-----------------------------------------------------------------------+
```

- **Aturan Visual Kartu:**
  - Seluruh kartu dapat diklik menuju `/jobs/[id]`.
  - Maksimal **4 tech tags** ditampilkan di kartu (jika lebih, tampilkan `+3 lainnya`).
  - Jika gaji `null`, sembunyikan badge gaji (jangan tampilkan "Gaji tidak disebutkan" agar kartu tetap bersih).
  - Baris bawah kartu menampilkan atribusi sumber secara jelas dengan warna `text-slate-500 text-xs`.

### 5.4 Filter Sidebar (Desktop) & Mobile Filter Drawer
- **Desktop:** Panel putih (`bg-white rounded-xl border border-slate-200 p-5`) berisi kelompok filter yang rapi:
  1. **Mode Kerja:** Checkbox (`Remote`, `Hybrid`, `Onsite`).
  2. **Kategori / Role:** List radio/checkbox (`Software Engineering`, `Data`, `DevOps`, `QA`, `UI/UX`, `Network & Security`).
  3. **Tipe Kerja:** Checkbox (`Full-time`, `Contract`, `Part-time`, `Internship`).
  4. **Tanggal Posting:** Radio (`Semua`, `24 Jam Terakhir`, `7 Hari Terakhir`, `30 Hari Terakhir`).
  5. **Sumber API:** Checkbox (`Remotive`, `RemoteOK`, `Arbeitnow`, `Jobicy`, `Himalayas`, `Careerjet`).
- **Mobile (`< 1024px`):** Tombol melayang/baris *"Filter (2 aktif)"* yang membuka *slide-over drawer* dari bawah atau samping dengan tombol **"Terapkan Filter"** dan **"Reset"**.

### 5.5 Halaman Detail Lowongan (`/jobs/[id]`)
- **Layout 2 Kolom di Desktop (`max-w-5xl`):**
  - **Kolom Kiri (Utama, ~68%):**
    - Breadcrumb (`Lowongan / Software Engineering / Detail`).
    - Header Kartu: Judul besar, nama perusahaan, badge lokasi/remote/tipe kerja/gaji.
    - Deskripsi Lowongan: Menggunakan plugin `@tailwindcss/typography` (`prose prose-slate max-w-none prose-a:text-indigo-600`) agar HTML tersanitasi tampil rapi dan nyaman dibaca.
  - **Kolom Kanan (Sticky Action Box, ~32%):**
    - Kotak putih dengan border halus berisi:
      - Tombol CTA besar penuh: **"Lamar di [Nama Sumber] ↗"** (`bg-indigo-600 hover:bg-indigo-700 text-white w-full py-3 rounded-lg font-semibold`).
      - Info ringkas: Tanggal posting, sumber asli (dengan link atribusi), dan daftar *tags*.
      - Disclaimer mini: *"Anda akan diarahkan ke situs sumber asli di tab baru. Info Loker IT tidak memungut biaya apa pun."*
- **Mobile:** Tombol **"Lamar di [Nama Sumber] ↗"** dibuat *sticky* di bagian bawah layar (`fixed bottom-0 inset-x-0 bg-white border-t p-3`) agar pengguna langsung bisa klik kapan saja.

### 5.6 Empty, Loading, & Error States
- **Loading State:** 5 buah *Skeleton Job Card* dengan animasi `animate-pulse` (`bg-slate-200 rounded`) yang meniru bentuk asli kartu agar tidak terjadi *Cumulative Layout Shift (CLS)*.
- **Empty State:** Ilustrasi ikon pencarian kosong (`slate-300`), judul *"Lowongan tidak ditemukan"*, teks saran *"Coba kurangi filter atau gunakan kata kunci lain"*, dan tombol **"Reset Semua Filter"**.
- **Error State:** Kotak `bg-red-50 border border-red-200 rounded-xl p-6 text-center` dengan pesan ramah dan tombol **"Muat Ulang Halaman"**.

---

## 6. Konfigurasi Tailwind CSS & CSS Variables (Siap Pakai)

Anda dapat langsung menyalin variabel warna berikut ke file `app/globals.css` (mendukung Tailwind v4 maupun v3):

```css
/* app/globals.css */
@import "tailwindcss";

@theme {
  /* Fonts */
  --font-sans: var(--font-inter), ui-sans-serif, system-ui, sans-serif;
  --font-display: var(--font-jakarta), ui-sans-serif, system-ui, sans-serif;

  /* Brand Colors (Bright & Modern) */
  --color-brand-50: #EEF2FF;
  --color-brand-100: #E0E7FF;
  --color-brand-200: #C7D2FE;
  --color-brand-500: #6366F1;
  --color-brand-600: #4F46E5;
  --color-brand-700: #4338CA;

  /* Surface & Text */
  --color-surface-page: #F8FAFC;
  --color-surface-card: #FFFFFF;
}

body {
  background-color: #F8FAFC;
  color: #0F172A;
  -webkit-font-smoothing: antialiased;
}
```

---

## 7. Checklist Aksesibilitas & Micro-Interactions

- **Focus State Jelas:** Semua tombol, link, dan input wajib memiliki `focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2` untuk pengguna keyboard.
- **Ikon Konsisten:** Gunakan satu *icon library* ringan yang konsisten, sangat disarankan **Lucide React** (`lucide-react`) dengan ketebalan garis `strokeWidth={1.75}` agar terlihat modern dan tajam.
- **Transisi Halus:** Gunakan `transition-colors duration-150` pada tombol dan link, serta `transition-all duration-200` pada *hover* kartu lowongan. Hindari animasi berat agar performa LCP tetap $< 2,5$ detik.