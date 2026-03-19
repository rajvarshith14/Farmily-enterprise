import React, { useState } from 'react';
import { CropRotationPlannerIcon, QuestionMarkCircleIcon } from './Icons';
import { getCropRotationPlan } from '../services/geminiService';
import { CropRotationPlan } from '../types';
import { useTranslation } from '../contexts/LanguageContext';

interface CropRotationPlannerModalProps {
    onClose: () => void;
    userCrops: string[];
}

const fieldIssueOptions = [
    "Soil-borne diseases",
    "Nutrient depletion",
    "Weed problems",
    "Pest buildup"
];

const seasonOptions = ["Kharif", "Rabi", "Zaid"];

const Tooltip: React.FC<{ text: string }> = ({ text }) => (
    <div className="relative group flex items-center ml-1.5">
        <QuestionMarkCircleIcon className="w-4 h-4 text-gray-400 cursor-help" />
        <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-64 bg-gray-800 text-white text-xs rounded py-2 px-3 z-50 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none shadow-lg">
            {text}
        </div>
    </div>
);

export const CropRotationPlannerModal: React.FC<CropRotationPlannerModalProps> = ({ onClose, userCrops }) => {
    const { t } = useTranslation();
    const [currentCrop, setCurrentCrop] = useState(userCrops[0] || 'Tomato');
    const [fieldIssues, setFieldIssues] = useState<string[]>([]);
    const [availableSeasons, setAvailableSeasons] = useState<string[]>(["Kharif", "Rabi"]);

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
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4 fade-in">
            <div className="bg-white rounded-xl w-full max-w-md max-h-[90vh] flex flex-col">
                <div className="flex justify-between items-center p-4 border-b">
                    <h3 className="font-bold text-lg flex items-center text-gray-800">
                        <CropRotationPlannerIcon className="w-6 h-6 mr-2 text-purple-600" />
                        AI Crop Rotation Planner
                    </h3>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-700 text-2xl font-bold">&times;</button>
                </div>

                <div className="p-6 space-y-4 overflow-y-auto">
                    <div>
                        <div className="flex items-center mb-1">
                            <label htmlFor="currentCrop" className="block text-sm font-medium text-gray-700">Current Main Crop</label>
                             <Tooltip text={t('tooltips.cropRotation.currentCrop')} />
                        </div>
                        <select id="currentCrop" value={currentCrop} onChange={e => setCurrentCrop(e.target.value)} className={inputStyle}>
                            {userCrops.map(c => <option key={c}>{c}</option>)}
                            <option>Other</option>
                        </select>
                    </div>

                    <div>
                        <div className="flex items-center mb-1">
                            <label className="block text-sm font-medium text-gray-700">Field Issues (optional)</label>
                             <Tooltip text={t('tooltips.cropRotation.fieldIssues')} />
                        </div>
                        <div className="space-y-2 mt-2">
                            {fieldIssueOptions.map(issue => (
                                <label key={issue} className="flex items-center text-gray-700">
                                    <input type="checkbox" className="mr-2 h-4 w-4" checked={fieldIssues.includes(issue)} onChange={() => handleIssueChange(issue)} />
                                    {issue}
                                </label>
                            ))}
                        </div>
                    </div>

                    <div>
                        <div className="flex items-center mb-1">
                            <label className="block text-sm font-medium text-gray-700">Available Seasons</label>
                             <Tooltip text={t('tooltips.cropRotation.availableSeasons')} />
                        </div>
                        <div className="grid grid-cols-3 gap-2 mt-2">
                            {seasonOptions.map(season => (
                                <label key={season} className="flex items-center text-gray-700">
                                    <input type="checkbox" className="mr-2 h-4 w-4" checked={availableSeasons.includes(season)} onChange={() => handleSeasonChange(season)} />
                                    {season}
                                </label>
                            ))}
                        </div>
                    </div>

                    <button onClick={generatePlan} disabled={isLoading} className="w-full bg-green-600 text-white p-3 rounded-lg font-bold flex items-center justify-center h-12 disabled:bg-gray-400">
                        {isLoading ? <div className="spinner"></div> : 'Generate Rotation Plan'}
                    </button>

                    {error && <p className="text-center text-red-500 text-sm">{error}</p>}

                    {plan && (
                        <div id="rotationResults" className="mt-4 p-4 bg-purple-50 rounded-lg border border-purple-200">
                            <h4 className="font-bold mb-3 text-purple-800">Recommended 2-Year Crop Rotation</h4>
                            <p className="text-sm text-gray-700 mb-4">{plan.benefits}</p>
                            <div className="space-y-3">
                                {plan.plan.map((item, index) => (
                                    <div key={index} className="border-l-4 border-purple-400 pl-3 py-1">
                                        <div className="font-bold text-gray-800">{item.season}: {item.crop}</div>
                                        <div className="text-xs text-gray-600">{item.reason}</div>
                                    </div>
                                ))}
                            </div>
                            <div className="mt-4 text-sm text-purple-700 bg-purple-100 p-2 rounded">
                                <strong>Tip:</strong> {plan.additional_tips}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};