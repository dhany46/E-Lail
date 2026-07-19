# Desain Fitur Kenaikan Kelas

Tanggal: 19 Juli 2026

## Tujuan

Memberi admin mobile cara cepat memindahkan seluruh siswa dari kelas asal ke kelas tujuan pada awal tahun ajaran, menandai siswa tingkat akhir sebagai lulus, dan mengganti wali kelas. Riwayat kelas per tahun tidak disimpan.

## Keputusan Produk

- Admin menentukan kelas tujuan untuk setiap kelas asal.
- Satu kelas asal diproses sebagai satu kelompok, tetapi siswa tertentu dapat dikecualikan dan diberi tujuan berbeda.
- Siswa kelas akhir diarahkan ke status `Lulus`.
- Siswa lulus tidak dihapus agar data identitas dan aktivitasnya tetap tersedia.
- Perubahan baru disimpan setelah admin melihat pratinjau dan memberikan konfirmasi akhir.
- Kelas dan wali kelas dikelola sebagai data aktif; tidak ada riwayat penugasan wali kelas.

## Kondisi Sistem Saat Ini

- Siswa memiliki satu `class_id` aktif pada tabel `students`.
- Kelas memiliki `name` dan `level` pada tabel `classes`.
- Penugasan wali kelas dan guru kelas saat ini direpresentasikan oleh `teachers.class_id`, dibedakan melalui `teachers.role`.
- Halaman siswa mengelompokkan siswa berdasarkan kelas dan level.
- Halaman kelas menghitung siswa dari `class_id` serta mencari wali/guru kelas dari data guru.

Fitur kenaikan kelas harus memakai tabel `students` yang digunakan oleh `studentDataService`. Nama `students_data` yang masih terdapat di bagian lain aplikasi tidak dijadikan sumber data baru dan perlu diaudit saat implementasi agar tidak terjadi dua sumber kebenaran.

## Lokasi dan Navigasi

Tambahkan tombol **Kenaikan Kelas** pada header halaman Data Kelas mobile. Tombol membuka route baru:

`/admin/class-promotion`

Halaman memakai header mobile dengan tombol kembali ke `/admin/classes`. Navigasi bawah disembunyikan selama wizard agar admin fokus dan tidak meninggalkan proses tanpa sengaja.

## Alur Wizard

### Langkah 1 — Tahun Ajaran

Admin mengisi:

- tahun ajaran baru, contoh `2026/2027`;
- semester aktif: `Ganjil` atau `Genap` (nilai awal `Ganjil`).

Tahun ajaran lama ditampilkan dari konfigurasi aktif sebagai informasi. Format tahun ajaran wajib `YYYY/YYYY`, dan tahun kedua harus sama dengan tahun pertama ditambah satu.

### Langkah 2 — Pemetaan Kelas

Tampilkan setiap kelas asal yang memiliki siswa aktif dengan:

- nama dan level kelas;
- jumlah siswa aktif;
- pilihan tujuan.

Pilihan tujuan terdiri dari:

- kelas aktif lain;
- **Tetap di kelas ini**;
- **Lulus**;
- **Belum ditentukan**.

Untuk kelas level `6`, pilihan awal adalah **Lulus**. Kelas lain tetap **Belum ditentukan** agar sistem tidak menebak keputusan admin. Kelas tujuan dapat menerima lebih dari satu kelas asal.

Admin dapat membuka rincian setiap pemetaan dan memilih pengecualian siswa. Setiap siswa yang dikecualikan wajib diberi salah satu tujuan yang sama: kelas aktif, tetap, atau lulus.

### Langkah 3 — Wali Kelas

Tampilkan semua kelas yang akan memiliki siswa aktif setelah kenaikan beserta wali kelasnya. Admin dapat:

- mempertahankan wali saat ini;
- memilih wali kelas baru;
- mengosongkan wali kelas.

Hanya guru dengan role `Wali Kelas` yang dapat dipilih. Satu wali tidak boleh ditugaskan ke lebih dari satu kelas. Kelas tanpa wali menghasilkan peringatan, tetapi tidak memblokir proses.

Penugasan `Guru Kelas` tidak diubah oleh wizard versi pertama. Admin tetap mengaturnya melalui form kelas yang sudah ada.

### Langkah 4 — Pratinjau dan Konfirmasi

Tampilkan ringkasan:

- jumlah siswa pindah kelas;
- jumlah siswa tetap/tinggal kelas;
- jumlah siswa lulus;
- jumlah kelas tanpa wali;
- jumlah siswa yang belum memiliki keputusan;
- rincian pemetaan kelas dan pengecualian.

