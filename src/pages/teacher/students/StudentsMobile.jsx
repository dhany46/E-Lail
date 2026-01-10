import React, { useState } from 'react';
import Toast from '@/components/ui/feedback/Toast';

const StudentDetailMobile = () => {
    // Reusing the same logic as Desktop for consistency but in a mobile friendly view
    // Since the layout is different, we'll keep the logic but change the return JSX

    // ... Mock data same as desktop for parity ...
    const students = Array.from({ length: 30 }, (_, i) => ({
        id: i + 1,
        name: [
            "Ahmad Fulan", "Siti Nurhaliza", "Muhammad Kahfi", "Rizky Pratama", "Fathimah Azzahra",
            "Umar bin Khattab", "Ali bin Abi Thalib", "Usman bin Affan", "Abu Bakar Ash-Shiddiq", "Bilal bin Rabah"
        ][i] || `Siswa ${i + 1}`,
        nis: `123456${78 + i}`,
        class: "5 Al-Kautsar",
        avatar: `https://ui-avatars.com/api/?name=Siswa+${i + 1}&background=random`,
        points: 1250 - (i * 10),
        attendance: 100 - (i % 5),
    }));

    const [selectedStudent, setSelectedStudent] = useState(students[0]);
    const [toast, setToast] = useState(null);

    // Simplified logic for mobile
    const handleContact = () => {
        setToast({ message: "Membuka WhatsApp...", type: "info" });
        setTimeout(() => setToast(null), 2000);
    };

    return (
        <div className="pb-20">
            {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

            {/* Header */}
            <div className="bg-white p-6 rounded-b-3xl shadow-sm border-b border-gray-100">
                <div className="flex flex-col items-center">
                    <img src={selectedStudent.avatar} alt="Profile" className="size-24 rounded-full border-4 border-gray-50 mb-3" />
                    <h2 className="text-xl font-bold text-gray-800">{selectedStudent.name}</h2>
                    <p className="text-sm text-gray-500 font-medium mb-4">{selectedStudent.nis} • {selectedStudent.class}</p>

                    <button onClick={handleContact} className="w-full py-3 bg-emerald-600 text-white rounded-xl font-bold shadow-lg shadow-emerald-200">
                        Hubungi Wali Murid
                    </button>
                </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 gap-4 p-4">
                <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-50">
                    <p className="text-xs text-gray-400 font-bold mb-1">Total Poin</p>
                    <h3 className="text-2xl font-black text-amber-500">{selectedStudent.points}</h3>
                </div>
                <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-50">
                    <p className="text-xs text-gray-400 font-bold mb-1">Kehadiran</p>
                    <h3 className="text-2xl font-black text-blue-500">{selectedStudent.attendance}%</h3>
                </div>
            </div>

            {/* Content Placeholder */}
            <div className="px-4 text-center py-10">
                <p className="text-gray-400 text-sm">Mode mobile untuk detail siswa (Versi Ringkas)</p>
            </div>
        </div>
    );
};

export default StudentDetailMobile;
