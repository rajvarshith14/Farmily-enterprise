
import React, { useState, useEffect, useRef } from 'react';
import { ShieldCheckIcon, DropletIcon } from './Icons';
import { getSustainabilityAudit } from '../services/geminiService';
import { SustainabilityAuditResult, FarmerAIProfile } from '../types';
import Chart from 'chart.js/auto';
import { useTranslation } from '../contexts/LanguageContext';
import { InlineAIGuidance } from './InlineAIGuidance';

export const SustainabilityAuditModal: React.FC<{ onClose: () => void }> = ({ onClose }) => {
    const { t } = useTranslation();
    const [userProfile, setUserProfile] = useState<FarmerAIProfile | null>(() => {
        const stored = localStorage.getItem('farmily_ai_profile');
        return stored ? JSON.parse(stored) : null;
    });

    const [result, setResult] = useState<SustainabilityAuditResult | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const chartRef = useRef<HTMLCanvasElement>(null);
    const chartInstance = useRef<Chart | null>(null);

    useEffect(() => {
        if (result && chartRef.current) {
            if (chartInstance.current) chartInstance.current.destroy();
            const ctx = chartRef.current.getContext('2d');
            if (ctx) {
                chartInstance.current = new Chart(ctx, {
                    type: 'radar',
                    data: {
                        labels: ['Water Efficiency', 'Carbon Capture', 'Soil Recovery', 'Bio-Health', 'Energy Use'],
                        datasets: [{
                            data: [result.waterEfficiency / 10, result.carbonScore, result.soilRecoveryRate, 85, 70],
                            backgroundColor: 'rgba(16, 185, 129, 0.2)',
                            borderColor: '#10b981',
                            borderWidth: 3,
                            pointBackgroundColor: '#10b981'
                        }]
                    },
                    options: {
                        responsive: true,
                        maintainAspectRatio: false,
                        plugins: { legend: { display: false } },
                        scales: { r: { min: 0, max: 100, ticks: { display: false } } }
                    }
                });
            }
        }
    }, [result]);

    const handleAudit = async () => {
        setIsLoading(true);
        try {
            const crop = userProfile?.mainCrop || 'Tomato';
            const size = userProfile?.landSize ? Number(userProfile.landSize) * 1000 : 5000;
            const data = await getSustainabilityAudit(crop, size);
            setResult(data);
        } catch (e) { console.error(e); } finally { setIsLoading(false); }
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-60 z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-[2.5rem] w-full max-w-xl max-h-[95vh] flex flex-col shadow-2xl overflow-hidden border border-slate-100">
                <header className="p-8 border-b flex justify-between items-center bg-emerald-700 text-white">
                    <h2 className="font-bold text-xl flex items-center uppercase tracking-wider">
                        <DropletIcon className="w-8 h-8 mr-3" />
                        Eco-Industrial Audit
                    </h2>
                    <button onClick={onClose} className="text-4xl font-light">&times;</button>
                </header>

                <div className="p-10 space-y-10 overflow-y-auto">
                    <InlineAIGuidance 
                        toolName="Sustainability Audit" 
                        userProfile={userProfile} 
                        validationError={null} 
                        toolResult={result} 
                        inputValues={{ crop: userProfile?.mainCrop || 'Default Crop' }} 
                    />

                    <div className="text-center">
                        <h3 className="text-xs font-black text-slate-400 uppercase mb-8 tracking-[0.3em]">Farm Sustainability Index</h3>
                        <div className="h-64 relative mb-4">
                            <canvas ref={chartRef}></canvas>
                        </div>
                    </div>

                    <button onClick={handleAudit} disabled={isLoading} className="w-full bg-emerald-600 text-white p-5 rounded-2xl font-black uppercase text-sm hover:bg-emerald-700 shadow-xl transition-all flex items-center justify-center disabled:opacity-50">
                        {isLoading ? <div className="spinner" /> : 'Run Sustainability Audit'}
                    </button>

                    {result && (
                        <div className="animate-fade-in space-y-6">
                            <div className="grid grid-cols-2 gap-4">
                                 <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100 text-center">
                                     <p className="text-[10px] font-black uppercase text-slate-400 mb-1">Carbon Score</p>
                                     <p className="text-3xl font-black text-emerald-600">{result.carbonScore}/100</p>
                                 </div>
                                 <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100 text-center">
                                     <p className="text-[10px] font-black uppercase text-slate-400 mb-1">Recovery Rate</p>
                                     <p className="text-3xl font-black text-blue-600">{result.soilRecoveryRate}%</p>
                                 </div>
                            </div>

                            <div className="flex flex-wrap gap-2 justify-center">
                                {result.ecoLabels.map(l => (
                                    <span key={l} className="px-4 py-1 bg-emerald-50 text-emerald-700 rounded-full text-[10px] font-black uppercase tracking-widest border border-emerald-100">
                                        {l}
                                    </span>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};
