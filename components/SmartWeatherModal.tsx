import React, { useState, useEffect, useRef } from 'react';
import Chart from 'chart.js/auto';
import { LocationInfo, WeatherData, FarmingAdvice, WeatherCondition, FarmerAIProfile, User } from '../types';
import { fetchWeatherData, getSmartWeatherAdvice, geocodeCity } from '../services/geminiService';
import { SunIcon, CloudIcon, RainIcon, StormIcon, SunCloudIcon, WindIcon, WeatherIconTool, EmergencyIcon, LocationIcon, AlertIcon, BackArrowIcon, CalendarIcon, DropletIcon, ShieldCheckIcon, LeafIcon, BookOpenIcon } from './Icons';
import { useTranslation } from '../contexts/LanguageContext';
import { InlineAIGuidance } from './InlineAIGuidance';

const weatherIconMap: Record<WeatherCondition, React.FC<{ className?: string }>> = {
    'Sunny': SunIcon,
    'Partly Cloudy': SunCloudIcon,
    'Cloudy': CloudIcon,
    'Rainy': RainIcon,
    'Stormy': StormIcon,
    'Windy': WindIcon,
    'Foggy': CloudIcon,
    'Snowy': CloudIcon
};

const WeatherConditionIcon: React.FC<{ condition: WeatherCondition; className?: string }> = ({ condition, className }) => {
    const IconComponent = weatherIconMap[condition] || SunCloudIcon;
    return <IconComponent className={className} />;
};

const allCrops = ["General Farming", "Paddy (Rice)", "Wheat", "Maize", "Cotton", "Sugarcane", "Tomato", "Onion"];
const growthStages = ["Seedling/Vegetative", "Flowering", "Fruiting/Grain filling", "Harvest-ready"];

const WeatherEffects: React.FC<{ condition: string; temp: number }> = ({ condition, temp }) => {
    if (condition === 'Windy') {
        return (
            <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
                <style>{`
                    @keyframes slideWind {
                        0% { transform: translateX(-50vw); opacity: 0; }
                        20% { opacity: 0.8; }
                        80% { opacity: 0.8; }
                        100% { transform: translateX(50vw); opacity: 0; }
                    }
                    .wind-line-1 { animation: slideWind 3s linear infinite; }
                    .wind-line-2 { animation: slideWind 4s linear infinite 1.5s; }
                    .wind-line-3 { animation: slideWind 2.5s linear infinite 0.7s; }
                `}</style>
                <div className="absolute top-1/4 left-0 w-1/2 h-1 bg-white/60 blur-[1px] opacity-0 wind-line-1 rounded-full"></div>
                <div className="absolute top-1/2 left-0 w-3/4 h-2 bg-white/80 blur-[2px] opacity-0 wind-line-2 rounded-full"></div>
                <div className="absolute top-[70%] left-0 w-1/3 h-1 bg-sky-100/60 blur-[1px] opacity-0 wind-line-3 rounded-full"></div>
            </div>
        );
    }
    if (condition === 'Sunny' || (temp && temp > 30)) {
        return (
            <div className="absolute inset-0 pointer-events-none overflow-hidden z-0 mix-blend-overlay">
                <div className="absolute -top-32 -right-32 w-96 h-96 bg-yellow-300 rounded-full blur-[80px] animate-pulse"></div>
            </div>
        );
    }
    if (temp && temp < 15) {
        return (
            <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
                <style>{`
                    @keyframes twinkle {
                        0%, 100% { opacity: 0.3; transform: scale(0.8) rotate(0deg); }
                        50% { opacity: 1; transform: scale(1.3) rotate(45deg); }
                    }
                    .star-1 { animation: twinkle 3s ease-in-out infinite; }
                    .star-2 { animation: twinkle 4s ease-in-out infinite 1.2s; }
                    .star-3 { animation: twinkle 2.5s ease-in-out infinite 0.5s; }
                `}</style>
                <div className="absolute inset-0 bg-white/10 backdrop-blur-[1px]"></div>
                <div className="absolute top-6 left-1/4 w-3 h-3 bg-white rounded-[1px] shadow-[0_0_15px_5px_rgba(255,255,255,0.9)] star-1"></div>
                <div className="absolute top-16 right-1/4 w-2 h-2 bg-white rounded-[1px] shadow-[0_0_10px_3px_rgba(255,255,255,0.9)] star-2"></div>
                <div className="absolute bottom-10 left-1/2 w-4 h-4 bg-cyan-100 rounded-[1px] shadow-[0_0_20px_6px_rgba(200,230,255,0.9)] star-3"></div>
            </div>
        );
    }
    return null;
};

