import React, { useState, useEffect } from 'react';
import { IrrigationPlannerIcon, QuestionMarkCircleIcon } from './Icons';
import { getIrrigationAdvice } from '../services/geminiService';
import { IrrigationAdvice, FarmerAIProfile, User } from '../types';
import { useTranslation } from '../contexts/LanguageContext';
import { InlineAIGuidance } from './InlineAIGuidance';
import { TutorialOverlay } from './tutorial/TutorialOverlay';

interface IrrigationPlannerModalProps {
    onClose: () => void;
    userCrops: string[];
    user?: User;
}

const Tooltip: React.FC<{ text: string }> = ({ text }) => {
    const [isOpen, setIsOpen] = React.useState(false);

    return (
        <div className="relative group flex items-center ml-1.5">
            <button
                type="button"
                aria-label="Show help information"
                aria-expanded={isOpen}
                onClick={() => setIsOpen((open) => !open)}
                className="rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-green-600"
            >
                <QuestionMarkCircleIcon className="w-4 h-4 text-gray-400 cursor-help" />
            </button>
            <div role="tooltip" className={`absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-64 bg-gray-800 text-white text-xs rounded py-2 px-3 z-50 opacity-0 invisible group-hover:opacity-100 group-hover:visible group-focus-within:opacity-100 group-focus-within:visible transition-opacity duration-300 pointer-events-none shadow-lg ${isOpen ? 'opacity-100 visible' : ''}`}>
                {text}
            </div>
        </div>
    );
};

