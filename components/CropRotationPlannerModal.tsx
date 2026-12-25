import React, { useState } from 'react';
import { CropRotationPlannerIcon, QuestionMarkCircleIcon } from './Icons';
import { getCropRotationPlan } from '../services/geminiService';
import { CropRotationPlan, FarmerAIProfile, User } from '../types';
import { useTranslation } from '../contexts/LanguageContext';
import { InlineAIGuidance } from './InlineAIGuidance';
import { TutorialOverlay } from './tutorial/TutorialOverlay';

interface CropRotationPlannerModalProps {
    onClose: () => void;
    userCrops: string[];
    user?: User;
}

const fieldIssueOptions = [
    "Soil-borne diseases",
    "Nutrient depletion",
    "Weed problems",
    "Pest buildup"
];

const seasonOptions = ["Kharif", "Rabi", "Zaid"];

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

export const CropRotationPlannerModal: React.FC<CropRotationPlannerModalProps> = ({ onClose, userCrops, user }) => {
    const { t } = useTranslation();

    const [userProfile, setUserProfile] = useState<FarmerAIProfile | null>(() => {
        if (user?.aiProfile) return user.aiProfile;
        const stored = localStorage.getItem('farmily_ai_profile');
        return stored ? JSON.parse(stored) : null;
    });

    const [currentCrop, setCurrentCrop] = useState(userCrops[0] || 'Tomato');
    const [fieldIssues, setFieldIssues] = useState<string[]>([]);
    const [availableSeasons, setAvailableSeasons] = useState<string[]>(["Kharif", "Rabi"]);
    const [focusedInput, setFocusedInput] = useState<string | null>(null);
    const [forceReplayTutorial, setForceReplayTutorial] = useState(false);

    React.useEffect(() => {
        if (userProfile && userProfile.mainCrop) {
            setCurrentCrop(userProfile.mainCrop);
        }
    }, [userProfile]);

    const [plan, setPlan] = useState<CropRotationPlan | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');

    const handleIssueChange = (issue: string) => {
        setFieldIssues(prev =>
            prev.includes(issue) ? prev.filter(i => i !== issue) : [...prev, issue]
        );
    };

    const handleSeasonChange = (season: string) => {
        setAvailableSeasons(prev =>
            prev.includes(season) ? prev.filter(s => s !== season) : [...prev, season]
        );
    };

    const generatePlan = async () => {
        if (!currentCrop) {
            setError("Please select your current crop.");
            return;
        }

        setIsLoading(true);
        setError('');
        setPlan(null);

        try {
            const result = await getCropRotationPlan(currentCrop, fieldIssues, availableSeasons);
            setPlan(result);
        } catch (err: any) {
            setError(err.message || 'Failed to generate a crop rotation plan.');
        } finally {
            setIsLoading(false);
        }
    };

    const inputStyle = "w-full p-2 border rounded-lg bg-gray-50 text-gray-900 focus:ring-2 focus:ring-green-500";

    return (
        <div className="fixed inset-0 bg-black bg-opacity-60 z-50 flex items-center justify-center p-4 fade-in">
            <div className="bg-white rounded-2xl w-full max-w-lg max-h-[90vh] flex flex-col shadow-2xl">
                <div className="flex justify-between items-center p-6 border-b bg-amber-50/50 rounded-t-2xl">
                    <div>
                        <h3 className="font-extrabold text-xl flex items-center text-amber-900">
                            <CropRotationPlannerIcon className="w-7 h-7 mr-3 text-amber-600" />
                            Smart Crop Rotation
                        </h3>
                        <p className="text-xs text-amber-600 mt-1 ml-10 font-medium">Design sustainable sequential planting cycles</p>
                    </div>
                    <div className="flex items-center gap-3">
                        <button onClick={() => setForceReplayTutorial(prev => !prev)} className="text-[10px] underline text-gray-500 hover:text-gray-800">
                            {t('tutorial.showMeAgain')}
                        </button>
                        <button onClick={onClose} className="text-gray-400 hover:text-gray-700 text-3xl font-light">&times;</button>
                    </div>
                </div>

                <div className="p-6 space-y-6 overflow-y-auto relative">
                    <TutorialOverlay toolId="crop-rotation-planner" forceReplay={forceReplayTutorial} />
                    <InlineAIGuidance 
                        toolName="Crop Rotation Planner" 
                        userProfile={userProfile} 
                        validationError={error} 
                        toolResult={plan} 
                        inputValues={{ currentCrop, fieldIssues: fieldIssues.join(','), availableSeasons: availableSeasons.join(',') }} 
                    />

                    {/* Current Setup */}
                    <div className="space-y-1">
                        <label className="text-xs font-bold text-gray-600 uppercase tracking-widest flex items-center">
                            Anchor Crop
                        </label>
                        <select id="tutorial-rot-crop" onFocus={() => setFocusedInput('crop')} onBlur={() => setFocusedInput(null)} value={currentCrop} onChange={e => setCurrentCrop(e.target.value)} className="w-full p-4 rounded-xl bg-gray-50 border-0 ring-1 ring-gray-200 focus:ring-2 focus:ring-amber-500 font-bold text-gray-800 shadow-sm">
                            {userCrops.map(c => <option key={c}>{c}</option>)}
                            <option>Other Crop Context</option>
                        </select>
                        {userProfile?.mainCrop === currentCrop && <span className="inline-block mt-1 bg-green-100 text-green-800 text-[10px] px-2 py-0.5 rounded font-bold">From your profile</span>}
                        {focusedInput === 'crop' && <p className="text-xs text-amber-600 mt-1 fade-in">{t('tooltips.cropRotation.currentCrop')}</p>}
                    </div>

                    {/* Problem Setup with Chips */}
                    <div className="space-y-2">
                        <label className="text-xs font-bold text-gray-600 uppercase tracking-widest flex items-center">
                            Field Challenges (Optional) <Tooltip text={t('tooltips.cropRotation.fieldIssues')} />
                        </label>
                        <div className="flex flex-wrap gap-2">
                            {fieldIssueOptions.map(issue => (
                                <button
                                    key={issue}
                                    onClick={() => handleIssueChange(issue)}
                                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all border ${fieldIssues.includes(issue)
                                            ? 'bg-rose-100 text-rose-800 border-rose-200 shadow-sm ring-1 ring-rose-300'
                                            : 'bg-white text-gray-500 border-gray-200 hover:bg-gray-50'
                                        }`}
                                >
                                    {fieldIssues.includes(issue) && '✓ '} {issue}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Season Layout */}
                    <div className="space-y-2">
                        <label className="text-xs font-bold text-gray-600 uppercase tracking-widest flex items-center">
                            Active Seasons <Tooltip text={t('tooltips.cropRotation.availableSeasons')} />
                        </label>
                        <div className="flex flex-wrap gap-2">
                            {seasonOptions.map(season => (
                                <button
                                    key={season}
                                    onClick={() => handleSeasonChange(season)}
                                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all border ${availableSeasons.includes(season)
                                            ? 'bg-amber-100 text-amber-800 border-amber-200 shadow-sm ring-1 ring-amber-300'
                                            : 'bg-white text-gray-500 border-gray-200 hover:bg-gray-50'
                                        }`}
                                >
                                    {availableSeasons.includes(season) && '✓ '} {season}
                                </button>
                            ))}
                        </div>
                    </div>

                    <button id="tutorial-rot-btn" onClick={generatePlan} disabled={isLoading} className="w-full bg-amber-500 text-white p-4 rounded-xl font-black uppercase tracking-widest text-sm hover:bg-amber-600 transition-colors shadow-lg shadow-amber-200/50 flex items-center justify-center disabled:opacity-50">
                        {isLoading ? <div className="spinner mr-2"></div> : 'Architect Strategy'}
                    </button>

                    {error && <p className="text-center text-red-500 text-sm font-medium bg-red-50 p-3 rounded-lg">{error}</p>}

                    {plan && (
                        <div id="tutorial-rot-result" className="mt-6 animate-fade-in relative">
                            <h4 className="font-extrabold text-amber-900 mb-3 text-lg">Recommended Lifecycle</h4>
                            <p className="text-sm text-gray-600 mb-5 bg-amber-50 p-3 rounded-lg border border-amber-100">{plan.benefits}</p>

                            <div className="space-y-4">
                                {plan.plan.map((item, index) => (
                                    <div key={index} className="flex relative">
                                        <div className="flex flex-col items-center mr-4">
                                            <div className="w-4 h-4 rounded-full bg-amber-400 ring-4 ring-amber-100 z-10"></div>
                                            {index !== plan.plan.length - 1 && <div className="w-0.5 h-full bg-amber-100 -mt-1"></div>}
                                        </div>
                                        <div className="bg-white border border-gray-100 pb-4 pt-1 px-4 rounded-xl shadow-sm flex-1 mb-2">
                                            <div className="flex justify-between items-end mb-2">
                                                <span className="text-xs font-black text-amber-600 uppercase tracking-widest">{item.season}</span>
                                                <span className="text-lg font-black text-gray-800">{item.crop}</span>
                                            </div>
                                            <p className="text-sm text-gray-600">{item.reason}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            {plan.additional_tips && (
                                <div className="mt-6 flex items-start bg-blue-50 p-4 rounded-xl border border-blue-100">
                                    <div className="text-blue-500 text-lg mr-3">💡</div>
                                    <p className="text-sm text-blue-900 font-medium">{plan.additional_tips}</p>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};