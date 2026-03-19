

import React, { useState } from 'react';
import { FertilizerRecommendation } from '../types';
import { getFertilizerRecommendation } from '../services/geminiService';
import { FertilizerCalcIcon, QuestionMarkCircleIcon } from './Icons';
import { useTranslation } from '../contexts/LanguageContext';

const allCrops = ["Tomato", "Paddy (Rice)", "Wheat", "Maize", "Cotton", "Sugarcane", "Onion", "Potato"];

const Tooltip: React.FC<{ text: string }> = ({ text }) => (
    <div className="relative group flex items-center ml-1.5">
        <QuestionMarkCircleIcon className="w-4 h-4 text-gray-400 cursor-help" />
        <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-64 bg-gray-800 text-white text-xs rounded py-2 px-3 z-50 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none shadow-lg">
            {text}
        </div>
    </div>
);

export const FertilizerCalculatorModal: React.FC<{ onClose: () => void }> = ({ onClose }) => {
    const { t } = useTranslation();
    const [crop, setCrop] = useState('Tomato');
    const [area, setArea] = useState('1');
    const [soilN, setSoilN] = useState('');
    const [soilP, setSoilP] = useState('');
    const [soilK, setSoilK] = useState('');
    const [recommendation, setRecommendation] = useState<FertilizerRecommendation | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');

    const handleCalculate = async () => {
        const areaAcres = parseFloat(area);
        if (isNaN(areaAcres) || areaAcres <= 0) {
            setError('Please enter a valid field area.');
            return;
        }
        setError('');
        setIsLoading(true);
        setRecommendation(null);

        const soilTest = {
            n: soilN ? parseFloat(soilN) : undefined,
            p: soilP ? parseFloat(soilP) : undefined,
            k: soilK ? parseFloat(soilK) : undefined,
        };

        try {
            const result = await getFertilizerRecommendation(crop, areaAcres, soilTest);
            setRecommendation(result);
        } catch (err: any) {
            setError(err.message || 'Failed to calculate fertilizer requirements.');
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
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-700 text-2xl font-bold">&times;</button>
                </div>

                <div className="p-6 space-y-4 overflow-y-auto">
                    <div>
                        <div className="flex items-center mb-1">
                            <label className="block text-sm font-medium text-gray-700">Crop Type</label>
                            <Tooltip text={t('tooltips.fertilizerCalc.cropType')} />
                        </div>
                        <select
                            value={crop}
                            onChange={(e) => setCrop(e.target.value)}
                            className="w-full p-3 border border-gray-300 rounded-lg bg-gray-50 focus:ring-2 focus:ring-green-500 focus:border-green-500"
                        >
                            {allCrops.map(c => <option key={c} value={c}>{c}</option>)}
                        </select>
                    </div>

                    <div>
                        <div className="flex items-center mb-1">
                            <label className="block text-sm font-medium text-gray-700">Field Area (acres)</label>
                            <Tooltip text={t('tooltips.fertilizerCalc.area')} />
                        </div>
                        <input
                            type="number"
                            value={area}
                            onChange={(e) => setArea(e.target.value)}
                            placeholder="e.g., 1.5"
                            className="w-full p-3 border border-gray-300 rounded-lg bg-gray-50 focus:ring-2 focus:ring-green-500 focus:border-green-500"
                        />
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
                                placeholder="N (kg/ha)"
                                className="w-full p-3 border border-gray-300 rounded-lg text-center bg-gray-50 focus:ring-2 focus:ring-green-500 focus:border-green-500"
                            />
                            <input
                                type="number"
                                value={soilP}
                                onChange={(e) => setSoilP(e.target.value)}
                                placeholder="P (kg/ha)"
                                className="w-full p-3 border border-gray-300 rounded-lg text-center bg-gray-50 focus:ring-2 focus:ring-green-500 focus:border-green-500"
                            />
                            <input
                                type="number"
                                value={soilK}
                                onChange={(e) => setSoilK(e.target.value)}
                                placeholder="K (kg/ha)"
                                className="w-full p-3 border border-gray-300 rounded-lg text-center bg-gray-50 focus:ring-2 focus:ring-green-500 focus:border-green-500"
                            />
                        </div>
                    </div>
                    
                    {error && <p className="text-sm text-red-500 text-center">{error}</p>}

                    <button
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
                    
                    {renderRecommendation()}

                </div>
            </div>
        </div>
    );
};