import React, { useState, useEffect } from 'react';
import { LocationInfo, CropCareGuide } from '../types';
import { getAIWeatherAdjustedCropCareGuide, fetchWeatherData } from '../services/geminiService';
import { CropCareIcon } from './Icons';

const allCrops = {
  "Vegetables": ["Tomato", "Onion", "Potato", "Brinjal", "Lady's Finger", "Cabbage", "Cauliflower", "Chilli"],
  "Fruits": ["Mango", "Banana", "Grapes", "Apple", "Orange", "Papaya", "Watermelon"],
  "Grains": ["Paddy (Rice)", "Wheat", "Maize", "Sorghum (Jowar)", "Pearl Millet (Bajra)"],
  "Pulses": ["Chickpea (Gram)", "Pigeon Pea (Tur)", "Lentil (Masur)", "Mung Bean"],
  "Commercial": ["Cotton", "Sugarcane", "Jute", "Tobacco"],
};

// --- Main Modal Component ---
export const CropCareModal: React.FC<{
    onClose: () => void;
    locationInfo: LocationInfo | null;
    onConsultDoctor: () => void;
}> = ({ onClose, locationInfo, onConsultDoctor }) => {
    const [selectedCategory, setSelectedCategory] = useState<keyof typeof allCrops | ''>('Vegetables');
    const [selectedCrop, setSelectedCrop] = useState('Tomato');
    const [guide, setGuide] = useState<CropCareGuide | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    
    const guideSections = guide ? [
        { id: 'planting_guide', title: 'Planting Guide', content: guide.planting_guide, color: 'text-green-600' },
        { id: 'watering_requirements', title: 'Watering Requirements', content: guide.watering_requirements, color: 'text-blue-600' },
        { id: 'fertilizing_schedule', title: 'Fertilizing Schedule', content: guide.fertilizing_schedule, color: 'text-purple-600' },
        { id: 'common_pests', title: 'Common Pests', content: guide.common_pests, color: 'text-red-600' },
        { id: 'disease_management', title: 'Disease Management', content: guide.disease_management, color: 'text-orange-600' }
    ] : [];
    
    const handleFetchGuide = async () => {
        if (!locationInfo?.lat || !locationInfo?.lon) {
            setError("Your location has not been detected yet. Please wait or check your browser permissions.");
            return;
        }
        if (!selectedCrop) {
            setError("Please select a crop first.");
            return;
        }

        setIsLoading(true);
        setError(null);
        setGuide(null);
        try {
            const weatherData = await fetchWeatherData(locationInfo.lat, locationInfo.lon);
            const cropGuide = await getAIWeatherAdjustedCropCareGuide(selectedCrop, weatherData);
            setGuide(cropGuide);
        } catch (err: any) {
            setError(err.message || 'Failed to fetch crop care guide. Please try again later.');
        } finally {
            setIsLoading(false);
        }
    };
    
    const renderGuideContent = () => {
        if (isLoading) {
            return (
                <div className="flex flex-col justify-center items-center h-96">
                    <div className="w-10 h-10 border-4 border-green-500 border-t-transparent rounded-full animate-spin"></div>
                    <p className="mt-4 text-gray-600">Generating AI-powered guide for {selectedCrop}...</p>
                    <p className="text-sm text-gray-500">This may take a moment.</p>
                </div>
            );
        }
        if (error) {
            return <div className="text-center p-4 text-red-500 bg-red-50 rounded-lg">{error}</div>;
        }
        if (!guide) {
            return <div className="text-center p-4 text-gray-500 h-96 flex items-center justify-center">Select a crop and click "Get Care Guide" to start.</div>;
        }

        return (
            <div className="space-y-3">
                {guideSections.map(section => (
                    <div key={section.id} className="bg-white p-4 rounded-lg border border-gray-200 shadow-sm">
                        <h4 className={`font-bold ${section.color}`}>{section.title}</h4>
                        <p className="text-gray-700 text-sm mt-1 whitespace-pre-wrap">{section.content}</p>
                    </div>
                ))}
            </div>
        );
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-60 z-40 flex justify-end">
            <div className="bg-gray-50 w-full max-w-lg h-full shadow-2xl flex flex-col fade-in-right">
                <header className="flex items-center justify-between p-4 border-b bg-white sticky top-0 z-10">
                    <h2 className="font-bold text-xl flex items-center">
                        <CropCareIcon className="w-7 h-7 mr-2 text-lime-500"/>
                        Crop Care Guide
                    </h2>
                    <button onClick={onClose} className="text-gray-500 hover:text-gray-800 text-2xl">&times;</button>
                </header>

                <div className="p-4 border-b bg-white sticky top-[73px] z-10 space-y-3">
                     <div className="grid grid-cols-2 gap-3">
                        <select
                            value={selectedCategory}
                            onChange={(e) => {
                                const newCategory = e.target.value as keyof typeof allCrops;
                                setSelectedCategory(newCategory);
                                if(allCrops[newCategory]?.[0]) {
                                    setSelectedCrop(allCrops[newCategory][0]);
                                } else {
                                    setSelectedCrop('');
                                }
                                setGuide(null); // Reset guide on category change
                            }}
                            className="w-full p-2 border rounded-lg bg-white text-gray-900"
                        >
                             {Object.keys(allCrops).map(cat => <option key={cat} value={cat}>{cat}</option>)}
                        </select>
                         <select
                            value={selectedCrop}
                            onChange={(e) => {
                                setSelectedCrop(e.target.value);
                                setGuide(null); // Reset guide on crop change
                            }}
                            className="w-full p-2 border rounded-lg bg-white text-gray-900"
                        >
                            <option value="">-- Select Crop --</option>
                            {(allCrops[selectedCategory] || []).map(crop => <option key={crop} value={crop}>{crop}</option>)}
                        </select>
                    </div>
                    <button 
                        onClick={handleFetchGuide}
                        disabled={isLoading || !selectedCrop || !locationInfo}
                        className="w-full p-3 bg-blue-600 text-white rounded-lg font-bold hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
                    >
                        {isLoading ? 'Generating...' : 'Get Care Guide'}
                    </button>
                    {!locationInfo && <p className="text-xs text-center text-gray-500">Detecting your location to provide tailored advice...</p>}
                </div>

                <main className="flex-1 overflow-y-auto p-4">
                    {renderGuideContent()}
                </main>

                <footer className="p-4 bg-white border-t sticky bottom-0">
                    <button onClick={onConsultDoctor} className="w-full p-3 bg-green-600 text-white rounded-lg font-bold hover:bg-green-700">
                       Need More Help? Consult Crop Doctor
                    </button>
                </footer>
            </div>
            <style>{`
                .fade-in-right { animation: fadeInRight 0.3s ease-out; }
                @keyframes fadeInRight { from { opacity: 0; transform: translateX(100px); } to { opacity: 1; transform: translateX(0); } }
            `}</style>
        </div>
    );
};
