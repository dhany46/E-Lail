import React, { useState, useEffect, useRef } from 'react';

/**
 * Deteksi browser Android user
 */
const detectBrowser = () => {
    const ua = navigator.userAgent;

    if (/Firefox/i.test(ua)) return 'firefox';
    if (/SamsungBrowser/i.test(ua)) return 'samsung';
    if (/OPR|Opera/i.test(ua)) return 'opera';
    if (/UCBrowser/i.test(ua)) return 'uc';
    if (/MiuiBrowser/i.test(ua)) return 'mi';
    if (/Edg/i.test(ua)) return 'edge';
    if (/Brave/i.test(ua)) return 'brave';
    if (/Chrome/i.test(ua)) return 'chrome';
    return 'other';
};

/**
 * Panduan manual per browser (untuk fallback)
 */
const getManualGuide = (browser) => {
    switch (browser) {
        case 'firefox':
            return {
                title: 'Cara Install di Firefox:',
                steps: [
                    { num: '1', text: 'Tekan tombol menu ⋮ di kanan atas' },
                    { num: '2', text: 'Pilih "Install" atau "Add to Home Screen"' },
                    { num: '3', text: 'Tekan "Add" untuk konfirmasi' },
                ],
            };
        case 'samsung':
            return {
                title: 'Cara Install di Samsung Internet:',
                steps: [
                    { num: '1', text: 'Tekan tombol menu ☰ di kanan bawah' },
                    { num: '2', text: 'Pilih "Add page to" → "Home screen"' },
                    { num: '3', text: 'Tekan "Add" untuk konfirmasi' },
                ],
            };
        case 'opera':
            return {
                title: 'Cara Install di Opera:',
                steps: [
                    { num: '1', text: 'Tekan tombol menu ⋮ di kanan bawah' },
                    { num: '2', text: 'Pilih "Home screen"' },
                    { num: '3', text: 'Tekan "Add" untuk konfirmasi' },
                ],
            };
        case 'uc':
        case 'mi':
            return {
                title: 'Cara Install:',
                steps: [
                    { num: '1', text: 'Tekan tombol menu ⋮ atau ☰' },
                    { num: '2', text: 'Pilih "Add to Home Screen" atau "Tambah ke Layar Utama"' },
                    { num: '3', text: 'Tekan "Add" untuk konfirmasi' },
                ],
            };
        default:
            return {
                title: 'Cara Install:',
                steps: [
                    { num: '1', text: 'Tekan tombol menu browser (⋮ atau ☰)' },
                    { num: '2', text: 'Pilih "Add to Home Screen" atau "Install App"' },
                    { num: '3', text: 'Tekan "Add" atau "Install" untuk konfirmasi' },
                ],
            };
    }
};

