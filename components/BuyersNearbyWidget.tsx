import React, { useState, useEffect } from 'react';
import { UsersIcon, LocationIcon, ShieldCheckIcon, BookmarkIcon } from './Icons';
import { fetchBuyersNearby } from '../services/dashboardService';
import { BuyerProfile } from '../types';

export const BuyersNearbyWidget: React.FC = () => {
    const [buyers, setBuyers] = useState<BuyerProfile[]>([]);
    const [loading, setLoading] = useState(true);
    const [sortBy, setSortBy] = useState<'Nearest' | 'Highest Demand' | 'Recently Active'>('Nearest');

    useEffect(() => {
        const loadData = async () => {
            setLoading(true);
            try {
                const data = await fetchBuyersNearby(sortBy);
                setBuyers(data);
            } catch (error) {
                console.error("Failed to fetch buyers:", error);
            } finally {
                setLoading(false);
            }
        };
        loadData();
    }, [sortBy]);

    const getCategoryColor = (category: string) => {
        switch (category) {
            case 'Retailer': return 'bg-blue-100 text-blue-700 border-blue-200';
            case 'Wholesaler': return 'bg-purple-100 text-purple-700 border-purple-200';
            case 'Exporter': return 'bg-amber-100 text-amber-700 border-amber-200';
            default: return 'bg-gray-100 text-gray-700 border-gray-200';
        }
    };

    return (
        <div className="px-4 mb-10">
            <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-bold text-gray-800 flex items-center">
                    <UsersIcon className="w-5 h-5 text-indigo-600 mr-2 drop-shadow-sm" />
                    Buyers Nearby
                </h2>
                <div className="flex bg-gray-100 rounded-xl p-1">
                    {(['Nearest', 'Highest Demand', 'Recently Active'] as const).map(sort => (
                        <button
                            key={sort}
                            onClick={() => setSortBy(sort)}
                            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${sortBy === sort ? 'bg-white text-indigo-700 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
                        >
                            {sort.split(' ')[0]}
                        </button>
                    ))}
                </div>
            </div>

            {loading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {[1, 2, 3].map(i => (
                        <div key={i} className="h-[140px] bg-gray-100 rounded-3xl animate-pulse"></div>
                    ))}
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {buyers.map((buyer) => (
                        <div key={buyer.id} className="bg-white rounded-3xl shadow-sm border border-slate-100 p-4 transition-all hover:shadow-md hover:border-slate-200 group">
                            <div className="flex items-start gap-4">
                                {buyer.image ? (
                                    <img src={buyer.image} alt={buyer.name} className="w-16 h-16 rounded-2xl object-cover shadow-sm bg-gray-50 border border-gray-100" />
                                ) : (
                                    <div className="w-16 h-16 rounded-2xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-400 font-bold text-xl shadow-sm">
                                        {buyer.name.substring(0, 1)}
                                    </div>
                                )}

                                <div className="flex-1">
                                    <div className="flex justify-between items-start">
                                        <div className="flex items-center gap-1.5">
                                            <h3 className="font-bold text-gray-800 text-[15px]">{buyer.name}</h3>
                                            {buyer.isVerified && <ShieldCheckIcon className="w-4 h-4 text-green-500" />}
                                        </div>
                                        <div className="flex items-center gap-1 text-xs font-black text-amber-500 bg-amber-50 px-2 py-0.5 rounded-lg">
                                            <span>★</span> {buyer.rating}
                                        </div>
                                    </div>

                                    <div className="flex flex-wrap gap-2 mt-2">
                                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${getCategoryColor(buyer.category)}`}>
                                            {buyer.category}
                                        </span>
                                        <span className="flex items-center gap-1 text-[10px] font-bold text-slate-500 bg-slate-50 border border-slate-200 px-2 py-0.5 rounded-full">
                                            <LocationIcon className="w-3 h-3 text-slate-400" />
                                            {buyer.distance} km away
                                        </span>
                                    </div>

                                    <div className="mt-3 flex items-center justify-between">
                                        <div className="flex items-center gap-1.5 flex-wrap">
                                            <span className="text-[10px] text-gray-400 font-semibold uppercase">Needs:</span>
                                            {buyer.needs.map(need => (
                                                <span key={need} className="text-[11px] font-semibold text-gray-700 bg-gray-100 px-2 py-0.5 rounded-md">
                                                    {need}
                                                </span>
                                            ))}
                                        </div>
                                        <button className="text-[11px] font-bold text-white bg-indigo-600 hover:bg-indigo-700 px-4 py-1.5 rounded-xl shadow-sm transition-colors shadow-indigo-200">
                                            Contact
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {!loading && buyers.length === 0 && (
                <div className="py-8 text-center bg-gray-50 rounded-3xl border border-dashed border-gray-200">
                    <p className="text-gray-500 font-medium text-sm">No buyers found matching this criteria.</p>
                </div>
            )}
        </div>
    );
};
