import { useState, useRef } from 'react';
import { motion, useAnimation, useMotionValue, useTransform, animate } from 'framer-motion'; // eslint-disable-line no-unused-vars

const PullToRefresh = ({ onRefresh, children, disabled = false }) => {
    const [isRefreshing, setIsRefreshing] = useState(false);
    const containerRef = useRef(null);

    // Configuration
    const pullThreshold = 120;
    const maxPull = 200;

    // Motion values
    const y = useMotionValue(0);

    // Create transforms at top level to avoid conditional hook calls
    const rotate = useTransform(y, [0, pullThreshold * 1.5], [0, 360]);
    const scale = useTransform(y, [0, pullThreshold], [0, 1]);
    const opacity = useTransform(y, [0, pullThreshold * 0.5], [0, 1]);
    const pathLength = useTransform(y, [0, pullThreshold], [0, 0.75]);
    const arrowOpacity = useTransform(y, [pullThreshold * 0.8, pullThreshold], [0, 1]);

    const controls = useAnimation();

    // Haptics helper
    const triggerHaptic = () => {
        try {
            if (navigator.vibrate) navigator.vibrate(10);
        } catch (e) {
            // Browser blocked vibration or not supported
        }
    };

    // Helper: Check if target and any of its ancestors up to containerRef are scrolled down
    const isAtTop = (target) => {
        let current = target;
        while (current && current !== containerRef.current) {
            if (current.scrollTop > 0) return false;
            // Additional check for body or other main scroll areas
            if (window.getComputedStyle(current).overflowY === 'auto' || window.getComputedStyle(current).overflowY === 'scroll') {
                if (current.scrollTop > 0) return false;
            }
            current = current.parentElement;
        }

        // Also check containerRef itself
        if (containerRef.current && containerRef.current.scrollTop > 0) return false;

        return true;
    };

    const handleTouchStart = (e) => {
        if (disabled || isRefreshing) return;
        if (!isAtTop(e.target)) return;

        const touch = e.touches[0];
        containerRef.current.startY = touch.pageY;
        containerRef.current.startX = touch.pageX;
        containerRef.current.isPulling = true;
        containerRef.current.isDirectionLocked = false;
    };

    const handleTouchMove = (e) => {
        if (disabled || isRefreshing || !containerRef.current.isPulling) return;

        const touch = e.touches[0];
        const currentY = touch.pageY;
        const currentX = touch.pageX;
        const startY = containerRef.current.startY;
        const startX = containerRef.current.startX;

        // If we haven't set startY yet (e.g. started scrolling then reached top)
        if (typeof startY === 'undefined' || typeof startX === 'undefined') {
            if (isAtTop(e.target)) {
                containerRef.current.startY = currentY;
                containerRef.current.startX = currentX;
            }
            return;
        }

        const deltaY = currentY - startY;
        const deltaX = currentX - startX;

        // Direction locking: Wait for a small movement before determining intent
        if (!containerRef.current.isDirectionLocked) {
            if (Math.hypot(deltaX, deltaY) > 5) {
                if (Math.abs(deltaX) > Math.abs(deltaY)) {
                    // Horizontal swipe dominates, cancel pull-to-refresh
                    containerRef.current.isPulling = false;
                    return;
                } else {
                    // Vertical swipe dominates, lock direction
                    containerRef.current.isDirectionLocked = true;
                }
            } else {
                return; // Haven't moved enough
            }
        }

        // Only handle downward pulls when at top
        if (deltaY > 0 && isAtTop(e.target)) {
            // Rubber band logic: Logarithmic resistance
            // Formula: y = limit * log(1 + x/limit) * damping
            const dampedDistance = Math.min(
                maxPull * (1 - Math.exp(-deltaY / (maxPull * 2))), // Exponential decay for resistance
                maxPull
            );

            y.set(dampedDistance);

            // Trigger haptic once when crossing threshold
            if (dampedDistance >= pullThreshold && !containerRef.current.hapticTriggered) {
                triggerHaptic();
                containerRef.current.hapticTriggered = true;
            } else if (dampedDistance < pullThreshold) {
                containerRef.current.hapticTriggered = false;
            }

            if (e.cancelable) e.preventDefault();
        } else {
            // Reset if scrolling back up
            containerRef.current.isPulling = false;
            containerRef.current.startY = undefined;
            containerRef.current.startX = undefined;
            containerRef.current.isDirectionLocked = false;
        }
    };

    const handleTouchEnd = async () => {
        if (disabled || isRefreshing || !containerRef.current?.isPulling) return;

        containerRef.current.isPulling = false;
        containerRef.current.startY = undefined;
        containerRef.current.startX = undefined;
        containerRef.current.isDirectionLocked = false;
        containerRef.current.hapticTriggered = false;

        const currentY = y.get();

        if (currentY >= pullThreshold) {
            setIsRefreshing(true);

            // Snap to threshold for refreshing state
            animate(y, pullThreshold, { type: "spring", stiffness: 300, damping: 30 });

            try {
                // Ensure the spinner spins cleanly before finishing
                const refreshPromise = onRefresh();
                // Minimum show time for better UX (prevent flicker)
                await Promise.all([
                    refreshPromise,
                    new Promise(resolve => setTimeout(resolve, 800))
                ]);
            } catch (error) {
                console.error('Refresh failed:', error);
            } finally {
                // Determine completion...
                setIsRefreshing(false);
                // Animate away
                controls.start({ opacity: 0, transition: { duration: 0.2 } });
                animate(y, 0, {
                    type: "spring",
                    stiffness: 300,
                    damping: 30,
                    onComplete: () => {
                        controls.set({ opacity: 1 }); // Reset for next time
                    }
                });
            }
        } else {
            // Snap back to 0
            animate(y, 0, { type: "spring", stiffness: 300, damping: 30 });
        }
    };

    return (
        <div
            ref={containerRef}
            className="relative h-full overflow-y-auto scrollbar-hide overscroll-y-contain"
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
        >
            {/* Native-like Pull Indicator */}
            <motion.div
                className="absolute top-0 inset-x-0 flex justify-center pointer-events-none z-50"
                style={{ y }}
            >
                {/* 
                   We position the spinner absolutely above the content.
                   But to act like native, it should "stick" at a certain point or follow the pull?
                   Native usually has the spinner follow the finger, then stay at threshold.
                   Here `y` moves the container of the spinner.
                   We need to offset it upwards so it starts hidden.
                */}
                <motion.div
                    className="relative -top-12"
                    style={{ scale, opacity }}
                >
                    <div className="bg-white rounded-full p-2.5 shadow-[0_2px_8px_rgba(0,0,0,0.12)] border border-slate-100/50 flex items-center justify-center">
                        {isRefreshing ? (
                            <motion.svg
                                className="w-6 h-6 text-blue-600"
                                viewBox="0 0 24 24"
                                animate={{ rotate: 360 }}
                                transition={{ duration: 0.7, repeat: Infinity, ease: "linear" }}
                            >
                                <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" fill="none" strokeDasharray="40 20" strokeLinecap="round" />
                            </motion.svg>
                        ) : (
                            <motion.svg
                                className="w-6 h-6 text-blue-600"
                                viewBox="0 0 24 24"
                                style={{ rotate }}
                            >
                                {/* Background circle (optional) */}
                                <circle cx="12" cy="12" r="10" stroke="#E2E8F0" strokeWidth="3" fill="none" />
                                {/* Progress circle */}
                                <motion.circle
                                    cx="12" cy="12" r="10"
                                    stroke="currentColor"
                                    strokeWidth="3"
                                    fill="none"
                                    strokeLinecap="round"
                                    strokeDashoffset="0"
                                    style={{ pathLength }}
                                />
                                {/* Arrow (optional, appears near end) */}
                                <motion.path
                                    d="M12 7v10M16 13l-4 4-4-4"
                                    stroke="currentColor"
                                    strokeWidth="3"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    style={{ opacity: arrowOpacity }}
                                />
                            </motion.svg>
                        )}
                    </div>
                </motion.div>

            </motion.div>

            {/* Content Container - Overlay Style (Content stays static) */}
            <div
                className="h-full touch-pan-y"
            >
                {children}
            </div>
        </div>
    );
};

export default PullToRefresh;