const InstallPromptBanner = () => {
    const [deferredPrompt, setDeferredPrompt] = useState(null);
    const [showBanner, setShowBanner] = useState(false);
    const [isInstalled, setIsInstalled] = useState(false);
    const [isIOS, setIsIOS] = useState(false);
    const [showGuide, setShowGuide] = useState(false);
    const [isFallback, setIsFallback] = useState(false);
    const [browser, setBrowser] = useState('other');
    const fallbackTimerRef = useRef(null);

    useEffect(() => {
        // Check if already installed (standalone mode)
        const isStandalone =
            window.matchMedia('(display-mode: standalone)').matches ||
            window.navigator.standalone === true;

        if (isStandalone) {
            setIsInstalled(true);
            return;
        }

        // Detect iOS
        const isIOSDevice = /iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream;
        setIsIOS(isIOSDevice);

        // Detect browser
        const detectedBrowser = detectBrowser();
        setBrowser(detectedBrowser);

        // Check if user dismissed the banner recently (max 6 hours)
        const dismissedAt = localStorage.getItem('pwa-banner-dismissed');
        if (dismissedAt) {
            const dismissedTime = parseInt(dismissedAt, 10);
            const sixHours = 6 * 60 * 60 * 1000;
            if (Date.now() - dismissedTime < sixHours) {
                return;
            }
        }

        // For iOS, show custom guide after delay
        if (isIOSDevice) {
            const timer = setTimeout(() => setShowBanner(true), 2000);
            return () => clearTimeout(timer);
        }

        // For Android/Desktop — listen for beforeinstallprompt
        const handler = (e) => {
            e.preventDefault();
            setDeferredPrompt(e);
            setShowBanner(true);
            setIsFallback(false);
            // Cancel fallback timer since native prompt is available
            if (fallbackTimerRef.current) {
                clearTimeout(fallbackTimerRef.current);
                fallbackTimerRef.current = null;
            }
        };

        window.addEventListener('beforeinstallprompt', handler);

        // Fallback: if beforeinstallprompt doesn't fire within 3 seconds,
        // show manual guide (for Firefox, UC Browser, Mi Browser, etc.)
        fallbackTimerRef.current = setTimeout(() => {
            if (!deferredPrompt) {
                setIsFallback(true);
                setShowBanner(true);
            }
        }, 3000);

        // Listen for successful install
        const installedHandler = () => {
            setIsInstalled(true);
            setShowBanner(false);
            setDeferredPrompt(null);
        };
        window.addEventListener('appinstalled', installedHandler);

        return () => {
            window.removeEventListener('beforeinstallprompt', handler);
            window.removeEventListener('appinstalled', installedHandler);
            if (fallbackTimerRef.current) {
                clearTimeout(fallbackTimerRef.current);
            }
        };
    }, []);

    const handleInstall = async () => {
        // iOS or fallback mode → show manual guide
        if (isIOS || isFallback) {
            setShowGuide(true);
            return;
        }

        // Native install prompt (Chrome, Edge, Samsung, etc.)
        if (!deferredPrompt) return;

        deferredPrompt.prompt();
        const { outcome } = await deferredPrompt.userChoice;

        if (outcome === 'accepted') {
            setShowBanner(false);
        }
        setDeferredPrompt(null);
    };

    const handleDismiss = () => {
        localStorage.setItem('pwa-banner-dismissed', Date.now().toString());
        setShowBanner(false);
        setShowGuide(false);
    };

    if (isInstalled || !showBanner) return null;

    // Get guide for current platform
    const guide = isIOS
        ? {
            title: 'Cara Install di iPhone/iPad:',
            steps: [
                { num: '1', text: 'Tekan tombol Share ⬆️ di bawah Safari' },
                { num: '2', text: 'Scroll ke bawah, pilih "Add to Home Screen"' },
                { num: '3', text: 'Tekan "Add" di kanan atas' },
            ],
        }
        : getManualGuide(browser);

    return (
        <>
            {/* Overlay */}
            <div
                className="fixed inset-0 z-[9998] bg-black/40 backdrop-blur-sm"
                onClick={handleDismiss}
            />

            {/* Banner */}
            <div className="fixed bottom-0 left-0 right-0 z-[9999] animate-slide-up">
                <div className="mx-auto max-w-lg">
                    <div
                        className="mx-3 mb-3 rounded-2xl bg-white p-5 shadow-2xl"
                        style={{ boxShadow: '0 -4px 30px rgba(0,0,0,0.15)' }}
                    >
                        {/* Header */}
                        <div className="mb-4 flex items-center gap-3">
                            <img
                                src="/icon.png"
                                alt="JinGa Lail"
                                className="h-14 w-14 rounded-xl shadow-md"
                            />
                            <div className="flex-1">
                                <h3 className="text-lg font-bold text-gray-900">
                                    Install JinGa Lail
                                </h3>
                                <p className="text-sm text-gray-500">
                                    Akses lebih cepat dari home screen
                                </p>
                            </div>
                            <button
                                onClick={handleDismiss}
                                className="flex h-8 w-8 items-center justify-center rounded-full text-gray-400 hover:bg-gray-100 hover:text-gray-600"
                                aria-label="Tutup"
                            >
                                ✕
                            </button>
                        </div>

                        {/* Benefits */}
                        <div className="mb-4 space-y-2">
                            <div className="flex items-center gap-2 text-sm text-gray-600">
                                <span className="text-green-500">✓</span> Buka langsung dari home screen
                            </div>
                            <div className="flex items-center gap-2 text-sm text-gray-600">
                                <span className="text-green-500">✓</span> Tampilan full screen tanpa browser
                            </div>
                            <div className="flex items-center gap-2 text-sm text-gray-600">
                                <span className="text-green-500">✓</span> Loading lebih cepat
                            </div>
                        </div>

                        {/* Manual Guide (iOS / Fallback) */}
                        {showGuide && (
                            <div className="mb-4 rounded-xl bg-blue-50 p-4">
                                <p className="mb-2 text-sm font-semibold text-blue-800">
                                    {guide.title}
                                </p>
                                <ol className="space-y-1.5 text-sm text-blue-700">
                                    {guide.steps.map((step) => (
                                        <li key={step.num} className="flex items-start gap-2">
                                            <span className="font-bold">{step.num}.</span>
                                            <span dangerouslySetInnerHTML={{
                                                __html: step.text
                                                    .replace(/"([^"]+)"/g, '<strong>"$1"</strong>')
                                            }} />
                                        </li>
                                    ))}
                                </ol>
                            </div>
                        )}

                        {/* Install Button */}
                        <button
                            onClick={handleInstall}
                            className="w-full rounded-xl bg-gradient-to-r from-green-500 to-emerald-600 py-3.5 text-base font-bold text-white shadow-lg shadow-green-200 transition-all hover:shadow-xl hover:shadow-green-300 active:scale-[0.98]"
                        >
                            {(isIOS || isFallback)
                                ? showGuide
                                    ? 'Mengerti! 👍'
                                    : 'Cara Install →'
                                : '📲 Install Sekarang'}
                        </button>

                        {showGuide && (
                            <button
                                onClick={handleDismiss}
                                className="mt-2 w-full py-2 text-sm text-gray-400"
                            >
                                Tutup
                            </button>
                        )}

                        {!showGuide && (
                            <p
                                className="mt-3 cursor-pointer text-center text-xs text-gray-400"
                                onClick={handleDismiss}
                            >
                                Nanti saja
                            </p>
                        )}
                    </div>
                </div>
            </div>

            {/* Animation styles */}
            <style>{`
                @keyframes slide-up {
                    from {
                        transform: translateY(100%);
                        opacity: 0;
                    }
                    to {
                        transform: translateY(0);
                        opacity: 1;
                    }
                }
                .animate-slide-up {
                    animation: slide-up 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards;
                }
            `}</style>
        </>
    );
};

export default InstallPromptBanner;
