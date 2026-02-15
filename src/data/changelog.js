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
        title: "Pembaruan Sistem Penilaian & Leaderboard",
        changes: {
            added: [],
            fixed: [
                "Leaderboard guru kini menampilkan nama lengkap siswa",
                "Siswa di kelas guru tidak lagi tampil di leaderboard siswa pada filter tingkat sekolah",
            ],
            improved: [
                "Filter perhitungan poin mingguan telah dihapus, sistem kini menggunakan perhitungan per semester untuk hasil penilaian yang lebih akurat dan terstruktur",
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
