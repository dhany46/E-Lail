import React from 'react';
import { FaBullhorn } from "react-icons/fa";

const RunningText = ({ messages = [], speed = 25 }) => {
    // If no messages, don't render anything
    if (!messages || messages.length === 0) return null;

    return (
        <div className="mx-6 mt-4 mb-2">
            <div className="bg-white/80 backdrop-blur-md rounded-xl border border-blue-100 shadow-sm overflow-hidden flex items-center relative h-10 ring-1 ring-blue-50">

                {/* Fixed Icon Section */}
                <div className="flex items-center justify-center px-3 bg-blue-50 h-full border-r border-blue-100/50 z-20 absolute left-0 shrink-0">
                    <FaBullhorn className="text-blue-500 text-sm animate-pulse" />
                </div>

                {/* Marquee Content */}
                <div className="flex-1 overflow-hidden relative h-full flex items-center">
                    <div className="flex-1 overflow-hidden h-full flex items-center pl-10">
                        <div
                            className="whitespace-nowrap animate-marquee flex items-center"
                            style={{ animationDuration: `${speed || 25}s`, paddingLeft: '100%' }}
                        >
                            {[...messages, ...messages, ...messages, ...messages].map((msg, idx) => (
                                <div key={idx} className="flex items-center">
                                    <span className="text-xs font-semibold text-slate-700">
                                        {msg}
                                    </span>
                                    {/* Clearer Separator: Bold Blue Vertical Line */}
                                    <div className="flex items-center mx-8">
                                        <div className="h-4 w-[2px] bg-blue-500/30 rounded-full"></div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Gradient fade on the right to smooth the exit */}
                <div className="absolute right-0 top-0 bottom-0 w-8 bg-gradient-to-l from-white to-transparent z-10 pointer-events-none"></div>
            </div>
        </div>
    );
};

export default RunningText;
