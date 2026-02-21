import React, { useState, useEffect, useRef } from 'react';

// ============================================================
// Platform & Browser Detection
// ============================================================

/**
 * Deteksi iOS termasuk iPad (iPadOS 13+ yang UA-nya seperti Mac)
 */
const detectIsIOS = () => {
    const ua = navigator.userAgent;
    // iPhone/iPod klasik
    if (/iPhone|iPod/.test(ua)) return true;
    // iPad klasik (sebelum iPadOS 13)
    if (/iPad/.test(ua)) return true;
    // iPad dengan iPadOS 13+ (UA berubah jadi Macintosh)
    if (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1) return true;
    return false;
};

/**
 * Deteksi apakah dibuka di WebView (WhatsApp, Instagram, Facebook, LINE, dll)
 */
const detectIsWebView = () => {
    const ua = navigator.userAgent;
    return (
        /FBAN|FBAV|Instagram|Line\//i.test(ua) || // Facebook, IG, LINE
        /WhatsApp/i.test(ua) ||                   // WhatsApp in-app
        /wv\)/.test(ua) ||                        // Android WebView
        (!/Safari/i.test(ua) && /AppleWebKit/i.test(ua) && detectIsIOS()) // iOS WebView (no Safari in UA)
    );
};

/**
 * Deteksi browser iOS (bukan Safari)
 */
const detectIOSBrowser = () => {
    if (!detectIsIOS()) return null;
    const ua = navigator.userAgent;
    if (/CriOS/i.test(ua)) return 'chrome-ios';
    if (/FxiOS/i.test(ua)) return 'firefox-ios';
    if (/EdgiOS/i.test(ua)) return 'edge-ios';
    if (/OPiOS/i.test(ua)) return 'opera-ios';
    if (/brave/i.test(ua)) return 'brave-ios';
    return null; // Safari
};

/**
 * Deteksi browser Android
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

// ============================================================
// Manual Install Guides
// ============================================================

const getAndroidGuide = (browser) => {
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

const SAFARI_GUIDE = {
    title: 'Cara Install di Safari:',
    steps: [
        { num: '1', text: 'Tekan tombol Share ⬆️ di bawah layar' },
        { num: '2', text: 'Scroll ke bawah, pilih "Add to Home Screen"' },
        { num: '3', text: 'Tekan "Add" di kanan atas' },
    ],
};

const getIOSNonSafariGuide = (iosBrowser) => {
    const browserName = {
        'chrome-ios': 'Chrome',
        'firefox-ios': 'Firefox',
        'edge-ios': 'Edge',
        'opera-ios': 'Opera',
        'brave-ios': 'Brave',
    }[iosBrowser] || 'browser ini';

    return {
        title: `⚠️ Buka di Safari untuk install`,
        steps: [
            { num: '1', text: `${browserName} di iPhone tidak bisa install app` },
            { num: '2', text: 'Salin link: tekan lama di address bar → "Copy"' },
            { num: '3', text: 'Buka Safari, paste link, lalu ikuti panduan install' },
        ],
    };
};

const WEBVIEW_GUIDE = {
    title: '⚠️ Buka di Safari untuk install',
    steps: [
        { num: '1', text: 'Tekan tombol ⋯ atau ⋮ di pojok kanan' },
        { num: '2', text: 'Pilih "Open in Safari" atau "Buka di Browser"' },
        { num: '3', text: 'Di Safari, ikuti panduan install ke Home Screen' },
    ],
};

// ============================================================
// Component
// ============================================================

const InstallPromptBanner = () => {
    const [deferredPrompt, setDeferredPrompt] = useState(null);
    const [showBanner, setShowBanner] = useState(false);
    const [isInstalled, setIsInstalled] = useState(false);
    const [showGuide, setShowGuide] = useState(false);
    const [isFallback, setIsFallback] = useState(false);
    const [guide, setGuide] = useState(null);
    const [canNativeInstall, setCanNativeInstall] = useState(false);
    const fallbackTimerRef = useRef(null);
    const appIconUrl = `${import.meta.env.BASE_URL}icon-192x192.png`;

    useEffect(() => {
        // Check if already installed (standalone mode)
        const isStandalone =
            window.matchMedia('(display-mode: standalone)').matches ||
            window.navigator.standalone === true;

        if (isStandalone) {
            setIsInstalled(true);
            return;
        }

        // Check dismiss timer (6 hours)
        const dismissedAt = localStorage.getItem('pwa-banner-dismissed');
        if (dismissedAt) {
            const dismissedTime = parseInt(dismissedAt, 10);
            const sixHours = 6 * 60 * 60 * 1000;
            if (Date.now() - dismissedTime < sixHours) {
                return;
            }
        }

        const isIOS = detectIsIOS();
        const isWebView = detectIsWebView();
        const iosBrowser = detectIOSBrowser();

        // --- iOS Handling ---
        if (isIOS) {
            let selectedGuide;

            if (isWebView) {
                // Dibuka dari WhatsApp/Instagram/Facebook
                selectedGuide = WEBVIEW_GUIDE;
            } else if (iosBrowser) {
                // Dibuka dari Chrome/Firefox/Edge iOS → arahkan ke Safari
                selectedGuide = getIOSNonSafariGuide(iosBrowser);
            } else {
                // Safari → panduan install normal
                selectedGuide = SAFARI_GUIDE;
            }

            setGuide(selectedGuide);
            setIsFallback(true);
            const timer = setTimeout(() => setShowBanner(true), 2000);
            return () => clearTimeout(timer);
        }

        // --- Android WebView Handling ---
        if (isWebView) {
            setGuide({
                title: '⚠️ Buka di Browser untuk install',
                steps: [
                    { num: '1', text: 'Tekan tombol ⋯ atau ⋮ di pojok kanan atas' },
                    { num: '2', text: 'Pilih "Open in Browser" atau "Buka di Browser"' },
                    { num: '3', text: 'Di browser, tap tombol "Install" yang muncul' },
                ],
            });
            setIsFallback(true);
            const timer = setTimeout(() => setShowBanner(true), 2000);
            return () => clearTimeout(timer);
        }

        // --- Android/Desktop Browser Handling ---
        const browser = detectBrowser();

        const handler = (e) => {
            e.preventDefault();
            setDeferredPrompt(e);
            setCanNativeInstall(true);
            setShowBanner(true);
            setIsFallback(false);
            if (fallbackTimerRef.current) {
                clearTimeout(fallbackTimerRef.current);
                fallbackTimerRef.current = null;
            }
        };

        window.addEventListener('beforeinstallprompt', handler);

        // Fallback: if beforeinstallprompt doesn't fire within 3 seconds
        fallbackTimerRef.current = setTimeout(() => {
            setGuide(getAndroidGuide(browser));
            setIsFallback(true);
            setShowBanner(true);
        }, 3000);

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
        if (isFallback || !canNativeInstall) {
            setShowGuide(true);
            return;
        }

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
                                src={appIconUrl}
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

                        {/* Manual Guide */}
                        {showGuide && guide && (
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
                            {canNativeInstall && !isFallback
                                ? '📲 Install Sekarang'
                                : showGuide
                                    ? 'Mengerti! 👍'
                                    : 'Cara Install →'}
                        </button>

                        {showGuide ? (
                            <button
                                onClick={handleDismiss}
                                className="mt-2 w-full py-2 text-sm text-gray-400"
                            >
                                Tutup
                            </button>
                        ) : (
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
