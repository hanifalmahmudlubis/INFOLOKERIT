/** @type {import('next').NextConfig} */
const nextConfig = {
  // Static export (SSG): hasil build di folder `out/`, bisa di-host di Vercel Hobby atau Cloudflare Pages (Rp0).
  output: 'export',
  trailingSlash: false,
  images: { unoptimized: true },
  poweredByHeader: false,
  // Kunci root proyek agar Turbopack tidak salah memilih lockfile di folder induk.
  turbopack: { root: import.meta.dirname },
};

export default nextConfig;
