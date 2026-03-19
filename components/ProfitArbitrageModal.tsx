
import React, { useState, useEffect, useRef } from 'react';
import { ChartLineIcon, UpArrowIcon } from './Icons';
import { getProfitArbitrageAudit } from '../services/geminiService';
import { ProfitArbitrageResult, FarmerAIProfile } from '../types';
import Chart from 'chart.js/auto';
import { useTranslation } from '../contexts/LanguageContext';
import { InlineAIGuidance } from './InlineAIGuidance';

export const ProfitArbitrageModal: React.FC<{ onClose: () => void; city: string }> = ({ onClose, city }) => {
    const { t } = useTranslation();
    const [userProfile, setUserProfile] = useState<FarmerAIProfile | null>(() => {
        const stored = localStorage.getItem('farmily_ai_profile');
        return stored ? JSON.parse(stored) : null;
    });

    const [crop, setCrop] = useState('Tomato');
    const [qty, setQty] = useState('5');
    const [result, setResult] = useState<ProfitArbitrageResult | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [focusedInput, setFocusedInput] = useState<string | null>(null);
    const chartRef = useRef<HTMLCanvasElement>(null);
    const chartInstance = useRef<Chart | null>(null);

    useEffect(() => {
        if (userProfile && userProfile.mainCrop) {
            setCrop(userProfile.mainCrop);
            if (userProfile.landSize) {
                // simple estimation: landSize * 2
                const estimatedQty = parseFloat(userProfile.landSize);
                if (!Number.isNaN(estimatedQty)) {
                    setQty((estimatedQty * 2).toString());
                }
            }
        }
    }, [userProfile]);

    useEffect(() => {
        if (result && chartRef.current) {
            if (chartInstance.current) chartInstance.current.destroy();
            const ctx = chartRef.current.getContext('2d');
            if (ctx) {
                chartInstance.current = new Chart(ctx, {
                    type: 'bar',
                    data: {
                        labels: ['Traditional (Middleman)', 'Enterprise Direct (Farmily)'],
                        datasets: [
                            {
                                label: 'Net Profit (₹)',
                                data: [result.middlemanProfit, result.directProfit],
                                backgroundColor: ['#94a3b8', '#10b981'],
                                borderRadius: 12,
                                barThickness: 60
                            }
                        ]
                    },
                    options: {
                        responsive: true,
                        maintainAspectRatio: false,
                        plugins: { legend: { display: false } },
                        scales: {
                            y: { grid: { color: '#f1f5f9' }, ticks: { callback: (v) => '₹' + v.toLocaleString() } }
                        }
                    }
                });
            }
        }
    }, [result]);

    const handleAudit = async () => {
        setIsLoading(true);
        try {
            const data = await getProfitArbitrageAudit(crop, parseFloat(qty), city);
            setResult(data);
        } catch (e) { console.error(e); } finally { setIsLoading(false); }
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-60 z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-[2.5rem] w-full max-w-2xl max-h-[95vh] flex flex-col shadow-2xl overflow-hidden border border-slate-100">
                <header className="p-8 border-b flex justify-between items-center bg-white sticky top-0 z-10">
                    <h2 className="font-black text-2xl flex items-center text-slate-800 uppercase tracking-tighter">
                        <ChartLineIcon className="w-8 h-8 mr-3 text-emerald-600" />
                        Profit Arbitrage Audit
                    </h2>
                    <button onClick={onClose} className="text-slate-400 hover:text-slate-800 text-4xl font-light">&times;</button>
                </header>

                <div className="p-8 space-y-8 overflow-y-auto">
                    <InlineAIGuidance 
                        toolName="Profit Arbitrage" 
                        userProfile={userProfile} 
                        validationError={null} 
                        toolResult={result} 
                        inputValues={{ crop, qty }} 
                    />

                    <div className="grid grid-cols-2 gap-6">
                        <div>
                            <input onFocus={() => setFocusedInput('qty')} onBlur={() => setFocusedInput(null)} type="number" value={qty} onChange={e => setQty(e.target.value)} placeholder="Qty (Tons)" className="w-full p-4 rounded-2xl bg-slate-50 border-0 ring-1 ring-slate-200 font-bold" />
                            {focusedInput === 'qty' && <p className="text-[10px] text-emerald-600 mt-1 ml-1 fade-in">Enter harvest quantity (Tons).</p>}
                        </div>
                        <div>
                            <select onFocus={() => setFocusedInput('crop')} onBlur={() => setFocusedInput(null)} value={crop} onChange={e => setCrop(e.target.value)} className="w-full p-4 rounded-2xl bg-slate-50 border-0 ring-1 ring-slate-200 font-bold">
                                <option>Tomato</option><option>Onion</option><option>Paddy</option>
                            </select>
                            {focusedInput === 'crop' && <p className="text-[10px] text-emerald-600 mt-1 ml-1 fade-in">Select your baseline crop.</p>}
                        </div>
                    </div>

                    <button onClick={handleAudit} disabled={isLoading} className="w-full bg-emerald-600 text-white p-5 rounded-2xl font-black uppercase tracking-widest text-sm hover:bg-emerald-700 shadow-xl transition-all h-16 disabled:opacity-50">
                        {isLoading ? <div className="spinner" /> : 'Run Financial Comparison'}
                    </button>

                    {result && (
                        <div className="animate-fade-in space-y-8 pb-10">
                            <div className="bg-emerald-50 p-8 rounded-[2rem] border border-emerald-100 text-center">
                                <p className="text-[10px] text-emerald-600 font-black uppercase tracking-[0.2em] mb-2">Direct Value Surplus</p>
                                <div className="text-5xl font-black text-emerald-900 tracking-tighter">₹{(result.directProfit - result.middlemanProfit).toLocaleString()}</div>
                                <p className="text-sm text-emerald-700 mt-3 font-bold flex items-center justify-center">
                                    <UpArrowIcon className="w-4 h-4 mr-2" /> +{result.percentageGain}% Higher Margin via Direct Channel
                                </p>
                            </div>

                            <div className="bg-white p-8 rounded-[2rem] border border-slate-100 shadow-sm h-80">
                                <canvas ref={chartRef}></canvas>
                            </div>

                            <div className="bg-slate-50 p-6 rounded-[2rem] border border-slate-100">
                                <h4 className="text-xs font-black text-slate-800 uppercase mb-4 tracking-widest">Value Leakage Audit (Lost to Middlemen)</h4>
                                <div className="space-y-3">
                                    {result.leakageBreakdown.map((l, i) => (
                                        <div key={i} className="flex justify-between items-center text-sm">
                                            <span className="text-slate-500 font-bold">{l.category}</span>
                                            <span className="text-red-600 font-black">₹{l.value.toLocaleString()}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};
