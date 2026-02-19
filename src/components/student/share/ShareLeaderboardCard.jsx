import React, { forwardRef } from 'react';
import { formatToTitleCase } from '../../../utils/textUtils';

/**
 * ShareLeaderboardCard — Hidden card rendered off-screen, captured as image.
 * Size: 1080×1920 (9:16 ratio for WA Status / IG Story)
 * Design: Green + Gold theme matching E-Lail app branding
 */
const ShareLeaderboardCard = forwardRef(({
    currentUser,
    top3 = [],
    scope = 'class',
    periodLabel = '',
    totalStudents = 0
}, ref) => {
    const formatName = (name) => formatToTitleCase(name) || 'Siswa';

    // Rank medal config — green & gold theme
    const getRankConfig = (rank) => {
        if (rank === 1) return { bg: '#facc15', glow: 'rgba(250,204,21,0.5)' };
        if (rank === 2) return { bg: '#94a3b8', glow: 'rgba(148,163,184,0.4)' };
        if (rank === 3) return { bg: '#fb923c', glow: 'rgba(251,146,60,0.4)' };
        return { bg: '#16a34a', glow: 'rgba(22,163,74,0.3)' };
    };

    const userRank = getRankConfig(currentUser?.rank);
    const isOnPodium = currentUser?.rank <= 3;

    const getMotivation = (rank) => {
        if (rank === 1) return '🏆 Juara 1! Masya Allah!';
        if (rank === 2) return '🌟 Peringkat 2! Luar biasa!';
        if (rank === 3) return '💪 Peringkat 3! Keren banget!';
        if (rank <= 5) return '🔥 Hampir masuk podium!';
        if (rank <= 10) return '✨ Terus semangat!';
        return '🤲 Istiqomah adalah kunci!';
    };

    // Avatar renderer helper
    const renderAvatar = (person, size, borderColor = 'rgba(255,255,255,0.4)', fontSize = '40px') => (
        <div style={{
            width: size, height: size,
            borderRadius: '50%',
            border: `5px solid ${borderColor}`,
            overflow: 'hidden',
            flexShrink: 0,
        }}>
            {person?.avatar ? (
                <img src={person.avatar} alt="" style={{
                    width: '100%', height: '100%',
                    objectFit: 'cover', objectPosition: 'center 30%',
                }} crossOrigin="anonymous" />
            ) : (
                <div style={{
                    width: '100%', height: '100%',
                    background: 'linear-gradient(135deg, #16a34a, #22c55e)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    color: 'white', fontSize, fontWeight: 800,
                }}>
                    {person?.initials || person?.name?.substring(0, 2).toUpperCase() || '?'}
                </div>
            )}
        </div>
    );

    return (
        <div
            ref={ref}
            style={{
                width: '1080px',
                height: '1920px',
                position: 'fixed',
                left: '-9999px',
                top: 0,
                zIndex: -1,
                fontFamily: "'Poppins', 'Nunito', 'Segoe UI', system-ui, sans-serif",
                overflow: 'hidden',
                color: 'white'
            }}
        >
            <div style={{
                width: '100%', height: '100%',
                background: 'linear-gradient(180deg, #052e16 0%, #064e3b 30%, #065f46 60%, #022c22 100%)',
                padding: '80px 70px 100px',
                display: 'flex', flexDirection: 'column',
                position: 'relative',
            }}>
                {/* Background decorative elements */}
                <div style={{ position: 'absolute', top: '-100px', right: '-100px', width: '600px', height: '600px', background: 'radial-gradient(circle, rgba(34,197,94,0.15) 0%, transparent 70%)', borderRadius: '50%', filter: 'blur(60px)' }} />
                <div style={{ position: 'absolute', bottom: '10%', left: '-150px', width: '500px', height: '500px', background: 'radial-gradient(circle, rgba(16,185,129,0.15) 0%, transparent 60%)', borderRadius: '50%', filter: 'blur(50px)' }} />
                <div style={{ position: 'absolute', top: '40%', right: '-100px', width: '400px', height: '400px', background: 'radial-gradient(circle, rgba(251,191,36,0.08) 0%, transparent 70%)', borderRadius: '50%', filter: 'blur(40px)' }} />

                {/* Subtle floating particles */}
                {[
                    { top: '8%', left: '8%', s: 1 }, { top: '15%', right: '10%', s: 0.8 },
                    { top: '45%', left: '5%', s: 0.9 }, { top: '65%', right: '8%', s: 1.1 },
                    { top: '85%', left: '15%', s: 0.7 },
                ].map((p, i) => (
                    <div key={i} style={{
                        position: 'absolute', top: p.top, left: p.left, right: p.right,
                        opacity: 0.2, color: '#fcd34d', fontSize: `${30 * p.s}px`,
                        pointerEvents: 'none', filter: 'blur(1px)'
                    }}>✦</div>
                ))}

                {/* ===== HEADER ===== */}
                <div style={{
                    display: 'flex', alignItems: 'center', gap: '32px',
                    marginBottom: '50px', position: 'relative', zIndex: 10,
                }}>
                    <img src="/logosekolah.webp" alt="Logo" crossOrigin="anonymous" style={{
                        width: '120px', height: '120px', borderRadius: '50%',
                        border: '5px solid rgba(255,255,255,0.2)',
                        boxShadow: '0 8px 32px rgba(0,0,0,0.3)',
                        objectFit: 'contain', background: 'white',
                    }} />
                    <div>
                        <div style={{ fontSize: '42px', fontWeight: 800, color: 'white', lineHeight: 1.1 }}>
                            SD Plus 3 Al-Muhajirin
                        </div>
                        <div style={{ fontSize: '24px', fontWeight: 500, color: 'rgba(255,255,255,0.7)', marginTop: '8px' }}>
                            Purwakarta — Jawa Barat
                        </div>
                    </div>
                </div>

                {/* ===== TITLE BADGE ===== */}
                <div style={{ textAlign: 'center', marginBottom: '20px', position: 'relative', zIndex: 10 }}>
                    <div style={{
                        display: 'inline-flex', alignItems: 'center', gap: '12px',
                        background: 'linear-gradient(90deg, rgba(234,179,8,0.2), rgba(249,115,22,0.2))',
                        border: '2px solid rgba(250,204,21,0.3)',
                        borderRadius: '100px',
                        padding: '16px 50px',
                        boxShadow: '0 10px 40px rgba(234,179,8,0.15)',
                    }}>
                        <span style={{ fontSize: '28px' }}>🏆</span>
                        <span style={{
                            fontSize: '28px', fontWeight: 800, color: '#fcd34d',
                            textTransform: 'uppercase', letterSpacing: '4px',
                        }}>Panggung Juara</span>
                    </div>
                </div>
                <div style={{
                    textAlign: 'center', marginBottom: '50px',
                    fontSize: '26px', fontWeight: 600, color: 'rgba(255,255,255,0.6)',
                    position: 'relative', zIndex: 10, letterSpacing: '1px'
                }}>
                    {scope === 'class' ? 'Peringkat Kelas' : 'Peringkat Sekolah'} • {periodLabel}
                </div>

                {/* ===== MAIN USER CARD ===== */}
                <div style={{
                    background: 'rgba(255, 255, 255, 0.08)',
                    backdropFilter: 'blur(24px)',
                    border: '2px solid rgba(255,255,255,0.15)',
                    borderRadius: '48px', padding: '70px 50px 60px',
                    marginBottom: '50px', position: 'relative', zIndex: 10,
                    boxShadow: '0 24px 60px rgba(0,0,0,0.2)',
                }}>
                    {/* Glow behind avatar */}
                    <div style={{
                        position: 'absolute', top: '30px', left: '50%', transform: 'translateX(-50%)',
                        width: '320px', height: '320px',
                        background: `radial-gradient(circle, ${userRank.glow} 0%, transparent 70%)`,
                        borderRadius: '50%', filter: 'blur(60px)', opacity: 0.6,
                    }} />

                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', position: 'relative', zIndex: 5, gap: '10px' }}>

                        {/* Avatar Container with Rank Badge floating */}
                        <div style={{ position: 'relative', marginBottom: '20px' }}>
                            {isOnPodium && (
                                <div style={{
                                    position: 'absolute', top: '-60px', left: '50%', transform: 'translateX(-50%)',
                                    fontSize: '68px', filter: 'drop-shadow(0 4px 12px rgba(250,204,21,0.5))', zIndex: 2
                                }}>👑</div>
                            )}

                            {renderAvatar(currentUser, '200px', userRank.bg, '72px')}

                            {/* Rank badge overlapping bottom of avatar */}
                            <div style={{
                                position: 'absolute', bottom: '-26px', left: '50%', transform: 'translateX(-50%)',
                                background: `linear-gradient(135deg, ${userRank.bg}, ${isOnPodium ? '#f59e0b' : '#15803d'})`,
                                borderRadius: '50px',
                                boxShadow: '0 8px 20px rgba(0,0,0,0.3)',
                                border: '4px solid #102e20', // Dark border to match "cutout" effect
                                padding: '8px 36px',
                                minWidth: '150px',
                                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px'
                            }}>
                                <span style={{ fontSize: '24px', fontWeight: 700, color: 'rgba(255,255,255,0.9)' }}>#</span>
                                <span style={{
                                    fontSize: '38px', fontWeight: 900, color: 'white', lineHeight: 1
                                }}>
                                    {currentUser?.rank || '-'}
                                </span>
                            </div>
                        </div>

                        {/* Spacer for the overlapping badge */}
                        <div style={{ height: '32px' }} />

                        {/* Name */}
                        <div style={{
                            fontSize: '52px', fontWeight: 800, color: 'white',
                            textAlign: 'center', marginTop: '10px',
                            textShadow: '0 4px 16px rgba(0,0,0,0.2)',
                            lineHeight: 1.2
                        }}>
                            {formatName(currentUser?.name)}
                        </div>

                        {/* Class */}
                        {currentUser?.class && (
                            <div style={{
                                fontSize: '26px', fontWeight: 600, color: 'rgba(255,255,255,0.7)',
                                background: 'rgba(255,255,255,0.1)', padding: '8px 28px', borderRadius: '30px',
                                marginTop: '8px'
                            }}>
                                Kelas {currentUser.class}
                            </div>
                        )}

                        <div style={{
                            display: 'flex', alignItems: 'center', gap: '24px', marginTop: '24px',
                            background: 'linear-gradient(90deg, rgba(234,179,8,0.1), rgba(234,179,8,0.05))',
                            border: '1px solid rgba(234,179,8,0.3)',
                            borderRadius: '32px', padding: '20px 50px'
                        }}>
                            <div style={{ fontSize: '48px', color: '#fbbf24' }}>⭐</div>
                            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
                                <span style={{ fontSize: '56px', fontWeight: 900, color: '#fbbf24', lineHeight: 1 }}>
                                    {currentUser?.points?.toLocaleString() || 0}
                                </span>
                                <span style={{ fontSize: '18px', fontWeight: 700, color: 'rgba(255,255,255,0.6)', textTransform: 'uppercase', letterSpacing: '2px' }}>
                                    Total Poin
                                </span>
                            </div>
                        </div>

                        {/* Motivation */}
                        <div style={{
                            marginTop: '28px', fontSize: '28px', fontWeight: 600,
                            color: 'rgba(255,255,255,0.85)', textAlign: 'center', maxWidth: '85%',
                            fontStyle: 'italic'
                        }}>
                            "{getMotivation(currentUser?.rank)}"
                        </div>
                    </div>
                </div>

                {/* ===== TOP 3 PODIUM ===== */}
                {top3.length > 0 && (
                    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', position: 'relative', zIndex: 10 }}>
                        <div style={{
                            textAlign: 'center', marginBottom: '30px',
                            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '16px',
                            opacity: 0.8
                        }}>
                            <div style={{ height: '2px', width: '60px', background: 'rgba(255,255,255,0.3)' }} />
                            <div style={{
                                fontSize: '22px', fontWeight: 700,
                                color: 'white', textTransform: 'uppercase', letterSpacing: '4px',
                            }}>
                                Top 3 {scope === 'class' ? 'Kelas' : 'Sekolah'}
                            </div>
                            <div style={{ height: '2px', width: '60px', background: 'rgba(255,255,255,0.3)' }} />
                        </div>

                        <div style={{
                            display: 'flex', justifyContent: 'center', alignItems: 'flex-end',
                            gap: '30px', padding: '0 20px',
                        }}>
                            {/* Podium order: 2nd, 1st, 3rd */}
                            {[1, 0, 2].map((dataIdx) => {
                                const student = top3[dataIdx];
                                if (!student) return null;
                                const rank = dataIdx + 1;
                                const conf = getRankConfig(rank);
                                const isFirst = rank === 1;
                                const avatarSize = isFirst ? '180px' : '140px';

                                return (
                                    <div key={dataIdx} style={{
                                        display: 'flex', flexDirection: 'column', alignItems: 'center',
                                        gap: '12px', width: isFirst ? '260px' : '220px',
                                        position: 'relative',
                                        paddingBottom: isFirst ? '20px' : '0'
                                    }}>
                                        {/* Crown for 1st */}
                                        {isFirst && (
                                            <div style={{ fontSize: '52px', marginBottom: '-16px', zIndex: 2, filter: 'drop-shadow(0 4px 8px rgba(0,0,0,0.2))' }}>👑</div>
                                        )}

                                        <div style={{ position: 'relative' }}>
                                            {renderAvatar(student, avatarSize, conf.bg, isFirst ? '56px' : '44px')}

                                            {/* Rank Badge Small - Centered correctly */}
                                            <div style={{
                                                position: 'absolute', bottom: '-14px', left: '50%', transform: 'translateX(-50%)',
                                                background: conf.bg,
                                                borderRadius: '50%', width: '40px', height: '40px',
                                                border: '3px solid white',
                                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                                boxShadow: '0 4px 10px rgba(0,0,0,0.2)'
                                            }}>
                                                <span style={{ fontWeight: 800, fontSize: '20px', color: 'white' }}>{rank}</span>
                                            </div>
                                        </div>

                                        <div style={{ height: '10px' }} />

                                        {/* Name - full name */}
                                        <div style={{
                                            fontSize: '24px', fontWeight: 700, color: 'white',
                                            textAlign: 'center', lineHeight: 1.3,
                                            width: '100%', overflow: 'hidden', textOverflow: 'ellipsis',
                                            display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical'
                                        }}>
                                            {formatName(student.name)}
                                        </div>

                                        {/* Points */}
                                        <div style={{
                                            fontSize: '20px', fontWeight: 800, color: '#fbbf24',
                                            padding: '4px 16px', background: 'rgba(251,191,36,0.1)', borderRadius: '12px',
                                            border: '1px solid rgba(251,191,36,0.2)'
                                        }}>
                                            {student.points?.toLocaleString()}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                )}

                {/* ===== SPACER ===== */}
                <div style={{ flex: 1 }} />

                {/* ===== FOOTER ===== */}
                <div style={{
                    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                    position: 'relative', zIndex: 10,
                    borderTop: '1px solid rgba(255,255,255,0.15)',
                    paddingTop: '40px', marginTop: '20px'
                }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
                        <div style={{
                            width: '56px', height: '56px', borderRadius: '16px',
                            background: 'linear-gradient(135deg, #16a34a, #22c55e)',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            boxShadow: '0 8px 24px rgba(22,163,74,0.4)', border: '2px solid rgba(255,255,255,0.2)'
                        }}>
                            <span style={{ fontSize: '28px' }}>📖</span>
                        </div>
                        <div>
                            <div style={{
                                fontSize: '32px', fontWeight: 800, color: 'white',
                                letterSpacing: '-0.5px'
                            }}>E-Lail App</div>
                            <div style={{ fontSize: '18px', fontWeight: 500, color: 'rgba(255,255,255,0.5)' }}>
                                Catatan Ibadah Digital
                            </div>
                        </div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                        <div style={{ fontSize: '16px', fontWeight: 600, color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: '1px' }}>Dicetak Pada</div>
                        <div style={{ fontSize: '20px', fontWeight: 600, color: 'white', marginTop: '4px' }}>
                            {new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
});

ShareLeaderboardCard.displayName = 'ShareLeaderboardCard';

export default ShareLeaderboardCard;