export const IrrigationPlannerModal: React.FC<IrrigationPlannerModalProps> = ({ onClose, userCrops, user }) => {
    const { t } = useTranslation();

    const [userProfile, setUserProfile] = useState<FarmerAIProfile | null>(() => {
        if (user?.aiProfile) return user.aiProfile;
        const stored = localStorage.getItem('farmily_ai_profile');
        return stored ? JSON.parse(stored) : null;
    });

    const [crop, setCrop] = useState(userCrops[0] || 'Tomato');
    const [growthStage, setGrowthStage] = useState('Vegetative');
    const [soilType, setSoilType] = useState('Loamy');
    const [lastIrrigation, setLastIrrigation] = useState(new Date().toISOString().split('T')[0]);
    const [rainfall, setRainfall] = useState('0');
    const [focusedInput, setFocusedInput] = useState<string | null>(null);
    const [forceReplayTutorial, setForceReplayTutorial] = useState(false);

    useEffect(() => {
        if (userProfile && userProfile.mainCrop) {
            setCrop(userProfile.mainCrop);
        }
    }, [userProfile]);

    const [advice, setAdvice] = useState<IrrigationAdvice | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');

    const calculateIrrigation = async () => {
        const daysSinceIrrigation = Math.floor((new Date().getTime() - new Date(lastIrrigation).getTime()) / (1000 * 60 * 60 * 24));
        const rainfallAmount = parseFloat(rainfall);

        if (isNaN(rainfallAmount) || rainfallAmount < 0) {
            setError("Please enter a valid rainfall amount.");
            return;
        }

        setIsLoading(true);
        setError('');
        setAdvice(null);

        try {
            const result = await getIrrigationAdvice(crop, growthStage, soilType, daysSinceIrrigation, rainfallAmount);
            setAdvice(result);
        } catch (err: any) {
            setError(err.message || 'Failed to get irrigation advice.');
        } finally {
            setIsLoading(false);
        }
    };

    const inputStyle = "w-full p-2 border rounded-lg bg-gray-50 text-gray-900 focus:ring-2 focus:ring-green-500";

    return (
        <div className="fixed inset-0 bg-black bg-opacity-60 z-50 flex items-center justify-center p-4 fade-in">
            <div className="bg-white rounded-2xl w-full max-w-lg max-h-[90vh] flex flex-col shadow-2xl">
                <div className="flex justify-between items-center p-6 border-b bg-blue-50/50 rounded-t-2xl">
                    <div>
                        <h3 className="font-extrabold text-xl flex items-center text-blue-900">
                            <IrrigationPlannerIcon className="w-7 h-7 mr-3 text-blue-600" />
                            Smart Irrigation Planner
                        </h3>
                        <p className="text-xs text-blue-600 mt-1 ml-10 font-medium">Hyper-local hydration intelligence</p>
                    </div>
                    <div className="flex items-center gap-3">
                        <button onClick={() => setForceReplayTutorial(prev => !prev)} className="text-[10px] underline text-gray-500 hover:text-gray-800">
                            {t('tutorial.showMeAgain')}
                        </button>
                        <button onClick={onClose} className="text-gray-400 hover:text-gray-700 text-3xl font-light">&times;</button>
                    </div>
                </div>

                <div className="p-6 space-y-6 overflow-y-auto relative">
                    <TutorialOverlay toolId="irrigation-planner" forceReplay={forceReplayTutorial} />
                    <InlineAIGuidance 
                        toolName="Irrigation Planner" 
                        userProfile={userProfile} 
                        validationError={error} 
                        toolResult={advice} 
                        inputValues={{ crop, growthStage, soilType, lastIrrigation, rainfall }} 
                    />
                    
                    {/* Input Grid */}
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1">
                            <label className="text-xs font-bold text-gray-600 uppercase tracking-widest flex items-center">
                                Crop
                            </label>
                            <select value={crop} onFocus={() => setFocusedInput('crop')} onBlur={() => setFocusedInput(null)} onChange={e => setCrop(e.target.value)} className="w-full p-3 rounded-xl bg-gray-50 border-0 ring-1 ring-gray-200 focus:ring-2 focus:ring-blue-500 font-medium text-gray-800">
                                {userCrops.map(c => <option key={c}>{c}</option>)}
                                <option>Other Crop</option>
                            </select>
                            {userProfile?.mainCrop === crop && <span className="inline-block mt-1 bg-green-100 text-green-800 text-[10px] px-2 py-0.5 rounded font-bold">From your profile</span>}
                            {focusedInput === 'crop' && <p className="text-xs text-amber-600 mt-1 fade-in">{t('tooltips.irrigationPlanner.selectCrop')}</p>}
                        </div>
                        <div className="space-y-1">
                            <label className="text-xs font-bold text-gray-600 uppercase tracking-widest flex items-center">
                                Growth Phase
                            </label>
                            <select id="tutorial-irrig-stage" value={growthStage} onFocus={() => setFocusedInput('growth')} onBlur={() => setFocusedInput(null)} onChange={e => setGrowthStage(e.target.value)} className="w-full p-3 rounded-xl bg-gray-50 border-0 ring-1 ring-gray-200 focus:ring-2 focus:ring-blue-500 font-medium text-gray-800">
                                <option>Initial</option><option>Vegetative</option><option>Flowering</option><option>Fruit Development</option><option>Maturity</option>
                            </select>
                            {focusedInput === 'growth' && <p className="text-xs text-amber-600 mt-1 fade-in">{t('tooltips.irrigationPlanner.growthStage')}</p>}
                        </div>
                        <div className="space-y-1">
                            <label className="text-xs font-bold text-gray-600 uppercase tracking-widest flex items-center">
                                Soil Profile
                            </label>
                            <select id="tutorial-irrig-soil" value={soilType} onFocus={() => setFocusedInput('soil')} onBlur={() => setFocusedInput(null)} onChange={e => setSoilType(e.target.value)} className="w-full p-3 rounded-xl bg-gray-50 border-0 ring-1 ring-gray-200 focus:ring-2 focus:ring-blue-500 font-medium text-gray-800">
                                <option>Sandy</option><option>Loamy</option><option>Clay</option><option>Silty</option>
                            </select>
                            {focusedInput === 'soil' && <p className="text-xs text-amber-600 mt-1 fade-in">{t('tooltips.irrigationPlanner.soilType')}</p>}
                        </div>
                        <div className="space-y-1">
                            <label className="text-xs font-bold text-gray-600 uppercase tracking-widest flex items-center">
                                Rainfall (7d)
                            </label>
                            <div className="relative">
                                <input type="number" onFocus={() => setFocusedInput('rainfall')} onBlur={() => setFocusedInput(null)} value={rainfall} onChange={e => setRainfall(e.target.value)} className="w-full p-3 rounded-xl bg-gray-50 border-0 ring-1 ring-gray-200 focus:ring-2 focus:ring-blue-500 font-medium text-gray-800 pr-10" />
                                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 font-medium">mm</span>
                            </div>
                            {focusedInput === 'rainfall' && <p className="text-xs text-amber-600 mt-1 fade-in">{t('tooltips.irrigationPlanner.rainfall')}</p>}
                        </div>
                    </div>

                    <div className="space-y-1">
                        <label className="text-xs font-bold text-gray-600 uppercase tracking-widest flex items-center">
                            Last Irrigation Date
                        </label>
                        <input type="date" onFocus={() => setFocusedInput('lastIrrigation')} onBlur={() => setFocusedInput(null)} value={lastIrrigation} onChange={e => setLastIrrigation(e.target.value)} className="w-full p-3 rounded-xl bg-gray-50 border-0 ring-1 ring-gray-200 focus:ring-2 focus:ring-blue-500 font-medium text-gray-800" />
                        {focusedInput === 'lastIrrigation' && <p className="text-xs text-amber-600 mt-1 fade-in">{t('tooltips.irrigationPlanner.lastIrrigation')}</p>}
                    </div>

                    <button id="tutorial-irrig-btn" onClick={calculateIrrigation} disabled={isLoading} className="w-full bg-blue-600 text-white p-4 rounded-xl font-bold flex items-center justify-center hover:bg-blue-700 transition-colors shadow-lg shadow-blue-200 disabled:opacity-50">
                        {isLoading ? <div className="spinner mr-2"></div> : 'Generate Hydration Plan'}
                    </button>

                    {error && <p className="text-center text-red-500 text-sm font-medium bg-red-50 p-3 rounded-lg">{error}</p>}

                    {advice && (
                        <div id="tutorial-irrig-result" className="mt-6 animate-fade-in relative overflow-hidden rounded-2xl border border-blue-200 bg-white shadow-sm">
                            <div className="absolute top-0 left-0 w-2 h-full bg-blue-500"></div>
                            <div className="p-6 pl-8">
                                <h4 className="font-extrabold text-blue-900 mb-4 flex items-center">
                                    <span className="bg-blue-100 text-blue-600 p-1.5 rounded-lg mr-2">💧</span>
                                    Prescriptive Action
                                </h4>
                                <div className="space-y-4">
                                    <p className="text-xl font-medium text-gray-800 leading-snug">{advice.recommendation}</p>

                                    <div className="grid grid-cols-2 gap-3 pb-4 border-b border-gray-100">
                                        <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                                            <p className="text-[10px] uppercase font-bold text-slate-400 mb-1">Volume Required</p>
                                            <p className="font-bold text-blue-700">{advice.amount_mm > 0 ? `${advice.amount_mm} mm` : 'None required'}</p>
                                        </div>
                                        <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                                            <p className="text-[10px] uppercase font-bold text-slate-400 mb-1">Next Cycle Info</p>
                                            <p className="font-bold text-blue-700">{advice.next_irrigation_days}</p>
                                        </div>
                                    </div>

                                    <div>
                                        <p className="text-[10px] uppercase font-bold text-slate-400 mb-1 flex items-center">
                                            <span className="w-1.5 h-1.5 rounded-full bg-blue-400 mr-1.5"></span>
                                            AI Rationale
                                        </p>
                                        <p className="text-sm text-gray-600 italic">"{advice.reasoning}"</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};