# Integrasi Modul Permohonan Pentadbiran ke Portal PKD Kuala Selangor

Pakej ini disediakan berdasarkan repositori asal yang mengandungi `index.html` dan `README.md`. Ia menambah halaman `permohonan.html`, API Worker, pangkalan data D1 dan log perubahan.

## Penting — status akses repositori
Sambungan GitHub yang tersedia untuk sesi ini hanya mempunyai kebenaran baca (`pull`), bukan `push`. Oleh itu, tiada fail telah ditolak ke GitHub dan portal live tidak diubah. Pakej ini perlu dimasukkan ke repositori oleh pemilik/kolaborator yang mempunyai akses tulis.

## Kandungan pakej
- `apply-integration.mjs`: menambah pautan menu Permohonan Pentadbiran dalam `index.html` asal.
- `permohonan.html`: UI admin; status, tarikh, carian, sejarah, Excel dan PDF.
- `src/index.js`: API Worker dengan pengesahan Cloudflare Access JWT.
- `schema.sql`: jadual D1 untuk permohonan dan sejarah.
- `wrangler.toml`: konfigurasi Workers Static Assets + D1.
- `.assetsignore`: elak kod backend/config dimuat naik sebagai aset awam.

## Cara gabung ke repositori
1. Muat turun ZIP dan ekstrak ke root clone repositori asal (folder yang mengandungi `index.html`).
2. Pastikan `index.html` asal masih ada.
3. Jalankan `node apply-integration.mjs` untuk menambah pautan menu.
4. Semak `index.html`, kemudian commit fail-fail baharu dan perubahan menu ke branch GitHub.

## Konfigurasi Cloudflare
Pakej ini menukar model deployment kepada Cloudflare Workers Static Assets dengan Worker API. Sebelum deploy, semak konfigurasi Worker semasa kerana repositori asal tidak mengandungi `wrangler.toml`, Worker source, atau schema database. Jangan deploy konfigurasi ini terus ke production sebelum mengesahkan tetapan deployment sedia ada dan menyediakan rollback.

### D1
1. `npm install`
2. `npx wrangler d1 create pkd-permohonan`
3. Masukkan `database_id` yang dipulangkan ke `wrangler.toml`.
4. `npx wrangler d1 execute pkd-permohonan --remote --file=./schema.sql`

### Cloudflare Access — WAJIB sebelum data sebenar
1. Dalam Cloudflare Zero Trust > Access > Applications, cipta Self-hosted application untuk hostname portal.
2. Lindungi path `/permohonan.html` dan `/api/permohonan*` (dua path/destination jika UI meminta berasingan).
3. Polisi Allow mestilah terhad kepada alamat e-mel admin yang diluluskan; jangan guna Everyone.
4. Salin Team domain dan Audience tag aplikasi ke `ACCESS_TEAM_DOMAIN` dan `ACCESS_AUD` dalam konfigurasi Worker. Tetapkan `ADMIN_EMAIL` kepada e-mel admin yang sama.
5. Pastikan Access benar-benar menghalang permintaan tanpa login pada halaman dan API. API juga mengesahkan tandatangan JWT, issuer, audience, expiry dan e-mel admin.
6. Jangan letak token API Cloudflare, kata laluan, atau rahsia dalam fail HTML atau repositori.

### Deploy
Selepas semak backup, D1, Access dan nama Worker:
- `npx wrangler deploy`

Jika GitHub Actions/Cloudflare Git integration digunakan, pastikan ia menggunakan konfigurasi `wrangler.toml` baharu. Jangan hidupkan deployment automatik sehingga ujian staging berjaya.

## Nota fungsi
- Status: Dalam Proses, Lulus, Gagal.
- Tarikh: Tarikh Permohonan, Tarikh Kemas Kini, Tarikh Keputusan — semua manual edit oleh admin.
- Rekod dipadam menggunakan soft delete; rekod sejarah tidak dipadam.
- Excel/PDF dieksport daripada hasil carian/tapisan semasa.
- Tiada data contoh dimasukkan ke pangkalan data.
- Pustaka eksport dimuatkan melalui CDN; jika CDN tidak tersedia, eksport mungkin gagal.
- Gunakan data ujian dahulu. Untuk penggunaan rasmi, dapatkan kelulusan ICT dan semak keperluan perlindungan data organisasi.

## Dokumentasi Cloudflare
- Workers Static Assets: https://developers.cloudflare.com/workers/static-assets/
- Static Assets binding: https://developers.cloudflare.com/workers/static-assets/binding/
- Cloudflare Access for Workers: https://developers.cloudflare.com/workers/configuration/cloudflare-access/
- D1: https://developers.cloudflare.com/workers/platform/storage-options/
