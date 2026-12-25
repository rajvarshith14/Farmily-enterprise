import React, { useState, useEffect } from 'react';
import { LocationInfo, CropCareGuide, FarmerAIProfile, User } from '../types';
import { getAIWeatherAdjustedCropCareGuide, fetchWeatherData } from '../services/geminiService';
import { CropCareIcon } from './Icons';
import { useTranslation } from '../contexts/LanguageContext';
import { TutorialOverlay } from './tutorial/TutorialOverlay';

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
    user?: User;
}> = ({ onClose, locationInfo, onConsultDoctor, user }) => {
    const [selectedCategory, setSelectedCategory] = useState<keyof typeof allCrops | ''>('Vegetables');
    const [selectedCrop, setSelectedCrop] = useState('Tomato');

    const [userProfile, setUserProfile] = useState<FarmerAIProfile | null>(() => {
        if (user?.aiProfile) return user.aiProfile;
        const stored = localStorage.getItem('farmily_ai_profile');
        return stored ? JSON.parse(stored) : null;
    });

    useEffect(() => {
        if (userProfile?.mainCrop) {
            let foundCategory: keyof typeof allCrops | '' = '';
            for (const [cat, crops] of Object.entries(allCrops)) {
                if ((crops as string[]).includes(userProfile.mainCrop)) {
                    foundCategory = cat as keyof typeof allCrops;
                    break;
                }
            }
            if (foundCategory) {
                setSelectedCategory(foundCategory);
                setSelectedCrop(userProfile.mainCrop);
            }
        }
    }, [userProfile]);

    const [guide, setGuide] = useState<CropCareGuide | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const { t } = useTranslation();
    const [forceReplayTutorial, setForceReplayTutorial] = useState(false);

    const [activeTab, setActiveTab] = useState('planting_guide');

    const guideSections = guide ? [
        { id: 'planting_guide', title: 'Planting & Sowing', icon: '🌱', content: guide.planting_guide, color: 'text-emerald-700', bg: 'bg-emerald-50', border: 'border-emerald-200' },
        { id: 'watering_requirements', title: 'Irrigation & Water', icon: '💧', content: guide.watering_requirements, color: 'text-blue-700', bg: 'bg-blue-50', border: 'border-blue-200' },
        { id: 'fertilizing_schedule', title: 'Nutrition & Fertilizer', icon: '🧪', content: guide.fertilizing_schedule, color: 'text-purple-700', bg: 'bg-purple-50', border: 'border-purple-200' },
        { id: 'common_pests', title: 'Pest Control', icon: '🐛', content: guide.common_pests, color: 'text-rose-700', bg: 'bg-rose-50', border: 'border-rose-200' },
        { id: 'disease_management', title: 'Disease Management', icon: '🦠', content: guide.disease_management, color: 'text-amber-700', bg: 'bg-amber-50', border: 'border-amber-200' }
    ] : [];

    const handleFetchGuide = async () => {
        if (!selectedCrop) {
            setError("Please select a crop first.");
            return;
        }

        setIsLoading(true);
        setError(null);
        setGuide(null);
        try {
            let weatherData = null;
            if (locationInfo?.lat && locationInfo?.lon) {
                try {
                    weatherData = await fetchWeatherData(locationInfo.lat, locationInfo.lon);
                } catch (e) {
                    console.warn("Weather fetch failed, proceeding without weather.");
                }
            }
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

        const activeSection = guideSections.find(s => s.id === activeTab);

        return (
            <div id="tutorial-care-result" className="flex flex-col h-full bg-white rounded-2xl border-2 border-emerald-50 shadow-xl overflow-hidden mt-2">
                {/* Interactive Tab Bar */}
                <div className="flex overflow-x-auto border-b-2 border-emerald-50 bg-emerald-50/30 p-3 gap-3 snap-x scrollbar-hide">
                    {guideSections.map(section => (
                        <button
                            key={section.id}
                            onClick={() => setActiveTab(section.id)}
                            className={`flex flex-col items-center justify-center min-w-[90px] p-4 rounded-xl text-xs font-bold transition-all snap-center
                                ${activeTab === section.id
                                    ? `bg-white shadow-xl ${section.color} border border-gray-100 scale-105 transform ring-2 ring-emerald-500/20`
                                    : 'text-gray-500 bg-white/50 hover:bg-white border border-transparent hover:scale-105 transform hover:shadow-md'
                                }`}
                        >
                            <span className="text-3xl mb-2 filter drop-shadow-sm">{section.icon}</span>
                            {section.title.split(' ')[0]}
                        </button>
                    ))}
                </div>

                {/* Active Content Area */}
                {activeSection && (
                    <div className={`flex-1 p-6 ${activeSection.bg} overflow-y-auto animate-fade-in relative`}>
                        <div className="absolute top-0 right-0 w-40 h-40 opacity-[0.03] text-[150px] -mr-8 -mt-8 pointer-events-none z-0">
                            {activeSection.icon}
                        </div>
                        <div className={`relative z-10 p-6 bg-white/80 backdrop-blur-md rounded-2xl border ${activeSection.border} shadow-lg`}>
                            <h3 className={`text-2xl font-black ${activeSection.color} mb-4 flex items-center`}>
                                <span className="mr-2">{activeSection.title}</span>
                            </h3>
                            <div className="prose prose-sm max-w-none text-gray-800 leading-relaxed font-medium whitespace-pre-wrap">
                                {activeSection.content}
                            </div>
                        </div>
                    </div>
                )}
            </div>
        );
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-60 z-40 flex justify-end">
            <div className="bg-gray-50 w-full max-w-lg h-full shadow-2xl flex flex-col fade-in-right">
                <header className="flex items-center justify-between p-4 border-b bg-white sticky top-0 z-10">
                    <h2 className="font-bold text-xl flex items-center">
                        <CropCareIcon className="w-7 h-7 mr-2 text-lime-500" />
                        Crop Care Guide
                    </h2>
                    <div className="flex items-center gap-3">
                        <button onClick={() => setForceReplayTutorial(prev => !prev)} className="text-[10px] underline text-gray-500 hover:text-gray-800">
                            {t('tutorial.showMeAgain')}
                        </button>
                        <button onClick={onClose} className="text-gray-500 hover:text-gray-800 text-2xl">&times;</button>
                    </div>
                </header>

                <div className="p-4 border-b bg-white sticky top-[73px] z-10 space-y-3 relative">
                    <TutorialOverlay toolId="crop-care" forceReplay={forceReplayTutorial} />

                    <div className="grid grid-cols-2 gap-3">
                        <select
                            value={selectedCategory}
                            onChange={(e) => {
                                const newCategory = e.target.value as keyof typeof allCrops;
                                setSelectedCategory(newCategory);
                                if (allCrops[newCategory]?.[0]) {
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
                        <div className="flex flex-col">
                            <select
                                id="tutorial-care-crop"
                                value={selectedCrop}
                                onChange={(e) => {
                                    setSelectedCrop(e.target.value);
                                    setGuide(null); // Reset guide on crop change
                                }}
                                className="w-full p-2 border rounded-lg bg-white text-gray-900"
                            >
                                <option value="">-- Select Crop --</option>
                                {selectedCategory && allCrops[selectedCategory] ? allCrops[selectedCategory].map((crop: string) => <option key={crop} value={crop}>{crop}</option>) : null}
                            </select>
                            {userProfile?.mainCrop === selectedCrop && <span className="mt-1 bg-green-100 text-green-800 text-[10px] px-2 py-0.5 rounded font-bold w-[max-content]">From your profile</span>}
                        </div>
                    </div>
                    <button
                        id="tutorial-care-btn"
                        onClick={handleFetchGuide}
                        disabled={isLoading || !selectedCrop}
                        className="w-full p-4 bg-gradient-to-r from-emerald-500 to-green-600 text-white rounded-xl font-black uppercase tracking-wide text-sm hover:shadow-lg hover:from-emerald-600 hover:to-green-700 disabled:opacity-50 transition-all"
                    >
                        {isLoading ? 'Generating Plan...' : 'Generate Care Guide'}
                    </button>
                    {!locationInfo && <p className="text-[10px] text-center text-amber-600 uppercase font-black tracking-wider pt-1">⚠ Without location, generalized advice will be provided.</p>}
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
