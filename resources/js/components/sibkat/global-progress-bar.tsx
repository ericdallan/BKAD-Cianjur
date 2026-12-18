import { router } from '@inertiajs/react';
import { Loader2 } from 'lucide-react';
import { useEffect, useState } from 'react';

export default function GlobalProgressBar() {
    const [active, setActive] = useState(false);
    const [progress, setProgress] = useState(0);
    const [showPill, setShowPill] = useState(false);

    useEffect(() => {
        let pillTimer: ReturnType<typeof setTimeout> | null = null;
        let trickleTimer: ReturnType<typeof setInterval> | null = null;

        const clearTimers = () => {
            if (pillTimer) clearTimeout(pillTimer);
            if (trickleTimer) clearInterval(trickleTimer);
            pillTimer = null;
            trickleTimer = null;
        };

        const removeStart = router.on('start', () => {
            clearTimers();
            setActive(true);
            setProgress(20);
            setShowPill(false);

            pillTimer = setTimeout(() => setShowPill(true), 220);
            trickleTimer = setInterval(() => {
                setProgress((prev) => (prev < 88 ? prev + Math.max(2, (90 - prev) * 0.12) : prev));
            }, 180);
        });

        const removeProgress = router.on('progress', (event) => {
            const pct = event.detail.progress?.percentage;
            if (typeof pct === 'number') {
                setProgress(Math.max(20, Math.min(95, pct)));
            }
        });

        const removeFinish = router.on('finish', () => {
            clearTimers();
            setProgress(100);
            setShowPill(false);
            setTimeout(() => {
                setActive(false);
                setProgress(0);
            }, 200);
        });

        return () => {
            clearTimers();
            removeStart();
            removeProgress();
            removeFinish();
        };
    }, []);

    if (!active) return null;

    return (
        <>
            <div className="pointer-events-none fixed top-0 right-0 left-0 z-[99999] h-[3.5px] bg-black/10">
                <div
                    className="h-full bg-gradient-to-r from-[#c8930a] via-[#f5cc66] to-[#2d9e5f] transition-all duration-150 ease-out"
                    style={{ width: `${progress}%` }}
                />
            </div>

            {showPill && (
                <div className="pointer-events-none fixed top-16 right-5 z-[99998] inline-flex items-center gap-2 rounded-full border border-[#1a6b3c]/25 bg-white/95 px-3.5 py-1.5 text-xs font-medium text-[#1a6b3c] shadow-md backdrop-blur-xs">
                    <Loader2 className="h-3.5 w-3.5 animate-spin text-[#c8930a]" />
                    <span>Memuat halaman...</span>
                </div>
            )}
        </>
    );
}