Tombol proses dinonaktifkan jika masih ada siswa dengan tujuan belum ditentukan atau terdapat wali yang dipilih untuk lebih dari satu kelas.

Admin mengonfirmasi dengan mengetik tahun ajaran baru. Setelah valid, sistem menjalankan seluruh perubahan sebagai satu transaksi.

## Model Data

### Perubahan tabel `students`

Tambahkan:

```sql
status text not null default 'active'
  check (status in ('active', 'graduated')),
graduated_at timestamptz null
```

Aturan data:

- siswa aktif memiliki `status = 'active'`, `class_id` terisi, dan `graduated_at = null`;
- siswa lulus memiliki `status = 'graduated'`, `class_id = null`, dan `graduated_at` terisi;
- jika alumni diaktifkan kembali, admin harus memilih kelas baru; status kembali `active` dan `graduated_at` dikosongkan.

### Konfigurasi aktif

Gunakan repository konfigurasi yang sudah ada untuk menyimpan:

```json
{
  "academicYear": "2026/2027",
  "semester": "Ganjil",
  "lastPromotionAt": "2026-07-19T...",
  "lastPromotionYear": "2026/2027",
  "lastPromotionSummary": {
    "moved": 120,
    "stayed": 3,
    "graduated": 28
  }
}
```

Ringkasan ini hanya untuk audit operasi terakhir dan mencegah eksekusi ganda; bukan riwayat kelas siswa.

## Operasi Transaksional

Buat satu fungsi database/RPC, misalnya `promote_students`, dengan input:

```json
{
  "academicYear": "2026/2027",
  "semester": "Ganjil",
  "studentAssignments": [
    { "studentId": "uuid", "destinationType": "class", "classId": "uuid" },
    { "studentId": "uuid", "destinationType": "stay", "classId": "uuid" },
    { "studentId": "uuid", "destinationType": "graduate", "classId": null }
  ],
  "homeroomAssignments": [
    { "classId": "uuid", "teacherId": "uuid-or-null" }
  ]
}
```

RPC harus:

1. memvalidasi semua siswa dan kelas masih ada;
2. memvalidasi setiap siswa aktif hanya muncul satu kali;
3. memvalidasi satu wali maksimal memiliki satu kelas;
4. menolak tahun ajaran yang sama dengan `lastPromotionYear`;
5. mengubah `students.class_id`, `status`, dan `graduated_at`;
6. melepas wali lama lalu memasang wali baru;
7. menyimpan konfigurasi tahun ajaran dan ringkasan;
8. melakukan rollback seluruh perubahan jika salah satu langkah gagal.

Login aplikasi tetap menggunakan email/NIS tanpa Supabase Auth sesuai keputusan pemilik aplikasi. Karena database tidak memperoleh identitas admin yang dapat dipercaya, role Admin hanya dibatasi oleh protected route frontend dan RPC harus dapat dipanggil menggunakan anon key aplikasi. Ini bukan batas keamanan database: pihak yang memperoleh anon key secara teknis dapat mencoba memanggil RPC. Pembatasan ini harus didokumentasikan dan dapat diperbaiki kemudian dengan migrasi ke Supabase Auth.

UI tidak boleh menjalankan pembaruan siswa satu per satu karena kegagalan jaringan dapat menghasilkan kenaikan kelas parsial.

## Perubahan Layanan Frontend

Buat layanan khusus, misalnya `academicPromotionService.js`, agar logika tidak ditambahkan ke komponen besar `StudentsMobile` atau `ClassesMobile`. Antarmuka layanan:

- `getPromotionSetup()` mengambil kelas, siswa aktif, wali, dan konfigurasi;
- `buildPromotionPreview(mappings, exceptions, homerooms)` menghasilkan daftar perubahan dan hasil validasi tanpa menulis data;
- `executePromotion(payload)` memanggil RPC satu kali.

`studentDataService` diperbarui agar:

- `getStudents()` secara default hanya mengembalikan siswa aktif;
- menyediakan `getGraduatedStudents()` atau opsi status untuk halaman alumni;
- memetakan `status` dan `graduatedAt` ke model frontend.

## Perubahan Halaman Siswa Mobile

Daftar utama tetap hanya menampilkan siswa aktif. Tambahkan filter status:

- **Aktif** sebagai nilai awal;
- **Lulus/Alumni**.

Pada daftar alumni:

