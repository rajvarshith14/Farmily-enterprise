

import React, { useState, useEffect } from 'react';
import { FertilizerRecommendation } from '../types';
import { FertilizerCalcIcon, QuestionMarkCircleIcon } from './Icons';
import { useTranslation } from '../contexts/LanguageContext';
import { getFertilizerRecommendation } from '../services/geminiService';
import { InlineAIGuidance } from './InlineAIGuidance';
import { FarmerAIProfile, User } from '../types';
import { TutorialOverlay } from './tutorial/TutorialOverlay';

const allCrops = ["Tomato", "Paddy (Rice)", "Wheat", "Maize", "Cotton", "Sugarcane", "Onion", "Potato"];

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

export const FertilizerCalculatorModal: React.FC<{ onClose: () => void; user?: User }> = ({ onClose, user }) => {
    const { t } = useTranslation();
    
    // Parse Profile
    const [userProfile, setUserProfile] = useState<FarmerAIProfile | null>(() => {
        if (user?.aiProfile) return user.aiProfile;
        const stored = localStorage.getItem('farmily_ai_profile');
        return stored ? JSON.parse(stored) : null;
    });

    const [crop, setCrop] = useState('Tomato');
    const [area, setArea] = useState('1');
    const [soilN, setSoilN] = useState('');
    const [soilP, setSoilP] = useState('');
    const [soilK, setSoilK] = useState('');
    const [recommendation, setRecommendation] = useState<FertilizerRecommendation | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');
    const [focusedInput, setFocusedInput] = useState<string | null>(null);
    const [forceReplayTutorial, setForceReplayTutorial] = useState(false);

    // Pre-fill from profile
    useEffect(() => {
        if (userProfile) {
            if (userProfile.mainCrop && allCrops.includes(userProfile.mainCrop)) setCrop(userProfile.mainCrop);
            if (userProfile.landSize) {
                const num = parseFloat(userProfile.landSize);
                if (!isNaN(num)) setArea(num.toString());
            }
        }
    }, [userProfile]);

    const handleCalculate = async () => {
        const areaAcres = parseFloat(area);
        if (isNaN(areaAcres) || areaAcres <= 0) {
            setError('Please enter a valid field area.');
            return;
        }
        setError('');
        setIsLoading(true);
        setRecommendation(null);
        
        try {
             // Mock soil type and weather since we don't have inputs for them right now, but pass soil test
             const soilTest = {
                 n: soilN ? parseFloat(soilN) : undefined,
                 p: soilP ? parseFloat(soilP) : undefined,
                 k: soilK ? parseFloat(soilK) : undefined,
             };
             const result = await getFertilizerRecommendation(crop, areaAcres, soilTest, "Unknown", null);
             setRecommendation(result);
        } catch (err: any) {
             setError(err.message || 'Failed to get fertilizer recommendation.');
        } finally {
             setIsLoading(false);
        }
    };

    const renderRecommendation = () => {
        if (!recommendation) return null;

        return (
            <div className="mt-6 p-4 bg-green-50 rounded-lg border border-green-200">
                <h3 className="font-bold text-lg text-gray-800 mb-2">Recommended Fertilizer Application</h3>
                <ul className="space-y-2 text-gray-700">
                    <li className="flex items-start">
                        <span className="font-bold text-green-700 w-32 shrink-0">Nitrogen (N):</span>
                        <div>
                            <strong>{recommendation.nitrogen.quantity_kg.toFixed(1)} kg</strong>
                            <p className="text-sm text-gray-600">{recommendation.nitrogen.application_details}</p>
                        </div>
                    </li>
                    <li className="flex items-start">
                        <span className="font-bold text-blue-700 w-32 shrink-0">Phosphorus (P₂O₅):</span>
                        <div>
                            <strong>{recommendation.phosphorus.quantity_kg.toFixed(1)} kg</strong>
                            <p className="text-sm text-gray-600">{recommendation.phosphorus.application_details}</p>
                        </div>
                    </li>
                    <li className="flex items-start">
                        <span className="font-bold text-orange-700 w-32 shrink-0">Potassium (K₂O):</span>
                        <div>
                            <strong>{recommendation.potassium.quantity_kg.toFixed(1)} kg</strong>
                            <p className="text-sm text-gray-600">{recommendation.potassium.application_details}</p>
                        </div>
                    </li>
                </ul>
                <p className="mt-4 text-sm text-gray-600 bg-gray-100 p-2 rounded-md">{recommendation.general_advice}</p>
            </div>
        );
    }


    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4 fade-in">
            <div className="bg-white rounded-xl w-full max-w-md max-h-[90vh] flex flex-col">
                <div className="flex justify-between items-center p-4 border-b">
                    <h3 className="font-bold text-lg flex items-center text-gray-800">
                        <FertilizerCalcIcon className="w-6 h-6 mr-2 text-teal-500" />
                        Fertilizer Calculator
                    </h3>
                    <div className="flex items-center gap-3">
                        <button onClick={() => setForceReplayTutorial(prev => !prev)} className="text-[10px] underline text-gray-500 hover:text-gray-800">
                            {t('tutorial.showMeAgain')}
                        </button>
                        <button onClick={onClose} className="text-gray-400 hover:text-gray-700 text-2xl font-bold">&times;</button>
                    </div>
                </div>

                <div className="p-6 space-y-4 overflow-y-auto relative">
                    <TutorialOverlay toolId="fertilizer-calc" forceReplay={forceReplayTutorial} />
                    <InlineAIGuidance 
                        toolName="Fertilizer Calculator" 
                        userProfile={userProfile} 
                        validationError={error} 
                        toolResult={recommendation} 
                        inputValues={{ crop, area, soilN, soilP, soilK }} 
                    />
                    
                    <div>
                        <div className="flex items-center mb-1">
                            <label className="block text-sm font-medium text-gray-700">Crop Type</label>
                            <Tooltip text={t('tooltips.fertilizerCalc.cropType')} />
                        </div>
                        <select
                            id="tutorial-fert-crop"
                            value={crop}
                            onChange={(e) => setCrop(e.target.value)}
                            onFocus={() => setFocusedInput('crop')}
                            onBlur={() => setFocusedInput(null)}
                            className="w-full p-3 border border-gray-300 rounded-lg bg-gray-50 focus:ring-2 focus:ring-green-500 focus:border-green-500"
                        >
                            {allCrops.map(c => <option key={c} value={c}>{c}</option>)}
                        </select>
                        {userProfile?.mainCrop === crop && <span className="inline-block mt-1 bg-green-100 text-green-800 text-[10px] px-2 py-0.5 rounded font-bold">From your profile</span>}
                        {focusedInput === 'crop' && <p className="text-xs text-amber-600 mt-1 mt-1 fade-in">{t('tooltips.fertilizerCalc.cropType')}</p>}
                    </div>

                    <div>
                        <div className="flex items-center mb-1">
                            <label className="block text-sm font-medium text-gray-700">Field Area (acres)</label>
                            <Tooltip text={t('tooltips.fertilizerCalc.area')} />
                        </div>
                        <input
                            id="tutorial-fert-area"
                            type="number"
                            value={area}
                            onChange={(e) => setArea(e.target.value)}
                            onFocus={() => setFocusedInput('area')}
                            onBlur={() => setFocusedInput(null)}
                            placeholder="e.g., 1.5"
                            className="w-full p-3 border border-gray-300 rounded-lg bg-gray-50 focus:ring-2 focus:ring-green-500 focus:border-green-500"
                        />
                        {userProfile?.landSize?.toString() === area && <span className="inline-block mt-1 bg-green-100 text-green-800 text-[10px] px-2 py-0.5 rounded font-bold">From your profile</span>}
                        {focusedInput === 'area' && <p className="text-xs text-amber-600 mt-1 mt-1 fade-in">{t('tooltips.fertilizerCalc.area')}</p>}
                    </div>

                    <div>
                        <div className="flex items-center mb-1">
                            <label className="block text-sm font-medium text-gray-700">Soil Test Results (optional)</label>
                            <Tooltip text={t('tooltips.fertilizerCalc.soilTest')} />
                        </div>
                        <div className="grid grid-cols-3 gap-2">
                            <input
                                type="number"
                                value={soilN}
                                onChange={(e) => setSoilN(e.target.value)}
                                onFocus={() => setFocusedInput('soil')}
                                onBlur={() => setFocusedInput(null)}
                                placeholder="N (kg/ha)"
                                className="w-full p-3 border border-gray-300 rounded-lg text-center bg-gray-50 focus:ring-2 focus:ring-green-500 focus:border-green-500"
                            />
                            <input
                                type="number"
                                value={soilP}
                                onChange={(e) => setSoilP(e.target.value)}
                                onFocus={() => setFocusedInput('soil')}
                                onBlur={() => setFocusedInput(null)}
                                placeholder="P (kg/ha)"
                                className="w-full p-3 border border-gray-300 rounded-lg text-center bg-gray-50 focus:ring-2 focus:ring-green-500 focus:border-green-500"
                            />
                            <input
                                type="number"
                                value={soilK}
                                onChange={(e) => setSoilK(e.target.value)}
                                onFocus={() => setFocusedInput('soil')}
                                onBlur={() => setFocusedInput(null)}
                                placeholder="K (kg/ha)"
                                className="w-full p-3 border border-gray-300 rounded-lg text-center bg-gray-50 focus:ring-2 focus:ring-green-500 focus:border-green-500"
                            />
                        </div>
                        {focusedInput === 'soil' && <p className="text-xs text-amber-600 mt-1 fade-in">{t('tooltips.fertilizerCalc.soilTest')}</p>}
                    </div>

                    {/* error message handled by inline guidance now, but button still needs space */}

                    <button
                        id="tutorial-fert-calc-btn"
                        onClick={handleCalculate}
                        disabled={isLoading}
                        className="w-full p-3 bg-green-600 text-white rounded-lg font-bold hover:bg-green-700 disabled:bg-gray-400 flex items-center justify-center"
                    >
                        {isLoading ? (
                            <div className="spinner"></div>
                        ) : (
                            'Calculate Requirements'
                        )}
                    </button>

                    <div id="tutorial-fert-result">
                        {renderRecommendation()}
                    </div>

                </div>
            </div>
        </div>
    );
};