import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { AlertCircle, AlertTriangle, CheckCircle } from 'lucide-react';

const ConfirmModal = ({
    isOpen,
    onClose,
    onConfirm,
    title = 'Konfirmasi',
    message = 'Apakah Anda yakin?',
    confirmText = 'Ya',
    cancelText = 'Batal',
    type = 'primary' // primary, danger, success
}) => {
    const [isVisible, setIsVisible] = useState(false);
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
        return () => setMounted(false);
    }, []);

    useEffect(() => {
        if (isOpen) {
            setIsVisible(true);
            // document.body.classList.add('modal-open');
            document.body.style.overflow = 'hidden';
        } else {
            const timer = setTimeout(() => setIsVisible(false), 300);
            // document.body.classList.remove('modal-open');
            document.body.style.overflow = 'unset';
            return () => clearTimeout(timer);
        }
        // return () => document.body.classList.remove('modal-open');
        return () => { document.body.style.overflow = 'unset'; };
    }, [isOpen]);

    if (!mounted || !isVisible) return null;

    // Config based on type
    const config = {
        danger: {
            icon: <AlertTriangle size={24} className="text-rose-500" />,
            iconBg: 'bg-rose-100',
            confirmBtn: 'bg-rose-500 hover:bg-rose-600 shadow-rose-200'
        },
        success: {
            icon: <CheckCircle size={24} className="text-emerald-500" />,
            iconBg: 'bg-emerald-100',
            confirmBtn: 'bg-emerald-500 hover:bg-emerald-600 shadow-emerald-200'
        },
        primary: {
            icon: <AlertCircle size={24} className="text-blue-500" />,
            iconBg: 'bg-blue-100',
            confirmBtn: 'bg-blue-500 hover:bg-blue-600 shadow-blue-200'
        }
    };

    const typeConfig = config[type] || config.primary;

    return createPortal(
        <div
            className={`fixed inset-0 z-[9999] flex items-center justify-center p-5 bg-slate-900/50 backdrop-blur-sm transition-opacity duration-300 ${isOpen ? 'opacity-100' : 'opacity-0'}`}
            onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
            style={{ fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif' }}
        >
            <div className={`bg-white rounded-3xl shadow-2xl w-full max-w-sm p-6 transform transition-all duration-300 ${isOpen ? 'scale-100 translate-y-0' : 'scale-95 translate-y-4'}`}>

                <div className="flex flex-col items-center text-center">
                    <div className={`w-16 h-16 rounded-2xl ${typeConfig.iconBg} flex items-center justify-center mb-4`}>
                        {typeConfig.icon}
                    </div>

                    <h3 className="text-lg font-semibold text-gray-900 mb-2">{title}</h3>
                    <p className="text-sm text-gray-500 mb-6 leading-relaxed">
                        {message}
                    </p>

                    <div className="flex gap-3 w-full">
                        <button
                            onClick={onClose}
                            className="flex-1 py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl transition-colors text-sm"
                        >
                            {cancelText}
                        </button>
                        <button
                            onClick={onConfirm}
                            className={`flex-1 py-3 ${typeConfig.confirmBtn} text-white rounded-xl transition-all shadow-lg active:scale-95 text-sm`}
                        >
                            {confirmText}
                        </button>
                    </div>
                </div>
            </div>
        </div>,
        document.body
    );
};

export default ConfirmModal;