- kelas ditampilkan sebagai `Lulus`;
- tanggal kelulusan ditampilkan;
- aksi edit identitas tetap tersedia;
- aksi **Aktifkan Kembali** meminta admin memilih kelas sebelum menyimpan;
- alumni tidak dihitung dalam jumlah siswa kelas.

Form tambah siswa selalu membuat siswa dengan status aktif.

## Perubahan Halaman Kelas Mobile

- Tambahkan tombol **Kenaikan Kelas** pada header.
- Jumlah siswa hanya menghitung `status = 'active'`.
- Tampilkan peringatan pada kelas tanpa wali.
- Form kelas tetap menjadi tempat pengelolaan kelas individual dan `Guru Kelas`.
- Penghapusan kelas tetap ditolak jika masih memiliki siswa aktif.

## Dampak terhadap Login dan Halaman Lain

Semua query siswa yang digunakan untuk login, leaderboard, dashboard, laporan guru, dan pesan harus memfilter `status = 'active'`. Alumni tidak boleh:

- login sebagai siswa;
- muncul di leaderboard;
- muncul dalam daftar siswa wali kelas;
- dihitung dalam statistik siswa aktif;
- menerima broadcast yang ditargetkan ke siswa aktif.

Aktivitas lama alumni tidak dihapus. Data tersebut tetap terhubung ke identitas siswa.

## Kondisi Gagal dan Pemulihan

- Jika data berubah setelah pratinjau, RPC menolak permintaan dan UI meminta admin memuat ulang pratinjau.
- Jika jaringan terputus sebelum respons diterima, UI mengambil kembali konfigurasi. Jika `lastPromotionYear` sudah sama dengan tujuan, proses dianggap berhasil dan ringkasan terakhir ditampilkan.
- Jika eksekusi gagal, tidak ada perubahan siswa, wali, ataupun tahun ajaran yang tersimpan.
- Tombol proses memiliki status loading dan tidak dapat ditekan dua kali.
- Meninggalkan wizard sebelum eksekusi memunculkan konfirmasi jika sudah ada pemetaan.

## Pengujian

### Unit

- validasi format tahun ajaran;
- ekspansi pemetaan kelas menjadi assignment setiap siswa;
- pengecualian siswa menggantikan tujuan kelas asal;
- kelas tingkat akhir memiliki nilai awal lulus;
- deteksi siswa tanpa tujuan;
- deteksi wali ganda;
- ringkasan moved/stayed/graduated benar.

### Integrasi Database

- seluruh assignment berhasil dalam satu transaksi;
- input siswa atau kelas yang tidak valid melakukan rollback;
- alumni memiliki `class_id = null` dan tanggal kelulusan;
- wali lama dilepas dan wali baru terpasang;
- eksekusi untuk tahun yang sama ditolak;
- protected route frontend hanya menampilkan wizard kepada role Admin;
- dokumentasi mencatat bahwa RPC belum dapat memverifikasi role di database tanpa Supabase Auth.

### UI Mobile

- wizard dapat diselesaikan pada lebar layar mobile;
- tombol proses terkunci ketika pemetaan belum lengkap;
- pengecualian siswa dapat diarahkan ke kelas berbeda;
- pratinjau sesuai dengan payload yang dikirim;
- daftar siswa aktif dan alumni terpisah;
- siswa lulus tidak dapat login dan tidak muncul di halaman guru/leaderboard.

## Batasan Versi Pertama

- Tidak menyimpan riwayat kelas atau wali kelas.
- Tidak membuat kelas baru dari wizard; kelas tujuan harus dibuat terlebih dahulu.
- Tidak mengubah penugasan `Guru Kelas` atau guru mata pelajaran.
- Tidak menyediakan pembatalan otomatis setelah transaksi berhasil.
- Tidak mengirim notifikasi kepada siswa atau wali setelah kenaikan.

Karena tidak ada pembatalan otomatis, pratinjau dan export data sebelum proses harus dibuat jelas. Koreksi setelah eksekusi dilakukan melalui edit siswa atau menjalankan operasi administratif khusus di database.

## Kriteria Penerimaan

Fitur dianggap selesai ketika admin dapat memetakan setiap kelas asal ke kelas tujuan, mengatur pengecualian siswa, menetapkan wali kelas, melihat pratinjau, dan menjalankan perubahan secara atomik; siswa tingkat akhir menjadi alumni, siswa aktif muncul pada kelas barunya, wali baru terbaca oleh halaman kelas, dan alumni tidak lagi dapat mengakses fitur siswa aktif.
