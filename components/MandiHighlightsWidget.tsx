import React, { useState, useEffect } from 'react';
import { MandiPricesIcon, UpArrowIcon } from './Icons';
import { fetchLiveMandiPrices } from '../services/dashboardService';
import { MandiPriceData } from '../types';
import { PriceTrendModal } from './PriceTrendModal';

export const MandiHighlightsWidget: React.FC<{ title?: string, onTabChange?: (tab: 'home' | 'market' | 'sell' | 'learn' | 'profile') => void }> = ({ title = "Live Mandi Prices", onTabChange }) => {
    const [prices, setPrices] = useState<MandiPriceData[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedCrop, setSelectedCrop] = useState<MandiPriceData | null>(null);
    const [regionFilter, setRegionFilter] = useState('All India');
    const [typeFilter, setTypeFilter] = useState('All');

    useEffect(() => {
        const loadData = async () => {
            setLoading(true);
            try {
                const data = await fetchLiveMandiPrices(regionFilter, typeFilter);
                setPrices(data);
            } catch (error) {
                console.error("Failed to fetch mandi prices:", error);
            } finally {
                setLoading(false);
            }
        };
        loadData();
    }, [regionFilter, typeFilter]);

    // Simple SVG Sparkline Generator
    const generateSparkline = (data: number[], color: string, id: string) => {
        if (!data || data.length === 0) return null;
        const min = Math.min(...data);
        const max = Math.max(...data);
        const range = max - min || 1; // avoid division by zero

        const width = 80;
        const height = 30;
        const pts = data.map((val, i) => {
            const x = (i / (data.length - 1)) * width;
            const y = height - ((val - min) / range) * height;
            return `${x},${y}`;
        }).join(' ');

        return (
            <svg width={width} height={height} className="overflow-visible">
                <defs>
                    <linearGradient id={`grad-${id}`} x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor={color} stopOpacity="0.2" />
                        <stop offset="100%" stopColor={color} stopOpacity="0" />
                    </linearGradient>
                </defs>
                <polyline
                    fill="none"
                    stroke={color}
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    points={pts}
                />
            </svg>
        );
    };

    return (
        <div id="demo-step-6" className="px-4 mb-8">
            <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-bold text-gray-800 flex items-center">
                    <MandiPricesIcon className="w-6 h-6 text-amber-500 mr-2 drop-shadow-sm" />
                    {title}
                </h2>
                <div className="flex gap-2">
                    <select
                        value={regionFilter}
                        onChange={(e) => setRegionFilter(e.target.value)}
                        className="bg-gray-50 border border-gray-200 text-xs font-bold text-gray-700 rounded-lg px-2 py-1.5 outline-none focus:ring-2 focus:ring-amber-500"
                    >
                        <option value="All India">All India</option>
                        <option value="State-wise">State-wsie</option>
                    </select>
                    <select
                        value={typeFilter}
                        onChange={(e) => setTypeFilter(e.target.value)}
                        className="bg-gray-50 border border-gray-200 text-xs font-bold text-gray-700 rounded-lg px-2 py-1.5 outline-none focus:ring-2 focus:ring-amber-500"
                    >
                        <option value="All">All Crops</option>
                        <option value="Vegetables">Vegetables</option>
                        <option value="Grains">Grains</option>
                        <option value="Fruits">Fruits</option>
                        <option value="Commercial">Commercial</option>
                    </select>
                </div>
            </div>

            {loading ? (
                <div className="flex overflow-x-auto gap-4 pb-4 scrollbar-hide">
                    {[1, 2, 3].map(i => (
                        <div key={i} className="min-w-[220px] h-[100px] bg-gray-100 rounded-3xl animate-pulse flex-shrink-0"></div>
                    ))}
                </div>
            ) : (
                <div className="flex overflow-x-auto gap-4 pb-4 scrollbar-hide -mx-4 px-4">
                    {prices.length > 0 ? prices.map((item) => (
                        <div
                            key={item.id}
                            onClick={() => setSelectedCrop(item)}
                            className="bg-gradient-to-br from-white to-amber-50/30 p-4 rounded-[1.5rem] shadow-sm border border-amber-100/50 min-w-[200px] max-w-[240px] flex-shrink-0 cursor-pointer hover:shadow-md hover:-translate-y-1 transition-all group"
                        >
                            <div className="flex justify-between items-start mb-2">
                                <div className="flex items-center gap-2">
                                    <div className="w-8 h-8 rounded-full bg-amber-100/80 flex items-center justify-center text-amber-600 font-bold text-xs uppercase">
                                        {item.crop.substring(0, 2)}
                                    </div>
                                    <div>
                                        <div className="text-sm font-bold text-gray-800">{item.crop}</div>
                                        <div className="text-[10px] font-semibold text-gray-400 uppercase tracking-widest">{item.region}</div>
                                    </div>
                                </div>
                                <div className={`text-[10px] font-black px-1.5 py-0.5 rounded flex items-center gap-0.5 ${item.change >= 0 ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                                    {item.change >= 0 ? <UpArrowIcon className="w-2.5 h-2.5" /> : <UpArrowIcon className="w-2.5 h-2.5 transform rotate-180" />}
                                    {Math.abs(item.change)}%
                                </div>
                            </div>

                            <div className="flex justify-between items-end mt-4">
                                <div>
                                    <div className="text-2xl font-black text-gray-900 leading-none">₹{item.price}</div>
                                    <div className="text-[10px] font-medium text-gray-500 mt-1">per {item.unit}</div>
                                </div>
                                <div className="h-8 group-hover:drop-shadow-sm transition-all">
                                    {generateSparkline(item.history, item.change >= 0 ? '#16a34a' : '#dc2626', item.id)}
                                </div>
                            </div>
                        </div>
                    )) : (
                        <div className="w-full py-6 text-center text-sm font-bold text-gray-400 bg-gray-50 rounded-2xl border border-dashed border-gray-200">
                            No mandi prices available for the selected filters.
                        </div>
                    )}
                </div>
            )}

            {selectedCrop && (
                <PriceTrendModal
                    crop={selectedCrop.crop}
                    historicalData={selectedCrop.history}
                    currentPrice={selectedCrop.price}
                    unit={selectedCrop.unit}
                    onClose={() => setSelectedCrop(null)}
                />
            )}
        </div>
    );
};
