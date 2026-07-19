import { useState, useEffect } from 'react';
import { shouldRenderMobileApp } from './desktopGateRules';

/**
 * DesktopGate — Shows a "please use mobile" page on desktop devices.
 * On mobile viewport (<1024px) or mobile user agent, renders children normally.
 */
function isMobileUserAgent() {
    if (typeof navigator === 'undefined') return false;
    return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
        navigator.userAgent
    );
}

export default function DesktopGate({ children }) {
    const [isMobile, setIsMobile] = useState(() => {
        if (typeof window === 'undefined') return true;
        return shouldRenderMobileApp({
            viewportWidth: window.innerWidth,
            mobileUserAgent: isMobileUserAgent()
        });
    });

    useEffect(() => {
        // If user agent is mobile, always show app regardless of window size
        if (isMobileUserAgent()) {
            setIsMobile(true);
            return;
        }

        const handleResize = () => {
            setIsMobile(shouldRenderMobileApp({
                viewportWidth: window.innerWidth,
                mobileUserAgent: false
            }));
        };

        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    if (isMobile) return children;

    return <DesktopBlockedPage />;
}

/* ─── Full-screen "Use Mobile" page ─── */
function DesktopBlockedPage() {
    return (
        <div style={styles.wrapper}>
            {/* Decorative background circles */}
            <div style={styles.bgCircle1} />
            <div style={styles.bgCircle2} />
            <div style={styles.bgCircle3} />

            <div style={styles.card}>
                {/* Logo */}
                <img
                    src="/logo.webp"
                    alt="JinGa Lail"
                    style={styles.logo}
                />

                {/* Phone icon with pulse ring */}
                <div style={styles.phoneContainer}>
                    <div style={styles.pulseRing} />
                    <div style={styles.phoneIcon}>
                        <svg
                            xmlns="http://www.w3.org/2000/svg"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            style={{ width: 48, height: 48, color: '#1dc956' }}
                        >
                            <rect x="5" y="2" width="14" height="20" rx="2" ry="2" />
                            <line x1="12" y1="18" x2="12" y2="18.01" />
                        </svg>
                    </div>
                </div>

                {/* Title */}
                <h1 style={styles.title}>
                    Buka di HP Kamu 📱
                </h1>

                {/* Subtitle */}
                <p style={styles.subtitle}>
                    Aplikasi ini dirancang khusus untuk perangkat mobile.
                    <br />
                    Versi desktop sedang dalam pengembangan.
                </p>

                {/* Divider */}
                <div style={styles.divider} />

                {/* Hint */}
                <div style={styles.hint}>
                    <span style={styles.hintIcon}>💡</span>
                    <span style={styles.hintText}>
                        Atau tekan <strong>F12</strong> → toggle <strong>device toolbar</strong> untuk preview mode mobile.
                    </span>
                </div>
            </div>

            {/* Footer */}
            <p style={styles.footer}>
                © 2026 JinGa Lail — Dalam Pengembangan 🚧
            </p>

            {/* Inline keyframes for pulse animation */}
            <style>{`
        @keyframes desktopGatePulse {
          0% { transform: scale(1); opacity: 0.5; }
          100% { transform: scale(1.8); opacity: 0; }
        }
        @keyframes desktopGateFloat {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-10px); }
        }
      `}</style>
        </div>
    );
}

/* ─── Styles ─── */
const styles = {
    wrapper: {
        position: 'fixed',
        inset: 0,
        zIndex: 99999,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'linear-gradient(135deg, #f0fdf4 0%, #dcfce7 30%, #f0fdf4 60%, #ecfdf5 100%)',
        fontFamily: "'Lexend', 'Nunito', sans-serif",
        overflow: 'hidden',
        userSelect: 'none',
    },

    /* Decorative bg circles */
    bgCircle1: {
        position: 'absolute',
        top: '-15%',
        right: '-10%',
        width: 500,
        height: 500,
        borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(29,201,86,0.12) 0%, transparent 70%)',
        pointerEvents: 'none',
    },
    bgCircle2: {
        position: 'absolute',
        bottom: '-20%',
        left: '-10%',
        width: 600,
        height: 600,
        borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(16,185,129,0.08) 0%, transparent 70%)',
        pointerEvents: 'none',
    },
    bgCircle3: {
        position: 'absolute',
        top: '40%',
        left: '60%',
        width: 300,
        height: 300,
        borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(29,201,86,0.06) 0%, transparent 70%)',
        pointerEvents: 'none',
    },

    /* Card */
    card: {
        position: 'relative',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        background: 'rgba(255,255,255,0.75)',
        backdropFilter: 'blur(20px)',
        WebkitBackdropFilter: 'blur(20px)',
        borderRadius: 28,
        padding: '48px 56px',
        boxShadow: '0 8px 32px rgba(29,201,86,0.10), 0 1px 3px rgba(0,0,0,0.04)',
        border: '1px solid rgba(29,201,86,0.12)',
        maxWidth: 480,
        textAlign: 'center',
    },

    /* Logo */
    logo: {
        width: 80,
        height: 80,
        borderRadius: 20,
        objectFit: 'cover',
        marginBottom: 24,
        boxShadow: '0 4px 16px rgba(29,201,86,0.15)',
    },

    /* Phone icon area */
    phoneContainer: {
        position: 'relative',
        width: 96,
        height: 96,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 28,
        animation: 'desktopGateFloat 3s ease-in-out infinite',
    },
    pulseRing: {
        position: 'absolute',
        inset: 0,
        borderRadius: '50%',
        border: '2px solid rgba(29,201,86,0.3)',
        animation: 'desktopGatePulse 2s ease-out infinite',
    },
    phoneIcon: {
        width: 72,
        height: 72,
        borderRadius: '50%',
        background: 'rgba(29,201,86,0.08)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
    },

    /* Text */
    title: {
        fontSize: 26,
        fontWeight: 700,
        color: '#0e1b12',
        margin: '0 0 12px',
        letterSpacing: '-0.02em',
        lineHeight: 1.3,
    },
    subtitle: {
        fontSize: 15,
        color: '#509567',
        margin: 0,
        lineHeight: 1.7,
        fontWeight: 400,
    },

    /* Divider */
    divider: {
        width: 48,
        height: 3,
        borderRadius: 4,
        background: 'linear-gradient(90deg, #1dc956, #10b981)',
        margin: '24px 0',
        opacity: 0.5,
    },

    /* Hint */
    hint: {
        display: 'flex',
        alignItems: 'flex-start',
        gap: 8,
        background: 'rgba(29,201,86,0.06)',
        borderRadius: 14,
        padding: '12px 16px',
        maxWidth: 360,
    },
    hintIcon: {
        fontSize: 16,
        flexShrink: 0,
        marginTop: 1,
    },
    hintText: {
        fontSize: 13,
        color: '#3d6b4d',
        textAlign: 'left',
        lineHeight: 1.6,
    },

    /* Footer */
    footer: {
        position: 'absolute',
        bottom: 28,
        fontSize: 13,
        color: '#8bc49e',
        fontWeight: 400,
        letterSpacing: '0.01em',
    },
};
