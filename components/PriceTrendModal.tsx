import React, { useEffect, useRef } from 'react';
import Chart from 'chart.js/auto';

interface PriceTrendModalProps {
    crop: string;
    historicalData: number[];
    currentPrice: number;
    unit: string;
    onClose: () => void;
}

export const PriceTrendModal: React.FC<PriceTrendModalProps> = ({ crop, historicalData, currentPrice, unit, onClose }) => {
    const chartRef = useRef<HTMLCanvasElement>(null);
    const chartInstance = useRef<Chart | null>(null);

    useEffect(() => {
        if (!chartRef.current) return;

        const ctx = chartRef.current.getContext('2d');
        if (!ctx) return;

        if (chartInstance.current) {
            chartInstance.current.destroy();
        }

        const labels = ['6 Days Ago', '5 Days Ago', '4 Days Ago', '3 Days Ago', '2 Days Ago', 'Yesterday', 'Today'];

        chartInstance.current = new Chart(ctx, {
            type: 'line',
            data: {
                labels: labels,
                datasets: [{
                    label: `${crop} Price (₹/${unit})`,
                    data: historicalData,
                    borderColor: '#059669', // Emerald 600
                    backgroundColor: 'rgba(5, 150, 105, 0.1)',
                    borderWidth: 3,
                    tension: 0.4,
                    fill: true,
                    pointBackgroundColor: '#ffffff',
                    pointBorderColor: '#059669',
                    pointBorderWidth: 2,
                    pointRadius: 4,
                    pointHoverRadius: 6,
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { display: false },
                    tooltip: {
                        backgroundColor: '#1f2937',
                        padding: 12,
                        titleFont: { size: 13, family: 'Poppins' },
                        bodyFont: { size: 14, weight: 'bold', family: 'Poppins' },
                        displayColors: false,
                        callbacks: {
                            label: (context) => `₹${context.raw}/${unit}`
                        }
                    }
                },
                scales: {
                    y: {
                        beginAtZero: false,
                        grid: { color: '#f3f4f6' },
                        ticks: { font: { family: 'Poppins', size: 11 }, color: '#6b7280' }
                    },
                    x: {
                        grid: { display: false },
                        ticks: { font: { family: 'Poppins', size: 10 }, color: '#9ca3af', maxRotation: 45, minRotation: 45 }
                    }
                },
                interaction: {
                    intersect: false,
                    mode: 'index',
                },
            }
        });

        return () => {
            if (chartInstance.current) {
                chartInstance.current.destroy();
            }
        };
    }, [historicalData, crop, unit]);

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/60 backdrop-blur-sm animate-fade-in">
            <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl overflow-hidden flex flex-col">
                <div className="p-5 border-b border-gray-100 flex justify-between items-center bg-gradient-to-r from-amber-50 to-amber-100/50">
                    <div>
                        <h2 className="text-xl font-bold text-gray-800">{crop} Price Trends</h2>
                        <p className="text-sm font-medium text-amber-600">Last 7 Days Analysis</p>
                    </div>
                    <button onClick={onClose} className="p-2 bg-white rounded-full text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition-colors shadow-sm">
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                    </button>
                </div>

                <div className="p-5 flex-1 flex flex-col">
                    <div className="mb-4 flex justify-between items-end">
                        <div>
                            <p className="text-xs text-gray-400 font-bold uppercase tracking-wider mb-1">Current Price</p>
                            <p className="text-3xl font-black text-gray-800">₹{currentPrice}<span className="text-sm font-medium text-gray-400">/{unit}</span></p>
                        </div>
                        <div className={`px-3 py-1.5 rounded-xl font-bold text-sm ${historicalData[6] >= historicalData[5] ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'}`}>
                            {historicalData[6] >= historicalData[5] ? '▲' : '▼'} {Math.abs(((historicalData[6] - historicalData[5]) / historicalData[5]) * 100).toFixed(1)}% vs yesterday
                        </div>
                    </div>

                    <div className="bg-gray-50 rounded-2xl p-4 flex-1 min-h-[250px] relative">
                        <canvas ref={chartRef}></canvas>
                    </div>
                </div>

                <div className="p-4 border-t border-gray-100 bg-gray-50/50">
                    <button onClick={onClose} className="w-full py-3 bg-gray-900 text-white rounded-2xl font-bold shadow-md hover:bg-gray-800 active:scale-[0.98] transition-all">
                        Close Analysis
                    </button>
                </div>
            </div>
        </div>
    );
};
