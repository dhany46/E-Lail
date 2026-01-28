import React, { useState, useEffect, useRef } from 'react';

const ModernTimePicker = ({ value, onChange }) => {
    const hourRef = useRef(null);
    const minuteRef = useRef(null);

    const [h, m] = (value || '12:00').split(':');

    useEffect(() => {
        const scrollToValue = (val, container) => {
            if (!container) return;
            const target = Array.from(container.children).find(el => el.textContent.trim() === val);
            if (target) {
                container.scrollTop = target.offsetTop - (container.clientHeight / 2) + (target.clientHeight / 2);
            }
        };

        const timer = setTimeout(() => {
            scrollToValue(h, hourRef.current);
            scrollToValue(m, minuteRef.current);
        }, 100);

        return () => clearTimeout(timer);
    }, [h, m]);

    const handleSelect = (type, val) => {
        let newH = h;
        let newM = m;
        if (type === 'hour') newH = val;
        if (type === 'minute') newM = val;
        onChange(`${newH}:${newM}`);
    };

    const hours = Array.from({ length: 24 }, (_, i) => i.toString().padStart(2, '0'));
    const minutes = Array.from({ length: 60 }, (_, i) => i.toString().padStart(2, '0'));

    return (
        <div className="bg-slate-50/50 rounded-2xl p-3 border border-slate-100">
            <div className="flex items-center justify-center gap-6 h-28 relative">
                {/* Selection Highlight */}
                <div className="absolute top-1/2 left-0 right-0 h-9 -mt-4.5 bg-white shadow-sm rounded-xl border border-slate-200/50 pointer-events-none" />

                {/* Hours */}
                <div ref={hourRef} className="w-14 h-full overflow-y-auto scrollbar-hide snap-y snap-mandatory relative z-10">
                    <div className="h-9.5" />
                    {hours.map(item => (
                        <div
                            key={item}
                            onClick={() => handleSelect('hour', item)}
                            className={`h-9 flex items-center justify-center snap-center cursor-pointer transition-all duration-200 ${item === h ? 'text-xl font-bold text-blue-600' : 'text-base text-slate-400 font-medium'}`}
                        >
                            {item}
                        </div>
                    ))}
                    <div className="h-9.5" />
                </div>

                <div className="text-xl font-bold text-slate-300 pointer-events-none">:</div>

                {/* Minutes */}
                <div ref={minuteRef} className="w-14 h-full overflow-y-auto scrollbar-hide snap-y snap-mandatory relative z-10">
                    <div className="h-9.5" />
                    {minutes.map(item => (
                        <div
                            key={item}
                            onClick={() => handleSelect('minute', item)}
                            className={`h-9 flex items-center justify-center snap-center cursor-pointer transition-all duration-200 ${item === m ? 'text-xl font-bold text-blue-600' : 'text-base text-slate-400 font-medium'}`}
                        >
                            {item}
                        </div>
                    ))}
                    <div className="h-9.5" />
                </div>
            </div>
        </div>
    );
};

export default ModernTimePicker;
