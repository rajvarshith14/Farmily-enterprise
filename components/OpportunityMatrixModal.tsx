
import React, { useState, useEffect, useRef } from 'react';
import { BrainIcon, UpArrowIcon } from './Icons';
import { getPlantingOpportunityMatrix } from '../services/geminiService';
import { OpportunityMatrixResult, FarmerAIProfile } from '../types';
import Chart from 'chart.js/auto';
import { useTranslation } from '../contexts/LanguageContext';
import { InlineAIGuidance } from './InlineAIGuidance';

export const OpportunityMatrixModal: React.FC<{ onClose: () => void; city: string }> = ({ onClose, city }) => {
    const { t } = useTranslation();
    const [userProfile, setUserProfile] = useState<FarmerAIProfile | null>(() => {
        const stored = localStorage.getItem('farmily_ai_profile');
        return stored ? JSON.parse(stored) : null;
    });

    const [result, setResult] = useState<OpportunityMatrixResult | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const chartRef = useRef<HTMLCanvasElement>(null);
    const chartInstance = useRef<Chart | null>(null);

    useEffect(() => {
        if (result && chartRef.current) {
            if (chartInstance.current) chartInstance.current.destroy();
            const ctx = chartRef.current.getContext('2d');
            if (ctx) {
                chartInstance.current = new Chart(ctx, {
                    type: 'line',
                    data: {
                        labels: ['Month 1', 'Month 2', 'Month 3', 'Month 4', 'Month 5', 'Month 6'],
                        datasets: result.cropOpportunities.map((c, i) => ({
                            label: c.name,
                            data: c.demandTrend,
                            borderColor: i === 0 ? '#10b981' : i === 1 ? '#3b82f6' : '#f59e0b',
                            backgroundColor: 'transparent',
                            tension: 0.4,
                            borderWidth: 4,
                            pointRadius: 4
                        }))
                    },
                    options: {
                        responsive: true,
                        maintainAspectRatio: false,
                        plugins: { legend: { position: 'bottom', labels: { font: { weight: 'bold' } } } },
                        scales: { y: { title: { display: true, text: 'Demand Score' }, grid: { color: '#f1f5f9' } } }
                    }
                });
            }
        }
    }, [result]);

    const handleAnalyze = async () => {
        setIsLoading(true);
        try {
            const data = await getPlantingOpportunityMatrix(city, 'Black Soil, High PH');
            setResult(data);
        } catch (e) { console.error(e); } finally { setIsLoading(false); }
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-60 z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-[2.5rem] w-full max-w-2xl max-h-[95vh] flex flex-col shadow-2xl overflow-hidden border border-slate-100">
                <header className="p-8 border-b flex justify-between items-center bg-white sticky top-0 z-10">
                    <h2 className="font-black text-2xl flex items-center text-slate-800 uppercase tracking-tighter">
                        <BrainIcon className="w-8 h-8 mr-3 text-indigo-600" />
                        Market Planting Optimizer
                    </h2>
                    <button onClick={onClose} className="text-slate-400 hover:text-slate-800 text-4xl font-light">&times;</button>
                </header>

                <div className="p-8 space-y-8 overflow-y-auto">
                    <InlineAIGuidance 
                        toolName="Opportunity Matrix" 
                        userProfile={userProfile} 
                        validationError={null} 
                        toolResult={result} 
                        inputValues={{ city }} 
                    />

                    <div className="bg-indigo-50 p-6 rounded-[2rem] border border-indigo-100">
                        <p className="text-xs text-indigo-700 font-bold leading-relaxed italic">
                            Analyzing {city} micro-climate against national buyer demand for the next harvest window.
                        </p>
                    </div>

                    <button onClick={handleAnalyze} disabled={isLoading} className="w-full bg-indigo-600 text-white p-5 rounded-2xl font-black uppercase tracking-widest text-sm hover:bg-indigo-700 shadow-xl transition-all flex items-center justify-center h-16 disabled:opacity-50">
                        {isLoading ? <div className="spinner" /> : 'Identify Top Opportunities'}
                    </button>

                    {result && (
                        <div className="animate-fade-in space-y-8 pb-10">
                            <div className="bg-white p-8 rounded-[2rem] border border-slate-100 shadow-sm h-96">
                                <h3 className="text-xs font-black text-slate-400 uppercase mb-8 tracking-widest text-center">6-Month Regional Demand Projection</h3>
                                <canvas ref={chartRef}></canvas>
                            </div>

                            <div className="grid grid-cols-3 gap-4">
                                {result.cropOpportunities.map((c, i) => (
                                    <div key={i} className="bg-slate-50 p-4 rounded-2xl border border-slate-100 text-center">
                                        <p className="text-[10px] font-black uppercase text-slate-400 mb-1">{c.name}</p>
                                        <p className="text-2xl font-black text-slate-800">{c.successScore}%</p>
                                        <p className="text-[9px] font-bold text-emerald-600">ROI Potential</p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};
