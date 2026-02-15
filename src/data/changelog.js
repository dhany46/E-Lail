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
