import React, { useState, useEffect, useMemo } from 'react';
import { MandiData, LocationInfo, User } from '../types';
import { MandiPricesIcon, LocationIcon } from './Icons';
import { getAllMandiByState, getGlobalMandiByCrop } from '../services/geminiService';
import { useTranslation } from '../contexts/LanguageContext';

export const MandiPricesModal: React.FC<{
    onClose: () => void;
    locationInfo?: LocationInfo | null;
    user?: User;
}> = ({ onClose, locationInfo, user }) => {
    const { t } = useTranslation();
    const userState = locationInfo?.state || '';
    const userDistrict = locationInfo?.city || '';

    const [activeMode, setActiveMode] = useState<'district' | 'mandi' | 'crop' | 'search'>('district');

    const [mandiData, setMandiData] = useState<MandiData[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const [allStates, setAllStates] = useState<string[]>([]);
    const [selectedState, setSelectedState] = useState(userState);
    const [expandedDistrict, setExpandedDistrict] = useState<string | null>(null);
    const [expandedMandi, setExpandedMandi] = useState<string | null>(null);
    const [selectedCrop, setSelectedCrop] = useState<string>('');
    const [searchQuery, setSearchQuery] = useState<string>('');
    const [sortByPrice, setSortByPrice] = useState<'none' | 'low' | 'high'>('none');

    useEffect(() => {
        const fetchValidStates = async () => {
             try {
                 const url = `https://api.data.gov.in/resource/9ef84268-d588-465a-a308-a864a43d0070?api-key=579b464db66ec23bdd0000011e82fe2764174e9974ab894ef4bdeee8&format=json&limit=5000`;
                 const response = await fetch(url);
                 const data = await response.json();
                 if (data && data.records) {
                     const uniqueStates = Array.from(new Set(data.records.map((r: any) => r.state)));
                     setAllStates(uniqueStates as string[]);
                     if (userState && uniqueStates.includes(userState)) {
                         setSelectedState(userState);
                     } else if (uniqueStates.length > 0) {
                         setSelectedState(uniqueStates[0] as string);
                     }
                 }
             } catch (e) {
                 console.error("Failed to fetch universal states", e);
             }
        };
        fetchValidStates();
    }, [userState]);

    useEffect(() => {
        if (activeMode === 'search') return;
        if (!selectedState) return;

        const fetchData = async () => {
            setIsLoading(true);
            setError(null);
            try {
                const data = await getAllMandiByState(selectedState);
                if (!data || data.length === 0) {
                    setError(t('errors.mandiFetchFailed') || 'No fresh data available for this region.');
                    setMandiData([]);
                } else {
                    setMandiData(data);
                }
            } catch (err) {
                setError(t('errors.mandiFetchFailed') || 'Network error fetching data.');
                setMandiData([]);
            } finally {
                setIsLoading(false);
            }
        };
        fetchData();
    }, [selectedState, activeMode]);

    useEffect(() => {
        if (activeMode !== 'search' || !searchQuery.trim()) return;

        const fetchGlobalData = async () => {
            setIsLoading(true);
            setError(null);
            try {
                const data = await getGlobalMandiByCrop(searchQuery);
                if (!data || data.length === 0) {
                    setError('No price data found for this crop right now. Try again tomorrow as mandi data updates daily.');
                    setMandiData([]);
                } else {
                    setMandiData(data);
                }
            } catch (err) {
                setError('Network error fetching global crop data.');
                setMandiData([]);
            } finally {
                setIsLoading(false);
            }
        };

        const debounce = setTimeout(fetchGlobalData, 1000);
        return () => clearTimeout(debounce);
    }, [activeMode, searchQuery]);

    useEffect(() => {
        if (activeMode === 'crop' && selectedCrop) {
            const hasData = mandiData.some(m => m.commodity.toLowerCase() === selectedCrop.toLowerCase());
            if (!hasData) {
                setSearchQuery(selectedCrop);
                setActiveMode('search');
            }
        }
    }, [selectedCrop, activeMode, mandiData]);

    const getProximityScore = (state: string, district: string) => {
        if (district.toLowerCase() === userDistrict.toLowerCase() && state.toLowerCase() === userState.toLowerCase()) return 0;
        if (state.toLowerCase() === userState.toLowerCase()) return 1;
        return 2;
    };

    const sortedMandis = useMemo(() => {
        return [...mandiData].sort((a, b) => {
            const scoreA = getProximityScore(a.state, a.district);
            const scoreB = getProximityScore(b.state, b.district);
            if (scoreA !== scoreB) return scoreA - scoreB;
            if (a.district !== b.district) return a.district.localeCompare(b.district);
            
            if (sortByPrice !== 'none') {
                const pA = parseFloat(a.modal_price) || 0;
                const pB = parseFloat(b.modal_price) || 0;
                if (pA !== pB) return sortByPrice === 'high' ? pB - pA : pA - pB;
            }
            return a.market.localeCompare(b.market);
        });
    }, [mandiData, userState, userDistrict, sortByPrice]);

    const renderPriceCard = (item: MandiData) => (
        <div key={`${item.market}-${item.commodity}`} className="bg-white p-3 rounded-xl border border-gray-100 shadow-sm mb-2">
            <div className="flex justify-between items-center mb-1">
                <div>
                     <span className="font-bold text-gray-800 text-sm">{item.commodity}</span>
                     {item.variety && <span className="ml-2 text-[10px] text-gray-500 bg-gray-100 px-1 py-0.5 rounded">{item.variety}</span>}
                </div>
                <div className="text-[10px] text-gray-400 font-semibold">{item.arrival_date || 'Today'}</div>
            </div>
            <div className="grid grid-cols-3 gap-2 mt-2">
                <div className="text-center rounded-lg bg-red-50 p-1.5 border border-red-100">
                    <p className="text-[9px] text-red-600 font-bold uppercase">Min</p>
                    <p className="text-xs font-black text-gray-800">₹{item.min_price}</p>
                    <p className="text-[8px] text-gray-400">/ quintal</p>
                </div>
                <div className="text-center rounded-lg bg-green-50 p-1.5 border border-green-200 shadow-sm relative -top-1">
                    <p className="text-[10px] text-green-700 font-bold uppercase">Modal</p>
                    <p className="text-sm font-black text-green-700">₹{item.modal_price}</p>
                    <p className="text-[8px] text-green-600">/ quintal</p>
                </div>
                <div className="text-center rounded-lg bg-blue-50 p-1.5 border border-blue-100">
                    <p className="text-[9px] text-blue-600 font-bold uppercase">Max</p>
                    <p className="text-xs font-black text-gray-800">₹{item.max_price}</p>
                    <p className="text-[8px] text-gray-400">/ quintal</p>
                </div>
            </div>
        </div>
    );

    const renderMode1 = () => {
        const districtsMap = new Map<string, MandiData[]>();
        sortedMandis.forEach(m => {
            if (!districtsMap.has(m.district)) districtsMap.set(m.district, []);
            districtsMap.get(m.district)!.push(m);
        });
        const validDistricts = Array.from(districtsMap.keys());

        return (
            <div className="space-y-4">
                <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
                    <label className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2 block">Select State</label>
                    <select value={selectedState} onChange={e => { setSelectedState(e.target.value); setExpandedDistrict(null); }} className="w-full p-3 bg-gray-50 border-2 border-transparent focus:border-green-500 rounded-lg outline-none font-semibold text-gray-700">
                        {allStates.map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                </div>
                
                {validDistricts.length === 0 && !isLoading && !error && (
                    <div className="text-center py-10 text-gray-400 text-sm font-bold">No district data found for {selectedState}.</div>
                )}
                
                {validDistricts.map(district => {
                    const dMandis = districtsMap.get(district)!;
                    const mandiNames = Array.from(new Set(dMandis.map(m => m.market)));
                    
                    return (
                    <div key={district} className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden mb-3">
                        <button onClick={() => setExpandedDistrict(expandedDistrict === district ? null : district)} className="w-full text-left p-4 flex justify-between items-center hover:bg-gray-50 transition-colors">
                            <div>
                                <h3 className="font-bold text-gray-800">{district}</h3>
                                <p className="text-xs text-green-600 font-semibold">{mandiNames.length} {mandiNames.length === 1 ? 'mandi' : 'mandis'}</p>
                            </div>
                            <span className="text-gray-400 font-bold">{expandedDistrict === district ? '−' : '+'}</span>
                        </button>
                        
                        {expandedDistrict === district && (
                            <div className="p-4 pt-0 bg-gray-50 border-t border-gray-100">
                                {mandiNames.map(mandiName => {
                                    const marketData = dMandis.filter(m => m.market === mandiName);
                                    return (
                                        <div key={mandiName} className="mt-3">
                                            <h4 className="font-bold text-gray-700 text-sm mb-2">{mandiName}</h4>
                                            {marketData.map(item => renderPriceCard(item))}
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </div>
                )})}
            </div>
        );
    };

    const renderMode2 = () => {
        const uniqueMandisMap = new Map<string, MandiData[]>();
        sortedMandis.forEach(m => {
            const key = `${m.market}|${m.district}`;
            if (!uniqueMandisMap.has(key)) uniqueMandisMap.set(key, []);
            uniqueMandisMap.get(key)!.push(m);
        });

        const mandiKeys = Array.from(uniqueMandisMap.keys());

        if (mandiKeys.length === 0 && !isLoading && !error) {
            return <div className="text-center py-10 text-gray-400 text-sm font-bold">No active mandis found in your state.</div>;
        }

        return (
            <div className="space-y-3">
                {mandiKeys.map(key => {
                    const [market, district] = key.split('|');
                    const mData = uniqueMandisMap.get(key)!;
                    
                    return (
                    <div key={key} className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                        <button onClick={() => setExpandedMandi(expandedMandi === key ? null : key)} className="w-full text-left p-4 flex justify-between items-center hover:bg-gray-50 transition-colors">
                            <div>
                                <h3 className="font-bold text-gray-800 text-md">{market}</h3>
                                <div className="text-xs flex items-center gap-2 mt-1">
                                    <span className="text-gray-500 font-medium">{district}</span>
                                    <span className="w-1 h-1 bg-gray-300 rounded-full"></span>
                                    <span className="text-green-600 font-bold">{mData.length} crops</span>
                                </div>
                            </div>
                            <span className="text-gray-400 font-bold">{expandedMandi === key ? '−' : '+'}</span>
                        </button>

                        {expandedMandi === key && (
                            <div className="px-4 pb-4 pt-2 bg-gray-50 border-t border-gray-100">
                                {mData.map(item => renderPriceCard(item))}
                            </div>
                        )}
                    </div>
                )})}
            </div>
        );
    };

    const renderMode3 = () => {
        const currentCrops = Array.from(new Set(mandiData.map(m => m.commodity))).sort();
        
        let displayData = [];
        if (selectedCrop) {
            displayData = sortedMandis.filter(m => m.commodity.toLowerCase() === selectedCrop.toLowerCase());
        } else if (currentCrops.length > 0) {
            // Auto select first crop if none selected
            setSelectedCrop(currentCrops[0]);
        }

        return (
            <div className="space-y-4">
                <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
                    <label className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2 block">Select Crop in {selectedState}</label>
                    <select value={selectedCrop} onChange={e => setSelectedCrop(e.target.value)} className="w-full p-3 bg-gray-50 border-2 border-transparent focus:border-green-500 rounded-lg outline-none font-semibold text-gray-700">
                        {currentCrops.length === 0 && <option value="">No crops available</option>}
                        {currentCrops.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                </div>

                {!selectedCrop && !isLoading && !error && currentCrops.length === 0 && (
                    <div className="text-center py-10 text-gray-400 text-sm font-bold">No crop data found for this state.</div>
                )}
                
                {displayData.map(item => (
                    <div key={`${item.market}-${item.district}`} className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 mb-3">
                        <div className="flex justify-between items-start mb-3">
                             <div>
                                 <h3 className="font-bold text-gray-800 text-md">{item.market}</h3>
                                 <p className="text-xs text-gray-500 font-medium">{item.district}</p>
                             </div>
                             <div className="text-[10px] text-gray-400 bg-gray-50 px-2 py-1 rounded font-bold border border-gray-100">
                                 {item.arrival_date || 'Today'}
                             </div>
                        </div>
                        {renderPriceCard(item)}
                    </div>
                ))}
            </div>
        );
    };

    const renderMode4 = () => {
        return (
            <div className="space-y-4">
                <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 sticky top-0 z-10">
                    <label className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2 block">Global Crop Search</label>
                    <input 
                        type="text" 
                        value={searchQuery}
                        onChange={e => setSearchQuery(e.target.value)}
                        placeholder="Search for any crop across India"
                        className="w-full p-3 bg-gray-50 border-2 border-transparent focus:border-green-500 rounded-lg outline-none font-semibold text-gray-700" 
                    />
                </div>

                {isLoading && (
                    <div className="text-center py-10 text-gray-400 text-sm font-bold animate-pulse">Searching nationwide data...</div>
                )}

                {!isLoading && searchQuery && sortedMandis.length === 0 && !error && (
                    <div className="text-center py-10 text-gray-400 text-sm font-bold">No national data found for "{searchQuery}".</div>
                )}

                {!isLoading && sortedMandis.map((item, idx) => (
                    <div key={`${item.market}-${item.district}-${item.state}-${idx}`} className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 mb-3">
                        <div className="flex justify-between items-start mb-3">
                             <div>
                                 <h3 className="font-bold text-gray-800 text-md">{item.market}</h3>
                                 <div className="flex items-center gap-1.5 mt-1">
                                    <span className="text-xs text-gray-500 font-medium">{item.district}</span>
                                    <span className="text-[10px] text-gray-300">•</span>
                                    <span className="text-xs text-green-600 font-bold">{item.state}</span>
                                 </div>
                             </div>
                        </div>
                        {renderPriceCard(item)}
                    </div>
                ))}
            </div>
        );
    };

    const tabs = [
        { id: 'district', label: 'Browse by District' },
        { id: 'mandi', label: 'Browse by Mandi' },
        { id: 'crop', label: 'Browse by Crop' },
        { id: 'search', label: 'Search Any Crop' }
    ];

    return (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-end md:items-center justify-center p-0 md:p-4 fade-in">
            <div className="bg-white w-full max-w-2xl shadow-2xl flex flex-col md:rounded-2xl rounded-t-3xl transition-all duration-300 overflow-hidden h-[90vh] md:max-h-[85vh]">
                
                {/* Header */}
                <div className="flex flex-col bg-green-50 shrink-0 border-b">
                    <div className="flex items-center justify-between p-4 pb-2">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-green-200 rounded-full flex items-center justify-center text-green-700">
                                <MandiPricesIcon className="w-6 h-6" />
                            </div>
                            <div>
                                <h2 className="font-extrabold text-lg text-gray-800 leading-tight">Mandi Prices</h2>
                                <p className="text-[10px] text-green-700 font-semibold flex items-center gap-1">
                                    <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></span>
                                    Powered by Data.gov.in
                                </p>
                            </div>
                        </div>
                        <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-full bg-gray-200 hover:bg-gray-300 text-gray-600 font-bold transition-colors">
                            &times;
                        </button>
                    </div>

                    {/* Geolocation Chip */}
                    {(userState || userDistrict) && (
                        <div className="px-4 pb-3 flex items-center">
                            <div className="inline-flex items-center gap-1.5 bg-green-100 border border-green-200 text-green-800 px-3 py-1.5 rounded-full shadow-sm">
                                <LocationIcon className="w-3.5 h-3.5 opacity-80" />
                                <span className="text-[10px] font-bold uppercase tracking-wider">{userDistrict}{userDistrict && userState ? ', ' : ''}{userState}</span>
                                <span className="ml-1 text-[9px] bg-green-200 text-green-900 px-1.5 rounded font-black">NEAREST FIRST</span>
                            </div>
                        </div>
                    )}

                    {/* Tabs */}
                    <div className="flex overflow-x-auto hide-scrollbar px-2 pb-0 bg-white shadow-inner pt-2">
                        {tabs.map(tab => (
                            <button 
                                key={tab.id}
                                onClick={() => setActiveMode(tab.id as any)}
                                className={`whitespace-nowrap px-4 py-3 text-sm font-bold border-b-[3px] transition-colors ${activeMode === tab.id ? 'border-green-600 text-green-700' : 'border-transparent text-gray-400 hover:text-gray-600'}`}
                            >
                                {tab.label}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Sub-toolbar (Sorting) */}
                {mandiData.length > 0 && activeMode !== 'district' && (
                    <div className="px-4 py-3 bg-gray-50 flex justify-end border-b shrink-0 gap-2 items-center">
                        <span className="text-[10px] font-bold text-gray-400">SORT:</span>
                        <select 
                            value={sortByPrice} 
                            onChange={(e) => setSortByPrice(e.target.value as any)}
                            className="text-xs bg-white border border-gray-200 rounded px-2 py-1 outline-none font-semibold text-gray-600"
                        >
                            <option value="none">Proximity Only</option>
                            <option value="high">Price: High to Low</option>
                            <option value="low">Price: Low to High</option>
                        </select>
                    </div>
                )}

                {/* Content Area */}
                <div className="flex-1 overflow-y-auto p-4 bg-gray-50 relative">
                    {/* Error */}
                    {error && (
                        <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-center mb-4 text-red-700 text-sm font-semibold flex flex-col items-center gap-2">
                            <span>{error}</span>
                            <button onClick={onClose} className="px-3 py-1 bg-white border border-red-200 rounded text-xs hover:bg-red-100 transition">Close</button>
                        </div>
                    )}
                    
                    {/* Loading Indicator */}
                    {isLoading && mandiData.length === 0 && !error && (
                        <div className="absolute inset-0 flex flex-col items-center justify-center p-8 text-center text-gray-500 bg-gray-50 z-10">
                            <div className="w-10 h-10 border-4 border-green-200 border-t-green-600 rounded-full animate-spin mb-3"></div>
                            <p className="font-bold text-gray-600">Fetching live market data...</p>
                        </div>
                    )}

                    {!isLoading && activeMode === 'district' && renderMode1()}
                    {!isLoading && activeMode === 'mandi' && renderMode2()}
                    {!isLoading && activeMode === 'crop' && renderMode3()}
                    {activeMode === 'search' && renderMode4()}
                </div>
            </div>
            <style>{`
                .fade-in { animation: fadeIn 0.2s ease-out; }
                @keyframes fadeIn { from { opacity: 0; backdrop-filter: blur(0); } to { opacity: 1; backdrop-filter: blur(4px); } }
                ::-webkit-scrollbar { width: 6px; height: 6px; }
                ::-webkit-scrollbar-track { background: transparent; }
                ::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 10px; }
                ::-webkit-scrollbar-thumb:hover { background: #94a3b8; }
                .hide-scrollbar::-webkit-scrollbar { display: none; }
                .hide-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
            `}</style>
        </div>
    );
};