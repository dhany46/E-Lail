import React from 'react';
import { createPortal } from 'react-dom';
import { FaTimes, FaDownload, FaShareAlt } from 'react-icons/fa';
import { motion, AnimatePresence } from 'framer-motion';
import { downloadBlob, shareImageNative } from '../../../utils/shareUtils';

/**
 * SharePreviewModal — Shows the captured share image with Save/Share buttons.
 * Image stays visible until user closes the modal.
 */
const SharePreviewModal = ({ isOpen, onClose, imageDataUrl, imageBlob, filename, shareText }) => {
    const [isDownloading, setIsDownloading] = React.useState(false);
    const [isSharingNative, setIsSharingNative] = React.useState(false);
    const [showSaved, setShowSaved] = React.useState(false);

    const handleDownload = () => {
        if (!imageBlob) return;
        setIsDownloading(true);
        try {
            downloadBlob(imageBlob, filename || 'e-lail-share.png');
            setShowSaved(true);
            setTimeout(() => setShowSaved(false), 3000);
        } finally {
            setIsDownloading(false);
        }
    };

    const handleNativeShare = async () => {
        if (!imageBlob) return;
        setIsSharingNative(true);
        try {
            await shareImageNative(imageBlob, filename, shareText);
        } finally {
            setIsSharingNative(false);
        }
    };

    // Check if Web Share API is available
    const canNativeShare = typeof navigator !== 'undefined' && !!navigator.share;

    if (!isOpen) return null;

    return createPortal(
        <AnimatePresence>
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-[99999] bg-black/90 flex flex-col"
                onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
            >
                {/* Header */}
                <div className="flex items-center justify-between px-5 py-4 shrink-0">
                    <h3 className="text-white font-bold text-lg">Bagikan ke Sosmed 📤</h3>
                    <button
                        onClick={onClose}
                        className="p-2.5 bg-white/10 rounded-full hover:bg-white/20 active:scale-95 transition-all"
                    >
                        <FaTimes className="text-white text-sm" />
                    </button>
                </div>

                {/* Image Preview */}
                <div className="flex-1 overflow-auto flex items-center justify-center px-4 py-2">
                    {imageDataUrl ? (
                        <motion.img
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            src={imageDataUrl}
                            alt="Share Preview"
                            className="max-w-full max-h-full rounded-2xl shadow-2xl object-contain"
                            style={{ maxHeight: 'calc(100vh - 220px)' }}
                        />
                    ) : (
                        <div className="text-white/50 text-center">
                            <div className="size-12 border-4 border-white/30 border-t-white rounded-full animate-spin mx-auto mb-4" />
                            <p>Memuat gambar...</p>
                        </div>
                    )}
                </div>

                {/* Success Message */}
                <AnimatePresence>
                    {showSaved && (
                        <motion.div
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                            className="mx-5 mb-2 bg-emerald-500/90 text-white text-center py-2.5 rounded-xl text-sm font-bold backdrop-blur-sm"
                        >
                            ✅ Gambar tersimpan! Buka galeri untuk share ke WA/IG
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* Action Buttons */}
                <div className="px-5 pb-8 pt-3 space-y-3 shrink-0">
                    {/* Hint text */}
                    <p className="text-white/40 text-[11px] text-center font-medium">
                        Simpan gambar lalu pasang di WA Status / IG Story 📱
                    </p>

                    <div className="flex gap-3">
                        {/* Download / Save Button */}
                        <button
                            onClick={handleDownload}
                            disabled={isDownloading || !imageBlob}
                            className="flex-1 h-14 rounded-2xl bg-gradient-to-r from-blue-500 to-blue-600 text-white font-bold text-sm flex items-center justify-center gap-2.5 shadow-lg shadow-blue-500/30 active:scale-[0.97] transition-all disabled:opacity-50 border-2 border-white/20"
                        >
                            <FaDownload className="text-base" />
                            <span>Simpan Gambar</span>
                        </button>

                        {/* Native Share Button (only on supported devices) */}
                        {canNativeShare && (
                            <button
                                onClick={handleNativeShare}
                                disabled={isSharingNative || !imageBlob}
                                className="flex-1 h-14 rounded-2xl bg-gradient-to-r from-emerald-500 to-green-600 text-white font-bold text-sm flex items-center justify-center gap-2.5 shadow-lg shadow-emerald-500/30 active:scale-[0.97] transition-all disabled:opacity-50 border-2 border-white/20"
                            >
                                <FaShareAlt className="text-base" />
                                <span>Kirim Langsung</span>
                            </button>
                        )}
                    </div>
                </div>
            </motion.div>
        </AnimatePresence>,
        document.body
    );
};

export default SharePreviewModal;
