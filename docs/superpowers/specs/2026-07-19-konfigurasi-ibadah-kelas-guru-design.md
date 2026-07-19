# Desain Konfigurasi Ibadah Kelas Guru

## Latar Belakang

Aplikasi digunakan oleh siswa dan guru untuk melaporkan ibadah harian. Guru yang melaporkan ibadah saat ini direpresentasikan sebagai akun siswa dan ditempatkan dalam sebuah kelas khusus. Guru tetap memakai halaman input ibadah siswa yang sudah tersedia. Laporan guru digunakan sebagai bagian dari penilaian rapor guru.

Saat ini seluruh pengguna menerima satu konfigurasi kegiatan ibadah global. Akibatnya, jenis kegiatan dan poin untuk guru tidak dapat diatur secara terpisah dari siswa.

## Tujuan

- Menyediakan satu konfigurasi kegiatan ibadah untuk seluruh siswa biasa.
- Menyediakan satu konfigurasi kegiatan ibadah terpisah untuk seluruh anggota kelas guru.
- Mempertahankan halaman dan alur input yang sudah ada.
- Memungkinkan admin mengelola kedua konfigurasi secara independen.
- Tidak mengubah atau merusak laporan kegiatan yang telah tersimpan.

## Di Luar Lingkup

- Membuat halaman input baru untuk guru.
- Mengubah akun guru pelapor menjadi tipe akun atau peran autentikasi baru.
- Membuat konfigurasi berbeda untuk setiap kelas siswa atau setiap jenis guru.
- Mengubah format laporan, riwayat, penilaian, atau leaderboard yang sudah ada kecuali jika diperlukan untuk membaca konfigurasi yang tepat.

## Model Kelas Guru

Kelas memiliki penanda eksplisit `is_teacher_class`. Sistem tidak menentukan kelas guru dari nama kelas, sehingga nama kelas dapat diubah tanpa memengaruhi perilaku aplikasi.

Ketentuannya:

- Dalam satu instalasi hanya boleh ada satu kelas yang ditandai sebagai kelas guru.
- Admin memilih kelas guru melalui halaman Kelola Kelas.
- Saat admin memilih kelas guru baru, aplikasi meminta konfirmasi dan melepaskan penanda kelas guru lama.
- Akun yang menjadi anggota kelas bertanda tersebut diperlakukan sebagai peserta guru hanya untuk pemilihan konfigurasi kegiatan ibadah.
- Peran autentikasi dan akses halaman pengguna tidak berubah.

Keunikan satu kelas guru harus dijaga pada lapisan data, bukan hanya melalui validasi antarmuka, agar dua admin atau dua permintaan bersamaan tidak dapat menghasilkan lebih dari satu kelas guru.

## Penyimpanan Konfigurasi

Konfigurasi disimpan sebagai dua kumpulan terpisah:

- `worship_settings`: konfigurasi kegiatan siswa yang sudah ada.
- `teacher_worship_settings`: konfigurasi kegiatan kelas guru.

Struktur kategori dan item konfigurasi guru mengikuti struktur konfigurasi siswa, termasuk identitas kegiatan, label, poin, tipe input, placeholder, ikon, warna, status aktif, status tersembunyi, dan status arsip.

Ketika `teacher_worship_settings` belum pernah dibuat, aplikasi membuat salinan penuh dari konfigurasi siswa saat ini. Salinan tersebut menjadi konfigurasi guru yang mandiri. Perubahan konfigurasi siswa setelah proses awal ini tidak mengubah konfigurasi guru, dan perubahan konfigurasi guru tidak mengubah konfigurasi siswa.

Proses salin awal harus menghasilkan objek baru dan tidak menggunakan referensi data bersama. Jika penyimpanan salinan awal gagal, aplikasi menampilkan kesalahan kepada admin dan tidak menganggap inisialisasi berhasil.

## Pengelolaan oleh Admin

### Halaman Kelola Kelas

Admin dapat menandai sebuah kelas sebagai **Kelas Guru**. Status tersebut terlihat pada daftar dan detail kelas. Pemindahan status ke kelas lain memerlukan konfirmasi karena akan mengubah konfigurasi input yang diterima anggota kedua kelas.

### Halaman Poin Ibadah

Halaman yang sudah ada memiliki dua tab:

1. **Kegiatan Siswa**
2. **Kegiatan Guru**

Kedua tab menggunakan editor dan kemampuan yang sama. Admin dapat menambah, mengubah, mengarsipkan, mengaktifkan, atau menyembunyikan kegiatan serta mengatur label, poin, tipe input, placeholder, ikon, dan warna.

Tab yang aktif menentukan kumpulan konfigurasi yang dibaca dan disimpan. Aplikasi harus menampilkan label konteks dengan jelas dan mencegah hasil penyimpanan satu tab masuk ke kumpulan konfigurasi tab lain.

