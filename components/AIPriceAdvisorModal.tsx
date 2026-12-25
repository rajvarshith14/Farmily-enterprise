import React, { useState, useEffect, useRef } from 'react';
import { AIPriceAdvisorIcon } from './Icons';
import { getMandiPrices, getAIPriceActionableInsights } from '../services/geminiService';
import { MandiData, FarmerAIProfile, User } from '../types';
import Chart from 'chart.js/auto';
import { InlineAIGuidance } from './InlineAIGuidance';
import { useTranslation } from '../contexts/LanguageContext';
import { TutorialOverlay } from './tutorial/TutorialOverlay';

const mandiCache: Record<string, { data: MandiData[], timestamp: number }> = {};

export const AIPriceAdvisorModal: React.FC<{ onClose: () => void; city: string; user?: User }> = ({ onClose, city, user }) => {
    const { t } = useTranslation();

    const [userProfile, setUserProfile] = useState<FarmerAIProfile | null>(() => {
        if (user?.aiProfile) return user.aiProfile;
        const stored = localStorage.getItem('farmily_ai_profile');
        return stored ? JSON.parse(stored) : null;
    });

    const [crop, setCrop] = useState('Tomato');
    const [quality, setQuality] = useState('Grade A');
    const [lotSize, setLotSize] = useState('10');
    const [unit, setUnit] = useState('qtl');
    const [location, setLocation] = useState(city || 'Pune');
    
    // UI states
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [hasAnalyzed, setHasAnalyzed] = useState(false);
    
    const [mandiData, setMandiData] = useState<MandiData[]>([]);
    const [regionalTop5, setRegionalTop5] = useState<(MandiData & { distance: number })[]>([]);
    
    const [aiResult, setAiResult] = useState<any>(null);
    const [errorMsg, setErrorMsg] = useState<string | null>(null);
    const [forceReplayTutorial, setForceReplayTutorial] = useState(false);

    const sparklineRef = useRef<HTMLCanvasElement>(null);
    const chartInstance = useRef<Chart | null>(null);

    useEffect(() => {
        if (userProfile?.mainCrop) setCrop(userProfile.mainCrop);
        if (userProfile?.district) setLocation(userProfile.district);
    }, [userProfile]);

    const getMapping = (loc: string) => {
        const lower = loc.toLowerCase();
        if (lower.includes('pune')) return { state: 'Maharashtra', district: 'Pune' };
        if (lower.includes('hyderabad')) return { state: 'Telangana', district: 'Hyderabad' };
        return { state: 'Maharashtra', district: 'Pune' }; // fallback
    };

    const handleAnalyze = async () => {
        if (!crop.trim() || !location.trim()) {
            setErrorMsg("Please enter both Crop and Location.");
            return;
        }

        setIsAnalyzing(true);
        setErrorMsg(null);
        setHasAnalyzed(true);
        setAiResult(null);

        const { state, district } = getMapping(location);
        const cacheKey = `${state}_${district}_${crop}`;
        const now = Date.now();
        let currentMandiData: MandiData[] = [];

        try {
            if (mandiCache[cacheKey] && now - mandiCache[cacheKey].timestamp < 900000) {
                currentMandiData = mandiCache[cacheKey].data;
            } else {
                const res = await getMandiPrices(state, district, crop);
                if (res?.data?.length > 0) {
                    currentMandiData = res.data;
                    mandiCache[cacheKey] = { data: res.data, timestamp: now };
                }
            }

            // Calculate Top 5 Mandis
            const sorted = [...currentMandiData].sort((a, b) => (parseFloat(b.modal_price) || 0) - (parseFloat(a.modal_price) || 0)).slice(0, 5);
            const top5 = sorted.map((item, i) => ({
                ...item,
                distance: Math.floor(Math.random() * 50) + 10 + (i * 5) // Mock distance
            }));
            
            setMandiData(currentMandiData);
            setRegionalTop5(top5);

            // Fetch AI Insights
            const contextStr = currentMandiData.length > 0 
                ? JSON.stringify(currentMandiData.slice(0, 10).map(d => ({ market: d.market, min: d.min_price, max: d.max_price, modal: d.modal_price })))
                : "No live data available today. Rely on your internal knowledge of typical historic wholesale bounds to estimate.";
            
            const result = await getAIPriceActionableInsights(crop, quality, `${lotSize} ${unit}`, location, contextStr);
            
            if (result && result.ai_recommended_price) {
                setAiResult(result);
            } else {
                throw new Error("AI could not generate a confident price recommendation at this time.");
            }

        } catch (err: any) {
            console.error("Analysis Failed", err);
            setErrorMsg(err.message || "Failed to analyze market data. Please try again.");
            setRegionalTop5([]);
        } finally {
            setIsAnalyzing(false);
        }
    };

    // Render Sparkline safely whenever aiResult changes and ref is available
    useEffect(() => {
        if (!aiResult) return;
        
        // Wait for next tick to ensure canvas is physically painted if we just stopped loading
        const timer = setTimeout(() => {
            if (aiResult?.trend_sparkline && sparklineRef.current) {
                if (chartInstance.current) {
                    chartInstance.current.destroy();
                }
                const ctx = sparklineRef.current.getContext('2d');
                if (ctx) {
                    chartInstance.current = new Chart(ctx, {
                        type: 'line',
                        data: {
                            labels: ['Day 1', 'Day 2', 'Day 3', 'Day 4', 'Day 5', 'Yesterday', 'Today'],
                            datasets: [{
                                data: aiResult.trend_sparkline,
                                borderColor: '#3b82f6',
                                backgroundColor: 'rgba(59, 130, 246, 0.1)',
                                borderWidth: 3,
                                fill: true,
                                tension: 0.4,
                                pointBackgroundColor: '#3b82f6',
                                pointRadius: 4
                            }]
                        },
                        options: {
                            responsive: true,
                            maintainAspectRatio: false,
                            plugins: { legend: { display: false } },
                            scales: {
                                x: { display: false },
                                y: { display: false }
                            }
                        }
                    });
                }
            }
        }, 50);
        
        return () => {
            clearTimeout(timer);
            if (chartInstance.current) {
                chartInstance.current.destroy();
                chartInstance.current = null;
            }
        };
    }, [aiResult]);

    // Cleanup chart on unmount
    useEffect(() => {
        return () => {
            if (chartInstance.current) chartInstance.current.destroy();
        };
    }, []);

    const renderPriceRange = () => {
        if (!aiResult?.recommended_range) return null;
        const min = aiResult.recommended_range.min || 0;
        const max = aiResult.recommended_range.max || 0;
        if (!min || !max) return null;
        
        return (
            <p className="text-sm text-blue-100 font-medium mt-1 mb-2">
                Suggested Band: ₹{min} to ₹{max}
            </p>
        );
    };

    return (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 fade-in">
            <div className="bg-white rounded-2xl w-full max-w-3xl max-h-[90vh] flex flex-col shadow-2xl relative overflow-hidden">
                {/* Header */}
                <header className="px-6 py-4 bg-gradient-to-r from-blue-700 to-blue-800 text-white flex justify-between items-center shrink-0">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
                            <AIPriceAdvisorIcon className="w-6 h-6 text-white" />
                        </div>
                        <div>
                            <h2 className="font-extrabold text-lg tracking-tight">AI Price Advisor</h2>
                            <p className="text-xs text-blue-200 font-medium tracking-wide">Get the smartest selling price for your crop</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-4">
                        <button onClick={() => setForceReplayTutorial(prev => !prev)} className="text-[10px] underline text-blue-200 hover:text-white hidden sm:block">
                            {t('tutorial.showMeAgain')}
                        </button>
                        <button onClick={onClose} className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors text-white font-bold text-xl">&times;</button>
                    </div>
                </header>

                <div className="flex flex-col flex-1 overflow-y-auto bg-gray-50">
                    <TutorialOverlay toolId="price-advisor" forceReplay={forceReplayTutorial} />
                    
                    {/* Control Panel (Stays at top of scroll) */}
                    <div className="bg-white p-5 border-b border-gray-200 shadow-sm z-10 space-y-4">
                        <InlineAIGuidance 
                            toolName="AI Price Advisor" 
                            userProfile={userProfile} 
                            validationError={errorMsg} 
                            toolResult={aiResult} 
                            inputValues={{ crop, quality, location }} 
                        />
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                            <div>
                                <div className="flex justify-between items-center mb-1">
                                    <label className="text-xs font-bold text-gray-500 uppercase tracking-wider block">Crop</label>
                                    {userProfile?.mainCrop === crop && <span className="inline-block bg-green-100 text-green-800 text-[9px] px-1.5 py-0.5 rounded font-bold uppercase tracking-wide">Your Profile</span>}
                                </div>
                                <input 
                                    id="tutorial-price-crop"
                                    type="text" 
                                    value={crop} 
                                    onChange={e => setCrop(e.target.value)} 
                                    className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none font-semibold text-gray-800 mb-2" 
                                    placeholder="e.g. Tomato" 
                                />
                                <div className="flex overflow-x-auto hide-scrollbar gap-2 pb-1">
                                    {['Tomato', 'Onion', 'Potato', 'Cotton', 'Wheat', 'Rice', 'Sugarcane', 'Maize', 'Soybean'].map(c => (
                                        <button 
                                            key={c}
                                            onClick={() => setCrop(c)}
                                            className={`whitespace-nowrap px-3 py-1.5 rounded-lg text-xs font-bold border transition ${crop.toLowerCase() === c.toLowerCase() ? 'bg-blue-100 border-blue-500 text-blue-700 shadow-sm' : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50'}`}
                                        >
                                            {c}
                                        </button>
                                    ))}
                                </div>
                            </div>
                            
                            <div>
                                <label className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-1 block">Quality</label>
                                <select 
                                    value={quality} 
                                    onChange={e => setQuality(e.target.value)} 
                                    className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none font-semibold text-gray-800"
                                >
                                    <option value="Premium">Premium</option>
                                    <option value="Grade A">Grade A</option>
                                    <option value="Grade B">Grade B</option>
                                    <option value="Grade C">Grade C</option>
                                </select>
                            </div>
                            
                            <div>
                                <label className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-1 block">Location</label>
                                <input 
                                    type="text" 
                                    value={location} 
                                    onChange={e => setLocation(e.target.value)} 
                                    className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none font-semibold text-gray-800" 
                                    placeholder="e.g. Pune"
                                />
                                {userProfile?.district === location && <span className="inline-block mt-1 bg-green-100 text-green-800 text-[9px] px-1.5 py-0.5 rounded font-bold uppercase tracking-wide">Your Profile</span>}
                            </div>
                        </div>

                        <button 
                            id="tutorial-price-btn" 
                            onClick={handleAnalyze} 
                            disabled={isAnalyzing}
                            className={`w-full text-white p-3.5 rounded-xl font-bold text-sm shadow-md transition-all flex justify-center items-center gap-2 ${isAnalyzing ? 'bg-blue-400 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700 active:scale-[0.99]'}`}
                        >
                            {isAnalyzing ? (
                                <><div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div> Fetching Market Data & AI Insights...</>
                            ) : (
                                "Analyze Price Now"
                            )}
                        </button>
                    </div>

                    {/* Results Area */}
                    <div className="p-5 flex-1 flex flex-col items-center">
                        {!hasAnalyzed && !errorMsg && (
                            <div className="my-auto text-center max-w-sm">
                                <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4 text-blue-500">
                                    <AIPriceAdvisorIcon className="w-10 h-10" />
                                </div>
                                <h3 className="text-xl font-extrabold text-gray-800 mb-2">Smart Selling Starts Here</h3>
                                <p className="text-sm text-gray-500 font-medium leading-relaxed">Enter your crop details above to instantly get the absolute best selling price based on real-time Mandi data and AI analysis.</p>
                            </div>
                        )}

                        {errorMsg && (
                            <div className="w-full bg-red-50 border border-red-200 rounded-2xl p-6 text-center shadow-sm">
                                <span className="text-3xl mb-3 block">⚠️</span>
                                <h3 className="font-bold text-red-800 text-lg mb-1">Analysis Failed</h3>
                                <p className="text-red-600 text-sm font-medium">{errorMsg}</p>
                            </div>
                        )}

                        {!isAnalyzing && aiResult && !errorMsg && (
                            <div className="w-full space-y-6 animate-fade-in">
                                
                                {/* 1. The Big Recommendation Card */}
                                <div id="tutorial-price-result" className="bg-gradient-to-br from-blue-700 via-blue-800 to-indigo-900 rounded-3xl p-6 shadow-xl text-center relative overflow-hidden">
                                    <div className="absolute top-0 right-0 w-32 h-32 bg-white opacity-5 rounded-full transform translate-x-10 -translate-y-10"></div>
                                    <div className="absolute bottom-0 left-0 w-24 h-24 bg-white opacity-10 rounded-full transform -translate-x-8 translate-y-8"></div>
                                    
                                    <span className="inline-block bg-blue-500/30 text-blue-100 text-[10px] font-black uppercase tracking-[0.2em] px-3 py-1 rounded-full mb-4 border border-blue-400/30">
                                        AI Recommended Listing Price
                                    </span>
                                    
                                    <h1 className="text-5xl sm:text-6xl font-black text-white drop-shadow-md mb-2">
                                        ₹{aiResult.ai_recommended_price}
                                        <span className="text-2xl sm:text-3xl text-blue-200 font-bold ml-1">/{unit}</span>
                                    </h1>
                                    
                                    {renderPriceRange()}
                                    
                                    <div className="mt-5 p-4 bg-white/10 backdrop-blur-md rounded-2xl border border-white/20 text-left">
                                        <div className="flex items-center gap-2 mb-1.5">
                                            <span className="text-yellow-400 text-lg">✨</span>
                                            <span className="font-bold text-white text-sm">Why this price?</span>
                                        </div>
                                        <p className="text-blue-50 text-sm font-medium leading-relaxed">
                                            "{aiResult.rationale || 'Based on recent regional market trends and your quality grade.'}"
                                        </p>
                                    </div>
                                    
                                    <button className="w-full mt-5 bg-emerald-500 hover:bg-emerald-400 text-white font-black py-4 rounded-2xl shadow-[0_4px_15px_rgba(16,185,129,0.4)] transition-transform active:scale-95 flex items-center justify-center gap-2">
                                        Use This Price to Sell Now
                                        <span className="text-lg">➔</span>
                                    </button>
                                </div>

                                {/* 2. Trend & Confidence */}
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    {/* Sparkline Canvas */}
                                    <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm flex flex-col justify-center">
                                        <div className="flex justify-between items-center mb-4">
                                            <h4 className="text-[11px] font-black text-gray-400 uppercase tracking-widest">7-Day Market Trend</h4>
                                            {aiResult.trend_sparkline && aiResult.trend_sparkline.length > 0 && (
                                                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${
                                                    aiResult.trend_sparkline[aiResult.trend_sparkline.length - 1] >= aiResult.trend_sparkline[0] 
                                                        ? 'bg-green-100 text-green-700' 
                                                        : 'bg-red-100 text-red-700'
                                                }`}>
                                                    {aiResult.trend_sparkline[aiResult.trend_sparkline.length - 1] >= aiResult.trend_sparkline[0] ? 'Trending Up ↗' : 'Trending Down ↘'}
                                                </span>
                                            )}
                                        </div>
                                        {aiResult.trend_sparkline ? (
                                            <div className="h-24 w-full relative">
                                                <canvas ref={sparklineRef}></canvas>
                                            </div>
                                        ) : (
                                            <div className="h-24 flex items-center justify-center text-xs text-gray-400 font-bold bg-gray-50 rounded-lg">No chart data available</div>
                                        )}
                                    </div>

                                    {/* Market Sentiment / Status */}
                                    <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm flex flex-col justify-center text-center">
                                        <h4 className="text-[11px] font-black text-gray-400 uppercase tracking-widest mb-1">Market Sentiment</h4>
                                        <h2 className={`text-2xl font-black mb-3 ${
                                            aiResult.action_recommendation?.toLowerCase().includes('hold') ? 'text-amber-500' : 'text-emerald-500'
                                        }`}>
                                            {aiResult.action_recommendation || 'Strong Opportunity'}
                                        </h2>

                                        <div className="inline-flex flex-col items-center bg-gray-50 p-2 rounded-xl mx-auto w-3/4">
                                            <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider mb-1">Data Confidence</span>
                                            <div className="w-full h-1.5 bg-gray-200 rounded-full overflow-hidden">
                                                <div 
                                                    className={`h-full ${
                                                        (aiResult.confidence_score || 0) > 80 ? 'bg-green-500' : 
                                                        (aiResult.confidence_score || 0) > 50 ? 'bg-yellow-400' : 'bg-red-500'
                                                    }`} 
                                                    style={{ width: `${aiResult.confidence_score || 85}%` }}
                                                ></div>
                                            </div>
                                            <span className="text-xs font-black text-gray-700 mt-1">{aiResult.confidence_score || 85}%</span>
                                        </div>
                                    </div>
                                </div>

                                {/* 3. Regional Mandi Comparison Table */}
                                {regionalTop5.length > 0 && (
                                    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden mb-8">
                                        <div className="p-4 bg-gray-50 border-b border-gray-100 flex items-center gap-2">
                                            <span className="text-lg">🏪</span>
                                            <h3 className="font-bold text-gray-800 text-sm">What others are getting near you</h3>
                                        </div>
                                        <div className="divide-y divide-gray-100">
                                            {regionalTop5.map((mandi, i) => (
                                                <div key={i} className="p-4 flex justify-between items-center hover:bg-gray-50 transition-colors">
                                                    <div>
                                                        <h4 className="font-bold text-gray-800 text-sm">{mandi.market}</h4>
                                                        <p className="text-xs text-gray-400 font-medium">approx. {mandi.distance} km away</p>
                                                    </div>
                                                    <div className="text-right">
                                                        <p className="text-lg font-black text-green-700">₹{mandi.modal_price}</p>
                                                        <p className="text-[10px] text-gray-400 font-bold uppercase">Modal Average</p>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                </div>
            </div>
            <style>{`
                .fade-in { animation: fadeIn 0.2s ease-out forwards; }
                .animate-fade-in { animation: slideUpFade 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
                @keyframes fadeIn { from { opacity: 0; backdrop-filter: blur(0); } to { opacity: 1; backdrop-filter: blur(4px); } }
                @keyframes slideUpFade { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
                ::-webkit-scrollbar { width: 6px; height: 6px; }
                ::-webkit-scrollbar-track { background: transparent; }
                ::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 10px; }
                ::-webkit-scrollbar-thumb:hover { background: #94a3b8; }
            `}</style>
        </div>
    );
};
