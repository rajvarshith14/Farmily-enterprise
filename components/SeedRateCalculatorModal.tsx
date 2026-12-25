import React, { useState } from 'react';
import { SeedRateCalculatorIcon, QuestionMarkCircleIcon } from './Icons';
import { getSeedRateAdvice } from '../services/geminiService';
import { SeedRateAdvice, FarmerAIProfile, User } from '../types';
import { useTranslation } from '../contexts/LanguageContext';
import { InlineAIGuidance } from './InlineAIGuidance';
import { TutorialOverlay } from './tutorial/TutorialOverlay';

interface SeedRateCalculatorModalProps {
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

export const SeedRateCalculatorModal: React.FC<SeedRateCalculatorModalProps> = ({ onClose, userCrops, user }) => {
    const { t } = useTranslation();

    const [userProfile, setUserProfile] = useState<FarmerAIProfile | null>(() => {
        if (user?.aiProfile) return user.aiProfile;
        const stored = localStorage.getItem('farmily_ai_profile');
        return stored ? JSON.parse(stored) : null;
    });

    const [crop, setCrop] = useState(userCrops[0] || 'Tomato');
    const [area, setArea] = useState('1');
    const [plantingMethod, setPlantingMethod] = useState('Direct Seeding');
    const [seedType, setSeedType] = useState('Hybrid');
    const [focusedInput, setFocusedInput] = useState<string | null>(null);
    const [forceReplayTutorial, setForceReplayTutorial] = useState(false);

    React.useEffect(() => {
        if (userProfile) {
            if (userProfile.mainCrop) setCrop(userProfile.mainCrop);
            if (userProfile.landSize) setArea(userProfile.landSize.toString());
        }
    }, [userProfile]);

    const [advice, setAdvice] = useState<SeedRateAdvice | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');

    const handleCalculate = async () => {
        const areaAcres = parseFloat(area);
        if (isNaN(areaAcres) || areaAcres <= 0) {
            setError("Please enter a valid field area.");
            return;
        }

        setIsLoading(true);
        setError('');
        setAdvice(null);

        try {
            const result = await getSeedRateAdvice(crop, areaAcres, plantingMethod, seedType);
            setAdvice(result);
        } catch (err: any) {
            setError(err.message || 'Failed to get seed rate advice.');
        } finally {
            setIsLoading(false);
        }
    };

    const inputStyle = "w-full p-2 border rounded-lg bg-gray-50 text-gray-900 focus:ring-2 focus:ring-green-500";

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4 fade-in">
            <div className="bg-white rounded-xl w-full max-w-md max-h-[90vh] flex flex-col">
                <div className="flex justify-between items-center p-4 border-b">
                    <h3 className="font-bold text-lg flex items-center text-gray-800">
                        <SeedRateCalculatorIcon className="w-6 h-6 mr-2 text-green-600" />
                        AI Seed Rate Calculator
                    </h3>
                    <div className="flex items-center gap-3">
                        <button onClick={() => setForceReplayTutorial(prev => !prev)} className="text-[10px] underline text-gray-500 hover:text-gray-800">
                            {t('tutorial.showMeAgain')}
                        </button>
                        <button onClick={onClose} className="text-gray-400 hover:text-gray-700 text-2xl font-bold">&times;</button>
                    </div>
                </div>

                <div className="p-6 space-y-4 overflow-y-auto relative">
                    <TutorialOverlay toolId="seed-rate-calculator" forceReplay={forceReplayTutorial} />
                    <InlineAIGuidance 
                        toolName="Seed Rate Calculator" 
                        userProfile={userProfile} 
                        validationError={error} 
                        toolResult={advice} 
                        inputValues={{ crop, area, plantingMethod, seedType }} 
                    />

                    <div>
                        <div className="flex items-center mb-1">
                            <label htmlFor="seedCrop" className="block text-sm font-medium text-gray-700">Select Crop</label>
                            <Tooltip text={t('tooltips.seedRateCalc.selectCrop')} />
                        </div>
                        <select id="seedCrop" onFocus={() => setFocusedInput('crop')} onBlur={() => setFocusedInput(null)} value={crop} onChange={e => setCrop(e.target.value)} className={inputStyle}>
                            {userCrops.map(c => <option key={c}>{c}</option>)}
                            <option>Other</option>
                        </select>
                        {userProfile?.mainCrop === crop && <span className="inline-block mt-1 bg-green-100 text-green-800 text-[10px] px-2 py-0.5 rounded font-bold">From your profile</span>}
                        {focusedInput === 'crop' && <p className="text-xs text-amber-600 mt-1 fade-in">{t('tooltips.seedRateCalc.selectCrop')}</p>}
                    </div>
                    <div>
                         <div className="flex items-center mb-1">
                            <label htmlFor="seedArea" className="block text-sm font-medium text-gray-700">Field Area (acres)</label>
                            <Tooltip text={t('tooltips.seedRateCalc.area')} />
                        </div>
                        <input type="number" id="seedArea" onFocus={() => setFocusedInput('area')} onBlur={() => setFocusedInput(null)} value={area} onChange={e => setArea(e.target.value)} min="0.1" step="0.1" className={inputStyle} />
                        {userProfile?.landSize?.toString() === area && <span className="inline-block mt-1 bg-green-100 text-green-800 text-[10px] px-2 py-0.5 rounded font-bold">From your profile</span>}
                        {focusedInput === 'area' && <p className="text-xs text-amber-600 mt-1 fade-in">{t('tooltips.seedRateCalc.area')}</p>}
                    </div>
                    <div>
                         <div className="flex items-center mb-1">
                            <label htmlFor="plantingMethod" className="block text-sm font-medium text-gray-700">Planting Method</label>
                            <Tooltip text={t('tooltips.seedRateCalc.plantingMethod')} />
                        </div>
                        <select id="tutorial-seed-method" onFocus={() => setFocusedInput('method')} onBlur={() => setFocusedInput(null)} value={plantingMethod} onChange={e => setPlantingMethod(e.target.value)} className={inputStyle}>
                            <option>Direct Seeding</option>
                            <option>Transplanting</option>
                            <option>Broadcasting</option>
                            <option>Dibbling</option>
                        </select>
                        {focusedInput === 'method' && <p className="text-xs text-amber-600 mt-1 fade-in">{t('tooltips.seedRateCalc.plantingMethod')}</p>}
                    </div>
                    <div>
                        <div className="flex items-center mb-1">
                            <label htmlFor="seedType" className="block text-sm font-medium text-gray-700">Seed Type</label>
                            <Tooltip text={t('tooltips.seedRateCalc.seedType')} />
                        </div>
                        <select id="seedType" onFocus={() => setFocusedInput('type')} onBlur={() => setFocusedInput(null)} value={seedType} onChange={e => setSeedType(e.target.value)} className={inputStyle}>
                            <option>Hybrid</option>
                            <option>Improved Variety</option>
                            <option>Traditional Variety</option>
                        </select>
                        {focusedInput === 'type' && <p className="text-xs text-amber-600 mt-1 fade-in">{t('tooltips.seedRateCalc.seedType')}</p>}
                    </div>

                    <div className="pt-2">
                        <button id="tutorial-seed-btn" onClick={handleCalculate} disabled={isLoading} className="w-full bg-green-600 text-white p-3 rounded-lg font-bold flex items-center justify-center h-12 disabled:bg-gray-400">
                            {isLoading ? <div className="spinner"></div> : 'Calculate Seed Requirement'}
                        </button>
                    </div>
                    
                    {error && <p className="text-center text-red-500 text-sm">{error}</p>}

                    {advice && (
                        <div id="tutorial-seed-result" className="mt-4 p-4 bg-green-50 rounded-lg border border-green-200">
                            <h4 className="font-bold mb-2 text-green-800">Seed Requirement</h4>
                            <div className="grid grid-cols-2 gap-x-4 gap-y-2 mb-2">
                                <div>Required Amount:</div>
                                <div className="font-bold text-lg text-green-600 text-right">{advice.total_seed_required.toFixed(2)} {advice.unit}</div>
                            </div>
                            <p className="text-sm text-gray-600 border-t pt-2 mt-2"><strong>AI Reasoning:</strong> {advice.reasoning}</p>
                            <div className="text-sm text-green-700 mt-3 bg-green-100 p-2 rounded">
                                {advice.additional_advice}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};