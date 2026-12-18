import Chart, { type ChartConfiguration, type ChartType } from 'chart.js/auto';
import { useEffect, useRef } from 'react';

interface ChartCanvasProps<T extends ChartType> {
    config: ChartConfiguration<T>;
    className?: string;
}

export default function ChartCanvas<T extends ChartType>({ config, className = 'h-[260px] w-full' }: ChartCanvasProps<T>) {
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const chartRef = useRef<Chart<T> | null>(null);

    useEffect(() => {
        if (!canvasRef.current) return;

        if (chartRef.current) {
            chartRef.current.destroy();
        }

        chartRef.current = new Chart(canvasRef.current, config);

        return () => {
            chartRef.current?.destroy();
            chartRef.current = null;
        };
    }, [config]);

    return (
        <div className={`relative ${className}`}>
            <canvas ref={canvasRef} />
        </div>
    );
}
