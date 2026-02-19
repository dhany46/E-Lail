import React, { useState, useEffect } from 'react';
import { Coordinates, CalculationMethod, PrayerTimes } from 'adhan';

const PrayerCountdown = () => {
    const [timeLeft, setTimeLeft] = useState('');
    const [nextEvent, setNextEvent] = useState('');
    const [targetTimeState, setTargetTimeState] = useState(null);
    // Default Purwakarta coordinates if geolocation fails or is denied
    const [coords, setCoords] = useState(new Coordinates(-6.5387, 107.4478));

    useEffect(() => {
        const getPosition = () => {
            navigator.geolocation.getCurrentPosition((position) => {
                setCoords(new Coordinates(position.coords.latitude, position.coords.longitude));
            }, (error) => {
                console.log("Using default Purwakarta coordinates");
            });
        };

        if ("geolocation" in navigator) {
            if ("permissions" in navigator) {
                navigator.permissions.query({ name: 'geolocation' }).then((result) => {
                    if (result.state === 'granted' || result.state === 'prompt') {
                        getPosition();
                    } else {
                        console.log("Geolocation permission denied, using default Purwakarta coordinates");
                    }
                }).catch(() => {
                    // Fallback if query fails
                    getPosition();
                });
            } else {
                getPosition();
            }
        }
    }, []);

    useEffect(() => {
        const calculateTimes = () => {
            const date = new Date();
            // Singapore method is commonly used in SE Asia including Indonesia (MUIS)
            const params = CalculationMethod.Singapore();
            const prayerTimes = new PrayerTimes(coords, date, params);

            // Imsak is typically 10 mins before Fajr
            const fajrTime = prayerTimes.fajr;
            const imsakTime = new Date(fajrTime.getTime() - 10 * 60000);
            const maghribTime = prayerTimes.maghrib;

            const now = new Date();
            let targetTime;
            let eventName;

            // Define boundaries for special messages
            const maghribPlusThreeHours = new Date(maghribTime.getTime() + 3 * 60 * 60 * 1000); // roughly until 21:00

            // If now is before today's Imsak (Midnight to Imsak)
            if (now < imsakTime) {
                targetTime = imsakTime;
                eventName = 'Sahur'; // special active Sahur state
            }
            // If now is after today's Imsak but before today's Maghrib (Fasting)
            else if (now >= imsakTime && now < maghribTime) {
                targetTime = maghribTime;
                eventName = 'Berbuka';
            }
            // If now is after Maghrib but before 21:00 (Just broke fast)
            else if (now >= maghribTime && now < maghribPlusThreeHours) {
                const tomorrow = new Date(now.getTime() + 24 * 60 * 60 * 1000);
                const tomorrowPrayerTimes = new PrayerTimes(coords, tomorrow, params);
                const tomorrowFajr = tomorrowPrayerTimes.fajr;
                targetTime = new Date(tomorrowFajr.getTime() - 10 * 60000);
                eventName = 'SelesaiBerbuka';
            }
            // If now is after 21:00 but before Midnight (Waiting for tomorrow's Imsak)
            else {
                const tomorrow = new Date(now.getTime() + 24 * 60 * 60 * 1000);
                const tomorrowPrayerTimes = new PrayerTimes(coords, tomorrow, params);
                const tomorrowFajr = tomorrowPrayerTimes.fajr;
                targetTime = new Date(tomorrowFajr.getTime() - 10 * 60000);
                eventName = 'Imsak'; // Default to Imsak for tomorrow
            }

            setNextEvent(eventName);
            setTargetTimeState(targetTime);
        };

        calculateTimes();
        // Re-calculate times occasionally to handle day switches correctly, 
        // but the main countdown logic runs every second based on targetTimeState
        const interval = setInterval(calculateTimes, 60000);
        return () => clearInterval(interval);
    }, [coords]);

    useEffect(() => {
        if (!targetTimeState) return;

        const updateCountdown = () => {
            const now = new Date();
            const diff = targetTimeState - now;

            if (diff < 0) {
                // Time passed, trigger re-calculation in parent effect or just let it slide until next minute check
                // For smoother UX, maybe simple 00:00:00
                setTimeLeft('00:00:00');
                return;
            }

            const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
            const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
            const seconds = Math.floor((diff % (1000 * 60)) / 1000);

            setTimeLeft(`${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`);
        };

        const timer = setInterval(updateCountdown, 1000);
        updateCountdown();

        return () => clearInterval(timer);
    }, [targetTimeState]);

    if (!timeLeft) return null;

    // Theme configurations - Pure Glassmorphism to blend with parent card
    const theme = {
        container: 'bg-white/5 border-[0.5px] border-white/10 shadow-[0_4px_30px_rgba(0,0,0,0.1)] backdrop-filter',
        orb: 'bg-white/20 border-white/20 shadow-inner',
        icon: 'text-white',
        timerBg: 'bg-white/10 border-white/20 backdrop-blur-xl shadow-sm',
        label: 'text-white',
        subLabel: 'text-white/80',
        halo: 'bg-white/20'
    };

    // Determine UI content based on the event name
    let displayIcon, displayMainText, displaySubText, ariaLabel;

    switch (nextEvent) {
        case 'Sahur':
            displayIcon = '🍽️';
            displayMainText = 'WAKTUNYA SAHUR';
            displaySubText = 'Ayo bangun, isi energi untuk puasa hari ini!';
            ariaLabel = 'sahur';
            break;
        case 'Berbuka':
            displayIcon = '🤐';
            displayMainText = 'SEDANG BERPUASA';
            displaySubText = 'Tahan lapar & hawa nafsumu..';
            ariaLabel = 'puasa';
            break;
        case 'SelesaiBerbuka':
            displayIcon = '✨';
            displayMainText = 'ALHAMDULILLAH';
            displaySubText = 'Selamat berbuka, jangan lupa salat tarawih!';
            ariaLabel = 'buka';
            break;
        case 'Imsak':
        default:
            displayIcon = '🌙';
            displayMainText = 'MENUJU IMSAK';
            displaySubText = 'Istirahat yang cukup ya..';
            ariaLabel = 'malam';
            break;
    }

    return (
        <div className="mt-2.5 pt-2.5 relative">
            {/* Soft glowing line separator instead of a hard border */}
            <div className="absolute top-0 left-5 right-5 h-[1px] bg-gradient-to-r from-transparent via-white/20 to-transparent blur-[0.5px]"></div>

            <div className={`relative overflow-hidden rounded-[16px] px-3 py-2.5 flex items-center justify-between backdrop-blur-3xl transition-all duration-700 ring-1 ring-white/10 ${theme.container}`}>

                {/* Luminous Halo Background */}
                <div className="absolute inset-0 pointer-events-none overflow-hidden rounded-[16px]">
                    <div className={`absolute -left-10 -top-10 w-32 h-32 rounded-full ${theme.halo} blur-[40px] opacity-60`}></div>
                    <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-white/40 to-transparent"></div>
                </div>

                {/* Left Section: Information */}
                <div className="flex items-center gap-2.5 relative z-10">
                    <div className={`w-9 h-9 shrink-0 rounded-[12px] flex items-center justify-center border transition-all duration-500 ${theme.orb}`}>
                        <span className="text-[18px] leading-none drop-shadow-sm pb-0.5" role="img" aria-label={ariaLabel}>
                            {displayIcon}
                        </span>
                    </div>

                    <div className="flex flex-col justify-center">
                        <div className="flex items-center gap-1.5 leading-none mb-[2px]">
                            <span className={`text-[9px] sm:text-[10px] font-bold uppercase tracking-wider ${theme.label}`}>
                                {displayMainText}
                            </span>
                            <span className="text-[9px] opacity-70">🚀</span>
                        </div>
                        <span className={`text-[10px] sm:text-[11px] font-medium tracking-tight leading-tight max-w-[130px] sm:max-w-[150px] opacity-90 line-clamp-2 ${theme.subLabel}`}>
                            {displaySubText}
                        </span>
                    </div>
                </div>

                {/* Right Section: Glass Timer */}
                <div className="relative z-10 shrink-0 flex flex-col items-end justify-center ml-0 sm:ml-2">
                    <div className={`px-2 py-1 sm:px-2.5 sm:py-1.5 rounded-[10px] border shadow-sm flex items-center gap-1 sm:gap-1.5 ${theme.timerBg}`}>
                        <div className={`flex items-center justify-center drop-shadow-sm ${nextEvent === 'Berbuka' ? 'text-amber-300' : 'text-blue-200'}`}>
                            <span className="material-symbols-outlined notranslate text-[16px] sm:text-[18px] leading-none mb-[1px]">
                                schedule
                            </span>
                        </div>
                        <div className="flex flex-col justify-center">
                            <span className={`text-[6.5px] sm:text-[7px] font-bold uppercase tracking-wider mb-[2px] leading-none drop-shadow-sm ${nextEvent === 'Berbuka' ? 'text-amber-300' : 'text-blue-200'}`}>
                                {nextEvent === 'Berbuka' ? 'Menuju Berbuka' : 'Menuju Imsak'}
                            </span>
                            <span className="font-bold text-[12px] sm:text-[13px] text-white tabular-nums leading-none tracking-widest drop-shadow-md pb-[1px]">
                                {timeLeft}
                            </span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default PrayerCountdown;