export const SmartWeatherModal: React.FC<{ onClose: () => void; locationInfo: LocationInfo | null; onToolClick: (id: string) => void; onLocationUpdate: (location: LocationInfo) => void; user?: User }> = ({ onClose, locationInfo, onToolClick, onLocationUpdate, user }) => {
    const { t } = useTranslation();
    const [userProfile, setUserProfile] = useState<FarmerAIProfile | null>(() => {
        if (user?.aiProfile) return user.aiProfile;
        const stored = localStorage.getItem('farmily_ai_profile');
        return stored ? JSON.parse(stored) : null;
    });

    const [weatherData, setWeatherData] = useState<WeatherData | null>(null);
    const [advice, setAdvice] = useState<FarmingAdvice | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [selectedCrop, setSelectedCrop] = useState<string>('Paddy (Rice)');
    const [selectedStage, setSelectedStage] = useState<string>('Seedling/Vegetative');
    const [currentLocation, setCurrentLocation] = useState<LocationInfo | null>(locationInfo);
    const [isAdviceLoading, setIsAdviceLoading] = useState(false);

    useEffect(() => {
        if (userProfile && userProfile.mainCrop && allCrops.includes(userProfile.mainCrop)) {
            setSelectedCrop(userProfile.mainCrop);
        }
    }, [userProfile]);

    // Permission Modal States
    const [showPermissionModal, setShowPermissionModal] = useState(!locationInfo || locationInfo.city === 'Location Not Found');
    const [hasGrantedPermission, setHasGrantedPermission] = useState(!!locationInfo && locationInfo.city !== 'Location Not Found');

    const hourlyChartRef = useRef<HTMLCanvasElement>(null);
    const dailyChartRef = useRef<HTMLCanvasElement>(null);
    const hourlyChartInstance = useRef<Chart | null>(null);
    const dailyChartInstance = useRef<Chart | null>(null);

    // Prompt location
    const requestLocation = async () => {
        if (!navigator.geolocation) {
            setError("Geolocation not supported by your browser.");
            return;
        }
        setIsLoading(true);
        navigator.geolocation.getCurrentPosition(
            async (position) => {
                const lat = position.coords.latitude;
                const lon = position.coords.longitude;
                try {
                    const res = await fetch(`https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lon}&localityLanguage=en`);
                    const data = await res.json();
                    const location = {
                        lat,
                        lon,
                        city: data.city || data.locality || 'Unknown City',
                        state: data.principalSubdivision || data.adminName1 || 'Unknown State'
                    };
                    setCurrentLocation(location);
                    onLocationUpdate(location);
                    setHasGrantedPermission(true);
                    setShowPermissionModal(false);
                } catch (error) {
                    console.error("Reverse geocoding failed:", error);
                    const location = {
                        lat,
                        lon,
                        city: 'Unknown City',
                        state: 'Unknown State'
                    };
                    setCurrentLocation(location);
                    onLocationUpdate(location);
                    setHasGrantedPermission(true);
                    setShowPermissionModal(false);
                }
            },
            () => {
                setError("Location permission denied. Please search manually.");
                setIsLoading(false);
                setShowPermissionModal(false);
            }
        );
    };

    useEffect(() => {
        if (currentLocation?.lat && currentLocation?.lon && !showPermissionModal) {
            loadWeatherAndAdvice(currentLocation.lat, currentLocation.lon, selectedCrop, selectedStage);
        } else if (!showPermissionModal && !currentLocation) {
            setIsLoading(false);
        }
    }, [currentLocation, selectedCrop, selectedStage, showPermissionModal]);

    const loadWeatherAndAdvice = async (lat: number, lon: number, crop: string, stage: string) => {
        setIsLoading(true);
        setIsAdviceLoading(true);
        setError(null);
        try {
            const weather = await fetchWeatherData(lat, lon);
            setWeatherData(weather);
            setIsLoading(false); // Can release main load lock early for weather

            const farmingAdvice = await getSmartWeatherAdvice(weather, crop, stage);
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
            setShowPermissionModal(false);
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

    // Draw charts
    useEffect(() => {
        if (weatherData && weatherData.hourlyForecast && hourlyChartRef.current) {
            const ctx = hourlyChartRef.current.getContext('2d');
            if (ctx) {
                if (hourlyChartInstance.current) hourlyChartInstance.current.destroy();
                hourlyChartInstance.current = new Chart(ctx, {
                    type: 'line',
                    data: {
                        labels: weatherData.hourlyForecast.map(h => h.time.split(' ')[0]),
                        datasets: [{
                            label: 'Temperature (°C)',
                            data: weatherData.hourlyForecast.map(h => h.temp),
                            borderColor: '#38bdf8',
                            backgroundColor: 'rgba(56, 189, 248, 0.1)',
                            fill: true,
                            tension: 0.4
                        }]
                    },
                    options: { responsive: true, maintainAspectRatio: false, scales: { x: { grid: { display: false } }, y: { beginAtZero: false } }, plugins: { legend: { display: false } } }
                });
            }
        }

        if (weatherData && weatherData.forecast && dailyChartRef.current) {
            const ctx = dailyChartRef.current.getContext('2d');
            if (ctx) {
                if (dailyChartInstance.current) dailyChartInstance.current.destroy();
                dailyChartInstance.current = new Chart(ctx, {
                    type: 'bar',
                    data: {
                        labels: weatherData.forecast.map(d => d.day.substring(0, 3)),
                        datasets: [{
                            label: 'Chance of Rain (%)',
                            data: weatherData.forecast.map(d => d.chance_of_rain),
                            backgroundColor: '#3b82f6',
                            borderRadius: 4
                        }]
                    },
                    options: { responsive: true, maintainAspectRatio: false, scales: { y: { suggestedMax: 100 } } }
                });
            }
        }
    }, [weatherData]);

    const getTimeAgo = () => "Updated 1 min ago";

    const isDayTime = () => {
        const hours = new Date().getHours();
        return hours >= 6 && hours < 18;
    };

    const getThemeClasses = (condition: WeatherCondition, temp: number) => {
        if (condition === 'Windy') {
            return 'bg-gradient-to-br from-sky-100 to-blue-200 text-blue-900 border-2 border-white/50';
        }
        if (condition === 'Sunny' || temp > 30) {
            return 'bg-gradient-to-br from-amber-400 to-orange-500 text-white';
        }
        if (temp < 15) {
            return 'bg-gradient-to-br from-cyan-300 to-blue-500 text-white shadow-[inset_0_0_20px_rgba(255,255,255,0.8)]';
        }
        const isDay = isDayTime();
        return isDay ? 'bg-gradient-to-br from-sky-400 to-blue-600 text-white' : 'bg-gradient-to-br from-slate-800 to-blue-950 text-white';
    };

    const themeClass = weatherData ? getThemeClasses(weatherData.current.condition, weatherData.current.temperature) : 'bg-gradient-to-br from-sky-400 to-blue-600 text-white';
    const textColorClass = themeClass.includes('text-blue-900') ? 'text-blue-900' : 'text-white';
    const subtextColorClass = themeClass.includes('text-blue-900') ? 'text-blue-800' : 'text-white/80';

    return (
        <div className="fixed inset-0 bg-black bg-opacity-60 z-50 flex items-center justify-center p-4 fade-in">
            <div className="bg-slate-50 rounded-2xl w-full max-w-4xl min-h-[500px] h-[85vh] flex flex-col shadow-2xl overflow-hidden font-['Poppins']">
                {/* Header */}
                <header className="bg-gradient-to-r from-sky-600 to-blue-700 p-4 flex items-center shadow-md text-white shrink-0 z-20">
                    <button onClick={onClose} className="p-2 mr-3 rounded-full hover:bg-white/20 transition-colors">
                        <BackArrowIcon className="w-6 h-6" />
                    </button>
                    <WeatherIconTool className="w-8 h-8 mr-3 opacity-90" />
                    <div>
                        <h2 className="font-bold text-xl leading-tight">Smart Weather</h2>
                        <p className="text-xs text-sky-100 font-medium opacity-90">Hyperlocal Farm Intelligence</p>
                    </div>
                </header>

                <main className="flex-1 overflow-y-auto bg-slate-50 relative pb-10">

                    {/* PERMISSION MODAL */}
                    {showPermissionModal && (
                        <div className="absolute inset-0 bg-slate-900/60 z-30 flex items-center justify-center p-4 backdrop-blur-sm">
                            <div className="bg-white rounded-3xl p-6 w-full max-w-sm shadow-2xl animate-slide-up text-center">
                                <div className="w-20 h-20 bg-sky-100 rounded-full flex items-center justify-center mx-auto mb-5 text-sky-600">
                                    <LocationIcon className="w-10 h-10" />
                                </div>
                                <h3 className="text-xl font-black text-slate-800 mb-2">Enable Farm Location</h3>
                                <p className="text-sm text-slate-500 font-medium mb-6">
                                    Allow location access to get hyper-accurate, <span className="text-sky-600 font-bold">farm-specific</span> weather forecasts, rain probability, and crop-saving alerts.
                                </p>
                                <button onClick={requestLocation} className="w-full py-3.5 bg-sky-600 text-white font-bold rounded-xl mb-3 hover:bg-sky-700 transition-colors shadow-lg active:scale-95">
                                    Allow Location Access
                                </button>
                                <div className="relative my-4">
                                    <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-gray-200"></div></div>
                                    <div className="relative flex justify-center text-sm"><span className="px-2 bg-white text-gray-500 text-xs font-bold uppercase">Or manually search</span></div>
                                </div>
                                <form onSubmit={handleSearch} className="flex gap-2">
                                    <input name="city" type="text" placeholder="Enter Village / Pincode" className="flex-1 bg-slate-100 border-none p-3 rounded-xl text-sm font-medium outline-none focus:ring-2 focus:ring-sky-500" />
                                    <button type="submit" className="bg-slate-800 text-white px-4 rounded-xl font-bold text-sm">Find</button>
                                </form>
                            </div>
                        </div>
                    )}

                    {!showPermissionModal && (
                        <div className="p-4 space-y-6 max-w-3xl mx-auto">

                            <div className="flex items-center justify-between text-xs font-bold text-slate-500 mb-4">
                                <div className="flex items-center">
                                    <LocationIcon className="w-3.5 h-3.5 mr-1 text-sky-500" />
                                    {currentLocation?.city || 'Detecting...'}
                                    {userProfile?.district && currentLocation?.city === userProfile.district && <span className="ml-2 inline-block bg-green-100/50 text-green-700 text-[10px] px-2 py-0.5 rounded font-bold">From your profile</span>}
                                </div>
                                <button onClick={() => setShowPermissionModal(true)} className="text-sky-600 underline">Change Location</button>
                            </div>

                            <InlineAIGuidance 
                                toolName="Smart Weather" 
                                userProfile={userProfile} 
                                validationError={error} 
                                toolResult={advice} 
                                inputValues={{ selectedCrop, selectedStage, location: currentLocation?.city }} 
                            />

                            {isLoading && !weatherData ? (
                                <div className="flex flex-col items-center justify-center py-20">
                                    <div className="w-12 h-12 border-4 border-sky-200 border-t-sky-500 rounded-full animate-spin mb-4"></div>
                                    <p className="text-sky-700 font-bold">Fetching Hyperlocal Data...</p>
                                </div>
                            ) : error && !weatherData ? (
                                <div className="bg-red-50 p-6 rounded-3xl text-center border border-red-100">
                                    <AlertIcon className="w-12 h-12 text-red-500 mx-auto mb-3" />
                                    <h3 className="font-black text-red-700 mb-2">Error Loading Weather</h3>
                                    <p className="text-sm text-red-600 font-medium mb-4">{error}</p>
                                    <button onClick={() => setShowPermissionModal(true)} className="px-4 py-2 bg-red-600 text-white rounded-lg font-bold text-sm">Retry Request</button>
                                </div>
                            ) : weatherData && (
                                <>
                                    {/* BIG TOP CARD */}
                                    <div className={`relative ${themeClass} rounded-3xl p-6 shadow-xl overflow-hidden transition-all duration-500`}>
                                        <WeatherEffects condition={weatherData.current.condition} temp={weatherData.current.temperature} />
                                        <div className="absolute -top-10 -right-10 w-48 h-48 bg-white/10 rounded-full blur-2xl z-0"></div>
                                        <div className="flex justify-between items-start relative z-10">
                                            <div>
                                                <p className={`text-sm font-semibold mb-1 ${subtextColorClass}`}>Right Now</p>
                                                <div className="flex items-end gap-2 mb-1">
                                                    <h1 className={`text-6xl font-black tracking-tighter leading-none ${textColorClass}`}>{weatherData.current.temperature}°</h1>
                                                    <p className={`text-xl font-bold pb-1 ${subtextColorClass}`}>{weatherData.current.condition} • {isDayTime() ? 'Day' : 'Night'}</p>
                                                </div>
                                                <p className={`text-sm font-medium mb-6 ${subtextColorClass}`}>Feels like {weatherData.current.temperature + 2}°C</p>

                                                <div className="flex gap-4 text-xs font-bold">
                                                    <div className={`px-3 py-1.5 rounded-lg flex items-center backdrop-blur-md ${themeClass.includes('text-blue-900') ? 'bg-white/40 text-blue-900' : 'bg-black/20 text-white'}`}>
                                                        <DropletIcon className={`w-3.5 h-3.5 mr-1.5 ${themeClass.includes('text-blue-900') ? 'text-blue-700' : 'text-sky-200'}`} /> {weatherData.current.humidity}%
                                                    </div>
                                                    <div className={`px-3 py-1.5 rounded-lg flex items-center backdrop-blur-md ${themeClass.includes('text-blue-900') ? 'bg-white/40 text-blue-900' : 'bg-black/20 text-white'}`}>
                                                        <WindIcon className={`w-3.5 h-3.5 mr-1.5 ${themeClass.includes('text-blue-900') ? 'text-blue-700' : 'text-sky-200'}`} /> {weatherData.current.windSpeed} km/h
                                                    </div>
                                                </div>
                                            </div>
                                            <WeatherConditionIcon condition={weatherData.current.condition} className={`w-24 h-24 drop-shadow-lg ${themeClass.includes('text-blue-900') ? 'text-blue-600' : 'text-yellow-300'}`} />
                                        </div>
                                        <div className={`mt-6 pt-4 border-t flex justify-between items-center text-[10px] font-bold uppercase tracking-wider ${themeClass.includes('text-blue-900') ? 'border-blue-900/10 text-blue-800' : 'border-white/20 text-white/80'}`}>
                                            <span>Accuracy Window: ~2km</span>
                                            <span>{getTimeAgo()}</span>
                                        </div>
                                    </div>

                                    {/* ALERTS STRIP */}
                                    {advice && advice.agro_alerts && advice.agro_alerts.length > 0 && (
                                        <div className="space-y-2">
                                            {advice.agro_alerts.map((alert, idx) => (
                                                <div key={idx} className={`flex items-start p-4 rounded-2xl shadow-sm border ${alert.severity === 'High' ? 'bg-red-50 border-red-200 text-red-900' : alert.severity === 'Medium' ? 'bg-amber-50 border-amber-200 text-amber-900' : 'bg-emerald-50 border-emerald-200 text-emerald-900'}`}>
                                                    <EmergencyIcon className={`w-6 h-6 mr-3 shrink-0 ${alert.severity === 'High' ? 'text-red-500' : alert.severity === 'Medium' ? 'text-amber-500' : 'text-emerald-500'}`} />
                                                    <div>
                                                        <h4 className="font-black text-sm mb-0.5">{alert.type}</h4>
                                                        <p className="text-xs font-medium opacity-90 leading-relaxed mb-1.5">{alert.message}</p>
                                                        <p className="text-xs font-bold opacity-100 flex items-center flex-wrap gap-1">
                                                            <span className="w-1.5 h-1.5 rounded-full bg-current mr-0.5 opacity-50"></span> {alert.suggestion}
                                                        </p>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    )}

                                    {/* FILTER & SUBSCRIPTIONS */}
                                    <div className="bg-white p-5 rounded-3xl shadow-sm border border-slate-100">
                                        <div className="flex flex-col sm:flex-row gap-4 mb-4">
                                            <div className="flex-1">
                                                <label className="text-xs font-black text-slate-800 uppercase tracking-wider mb-1.5 flex items-center"><LeafIcon className="w-3.5 h-3.5 mr-1 text-emerald-500" /> Crop Selected</label>
                                                <select value={selectedCrop} onChange={e => setSelectedCrop(e.target.value)} className="w-full bg-slate-50 border border-slate-200 text-sm font-bold text-slate-700 rounded-xl p-3 outline-none focus:border-sky-500 transition-colors">
                                                    {allCrops.map(c => <option key={c} value={c}>{c}</option>)}
                                                </select>
                                                {userProfile?.mainCrop === selectedCrop && <span className="inline-block mt-1 bg-green-100/50 text-green-700 text-[10px] px-2 py-0.5 rounded font-bold border border-green-200">From your profile</span>}
                                            </div>
                                            <div className="flex-1">
                                                <label className="text-xs font-black text-slate-800 uppercase tracking-wider mb-1.5 flex items-center"><BookOpenIcon className="w-3.5 h-3.5 mr-1 text-amber-500" /> Growth Stage</label>
                                                <select value={selectedStage} onChange={e => setSelectedStage(e.target.value)} className="w-full bg-slate-50 border border-slate-200 text-sm font-bold text-slate-700 rounded-xl p-3 outline-none focus:border-sky-500 transition-colors">
                                                    {growthStages.map(s => <option key={s} value={s}>{s}</option>)}
                                                </select>
                                            </div>
                                        </div>

                                        <div className="pt-4 border-t border-slate-100 flex justify-between items-center">
                                            <div>
                                                <h4 className="text-sm font-bold text-slate-800">Auto-Alerts</h4>
                                                <p className="text-[10px] text-slate-500 font-medium">Get SMS for severe weather</p>
                                            </div>
                                            <button className="relative w-11 h-6 bg-emerald-500 rounded-full cursor-pointer focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 hover:bg-emerald-600 transition-colors">
                                                <span className="absolute left-1 top-1 w-4 h-4 bg-white rounded-full transition-transform translate-x-5"></span>
                                            </button>
                                        </div>
                                    </div>

                                    {/* LOADING ADVICE STATE */}
                                    {isAdviceLoading && (
                                        <div className="flex flex-col justify-center items-center py-8">
                                            <div className="flex gap-1.5 mb-3">
                                                <div className="w-2.5 h-2.5 bg-sky-400 rounded-full animate-bounce"></div>
                                                <div className="w-2.5 h-2.5 bg-sky-500 rounded-full animate-bounce" style={{ animationDelay: '0.15s' }}></div>
                                                <div className="w-2.5 h-2.5 bg-sky-600 rounded-full animate-bounce" style={{ animationDelay: '0.3s' }}></div>
                                            </div>
                                            <p className="text-xs font-bold text-slate-500">Generating farm-actionable intelligence...</p>
                                        </div>
                                    )}

                                    {/* ACTIONABLE ADVISORY TILES */}
                                    {advice && !isAdviceLoading && (
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

                                            {/* Irrigation Tile */}
                                            <div className={`p-5 rounded-3xl border-2 ${advice.irrigation_advice?.status === 'Skip' ? 'bg-red-50 border-red-100' : 'bg-blue-50 border-blue-100'} relative`}>
                                                <div className="flex justify-between items-start mb-3">
                                                    <h4 className="text-sm font-black text-slate-800 flex items-center"><DropletIcon className="w-4 h-4 mr-1.5 text-blue-500" /> Irrigation</h4>
                                                    <span className={`text-[10px] font-black uppercase tracking-wider px-2 py-1 rounded-lg ${advice.irrigation_advice?.status === 'Skip' ? 'bg-red-200 text-red-800' : 'bg-blue-200 text-blue-800'}`}>{advice.irrigation_advice?.status || 'N/A'}</span>
                                                </div>
                                                <p className="text-sm font-bold text-slate-700 leading-snug mb-2">{advice.irrigation_advice?.message}</p>
                                                <p className="text-xs text-slate-500 font-semibold mb-5 flex items-center"><ShieldCheckIcon className="w-3.5 h-3.5 mr-1 text-slate-400" /> Expect: {advice.irrigation_advice?.amountEstimate}</p>

                                                <button onClick={() => { onClose(); onToolClick('irrigation-planner'); }} className="absolute bottom-4 right-4 bg-white shadow-sm border border-slate-200 px-3 py-1.5 rounded-xl text-[10px] font-bold text-sky-700 hover:bg-sky-50 transition-colors">
                                                    Schedule &rarr;
                                                </button>
                                            </div>

                                            {/* Spray Warning Tile */}
                                            <div className={`p-5 rounded-3xl border-2 ${advice.spray_warning?.status === 'Avoid' ? 'bg-amber-50 border-amber-100' : 'bg-emerald-50 border-emerald-100'} relative`}>
                                                <div className="flex justify-between items-start mb-3">
                                                    <h4 className="text-sm font-black text-slate-800 flex items-center"><AlertIcon className="w-4 h-4 mr-1.5 text-amber-500" /> Spraying</h4>
                                                    <span className={`text-[10px] font-black uppercase tracking-wider px-2 py-1 rounded-lg ${advice.spray_warning?.status === 'Avoid' ? 'bg-amber-200 text-amber-900' : 'bg-emerald-200 text-emerald-900'}`}>{advice.spray_warning?.status || 'N/A'}</span>
                                                </div>
                                                <p className="text-sm font-bold text-slate-700 leading-snug mb-5">{advice.spray_warning?.message}</p>
                                                <button onClick={() => { onClose(); onToolClick('crop-doctor'); }} className="absolute bottom-4 right-4 bg-white shadow-sm border border-slate-200 px-3 py-1.5 rounded-xl text-[10px] font-bold text-sky-700 hover:bg-sky-50 transition-colors">
                                                    Crop Doctor &rarr;
                                                </button>
                                            </div>

                                            {/* Harvest Tile */}
                                            <div className={`p-5 rounded-3xl border-2 ${advice.harvest_advice?.status === 'Delay' ? 'bg-red-50 border-red-100' : 'bg-emerald-50 border-emerald-100'} relative`}>
                                                <div className="flex justify-between items-start mb-3">
                                                    <h4 className="text-sm font-black text-slate-800 flex items-center"><CalendarIcon className="w-4 h-4 mr-1.5 text-orange-500" /> Harvest</h4>
                                                    <span className={`text-[10px] font-black uppercase tracking-wider px-2 py-1 rounded-lg ${advice.harvest_advice?.status === 'Delay' ? 'bg-red-200 text-red-900' : 'bg-emerald-200 text-emerald-900'}`}>{advice.harvest_advice?.status || 'N/A'}</span>
                                                </div>
                                                <p className="text-sm font-bold text-slate-700 leading-snug mb-5">{advice.harvest_advice?.message}</p>
                                                <button onClick={() => { onClose(); onToolClick('harvest-planner'); }} className="absolute bottom-4 right-4 bg-white shadow-sm border border-slate-200 px-3 py-1.5 rounded-xl text-[10px] font-bold text-sky-700 hover:bg-sky-50 transition-colors">
                                                    Plan Harvest &rarr;
                                                </button>
                                            </div>

                                            {/* Market Strategy Tile */}
                                            <div className="p-5 rounded-3xl border-2 bg-purple-50 border-purple-100 relative sm:col-span-1">
                                                <h4 className="text-sm font-black text-slate-800 flex items-center mb-2">💡 Farmer Insights</h4>
                                                <p className="text-xs font-medium text-slate-700 leading-relaxed italic mb-3">"{advice.farmer_insights}"</p>
                                                <p className="text-[10px] font-bold text-purple-800 bg-purple-100 p-2 rounded-lg">Flip: {advice.localized_flip}</p>
                                            </div>
                                        </div>
                                    )}

                                    {/* INTERACTIVE CHARTS */}
                                    <div className="space-y-4 pt-4">
                                        <div className="bg-white p-5 rounded-3xl shadow-sm border border-slate-100">
                                            <h4 className="text-sm font-black text-slate-800 mb-4">48h Temperature Trend</h4>
                                            <div className="h-48 w-full relative">
                                                <canvas ref={hourlyChartRef}></canvas>
                                            </div>
                                        </div>

                                        <div className="bg-white p-5 rounded-3xl shadow-sm border border-slate-100 pb-8 cursor-crosshair">
                                            <h4 className="text-sm font-black text-slate-800 mb-4">7-Day Rain Probability</h4>
                                            <div className="h-48 w-full relative">
                                                <canvas ref={dailyChartRef}></canvas>
                                            </div>
                                        </div>
                                    </div>
                                </>
                            )}

                        </div>
                    )}
                </main>
            </div>
        </div>
    );
};