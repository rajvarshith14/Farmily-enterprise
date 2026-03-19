
import React, { useState, useEffect, useRef } from 'react';
import { SoilHealthTrackerIcon, QuestionMarkCircleIcon, ShieldCheckIcon } from './Icons';
import { getSoilHealthAnalysis, SoilMetrics } from '../services/geminiService';
import { SoilHealthAnalysis, FarmerAIProfile } from '../types';
import { useTranslation } from '../contexts/LanguageContext';
import { InlineAIGuidance } from './InlineAIGuidance';
import Chart from 'chart.js/auto';
import { TutorialOverlay } from './tutorial/TutorialOverlay';

interface SoilHealthTrackerModalProps {
    onClose: () => void;
    userLocation: string;
    userCrops: string[];
}

export const SoilHealthTrackerModal: React.FC<SoilHealthTrackerModalProps> = ({ onClose, userLocation, userCrops }) => {
    const { t } = useTranslation();

    const [userProfile, setUserProfile] = useState<FarmerAIProfile | null>(() => {
        const stored = localStorage.getItem('farmily_ai_profile');
        return stored ? JSON.parse(stored) : null;
    });

    const [soilPH, setSoilPH] = useState('6.5');
    const [soilNitrogen, setSoilNitrogen] = useState('150');
    const [soilPhosphorus, setSoilPhosphorus] = useState('45');
    const [soilPotassium, setSoilPotassium] = useState('210');
    const [soilOrganic, setSoilOrganic] = useState('0.8');

    const [analysis, setAnalysis] = useState<SoilHealthAnalysis | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [forceReplayTutorial, setForceReplayTutorial] = useState(false);
    
    const chartRef = useRef<HTMLCanvasElement>(null);
    const chartInstance = useRef<Chart | null>(null);

    useEffect(() => {
        if (chartRef.current && (analysis || !analysis)) { // Re-render for status
            if (chartInstance.current) chartInstance.current.destroy();
            const ctx = chartRef.current.getContext('2d');
            if (ctx) {
                chartInstance.current = new Chart(ctx, {
                    type: 'radar',
                    data: {
                        labels: ['pH', 'Nitrogen', 'Phosphorus', 'Potassium', 'Organic Carbon'],
                        datasets: [{
                            label: 'Your Soil Level',
                            data: [
                                (parseFloat(soilPH) / 14) * 100,
                                (parseFloat(soilNitrogen) / 300) * 100,
                                (parseFloat(soilPhosphorus) / 100) * 100,
                                (parseFloat(soilPotassium) / 400) * 100,
                                (parseFloat(soilOrganic) / 2) * 100
                            ],
                            backgroundColor: 'rgba(22, 163, 74, 0.2)',
                            borderColor: '#16a34a',
                            pointBackgroundColor: '#16a34a',
                        }, {
                            label: 'Ideal Threshold',
                            data: [50, 60, 50, 60, 70],
                            backgroundColor: 'rgba(200, 200, 200, 0.1)',
                            borderColor: '#ccc',
                            borderDash: [5, 5],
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
        return () => chartInstance.current?.destroy();
    }, [analysis, soilPH, soilNitrogen, soilPhosphorus, soilPotassium, soilOrganic]);

    const analyzeSoilHealth = async () => {
        setIsLoading(true);
        const metrics: SoilMetrics = {
            ph: parseFloat(soilPH),
            n: parseFloat(soilNitrogen),
            p: parseFloat(soilPhosphorus),
            k: parseFloat(soilPotassium),
            oc: parseFloat(soilOrganic),
        };
        try {
            const result = await getSoilHealthAnalysis(userLocation, new Date().toISOString(), userCrops.join(','), metrics);
            setAnalysis(result);
        } catch (err: any) {
            console.error(err);
        } finally {
            setIsLoading(false);
        }
    };

    const inputStyle = "w-full p-2 border rounded bg-gray-50 text-center text-sm focus:ring-2 focus:ring-green-500";

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4 fade-in">
            <div className="bg-white rounded-xl w-full max-w-md max-h-[90vh] flex flex-col">
                <div className="flex justify-between items-center p-4 border-b">
                    <h3 className="font-bold text-lg flex items-center text-gray-800">
                        <SoilHealthTrackerIcon className="w-6 h-6 mr-2 text-stone-600" />
                        Soil Vitality Monitor
                    </h3>
                    <div className="flex items-center gap-3">
                        <button onClick={() => setForceReplayTutorial(prev => !prev)} className="text-[10px] underline text-gray-500 hover:text-gray-800">
                            {t('tutorial.showMeAgain')}
                        </button>
                        <button onClick={onClose} className="text-gray-400 hover:text-gray-700 text-2xl font-bold">&times;</button>
                    </div>
                </div>

                <div className="p-6 space-y-4 overflow-y-auto relative">
                    <TutorialOverlay toolId="soil-health-tracker" forceReplay={forceReplayTutorial} />
                    <InlineAIGuidance 
                        toolName="Soil Health Tracker" 
                        userProfile={userProfile} 
                        validationError={null} 
                        toolResult={analysis} 
                        inputValues={{ soilPH, soilNitrogen, soilPhosphorus, soilPotassium, soilOrganic }} 
                    />

                    <div className="bg-gray-50 p-4 rounded-lg">
                        <h4 className="text-xs font-bold text-gray-500 uppercase mb-3">Input Current Metrics</h4>
                        <div className="grid grid-cols-3 gap-2">
                            <div><label className="text-[10px] uppercase font-bold text-gray-400 block mb-1">pH</label><input id="tutorial-soil-ph" type="number" value={soilPH} onChange={e => setSoilPH(e.target.value)} className={inputStyle} /></div>
                            <div><label className="text-[10px] uppercase font-bold text-gray-400 block mb-1">N (kg/ha)</label><input type="number" value={soilNitrogen} onChange={e => setSoilNitrogen(e.target.value)} className={inputStyle} /></div>
                            <div><label className="text-[10px] uppercase font-bold text-gray-400 block mb-1">P (kg/ha)</label><input type="number" value={soilPhosphorus} onChange={e => setSoilPhosphorus(e.target.value)} className={inputStyle} /></div>
                            <div><label className="text-[10px] uppercase font-bold text-gray-400 block mb-1">K (kg/ha)</label><input type="number" value={soilPotassium} onChange={e => setSoilPotassium(e.target.value)} className={inputStyle} /></div>
                            <div><label className="text-[10px] uppercase font-bold text-gray-400 block mb-1">OC (%)</label><input type="number" value={soilOrganic} onChange={e => setSoilOrganic(e.target.value)} step="0.1" className={inputStyle} /></div>
                        </div>
                    </div>

                    <div className="h-48 border rounded-xl p-2 bg-white shadow-inner">
                        <canvas ref={chartRef}></canvas>
                    </div>

                    <button id="tutorial-soil-btn" onClick={analyzeSoilHealth} disabled={isLoading} className="w-full p-3 bg-green-600 text-white rounded-lg font-bold flex items-center justify-center">
                        {isLoading ? <div className="spinner"></div> : 'Generate Full AI Analysis'}
                    </button>
                    
                    {analysis && (
                        <div id="tutorial-soil-result" className="p-4 bg-emerald-50 rounded-lg border border-emerald-100 animate-fade-in space-y-3">
                            <div className="flex items-center justify-between">
                                <span className="font-bold text-green-800">Status: {analysis.health_status}</span>
                                <ShieldCheckIcon className="w-5 h-5 text-green-600" />
                            </div>
                            <p className="text-xs text-gray-700 leading-relaxed"><strong>Discussion:</strong> {analysis.overall_assessment}</p>
                            <div className="space-y-1">
                                <p className="text-xs font-bold text-green-700 uppercase">Recommendations:</p>
                                {analysis.recommendations.slice(0, 2).map((r, i) => <p key={i} className="text-xs text-gray-600">• {r}</p>)}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};
