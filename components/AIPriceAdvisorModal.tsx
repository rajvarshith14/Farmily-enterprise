import React, { useState, useEffect, useRef } from 'react';
import { AIPriceAdvisorIcon } from './Icons';
import { getMandiPrices, getAIPriceActionableInsights } from '../services/geminiService';
import { MandiData, FarmerAIProfile } from '../types';
import Chart from 'chart.js/auto';
import { InlineAIGuidance } from './InlineAIGuidance';
import { useTranslation } from '../contexts/LanguageContext';
import { TutorialOverlay } from './tutorial/TutorialOverlay';

// Simple cache for Mandi Data to satisfy the 5-15 min caching requirement internally
const mandiCache: Record<string, { data: MandiData[], timestamp: number }> = {};

export const AIPriceAdvisorModal: React.FC<{ onClose: () => void; city: string }> = ({ onClose, city }) => {
    const { t } = useTranslation();

    const [userProfile, setUserProfile] = useState<FarmerAIProfile | null>(() => {
        const stored = localStorage.getItem('farmily_ai_profile');
        return stored ? JSON.parse(stored) : null;
    });

    const [crop, setCrop] = useState('Tomato');
    const [quality, setQuality] = useState('Grade A');
    const [lotSize, setLotSize] = useState('10');
    const [unit, setUnit] = useState('qtl');
    const [location, setLocation] = useState(city || 'Pune');
    const [sellDate, setSellDate] = useState('');
    const [focusedInput, setFocusedInput] = useState<string | null>(null);
    const [forceReplayTutorial, setForceReplayTutorial] = useState(false);

    useEffect(() => {
        if (userProfile) {
            if (userProfile.mainCrop) setCrop(userProfile.mainCrop);
        }
    }, [userProfile]);

    const [isMandiLoading, setIsMandiLoading] = useState(false);
    const [mandiData, setMandiData] = useState<MandiData[]>([]);
    const [cacheAgeStr, setCacheAgeStr] = useState<string>('');
    const [mandiError, setMandiError] = useState(false);

    const [isAILoading, setIsAILoading] = useState(false);
    const [aiResult, setAiResult] = useState<any>(null);

    // Instant Rule-based state
    const [localAverage, setLocalAverage] = useState<number>(0);
    const [regionalTop5, setRegionalTop5] = useState<(MandiData & { distance: number })[]>([]);
    const [quickEstimate, setQuickEstimate] = useState<number>(0);

    const [activeTab, setActiveTab] = useState<'summary' | 'compare' | 'simulate'>('summary');
    const [simulationPrice, setSimulationPrice] = useState<number>(3000);

    const sparklineRef = useRef<HTMLCanvasElement>(null);
    const chartInstance = useRef<Chart | null>(null);

    // Hardcode mapping for demo purposes to pass the required params to data.gov API
    const getMapping = (loc: string) => {
        const lower = loc.toLowerCase();
        if (lower.includes('pune')) return { state: 'Maharashtra', district: 'Pune' };
        if (lower.includes('hyderabad')) return { state: 'Telangana', district: 'Hyderabad' };
        return { state: 'Maharashtra', district: 'Pune' }; // fallback
    };

    const fetchMandiData = async () => {
        setIsMandiLoading(true);
        setMandiError(false);
        setAiResult(null);

        const { state, district } = getMapping(location);
        const cacheKey = `${state}_${district}_${crop}`;
        const now = Date.now();

        let dataToUse: MandiData[] = [];

        // Check cache (15 mins = 900000 ms)
        if (mandiCache[cacheKey] && now - mandiCache[cacheKey].timestamp < 900000) {
            dataToUse = mandiCache[cacheKey].data;
            const mins = Math.floor((now - mandiCache[cacheKey].timestamp) / 60000);
            setCacheAgeStr(`${mins} mins ago`);
        } else {
            try {
                // We use data.gov.in standard commodities like 'Tomato', 'Onion'
                const res = await getMandiPrices(state, district, crop);
                if (res && res.data && res.data.length > 0) {
                    dataToUse = res.data;
                    mandiCache[cacheKey] = { data: res.data, timestamp: now };
                    setCacheAgeStr(res.isFallback ? 'AI Synthesis (Live Approx)' : 'Just now');
                } else {
                    setMandiError(true);
                }
            } catch (err) {
                console.error("Mandi API Failed", err);
                // Fallback to stale cache if API is down
                if (mandiCache[cacheKey]) {
                    dataToUse = mandiCache[cacheKey].data;
                    const mins = Math.floor((now - mandiCache[cacheKey].timestamp) / 60000);
                    setCacheAgeStr(`DATA STALE - ${mins} mins ago`);
                    setMandiError(true);
                } else {
                    setMandiError(true);
                }
            }
        }

        if (dataToUse.length > 0) {
            setMandiData(dataToUse);
            calculateInstantMetrics(dataToUse);
            fetchAIInsights(dataToUse);
        } else {
            setMandiData([]);
            setIsMandiLoading(false);
        }
    };

    const calculateInstantMetrics = (data: MandiData[]) => {
        // Find local average
        const validPrices = data.map(d => parseFloat(d.modal_price)).filter(p => !isNaN(p));
        const avg = validPrices.length > 0 ? validPrices.reduce((a, b) => a + b, 0) / validPrices.length : 0;
        setLocalAverage(Math.round(avg));

        // Generate regional top 5 (simulated distances for arbitrage UX)
        const sorted = [...data].sort((a, b) => parseFloat(b.modal_price) - parseFloat(a.modal_price)).slice(0, 5);
        const top5 = sorted.map((item, i) => ({
            ...item,
            distance: Math.floor(Math.random() * 100) + 15 + (i * 10) // Mock distance for UX
        }));
        setRegionalTop5(top5);

        // Quick Rule-of-thumb Estimate (Premium = +10% to avg)
        const est = quality.includes('A') || quality.includes('Premium') ? avg * 1.1 : avg;
        setQuickEstimate(Math.round(est));
        setSimulationPrice(Math.round(est));

        setIsMandiLoading(false);
    };

    const fetchAIInsights = async (data: MandiData[]) => {
        setIsAILoading(true);
        try {
            const contextStr = JSON.stringify(data.slice(0, 10).map(d => ({ market: d.market, min: d.min_price, max: d.max_price, modal: d.modal_price })));
            const result = await getAIPriceActionableInsights(crop, quality, `${lotSize} ${unit}`, location, contextStr);
            setAiResult(result);
        } catch (e) {
            console.error("AI Insight failed", e);
        } finally {
            setIsAILoading(false);
        }
    };

    // Render Sparkline
    useEffect(() => {
        if (aiResult?.trend_sparkline && sparklineRef.current) {
            if (chartInstance.current) chartInstance.current.destroy();
            const ctx = sparklineRef.current.getContext('2d');
            if (ctx) {
                chartInstance.current = new Chart(ctx, {
                    type: 'line',
                    data: {
                        labels: ['D-6', 'D-5', 'D-4', 'D-3', 'D-2', 'Yest', 'Today'],
                        datasets: [{
                            data: aiResult.trend_sparkline,
                            borderColor: '#3b82f6',
                            borderWidth: 3,
                            pointRadius: 0,
                            tension: 0.4
                        }]
                    },
                    options: {
                        responsive: true,
                        maintainAspectRatio: false,
                        plugins: { legend: { display: false }, tooltip: { enabled: false } },
                        scales: { x: { display: false }, y: { display: false } }
                    }
                });
            }
        }
    }, [aiResult]);

    // Initial Load
    useEffect(() => {
        fetchMandiData();
    }, []);

    // Handlers
    const handleReanalyze = () => {
        fetchMandiData();
    };

    const isPriceInBand = (price: number) => {
        if (!aiResult) return false;
        return price >= aiResult.recommended_range.min && price <= aiResult.recommended_range.max;
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-60 z-50 flex items-center justify-center p-4 fade-in">
            <div className="bg-white rounded-2xl w-full max-w-4xl max-h-[95vh] flex flex-col shadow-2xl">
                {/* Header */}
                <header className="px-6 py-4 border-b bg-blue-50/50 rounded-t-2xl flex justify-between items-center sticky top-0 z-10">
                    <div>
                        <h2 className="font-extrabold text-xl flex items-center text-blue-900 tracking-tight">
                            <AIPriceAdvisorIcon className="w-6 h-6 mr-3 text-blue-600" />
                            AI Price Advisor
                        </h2>
                        {aiResult ? (
                            <p className="text-xs text-blue-600 mt-1 font-medium">{crop} ({quality}) — Suggested <span className="font-bold">₹{aiResult.ai_recommended_price}/{unit}</span> (band ₹{aiResult.recommended_range.min}–{aiResult.recommended_range.max}). Confidence {aiResult.confidence_score}%.</p>
                        ) : (
                            <p className="text-xs text-blue-600 mt-1 font-medium">Real-time Mandi Intelligence & Arbitrage</p>
                        )}
                    </div>
                    <div className="flex items-center gap-3">
                        <button onClick={() => setForceReplayTutorial(prev => !prev)} className="text-[10px] underline text-gray-500 hover:text-gray-800">
                            {t('tutorial.showMeAgain')}
                        </button>
                        <button onClick={onClose} className="text-gray-400 hover:text-gray-700 text-3xl font-light">&times;</button>
                    </div>
                </header>

                <div className="flex-1 overflow-y-auto flex flex-col md:flex-row relative">
                    <TutorialOverlay toolId="price-advisor" forceReplay={forceReplayTutorial} />
                    {/* Left Sidebar: Inputs & Status */}
                    <div className="md:w-1/3 bg-gray-50 p-6 border-r border-gray-100 flex flex-col gap-5">
                        <InlineAIGuidance 
                            toolName="AI Price Advisor" 
                            userProfile={userProfile} 
                            validationError={mandiError ? "Could not fetch local market data." : null} 
                            toolResult={aiResult} 
                            inputValues={{ crop, quality, lotSize, unit, location, sellDate }} 
                        />
                        <div className="space-y-4 text-sm font-medium">
                            <div>
                                <label className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-1 block">Crop <span className="text-xs text-blue-600 font-normal normal-case ml-1">(Prefilled from profile)</span></label>
                                <input id="tutorial-price-crop" type="text" value={crop} onFocus={() => setFocusedInput('crop')} onBlur={() => setFocusedInput(null)} onChange={e => setCrop(e.target.value)} className="w-full p-2.5 rounded-xl border border-gray-200 focus:ring-2 focus:ring-blue-500 outline-none" placeholder="e.g. Tomato" />
                                {focusedInput === 'crop' && <p className="text-xs text-amber-600 mt-1 fade-in">{t('tooltips.priceAdvisor.selectCrop')}</p>}
                            </div>
                            <div className="flex gap-2">
                                <div className="flex-1">
                                    <label className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-1 block">Quality</label>
                                    <select value={quality} onFocus={() => setFocusedInput('quality')} onBlur={() => setFocusedInput(null)} onChange={e => setQuality(e.target.value)} className="w-full p-2.5 rounded-xl border border-gray-200 focus:ring-2 focus:ring-blue-500 outline-none">
                                        <option>Grade A</option><option>Grade B</option><option>Grade C</option>
                                    </select>
                                    {focusedInput === 'quality' && <p className="text-xs text-amber-600 mt-1 fade-in">{t('tooltips.priceAdvisor.selectQuality')}</p>}
                                </div>
                                <div className="w-1/3">
                                    <label className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-1 block">Unit</label>
                                    <select value={unit} onChange={e => setUnit(e.target.value)} className="w-full p-2.5 rounded-xl border border-gray-200 focus:ring-2 focus:ring-blue-500 outline-none">
                                        <option>qtl</option><option>kg</option><option>ton</option>
                                    </select>
                                </div>
                            </div>
                            <div>
                                <label className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-1 block">Location / Mandi</label>
                                <input type="text" value={location} onChange={e => setLocation(e.target.value)} className="w-full p-2.5 rounded-xl border border-gray-200 focus:ring-2 focus:ring-blue-500 outline-none" />
                            </div>
                            <div>
                                <label className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-1 block">Desired Sell Date</label>
                                <input type="date" value={sellDate} onChange={e => setSellDate(e.target.value)} className="w-full p-2.5 rounded-xl border border-gray-200 focus:ring-2 focus:ring-blue-500 outline-none" />
                            </div>

                            <button id="tutorial-price-btn" onClick={handleReanalyze} className="w-full bg-blue-600 text-white p-3 rounded-xl font-bold hover:bg-blue-700 transition shadow-sm mt-2">
                                Refresh Intelligence
                            </button>
                        </div>

                        {/* Data Provenance Box */}
                        <div className={`mt-auto p-4 rounded-xl border ${mandiError ? 'bg-red-50 border-red-200' : 'bg-green-50 border-green-200'}`}>
                            <p className={`text-[10px] font-black uppercase tracking-widest ${mandiError ? 'text-red-700' : 'text-green-700'} mb-1`}>
                                Data Provenance
                            </p>
                            <p className="text-xs text-gray-700 font-medium flex justify-between">
                                Source: <span>data.gov.in</span>
                            </p>
                            <p className={`text-xs font-medium flex justify-between ${mandiError ? 'text-red-600 font-bold' : 'text-gray-700'}`}>
                                Cached: <span>{cacheAgeStr || '...'}</span>
                            </p>
                        </div>
                    </div>

                    {/* Right Area: Insights */}
                    <div className="md:w-2/3 p-6 flex flex-col bg-white">
                        {isMandiLoading ? (
                            <div className="flex-1 flex flex-col items-center justify-center">
                                <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mb-4"></div>
                                <p className="text-gray-500 font-medium">Fetching real-time Agmarknet data...</p>
                            </div>
                        ) : regionalTop5.length === 0 ? (
                            <div className="flex-1 flex flex-col items-center justify-center text-center px-8">
                                <div className="bg-red-50 text-red-500 p-4 rounded-full mb-4"><span className="text-3xl">🪫</span></div>
                                <h3 className="font-bold text-gray-800 text-lg mb-2">Mandi Data Unavailable</h3>
                                <p className="text-gray-500 mb-6 text-sm">We couldn't retrieve price data for {crop} in {location}. The government API might be down or no data exists for this pair.</p>
                            </div>
                        ) : (
                            <>
                                {/* Tab Navigation */}
                                <div className="flex border-b border-gray-100 mb-6 font-bold text-sm">
                                    <button onClick={() => setActiveTab('summary')} className={`pb-3 px-4 transition-colors ${activeTab === 'summary' ? 'text-blue-600 border-b-2 border-blue-600' : 'text-gray-400 hover:text-gray-700'}`}>Action Summary</button>
                                    <button onClick={() => setActiveTab('compare')} className={`pb-3 px-4 transition-colors ${activeTab === 'compare' ? 'text-blue-600 border-b-2 border-blue-600' : 'text-gray-400 hover:text-gray-700'}`}>Regional Compare</button>
                                    <button onClick={() => setActiveTab('simulate')} className={`pb-3 px-4 transition-colors ${activeTab === 'simulate' ? 'text-blue-600 border-b-2 border-blue-600' : 'text-gray-400 hover:text-gray-700'}`}>Simulation</button>
                                </div>

                                <div className="flex-1 overflow-y-auto pr-2">
                                    {activeTab === 'summary' && (
                                        <div className="space-y-6 animate-fade-in">
                                            {/* AI Highlight Banner */}
                                            {isAILoading ? (
                                                <div className="bg-blue-50 border border-blue-100 p-5 rounded-2xl flex items-center justify-center">
                                                    <span className="w-4 h-4 rounded-full border-2 border-blue-500 border-t-transparent animate-spin mr-3"></span>
                                                    <p className="text-blue-800 font-semibold text-sm">AI synthesizing optimal listing price & rationale...</p>
                                                </div>
                                            ) : aiResult ? (
                                                <div id="tutorial-price-result" className="bg-gradient-to-r from-blue-600 to-emerald-600 p-6 rounded-2xl shadow-lg text-white">
                                                    <div className="flex justify-between items-start mb-4">
                                                        <div>
                                                            <p className="text-[10px] text-blue-100 font-black uppercase tracking-[0.2em] mb-1">AI Recommendation</p>
                                                            <h3 className="text-3xl font-black">{aiResult.action_recommendation}</h3>
                                                        </div>
                                                        <div className="bg-white/20 backdrop-blur-md px-3 py-1.5 rounded-lg flex items-center text-xs font-bold">
                                                            Arbitrage Score: {aiResult.arbitrage_score}/100
                                                        </div>
                                                    </div>
                                                    <p className="text-sm text-blue-50 font-medium leading-relaxed mb-4">"{aiResult.rationale}"</p>
                                                    <button disabled={mandiError} className="bg-white text-blue-700 font-bold px-5 py-2.5 rounded-xl shadow-sm hover:scale-105 transition-transform disabled:opacity-50 disabled:hover:scale-100 text-sm">
                                                        List at ₹{aiResult.ai_recommended_price}/{unit}
                                                    </button>
                                                </div>
                                            ) : null}

                                            {/* Visual Price Band */}
                                            <div className="bg-white border border-gray-100 p-6 rounded-2xl shadow-sm relative">
                                                <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-6">Market Price Band</h4>

                                                <div className="relative pt-6 pb-2">
                                                    <div className="h-2 bg-gray-100 rounded-full w-full"></div>

                                                    {/* Band Visual */}
                                                    {aiResult ? (
                                                        <div className="absolute top-6 h-2 bg-blue-400 rounded-full opacity-50" style={{ left: '20%', right: '20%' }}></div>
                                                    ) : null}

                                                    {/* Markers */}
                                                    <div className="absolute top-4 w-3 h-5 bg-gray-400 rounded-sm transform -translate-x-1/2" style={{ left: '5%' }}></div>
                                                    <span className="absolute top-10 text-[10px] font-bold text-gray-500 transform -translate-x-1/2" style={{ left: '5%' }}>MIN <br />₹{regionalTop5[regionalTop5.length - 1]?.min_price || 0}</span>

                                                    <div className="absolute top-4 w-3 h-5 bg-emerald-500 rounded-sm transform -translate-x-1/2 shadow-md" style={{ left: '50%' }}></div>
                                                    <span className="absolute top-10 text-[10px] font-black text-emerald-600 transform -translate-x-1/2 text-center" style={{ left: '50%' }}>MODAL AVG<br />₹{localAverage}</span>

                                                    <div className="absolute top-4 w-3 h-5 bg-gray-400 rounded-sm transform -translate-x-1/2" style={{ left: '95%' }}></div>
                                                    <span className="absolute top-10 text-[10px] font-bold text-gray-500 transform -translate-x-1/2 text-center" style={{ left: '95%' }}>MAX <br />₹{regionalTop5[0]?.max_price || 0}</span>

                                                    {/* AI Pick Star */}
                                                    {aiResult && (
                                                        <>
                                                            <div className="absolute top-2 left-3/4 transform -translate-x-1/2 -translate-y-full text-blue-600 text-lg filter drop-shadow">⭐</div>
                                                            <span className="absolute top-12 left-3/4 text-[10px] font-black text-blue-600 transform -translate-x-1/2 whitespace-nowrap">AI SUGGESTS<br />₹{aiResult.ai_recommended_price}</span>
                                                        </>
                                                    )}
                                                </div>
                                            </div>

                                            {/* Secondary Metrics */}
                                            <div className="grid grid-cols-2 gap-4">
                                                <div className="border border-gray-100 p-5 rounded-2xl shadow-sm">
                                                    <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3">30-Day Trend (Approx)</h4>
                                                    <div className="h-16 w-full">
                                                        <canvas ref={sparklineRef}></canvas>
                                                    </div>
                                                </div>
                                                <div className="border flex flex-col justify-center border-gray-100 p-5 rounded-2xl shadow-sm text-center">
                                                    <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Delta vs Local Avg</h4>
                                                    {aiResult ? (
                                                        <div className={`text-2xl font-black ${(aiResult.ai_recommended_price - localAverage) >= 0 ? 'text-emerald-500' : 'text-amber-500'}`}>
                                                            {((aiResult.ai_recommended_price - localAverage) / localAverage * 100).toFixed(1)}%
                                                        </div>
                                                    ) : (
                                                        <p className="text-gray-400 text-sm">Loading AI...</p>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    )}

                                    {activeTab === 'compare' && (
                                        <div className="animate-fade-in">
                                            <h3 className="text-lg font-bold text-gray-800 mb-1">Top 5 Regional Mandis</h3>
                                            <p className="text-sm text-gray-500 mb-4">Based on current Modal Pricing. Transport costs are simulated approximations.</p>

                                            <div className="overflow-hidden rounded-xl border border-gray-200">
                                                <table className="w-full text-left text-sm">
                                                    <thead className="bg-gray-50 text-gray-600 font-bold uppercase text-[10px] tracking-wider border-b border-gray-200">
                                                        <tr>
                                                            <th className="p-4">Mandi</th>
                                                            <th className="p-4">Modal Price</th>
                                                            <th className="p-4">Dist.</th>
                                                            <th className="p-4 bg-blue-50 text-blue-700">Net Take-home Est.</th>
                                                        </tr>
                                                    </thead>
                                                    <tbody className="divide-y divide-gray-100">
                                                        {regionalTop5.map((mandi, i) => {
                                                            const transportCost = mandi.distance * 2; // Simulated: 2 INR per km
                                                            const modal = parseFloat(mandi.modal_price);
                                                            const net = modal - transportCost;
                                                            return (
                                                                <tr key={i} className="hover:bg-gray-50 transition-colors">
                                                                    <td className="p-4 font-bold text-gray-800">{mandi.market}</td>
                                                                    <td className="p-4">₹{modal}/{unit}</td>
                                                                    <td className="p-4 text-gray-500">{mandi.distance} km</td>
                                                                    <td className="p-4 bg-blue-50/50 font-black text-blue-700">₹{net > 0 ? net : 0}</td>
                                                                </tr>
                                                            );
                                                        })}
                                                    </tbody>
                                                </table>
                                            </div>
                                        </div>
                                    )}

                                    {activeTab === 'simulate' && (
                                        <div className="animate-fade-in space-y-6">
                                            <div className="bg-gray-50 p-6 rounded-2xl border border-gray-200">
                                                <h3 className="font-bold text-gray-800 mb-4">Set Sample Listing Price</h3>
                                                <div className="flex items-center gap-4 mb-2">
                                                    <input
                                                        type="range"
                                                        min={localAverage * 0.7}
                                                        max={localAverage * 1.5}
                                                        value={simulationPrice}
                                                        onChange={(e) => setSimulationPrice(Number(e.target.value))}
                                                        className="flex-1 accent-emerald-600"
                                                    />
                                                    <div className="font-black text-xl text-gray-800 w-24 text-right">₹{simulationPrice}</div>
                                                </div>
                                                <div className="flex justify-between text-[10px] font-bold text-gray-400 uppercase">
                                                    <span>₹{Math.round(localAverage * 0.7)}</span>
                                                    <span>Base Avg: ₹{localAverage}</span>
                                                    <span>₹{Math.round(localAverage * 1.5)}</span>
                                                </div>
                                            </div>

                                            <div className="grid grid-cols-2 gap-4">
                                                <div className="p-5 rounded-2xl border border-gray-100 text-center shadow-sm">
                                                    <p className="text-[10px] uppercase font-black tracking-wider text-gray-400 mb-1">Status vs Band</p>
                                                    {isPriceInBand(simulationPrice) ? (
                                                        <span className="inline-block px-3 py-1 bg-green-100 text-green-700 rounded-full text-xs font-bold">Within AI Band</span>
                                                    ) : (
                                                        <span className="inline-block px-3 py-1 bg-amber-100 text-amber-700 rounded-full text-xs font-bold">Outside Optimal Band</span>
                                                    )}
                                                </div>
                                                <div className="p-5 rounded-2xl border border-gray-100 text-center shadow-sm">
                                                    <p className="text-[10px] uppercase font-black tracking-wider text-gray-400 mb-1">Expected Buyer Interest</p>
                                                    {simulationPrice <= localAverage ? (
                                                        <span className="text-lg font-black text-emerald-600">HIGH 🔥</span>
                                                    ) : simulationPrice <= (aiResult?.recommended_range?.max || localAverage * 1.1) ? (
                                                        <span className="text-lg font-black text-blue-600">MEDIUM ⚖️</span>
                                                    ) : (
                                                        <span className="text-lg font-black text-red-500">LOW 🧊</span>
                                                    )}
                                                </div>
                                            </div>

                                            <div className="p-4 bg-yellow-50 rounded-xl border border-yellow-200 text-yellow-800 text-xs font-medium flex items-start">
                                                <span className="text-lg mr-2">💡</span>
                                                <p>Enter your transport cost or commission % to see net take-home (Feature coming soon via backend extension).</p>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </>
                        )}

                        {/* Footer Actions */}
                        <div className="mt-auto pt-4 border-t border-gray-100 flex gap-3">
                            <button disabled className="px-4 py-2 bg-gray-100 text-gray-500 rounded-lg text-sm font-bold opacity-50 cursor-not-allowed">
                                Download Price Report (PDF)
                            </button>
                            <button className="px-4 py-2 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200 rounded-lg text-sm font-bold transition ml-auto">
                                Save Price Alert
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};
