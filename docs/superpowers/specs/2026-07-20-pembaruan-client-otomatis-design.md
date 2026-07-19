# Desain Pembaruan Client Otomatis

## Tujuan

Memastikan client JinGa Lail mendeteksi deployment Vercel terbaru dan memuat fitur baru tanpa meminta pengguna membersihkan cache atau melakukan refresh manual. Saat deployment baru terdeteksi, aplikasi melakukan reload otomatis sesuai keputusan pemilik aplikasi.

## Masalah Saat Ini

Aplikasi memakai `vite-plugin-pwa` dengan `registerType: 'autoUpdate'`, tetapi pemeriksaan eksplisit service worker hanya berjalan setiap satu jam. Browser mobile dapat menunda timer ketika PWA berada di background. Popup changelog juga hanya membaca versi dari bundle yang sudah aktif sehingga tidak dapat mendeteksi deployment baru.

Service worker hasil build sudah memakai `skipWaiting()` dan `clientsClaim()`. Header deployment aktif untuk dokumen utama dan `sw.js` juga sudah meminta revalidasi. Karena itu, perbaikan difokuskan pada deteksi deployment dan lifecycle client, bukan pembersihan seluruh cache pengguna.

## Arsitektur

Sistem memakai dua lapisan deteksi:

1. Service worker tetap menjadi mekanisme utama untuk mengunduh, mengaktifkan, dan mengontrol bundle terbaru.
2. Setiap production build menghasilkan `/version.json` yang berisi versi paket dan build ID unik. Build ID yang sama ditanam ke bundle client sehingga client dapat membandingkan versi aktif dengan deployment yang tersedia.

Build ID memakai `VERCEL_GIT_COMMIT_SHA` saat tersedia. Build di luar Vercel memakai nilai unik yang dibuat ketika proses build dimulai. `version.json` tidak masuk precache service worker dan selalu diambil dengan cache HTTP dinonaktifkan.

## Alur Pembaruan

Client mendaftarkan service worker segera setelah entry point dijalankan. Pemeriksaan pembaruan dilakukan:

- setelah service worker berhasil didaftarkan;
- ketika dokumen kembali terlihat;
- ketika browser kembali online;
- setiap 15 menit selama halaman hidup.

Setiap pemeriksaan mengambil `/version.json` memakai `cache: 'no-store'`. Jika build ID server berbeda dari build ID bundle aktif, client meminta `ServiceWorkerRegistration.update()`.

Mode `autoUpdate` tetap dipakai. Worker baru menjalankan `skipWaiting()`, mengambil alih client melalui `clientsClaim()`, lalu integrasi `vite-plugin-pwa` melakukan reload ketika worker baru aktif. Sebuah guard berbasis `sessionStorage` membatasi reload untuk build target yang sama agar kegagalan aktivasi tidak menciptakan reload loop.

Jika fetch versi gagal atau perangkat offline, aplikasi tetap berjalan dan menunggu event/interval berikutnya. Kegagalan pemeriksaan update tidak boleh memblokir login, navigasi, atau penyimpanan data.

## Kebijakan Cache

Vercel dikonfigurasi secara eksplisit sebagai berikut:

- `/version.json`: `no-store, max-age=0`;
- `/sw.js`: `no-cache, no-store, must-revalidate`;
- `/index.html` dan route dokumen SPA: `no-cache, no-store, must-revalidate`;
- `/assets/*`: `public, max-age=31536000, immutable` karena nama file mengandung content hash;
- ikon dan gambar dengan nama tetap tidak diberi `immutable`, agar perubahan pada nama file yang sama dapat diterima pengguna.

Meta tag cache di HTML bukan sumber kebijakan utama; header HTTP Vercel menjadi sumber kebenaran.

## Komponen

### Plugin metadata build

Konfigurasi Vite membuat satu build ID, menanamnya sebagai konstanta compile-time, dan mengeluarkan `version.json` pada build production. Versi paket dibaca dari `package.json` sehingga metadata tidak bergantung pada changelog manual.

### Update checker

Modul client terpisah menangani pengambilan metadata, perbandingan build ID, deduplikasi pemeriksaan yang sedang berjalan, pemanggilan `registration.update()`, pemasangan event listener, interval, dan cleanup. Dependensi browser yang memiliki efek samping dapat diinjeksi agar perilakunya dapat diuji dengan `node:test`.

### Entry point

`src/main.jsx` hanya mendaftarkan service worker dan menghubungkan registration ke update checker. Callback logging yang tidak berfungsi dalam mode `autoUpdate` dihapus.

## Penanganan Risiko

Reload otomatis dapat menghilangkan input formulir yang belum disimpan. Risiko ini diterima secara eksplisit oleh pemilik aplikasi. Reload tidak dijalankan hanya karena `version.json` berbeda; client terlebih dahulu meminta update worker agar halaman dimuat setelah cache bundle terbaru siap.

Tidak ada operasi menghapus semua Cache Storage, local storage, session login, atau data Supabase. Mekanisme pemulihan chunk lama tetap dipertahankan sebagai lapisan terakhir.

## Pengujian

Pengujian otomatis memverifikasi:

- build ID yang sama tidak memicu update;
- build ID berbeda memicu satu update;
- respons gagal, metadata invalid, dan kondisi offline tidak merusak aplikasi;
- pemeriksaan bersamaan dideduplikasi;
- event dokumen terlihat dan event online memicu pemeriksaan;
- cleanup melepas listener dan interval;
- konfigurasi build menghasilkan metadata versi yang sesuai.

Verifikasi akhir menjalankan seluruh `npm test`, `npm run lint`, dan `npm run build`, lalu memeriksa isi `dist/version.json`, service worker, dan header yang dideklarasikan di `vercel.json`.

## Batasan Lingkup

Perubahan ini tidak mengubah strategi cache data Supabase, menambahkan rollout bertahap, menambahkan notifikasi update manual, atau menyimpan draft formulir. Hal-hal tersebut merupakan pekerjaan terpisah.
