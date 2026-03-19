import React, { useState, useEffect, useMemo } from 'react';
import { LocationInfo, WeatherData, FarmingAdvice, WeatherCondition } from '../types';
import { fetchWeatherData, getSmartWeatherAdvice, geocodeCity } from '../services/geminiService';
import { SunIcon, CloudIcon, RainIcon, StormIcon, SunCloudIcon, WindIcon, WeatherIconTool, EmergencyIcon } from './Icons';

// --- HELPER COMPONENTS & FUNCTIONS ---
const weatherIconMap: Record<WeatherCondition, React.FC<{ className?: string }>> = {
    'Sunny': SunIcon,
    'Partly Cloudy': SunCloudIcon,
    'Cloudy': CloudIcon,
    'Rainy': RainIcon,
    'Stormy': StormIcon,
    'Windy': WindIcon,
};

const WeatherConditionIcon: React.FC<{ condition: WeatherCondition; className?: string }> = ({ condition, className }) => {
    const IconComponent = weatherIconMap[condition] || SunCloudIcon;
    return <IconComponent className={className} />;
};

const allCrops = ["General Farming", "Paddy (Rice)", "Wheat", "Maize", "Cotton", "Sugarcane", "Tomato", "Onion"];

// --- MAIN COMPONENT ---
export const SmartWeatherModal: React.FC<{ onClose: () => void; locationInfo: LocationInfo | null }> = ({ onClose, locationInfo }) => {
    const [weatherData, setWeatherData] = useState<WeatherData | null>(null);
    const [advice, setAdvice] = useState<FarmingAdvice | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [selectedCrop, setSelectedCrop] = useState<string>('General Farming');
    const [currentLocation, setCurrentLocation] = useState<LocationInfo | null>(locationInfo);
    const [isAdviceLoading, setIsAdviceLoading] = useState(false);

    // Effect to load weather whenever location or crop changes
    useEffect(() => {
        if (currentLocation?.lat && currentLocation?.lon) {
            loadWeatherAndAdvice(currentLocation.lat, currentLocation.lon, selectedCrop);
        } else {
            setError("Detecting location... Please wait or search for a city.");
            setIsLoading(false);
        }
    }, [currentLocation, selectedCrop]);

    const loadWeatherAndAdvice = async (lat: number, lon: number, crop: string) => {
        setIsLoading(true);
        if (crop !== selectedCrop) setIsAdviceLoading(true);
        setError(null);
        setAdvice(null);
        try {
            const weather = await fetchWeatherData(lat, lon);
            setWeatherData(weather);
            setIsAdviceLoading(true);

            const farmingAdvice = await getSmartWeatherAdvice(weather, crop);
            setAdvice(farmingAdvice);
            
        } catch (err: any) {
            setError(err.message || 'Failed to fetch weather data and advice.');
            setWeatherData(null);
        } finally {
            setIsLoading(false);
            setIsAdviceLoading(false);
        }
    };
    
    const handleSearch = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        const formData = new FormData(e.currentTarget);
        const city = formData.get('city') as string;
        if (city && city.trim()) {
            setIsLoading(true);
            setError(null);
            try {
                const newLocation = await geocodeCity(city);
                setCurrentLocation(newLocation);
            } catch (err: any) {
                setError(err.message);
                setIsLoading(false);
            }
        }
    };
    
    const safetyIndexColor = useMemo(() => {
        if (!advice) return 'bg-gray-200 text-gray-800';
        switch (advice.cropSafetyIndex.level) {
            case 'Good': return 'bg-green-100 text-green-800';
            case 'Moderate': return 'bg-yellow-100 text-yellow-800';
            case 'Risky': return 'bg-red-100 text-red-800';
            default: return 'bg-gray-100 text-gray-800';
        }
    }, [advice]);
    
    return (
        <div className="fixed inset-0 bg-black bg-opacity-60 z-40 flex justify-end">
            <div className="bg-gray-50 w-full max-w-2xl h-full shadow-2xl flex flex-col fade-in-right">
                {/* Header */}
                <header className="flex items-center justify-between p-4 border-b bg-white sticky top-0 z-10">
                    <h2 className="font-bold text-xl flex items-center text-gray-800">
                        <WeatherIconTool className="w-7 h-7 mr-2 text-sky-500"/>
                        Smart Weather for Smarter Farming
                    </h2>
                    <button onClick={onClose} className="text-gray-500 hover:text-gray-800 text-2xl">&times;</button>
                </header>

                {/* Location and Crop Selection */}
                <div className="p-4 border-b bg-white sticky top-[73px] z-10">
                    <form onSubmit={handleSearch} className="flex gap-2 mb-3">
                        <input name="city" type="text" placeholder="Search for a city..." defaultValue={currentLocation?.city} className="flex-grow p-2 border rounded-lg bg-white text-gray-900"/>
                        <button type="submit" className="p-2 bg-green-600 text-white rounded-lg font-bold" disabled={isLoading}>Search</button>
                    </form>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Select Crop for Specific Advice</label>
                        <select value={selectedCrop} onChange={e => setSelectedCrop(e.target.value)} className="w-full p-2 border rounded-lg bg-white text-gray-900" disabled={isLoading}>
                           {allCrops.map(crop => <option key={crop} value={crop}>{crop}</option>)}
                        </select>
                    </div>
                </div>

                {/* Content */}
                <main className="flex-1 overflow-y-auto p-4">
                    {isLoading && (
                         <div className="flex flex-col justify-center items-center h-full">
                            <div className="w-10 h-10 border-4 border-green-500 border-t-transparent rounded-full animate-spin"></div>
                            <p className="mt-4 text-gray-600">Fetching live weather...</p>
                        </div>
                    )}
                    {error && !isLoading && (
                        <div className="text-center h-full flex flex-col justify-center items-center bg-red-50 p-4 rounded-lg">
                            <h3 className="font-bold text-red-600">An Error Occurred</h3>
                            <p className="text-red-500 font-semibold">{error}</p>
                            <p className="text-sm text-gray-500 mt-2">This might be due to an invalid city name or a network issue. Please check your spelling or API key.</p>
                        </div>
                    )}
                    {!isLoading && !error && weatherData && (
                        <div className="space-y-6">
                            {advice?.alerts && advice.alerts.length > 0 && (
                                <div className="bg-red-500 text-white p-4 rounded-lg shadow-lg flex items-center">
                                    <EmergencyIcon className="w-8 h-8 mr-3 flex-shrink-0"/>
                                    <div>
                                        <h3 className="font-bold">Weather Alert!</h3>
                                        {advice.alerts.map((alert, i) => <p key={i} className="text-sm">{alert}</p>)}
                                    </div>
                                </div>
                            )}

                            {/* Current Weather */}
                            <div className="bg-white p-4 rounded-xl shadow-md">
                                <div className="flex justify-between items-start">
                                    <div>
                                        <p className="text-sm text-gray-500">Current Weather in <span className="font-bold">{currentLocation?.city}</span></p>
                                        <p className="text-5xl font-bold text-gray-800">{weatherData.current.temperature}°C</p>
                                        <p className="font-semibold text-gray-600">{weatherData.current.condition}</p>
                                    </div>
                                    <WeatherConditionIcon condition={weatherData.current.condition} className="w-20 h-20 text-yellow-500"/>
                                </div>
                                <div className="mt-4 grid grid-cols-3 gap-2 text-center border-t pt-3">
                                    <div><p className="font-bold text-gray-700">{weatherData.current.humidity}%</p><p className="text-xs text-gray-500">Humidity</p></div>
                                    <div><p className="font-bold text-gray-700">{weatherData.current.windSpeed} km/h</p><p className="text-xs text-gray-500">Wind</p></div>
                                    <div><p className="font-bold text-gray-700">{weatherData.current.precipitation} mm</p><p className="text-xs text-gray-500">Precipitation</p></div>
                                </div>
                            </div>

                            {/* 7-Day Forecast */}
                            <div>
                                <h3 className="text-lg font-bold text-gray-800 mb-2">7-Day Forecast</h3>
                                <div className="flex overflow-x-auto space-x-3 pb-2">
                                    {weatherData.forecast.map(day => (
                                        <div key={day.date} className="flex-shrink-0 w-28 text-center bg-white p-3 rounded-lg shadow-sm">
                                            <p className="font-bold text-sm">{day.day.substring(0,3)}</p>
                                            <WeatherConditionIcon condition={day.condition} className="w-10 h-10 mx-auto my-2 text-sky-500"/>
                                            <p className="text-sm font-semibold">{day.temp_max}° / {day.temp_min}°</p>
                                            <p className="text-xs text-blue-500">{day.chance_of_rain}% Rain</p>
                                        </div>
                                    ))}
                                </div>
                            </div>
                            
                            {/* AI Farming Tips */}
                            {isAdviceLoading && (
                                <div className="flex items-center justify-center p-4">
                                     <div className="w-6 h-6 border-2 border-green-500 border-t-transparent rounded-full animate-spin"></div>
                                     <p className="ml-3 text-gray-600">Generating AI advice for {selectedCrop}...</p>
                                </div>
                            )}
                            {advice && !isAdviceLoading && (
                                <div className="bg-white p-4 rounded-xl shadow-md">
                                     <h3 className="text-lg font-bold text-gray-800 mb-3">AI Farming Tips for {selectedCrop}</h3>
                                     <div className={`p-3 rounded-lg mb-4 ${safetyIndexColor}`}>
                                         <p className="font-bold text-sm">Crop Safety Index: {advice.cropSafetyIndex.level}</p>
                                         <p className="text-xs">{advice.cropSafetyIndex.reason}</p>
                                     </div>
                                     <ul className="space-y-2">
                                         {advice.tips.map((tip, i) => (
                                            <li key={i} className="flex items-start text-sm">
                                                <span className="text-green-500 mr-2 mt-1">🌾</span>
                                                <span className="text-gray-700">{tip}</span>
                                            </li>
                                         ))}
                                     </ul>
                                </div>
                            )}

                        </div>
                    )}
                </main>
            </div>
            <style>{`
                .fade-in-right { animation: fadeInRight 0.3s ease-out; }
                @keyframes fadeInRight { from { opacity: 0; transform: translateX(100px); } to { opacity: 1; transform: translateX(0); } }
            `}</style>
        </div>
    );
};