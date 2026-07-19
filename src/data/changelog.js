/**
 * Changelog Data
 * 
 * Tambahkan entry baru di PALING ATAS array setiap kali ada update.
 * 
 * Format:
 * {
 *   version: "x.y.z",        // Sesuai package.json
 *   date: "YYYY-MM-DD",      // Tanggal rilis
 *   title: "Nama Rilis",     // Opsional, judul rilis
 *   changes: {
 *     added: [],              // Fitur baru
 *     fixed: [],              // Perbaikan bug
 *     improved: [],           // Peningkatan
 *   }
 * }
 */

const changelog = [
    {
        version: "1.7.1",
        date: "2026-07-19",
        title: "Pembaruan Tahun Ajaran Baru",
        changes: {
            added: [
                "Fitur kenaikan kelas dan pengelolaan alumni",
                "Kegiatan ibadah guru yang dapat diatur terpisah dari siswa",
            ],
            fixed: [
                "Penyesuaian data siswa, kelas, dan wali kelas untuk tahun ajaran baru",
                "Penyesuaian jenis kegiatan ibadah dan bobot poin",
            ],
            improved: [
                "Poin dan riwayat kegiatan siswa telah direset untuk penilaian semester baru",
                "Sistem penilaian, laporan, dan penyimpanan dibuat lebih stabil",
            ],
        },
    },
    {
        version: "1.7.0",
        date: "2026-07-19",
        title: "Kenaikan Kelas & Alumni",
        changes: {
            added: [
                "Wizard kenaikan kelas untuk memindahkan siswa, menetapkan wali kelas, dan meluluskan siswa secara massal",
                "Daftar alumni beserta fitur aktivasi kembali ke kelas aktif",
                "Pratinjau dan ekspor Excel sebelum kenaikan kelas diproses",
                "Reset kegiatan dan pesan per periode semester dengan pratinjau serta kode keamanan",
            ],
            fixed: [
                "Siswa berstatus lulus tidak lagi muncul pada fitur siswa aktif, laporan, leaderboard, atau login siswa",
            ],
            improved: [
                "Tahun ajaran pada dashboard dan profil siswa mengikuti konfigurasi hasil kenaikan kelas",
            ],
        },
    },
    {
        version: "1.6.1",
        date: "2026-03-29",
        title: "Pembaruan Utama & Pembersihan Ramadan",
        changes: {
            added: [
                "Fitur Notifikasi Pembaruan otomatis saat login",
                "Fitur filter Bulanan dan Semester pada Kartu Poin Dashboard Utama",
            ],
            fixed: [],
            improved: [
                "Penonaktifan fitur Ramadan (Input Puasa, Tarawih, Witir, & Pengingat Niat) untuk menyambut bulan Syawal.",
                "Optimalisasi Leaderboard: Sistem reset poin siswa bulanan dan penambahan filter kategori.",
                "Optimalisasi performa loading konfigurasi ibadah.",
            ],
        },
    },
    {
        version: "1.5.9",
        date: "2026-03-29",
        title: "Pembersihan Fitur Ramadan",
        changes: {
            added: [],
            fixed: [],
            improved: [
                "Menghapus widget Imsak & Sahur di Dashboard",
                "Menyembunyikan opsi input Ibadah Ramadan",
                "Penyederhanaan UI Dashboard & Form Input",
            ],
        },
    },
    {
        version: "1.5.8",
        date: "2026-03-05",
        title: "Pembaruan Minor",
        changes: {
            added: [],
            fixed: [],
            improved: [
                "Menghapus library Vercel Analytics & Speed Insights"
            ],
        },
    },
    {
        version: "1.5.7",
        date: "2026-03-04",
        title: "Optimasi Export & Akurasi Data",
        changes: {
            added: ["Sorting poin tertinggi & kolom Periode di Excel"],
            fixed: ["Filter tanggal GMT+7, limit 1000 baris, & mapping ID lama (Qur'an/Ramadan)"],
            improved: ["Akurasi hitung poin & format nama file export baru"],
        },
    },
    {
        version: "1.5.6",
        date: "2026-02-21",
        title: "Perbaikan Interaktivitas Running Text",
        changes: {
            added: [],
            fixed: [
                "Running text (marquee) tidak lagi berhenti berjalan ketika diklik atau dipencet",
            ],
            improved: [],
        },
    },
    {
        version: "1.5.5",
        date: "2026-02-21",
        title: "Penyempurnaan Modal Motivasi",
        changes: {
            added: [],
            fixed: [],
            improved: [
                "Overhaul UI Modal Motivasi (Native Feel)",
                "Riwayat & Hapus Pesan Guru langsung di dalam modal",
                "Penyempurnaan label penerima & navigasi input",
            ],
        },
    },
    {
        version: "1.5.4",
        date: "2026-02-21",
        title: "Log Pesan Guru & Perbaikan UI",
        changes: {
            added: [
                "Riwayat pesan terkirim di modal Kirim Pesan guru, lengkap dengan fitur hapus pesan",
            ],
            fixed: [
                "Jarak tarik pull-to-refresh terlalu jauh, threshold dikurangi agar lebih responsif seperti native",
                "Path ikon PWA manifest kini menggunakan ukuran yang sesuai (192x192, 512x512, maskable)",
                "Ikon banner install aplikasi kini tampil dengan benar",
                "Gambar preview link WhatsApp/Twitter menggunakan ikon resolusi tinggi (512x512)",
            ],
            improved: [
                "Notifikasi pesan baru di riwayat siswa diganti menjadi lebih ringkas",
                "Badge semester dan tahun ajaran di dashboard siswa lebih terbaca",
                "Semua varian ikon (192, 512, maskable) ditambahkan ke daftar precache PWA untuk loading offline yang lebih lengkap",
            ],
        },
    },
    {
        version: "1.5.3",
        date: "2026-02-20",
        title: "Sinkronisasi Poin & Penyederhanaan Pesan",
        changes: {
            added: [],
            fixed: [
                "Perhitungan total poin dashboard siswa kini membaca semua aktivitas (tidak lagi terpotong 100 data)",
                "Perhitungan total poin dashboard admin tidak lagi mentok 1000 poin pada data besar",
                "Karakter literal bekas line break yang tampil di profil berhasil dibersihkan",
            ],
            improved: [
                "Widget Ramadan tidak lagi meminta akses lokasi, waktu imsak/berbuka dikunci ke Purwakarta",
                "UI pesan di halaman riwayat siswa dibuat collapsible, default tertutup, dan lebih ringkas",
                "Penanda \"Ada Pesan Baru Nih\" ditampilkan dekat tanggal dan hilang setelah pesan dibuka",
                "Halaman profil siswa dibersihkan dengan menghapus komponen pesan guru yang sudah tidak dipakai",
            ],
        },
    },
    {
        version: "1.5.2",
        date: "2026-02-20",
        title: "Perbaikan Pull-to-Refresh",
        changes: {
            added: [],
            fixed: [
                "Pull-to-refresh terlalu sensitif terkadang aktif saat scroll bawah",
                "Pull-to-refresh aktif saat sedang menscroll horizontal (slider/carousel)"
            ],
            improved: [
                "Peningkatan performa deteksi arah usapan (swipe) pada layar",
                "Pembaruan logika batasan scroll atas layar untuk UI"
            ],
        },
    },
    {
        version: "1.5.1",
        date: "2026-02-20",
        title: "Optimasi Leaderboard & Stabilitas Layout",
        changes: {
            added: [
                "Efek mirrored star simetris pada pembatas kategori leaderboard",
            ],
            fixed: [
                "Stabilitas layout (CLS) — kategori tidak melompat saat ganti tab",
                "Tombol 'Lihat Semua' kini terlihat jelas (tidak tertutup footer)",
            ],
            improved: [
                "Transisi 'Native Smooth' dengan spring physics (lebih fluid)",
                "Responsivitas instan (INP) saat ganti tab & ekspansi daftar",
                "Scrolling lebih mulus dengan akselerasi GPU pada item daftar",
                "Optimasi query database (efisiensi pengambilan data leaderboard)",
                "Proporsi ruang panggung juara yang lebih seimbang",
            ],
        },
    },
    {
        version: "1.5.0",
        date: "2026-02-18",
        title: "Fitur Ramadan",
        changes: {
            added: [
                "Puasa Ramadan — sub-kategori baru di Ibadah Wajib (10 poin)",
                "Salat Tarawih — sub-kategori baru di Ibadah Sunnah (10 poin)",
                "Salat Witir — sub-kategori baru di Ibadah Sunnah (10 poin)",
                "Modal Niat Puasa — pengingat niat puasa otomatis setelah Isya (Arab + Latin + Arti)",
                "Pengelompokan sub-kategori Salat Ramadan di Ibadah Sunnah",
                "Redirect otomatis ke Riwayat setelah berhasil kirim laporan",
            ],
            fixed: [
                "Kategori ibadah kini tersimpan dengan benar di database",
                "Badge warna kategori di Riwayat sesuai dengan kategori ibadah",
                "Item default baru selalu muncul meskipun sudah ada data tersimpan",
            ],
            improved: [
                "Ukuran placeholder input lebih native di mobile",
            ],
        },
    },
    {
        version: "1.4.2",
        date: "2026-02-17",
        title: "Standardisasi UI & Optimasi Performa",
        changes: {
            added: [
                "Global Pull to Refresh dengan animasi native & haptic feedback",
                "Tombol navigasi tutup pada modal Riwayat Pembaruan",
            ],
            fixed: [],
            improved: [
                "Optimasi PWA Load Time (Code Splitting & Lazy Loading) untuk jaringan lambat",
                "Strategi Caching Gambar (StaleWhileRevalidate) untuk loading aset instan",
                "Transisi ke native system font untuk performa dan look yang lebih konsisten",
                "Penyelerasan bobot tipografi (weight) pada seluruh komponen modal",
                "Lokalisasi bahasa Indonesia pada dialog konfirmasi agar lebih natural",
            ],
        },
    },
    {
        version: "1.4.1",
        date: "2026-02-17",
        title: "Optimasi UI & Interaksi Siswa",
        changes: {
            added: [],
            fixed: [],
            improved: [
                "Proporsi tombol aksi pada halaman input siswa agar lebih presisi",
                "Standardisasi tipografi dan padding pada seluruh modal input",
            ],
        },
    },
    {
        version: "1.4.0",
        date: "2026-02-17",
        title: "Overhaul UI/UX Dashboard Guru",
        changes: {
            added: [
                "Layout responsif layar ultra-kecil (auto-wrap & adaptive footer)",
            ],
            fixed: [],
            improved: [
                "Estetika Kartu Laporan Siswa dengan tema emerald premium",
                "Penyelarasan tipografi dan proporsi tombol aksi dashboard",
            ],
            changed: [
                "Pembaruan label status persetujuan menjadi 'TERVERIFIKASI'",
            ],
        },
    },
    {
        version: "1.3.0",
        date: "2026-02-16",
        title: "Pembaruan Tampilan & Perbaikan Bug",
        changes: {
            added: [
                "Fitur konfirmasi ringkasan laporan",
            ],
            fixed: [
                "Masalah teks bahasa Inggris pada ikon saat pemuatan",
                "Sinkronisasi status kegiatan antara Riwayat dan Dashboard",
                "Skema warna kategori pada ringkasan laporan",
            ],
            improved: [
                "Visualisasi nama siswa pada Header & Profil",
                "Konsistensi styling placeholder pada seluruh form input",
            ],
        },
    },
    {
        version: "1.2.0",
        date: "2026-02-16",
        title: "Progressive Web App & Optimasi Loading",
        changes: {
            added: [
                "Progressive Web App (PWA) dengan install prompt otomatis",
                "Service Worker untuk caching offline (Google Fonts, assets, Supabase API)",
                "Install banner dengan panduan per browser (Chrome, Firefox, Samsung, iOS Safari, dll)",
                "Deteksi WebView (WhatsApp/Instagram) dengan panduan buka di browser",
                "Deteksi iPad iPadOS 13+ dan browser non-Safari di iOS",
                "Auto cache busting saat versi berubah — user tidak perlu clear data manual",
                "Splash screen dengan icon loading.png",
            ],
            fixed: [
                "Icon WhatsApp share link sekarang muncul (og:image diperbaiki)",
                "Double loading glitch di halaman login dihilangkan",
            ],
            improved: [
                "Initial loading screen menggunakan icon yang lebih ringan (437KB vs 1.8MB)",
                "Icon PWA menggunakan maskable icon terpisah agar tidak terpotong di home screen",
                "Login page menggunakan loading.png (437KB) untuk logo, bukan logo.png (1.8MB)",
            ],
        },
    },
    {
        version: "1.1.0",
        date: "2026-02-16",
        title: "Optimasi Performa & Pembaruan Sistem Penilaian",
        changes: {
            added: [
                "Fitur export data siswa dengan pilihan filter kelas di halaman admin",
            ],
            fixed: [
                "Poin leaderboard kini sinkron dengan total poin di dashboard siswa",
                "Perhitungan poin guru kini mencakup status Terverifikasi dan Disetujui",
                "Leaderboard guru kini menampilkan nama lengkap siswa",
                "Siswa di kelas guru tidak lagi tampil di leaderboard siswa pada filter tingkat sekolah",
            ],
            improved: [
                "Leaderboard 50x lebih cepat - dari 470 query menjadi hanya 2 query",
                "Cache leaderboard diaktifkan kembali (15 menit) untuk mengurangi beban database",
                "Delay artifisial 400ms dihapus untuk respons lebih cepat",
                "Filter perhitungan poin mingguan telah dihapus, sistem kini menggunakan perhitungan per semester",
            ],
        },
    },
    {
        version: "1.0.0",
        date: "2026-02-16",
        title: "Rilis Awal",
        changes: {
            added: [
                "Dashboard guru dengan ringkasan data siswa",
                "Sistem penilaian Akhlak, Ibadah, dan Literasi",
                "Manajemen kelas dan data siswa",
                "Leaderboard peringkat siswa",
                "Halaman pengaturan profil guru",
                "Panel admin untuk manajemen guru",
                "Progressive Web App (PWA) support",
            ],
            fixed: [],
            improved: [],
        },
    },
];

export default changelog;
