import React, { useState } from 'react';
import { SeedRateCalculatorIcon, QuestionMarkCircleIcon } from './Icons';
import { getSeedRateAdvice } from '../services/geminiService';
import { SeedRateAdvice } from '../types';
import { useTranslation } from '../contexts/LanguageContext';

interface SeedRateCalculatorModalProps {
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

export const SeedRateCalculatorModal: React.FC<SeedRateCalculatorModalProps> = ({ onClose, userCrops }) => {
    const { t } = useTranslation();
    const [crop, setCrop] = useState(userCrops[0] || 'Tomato');
    const [area, setArea] = useState('1');
    const [plantingMethod, setPlantingMethod] = useState('Direct Seeding');
    const [seedType, setSeedType] = useState('Hybrid');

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
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-700 text-2xl font-bold">&times;</button>
                </div>

                <div className="p-6 space-y-4 overflow-y-auto">
                    <div>
                        <div className="flex items-center mb-1">
                            <label htmlFor="seedCrop" className="block text-sm font-medium text-gray-700">Select Crop</label>
                            <Tooltip text={t('tooltips.seedRateCalc.selectCrop')} />
                        </div>
                        <select id="seedCrop" value={crop} onChange={e => setCrop(e.target.value)} className={inputStyle}>
                            {userCrops.map(c => <option key={c}>{c}</option>)}
                            <option>Other</option>
                        </select>
                    </div>
                    <div>
                         <div className="flex items-center mb-1">
                            <label htmlFor="seedArea" className="block text-sm font-medium text-gray-700">Field Area (acres)</label>
                            <Tooltip text={t('tooltips.seedRateCalc.area')} />
                        </div>
                        <input type="number" id="seedArea" value={area} onChange={e => setArea(e.target.value)} min="0.1" step="0.1" className={inputStyle} />
                    </div>
                    <div>
                         <div className="flex items-center mb-1">
                            <label htmlFor="plantingMethod" className="block text-sm font-medium text-gray-700">Planting Method</label>
                            <Tooltip text={t('tooltips.seedRateCalc.plantingMethod')} />
                        </div>
                        <select id="plantingMethod" value={plantingMethod} onChange={e => setPlantingMethod(e.target.value)} className={inputStyle}>
                            <option>Direct Seeding</option>
                            <option>Transplanting</option>
                            <option>Broadcasting</option>
                            <option>Dibbling</option>
                        </select>
                    </div>
                    <div>
                        <div className="flex items-center mb-1">
                            <label htmlFor="seedType" className="block text-sm font-medium text-gray-700">Seed Type</label>
                            <Tooltip text={t('tooltips.seedRateCalc.seedType')} />
                        </div>
                        <select id="seedType" value={seedType} onChange={e => setSeedType(e.target.value)} className={inputStyle}>
                            <option>Hybrid</option>
                            <option>Improved Variety</option>
                            <option>Traditional Variety</option>
                        </select>
                    </div>

                    <button onClick={handleCalculate} disabled={isLoading} className="w-full bg-green-600 text-white p-3 rounded-lg font-bold flex items-center justify-center h-12 disabled:bg-gray-400">
                        {isLoading ? <div className="spinner"></div> : 'Calculate Seed Requirement'}
                    </button>
                    
                    {error && <p className="text-center text-red-500 text-sm">{error}</p>}

                    {advice && (
                        <div id="seedResults" className="mt-4 p-4 bg-green-50 rounded-lg border border-green-200">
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