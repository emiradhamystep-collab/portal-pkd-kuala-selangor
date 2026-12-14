# Modul Tempahan Bilik — pemasangan Cloudflare

## Fail yang ditambah
- `migrations/0002_bilik_tempahan.sql`: skema D1 dan indeks.
- `src/room-bookings.js`: handler API untuk permohonan dan keputusan admin.
- `index.html`: tab dan borang tempahan pada portal.

## Langkah integrasi Worker (wajib)
1. Buat D1 Database di Cloudflare Dashboard > Workers & Pages > D1 SQL Database.
2. Jalankan kandungan `migrations/0002_bilik_tempahan.sql` dalam Console database.
3. Tambah binding D1 bernama `DB` pada Worker portal.
4. Salin `src/room-bookings.js` ke projek Worker sebenar dan import `handleRoomBookings`.
5. Dalam fetch/router Worker sedia ada, tambah cabang sebelum handler lain:
   `if (new URL(request.url).pathname.startsWith("/api/bilik-tempahan")) return handleRoomBookings(request, env);`
6. Pastikan Cloudflare Access melindungi laluan admin/dashboard. Handler hanya membenarkan keputusan apabila header `Cf-Access-Authenticated-User-Email` dibekalkan oleh Access. Jangan benarkan header ini dipalsukan dari trafik awam; Worker mesti berada di belakang Access untuk laluan admin.
7. Deploy Worker dan uji hantar permohonan, kapasiti, pertindihan masa, dan kelulusan.

## Nota penting
Repositori semasa hanya mengandungi `index.html` dan `README.md`; kod Worker asal/API permohonan pentadbiran tidak berada dalam repo ini. Oleh itu handler ini disediakan sebagai modul tambahan dan perlu dipasang ke router Worker sedia ada supaya tidak menimpa API Permohonan Pentadbiran. UI portal telah disambungkan ke endpoint `/api/bilik-tempahan`, tetapi endpoint tidak akan aktif sehingga langkah Worker dan D1 selesai.