Saat tab Kegiatan Guru pertama kali dibuka dan konfigurasi guru belum tersedia, admin diberi konfigurasi hasil salinan dari konfigurasi siswa. Setelah berhasil disimpan, konfigurasi guru berdiri sendiri.

## Alur Pemilihan Konfigurasi pada Halaman Input

Halaman input yang ada dipertahankan tanpa menambah rute atau menu baru.

Saat halaman dibuka:

1. Sistem membaca akun siswa yang sedang masuk beserta kelasnya.
2. Sistem membaca penanda `is_teacher_class` pada kelas tersebut.
3. Jika bernilai benar, halaman menggunakan `teacher_worship_settings`.
4. Jika bernilai salah, halaman menggunakan `worship_settings`.
5. Komponen input merender kategori dan kegiatan dari konfigurasi terpilih menggunakan perilaku formulir yang sudah ada.

Riwayat aktivitas tetap menyimpan data kegiatan seperti saat ini. Tampilan riwayat tidak bergantung pada keberadaan kegiatan dalam konfigurasi aktif, sehingga kegiatan lama tetap dapat dibaca setelah konfigurasi diubah atau diarsipkan.

## Penanganan Kesalahan dan Fallback

- Jika akun tidak memiliki kelas atau data kelas tidak dapat ditemukan, sistem memakai konfigurasi siswa.
- Jika akun berada di kelas guru tetapi konfigurasi guru belum tersedia pada alur input, sistem memakai konfigurasi siswa sebagai fallback sementara agar halaman tetap dapat digunakan.
- Kegagalan membaca konfigurasi atau kelas dicatat untuk diagnosis dan tidak menyebabkan halaman kosong tanpa penjelasan.
- Pada halaman admin, kegagalan menyimpan harus ditampilkan sebagai pesan kesalahan. Antarmuka tidak boleh menyatakan berhasil sebelum penyimpanan dikonfirmasi.
- Pemilihan fallback hanya menjaga ketersediaan halaman; fallback tidak boleh diam-diam menimpa `teacher_worship_settings`.

## Migrasi dan Kompatibilitas

- Tambahkan penanda kelas guru dengan nilai awal `false` untuk semua kelas.
- Admin memilih kelas yang menjadi kelas guru setelah fitur tersedia; tidak ada ketergantungan permanen pada nama kelas.
- Konfigurasi siswa yang sudah ada tetap menjadi sumber `worship_settings` dan tidak dimodifikasi oleh migrasi.
- Konfigurasi guru diinisialisasi dari konfigurasi siswa ketika pertama kali diperlukan melalui halaman admin.
- Aktivitas dan riwayat lama tidak dimigrasikan karena format penyimpanannya tidak berubah.

## Pengujian

### Logika dan Penyimpanan

- Hanya satu kelas dapat memiliki `is_teacher_class = true`.
- Pemindahan penanda kelas guru menonaktifkan kelas guru sebelumnya secara atomik.
- Konfigurasi guru awal merupakan salinan lengkap dan independen dari konfigurasi siswa.
- Penyimpanan konfigurasi siswa dan guru menggunakan kunci yang benar.
- Perubahan pada satu konfigurasi tidak memutasi konfigurasi lainnya.

### Halaman Admin

- Status kelas guru dapat dipilih dan terlihat dengan benar.
- Konfirmasi muncul saat status dipindahkan ke kelas lain.
- Tab siswa membaca dan menyimpan konfigurasi siswa.
- Tab guru membaca dan menyimpan konfigurasi guru.
- Kesalahan penyimpanan ditampilkan dan tidak menghasilkan status sukses palsu.

### Halaman Input

- Anggota kelas guru menerima daftar kegiatan guru.
- Anggota kelas biasa menerima daftar kegiatan siswa.
- Pengguna tanpa kelas menerima konfigurasi siswa.
- Konfigurasi siswa menjadi fallback jika konfigurasi guru tidak dapat dibaca.
- Jenis input, poin, ikon, warna, placeholder, status tersembunyi, dan arsip tetap bekerja pada kedua konfigurasi.

### Regresi

- Laporan kegiatan lama tetap tampil.
- Pengiriman laporan baru tetap memakai format data yang ada.
- Login, navigasi, riwayat, laporan, dan leaderboard yang sudah ada tetap berfungsi.

## Kriteria Penerimaan

Fitur dinyatakan selesai apabila admin dapat menetapkan tepat satu kelas guru, mengelola daftar ibadah siswa dan guru secara terpisah pada halaman Poin Ibadah, serta anggota kelas guru otomatis melihat kegiatan guru pada halaman input yang sama tanpa memengaruhi kegiatan atau laporan siswa biasa.
