import React, { useState } from 'react';
import { IrrigationPlannerIcon, QuestionMarkCircleIcon } from './Icons';
import { getIrrigationAdvice } from '../services/geminiService';
import { IrrigationAdvice } from '../types';
import { useTranslation } from '../contexts/LanguageContext';

interface IrrigationPlannerModalProps {
    onClose: () => void;
    userCrops: string[];
}

const Tooltip: React.FC<{ text: string }> = ({ text }) => (
    <div className="relative group flex items-center ml-1.5">
        <QuestionMarkCircleIcon className="w-4 h-4 text-gray-400 cursor-help" />
        <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-64 bg-gray-800 text-white text-xs rounded py-2 px-3 z-50 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none shadow-lg">
            {text}
        </div>
    </div>
);

export const IrrigationPlannerModal: React.FC<IrrigationPlannerModalProps> = ({ onClose, userCrops }) => {
    const { t } = useTranslation();
    const [crop, setCrop] = useState(userCrops[0] || 'Tomato');
    const [growthStage, setGrowthStage] = useState('Vegetative');
    const [soilType, setSoilType] = useState('Loamy');
    const [lastIrrigation, setLastIrrigation] = useState(new Date().toISOString().split('T')[0]);
    const [rainfall, setRainfall] = useState('0');
    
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
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4 fade-in">
            <div className="bg-white rounded-xl w-full max-w-md max-h-[90vh] flex flex-col">
                <div className="flex justify-between items-center p-4 border-b">
                    <h3 className="font-bold text-lg flex items-center text-gray-800">
                        <IrrigationPlannerIcon className="w-6 h-6 mr-2 text-blue-600" />
                        AI Irrigation Planner
                    </h3>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-700 text-2xl font-bold">&times;</button>
                </div>

                <div className="p-6 space-y-4 overflow-y-auto">
                    <div>
                        <div className="flex items-center mb-1">
                            <label htmlFor="irrigationCrop" className="block text-sm font-medium text-gray-700">Select Crop</label>
                            <Tooltip text={t('tooltips.irrigationPlanner.selectCrop')} />
                        </div>
                        <select id="irrigationCrop" value={crop} onChange={e => setCrop(e.target.value)} className={inputStyle}>
                            {userCrops.map(c => <option key={c}>{c}</option>)}
                            <option>Other</option>
                        </select>
                    </div>
                    <div>
                         <div className="flex items-center mb-1">
                            <label htmlFor="growthStage" className="block text-sm font-medium text-gray-700">Growth Stage</label>
                            <Tooltip text={t('tooltips.irrigationPlanner.growthStage')} />
                        </div>
                        <select id="growthStage" value={growthStage} onChange={e => setGrowthStage(e.target.value)} className={inputStyle}>
                            <option>Initial</option>
                            <option>Vegetative</option>
                            <option>Flowering</option>
                            <option>Fruit Development</option>
                            <option>Maturity</option>
                        </select>
                    </div>
                    <div>
                        <div className="flex items-center mb-1">
                            <label htmlFor="soilType" className="block text-sm font-medium text-gray-700">Soil Type</label>
                            <Tooltip text={t('tooltips.irrigationPlanner.soilType')} />
                        </div>
                        <select id="soilType" value={soilType} onChange={e => setSoilType(e.target.value)} className={inputStyle}>
                            <option>Sandy</option>
                            <option>Loamy</option>
                            <option>Clay</option>
                            <option>Silty</option>
                        </select>
                    </div>
                    <div>
                        <div className="flex items-center mb-1">
                            <label htmlFor="lastIrrigation" className="block text-sm font-medium text-gray-700">Last Irrigation Date</label>
                             <Tooltip text={t('tooltips.irrigationPlanner.lastIrrigation')} />
                        </div>
                        <input type="date" id="lastIrrigation" value={lastIrrigation} onChange={e => setLastIrrigation(e.target.value)} className={inputStyle} />
                    </div>
                    <div>
                        <div className="flex items-center mb-1">
                            <label htmlFor="rainfall" className="block text-sm font-medium text-gray-700">Rainfall (mm) in last 7 days</label>
                            <Tooltip text={t('tooltips.irrigationPlanner.rainfall')} />
                        </div>
                        <input type="number" id="rainfall" value={rainfall} onChange={e => setRainfall(e.target.value)} className={inputStyle} />
                    </div>

                    <button onClick={calculateIrrigation} disabled={isLoading} className="w-full bg-green-600 text-white p-3 rounded-lg font-bold flex items-center justify-center h-12 disabled:bg-gray-400">
                        {isLoading ? <div className="spinner"></div> : 'Get AI Recommendation'}
                    </button>
                    
                    {error && <p className="text-center text-red-500 text-sm">{error}</p>}

                    {advice && (
                        <div className="mt-4 p-4 bg-blue-50 rounded-lg border border-blue-200">
                            <h4 className="font-bold mb-2 text-blue-800">Irrigation Recommendation</h4>
                            <div className="space-y-2">
                                <p className="text-lg font-semibold text-gray-800">{advice.recommendation}</p>
                                {advice.amount_mm > 0 && <p><strong>Amount:</strong> {advice.amount_mm} mm</p>}
                                <p><strong>Next Irrigation:</strong> {advice.next_irrigation_days}</p>
                                <p className="text-sm text-gray-600 border-t pt-2 mt-2"><strong>AI Reasoning:</strong> {advice.reasoning}</p>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};