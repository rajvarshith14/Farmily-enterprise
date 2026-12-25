import React, { useState, useEffect } from 'react';
import { CalendarIcon, QuestionMarkCircleIcon } from './Icons';
import { getHarvestPlan } from '../services/geminiService';
import { HarvestPlan, LocationInfo, FarmerAIProfile, User } from '../types';
import { fetchWeatherData } from '../services/geminiService';
import { useTranslation } from '../contexts/LanguageContext';
import { InlineAIGuidance } from './InlineAIGuidance';
import { TutorialOverlay } from './tutorial/TutorialOverlay';

interface HarvestPlannerModalProps {
    onClose: () => void;
    userCrops: string[];
    locationInfo: LocationInfo | null;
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

export const HarvestPlannerModal: React.FC<HarvestPlannerModalProps> = ({ onClose, userCrops, locationInfo, user }) => {
    const { t } = useTranslation();
    
    const [userProfile, setUserProfile] = useState<FarmerAIProfile | null>(() => {
        if (user?.aiProfile) return user.aiProfile;
        const stored = localStorage.getItem('farmily_ai_profile');
        return stored ? JSON.parse(stored) : null;
    });

    // Default planting date to 30 days ago
    const defaultPlantingDate = new Date();
    defaultPlantingDate.setDate(defaultPlantingDate.getDate() - 30);

    const [crop, setCrop] = useState(userCrops[0] || 'Tomato');
    const [plantingDate, setPlantingDate] = useState(defaultPlantingDate.toISOString().split('T')[0]);
    const [currentStage, setCurrentStage] = useState('Flowering');
    const [focusedInput, setFocusedInput] = useState<string | null>(null);
    const [forceReplayTutorial, setForceReplayTutorial] = useState(false);

    useEffect(() => {
        if (userProfile && userProfile.mainCrop) {
            setCrop(userProfile.mainCrop);
        }
    }, [userProfile]);
    
    const [plan, setPlan] = useState<HarvestPlan | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');

    const calculateHarvest = async () => {
        if (!locationInfo?.lat || !locationInfo?.lon) {
            setError("Location is not available. Please ensure location services are enabled to get weather-adjusted advice.");
            return;
        }

        setIsLoading(true);
        setError('');
        setPlan(null);

        try {
            const weatherData = await fetchWeatherData(locationInfo.lat, locationInfo.lon);
            const result = await getHarvestPlan(crop, plantingDate, currentStage, weatherData);
            setPlan(result);
        } catch (err: any) {
            setError(err.message || 'Failed to get harvest plan.');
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
                        <CalendarIcon className="w-6 h-6 mr-2 text-orange-600" />
                        AI Harvest Planner
                    </h3>
                    <div className="flex items-center gap-3">
                        <button onClick={() => setForceReplayTutorial(prev => !prev)} className="text-[10px] underline text-gray-500 hover:text-gray-800">
                            {t('tutorial.showMeAgain')}
                        </button>
                        <button onClick={onClose} className="text-gray-400 hover:text-gray-700 text-2xl font-bold">&times;</button>
                    </div>
                </div>

                <div className="p-6 space-y-4 overflow-y-auto relative">
                    <TutorialOverlay toolId="harvest-planner" forceReplay={forceReplayTutorial} />
                    <InlineAIGuidance 
                        toolName="Harvest Planner" 
                        userProfile={userProfile} 
                        validationError={error} 
                        toolResult={plan} 
                        inputValues={{ crop, plantingDate, currentStage }} 
                    />
                    
                    <div>
                        <div className="flex items-center mb-1">
                            <label htmlFor="harvestCrop" className="block text-sm font-medium text-gray-700">Select Crop</label>
                            <Tooltip text={t('tooltips.harvestPlanner.selectCrop')} />
                        </div>
                        <select id="harvestCrop" value={crop} onFocus={() => setFocusedInput('crop')} onBlur={() => setFocusedInput(null)} onChange={e => setCrop(e.target.value)} className={inputStyle}>
                            {userCrops.map(c => <option key={c}>{c}</option>)}
                            <option>Other</option>
                        </select>
                        {userProfile?.mainCrop === crop && <span className="inline-block mt-1 bg-green-100 text-green-800 text-[10px] px-2 py-0.5 rounded font-bold">From your profile</span>}
                        {focusedInput === 'crop' && <p className="text-xs text-amber-600 mt-1 fade-in">{t('tooltips.harvestPlanner.selectCrop')}</p>}
                    </div>
                    <div>
                        <div className="flex items-center mb-1">
                            <label htmlFor="plantingDate" className="block text-sm font-medium text-gray-700">Planting Date</label>
                        </div>
                        <input type="date" id="tutorial-harvest-date" onFocus={() => setFocusedInput('date')} onBlur={() => setFocusedInput(null)} value={plantingDate} onChange={e => setPlantingDate(e.target.value)} className={inputStyle} />
                        {focusedInput === 'date' && <p className="text-xs text-amber-600 mt-1 fade-in">{t('tooltips.harvestPlanner.plantingDate')}</p>}
                    </div>
                    <div>
                        <div className="flex items-center mb-1">
                            <label htmlFor="currentStage" className="block text-sm font-medium text-gray-700">Current Growth Stage</label>
                        </div>
                        <select id="currentStage" value={currentStage} onFocus={() => setFocusedInput('stage')} onBlur={() => setFocusedInput(null)} onChange={e => setCurrentStage(e.target.value)} className={inputStyle}>
                            <option>Germination</option>
                            <option>Vegetative</option>
                            <option>Flowering</option>
                            <option>Fruit Development</option>
                            <option>Maturity</option>
                        </select>
                        {focusedInput === 'stage' && <p className="text-xs text-amber-600 mt-1 fade-in">{t('tooltips.harvestPlanner.currentStage')}</p>}
                    </div>
                    
                    {/* Move the button to bottom */}
                    <div className="pt-4">
                        <button id="tutorial-harvest-btn" onClick={calculateHarvest} disabled={isLoading} className="w-full bg-green-600 text-white p-3 rounded-lg font-bold flex items-center justify-center h-12 disabled:bg-gray-400">
                            {isLoading ? <div className="spinner"></div> : 'Plan My Harvest'}
                        </button>
                    </div>
                    
                    {error && <p className="text-center text-red-500 text-sm">{error}</p>}

                    {plan && (
                        <div id="tutorial-harvest-result" className="mt-4 p-4 bg-yellow-50 rounded-lg border border-yellow-200">
                            <h4 className="font-bold mb-3 text-yellow-800">Your Harvest Plan</h4>
                            <div className="space-y-3">
                                <div className="text-center bg-white p-3 rounded-md">
                                    <div className="text-sm text-gray-500">Estimated Harvest Date</div>
                                    <div className="text-xl font-bold text-green-600">{plan.estimated_harvest_date}</div>
                                    <div className="text-sm text-gray-600">({plan.days_to_harvest > 0 ? `in ~${plan.days_to_harvest} days` : 'Ready now!'})</div>
                                </div>
                                <div>
                                    <h5 className="font-semibold text-gray-800 mb-1">Key Indicators to Watch For:</h5>
                                    <ul className="list-disc list-inside text-sm text-gray-700 space-y-1">
                                        {plan.key_indicators.map((indicator, index) => <li key={index}>{indicator}</li>)}
                                    </ul>
                                </div>
                                <div className="border-t pt-3">
                                    <h5 className="font-semibold text-gray-800 mb-1">Post-Harvest Tips:</h5>
                                    <p className="text-sm text-gray-700">{plan.post_harvest_tips}</p>
                                </div>
                                <div className="border-t pt-3">
                                    <h5 className="font-semibold text-gray-800 mb-1">Market Tip:</h5>
                                    <p className="text-sm text-gray-700">{plan.market_considerations}</p>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};