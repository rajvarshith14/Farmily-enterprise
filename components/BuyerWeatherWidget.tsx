import React, { useState, useEffect } from 'react';
import { LocationInfo, WeatherData, WeatherCondition } from '../types';
import { getLiveDashboardWeather } from '../services/geminiService';

// Modern, Flat SVG Outlined Icons (Feather/Heroicons inspired)
const FlatSunIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v2.25m6.364.386-1.591 1.591M21 12h-2.25m-.386 6.364-1.591-1.591M12 18.75V21m-4.773-4.227-1.591 1.591M5.25 12H3m4.227-4.773L5.636 5.636M15.75 12a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0Z" />
    </svg>
);

const FlatCloudSunIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v2.25m6.364.386-1.591 1.591M21 12h-2.25m-.386 6.364-1.591-1.591M12 18.75V21m-4.773-4.227-1.591 1.591M5.25 12H3m4.227-4.773L5.636 5.636M15.75 12a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0Z" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 15a4.5 4.5 0 0 0 4.5 4.5H18a3.75 3.75 0 0 0 1.332-7.257 3 3 0 0 0-3.758-3.848 5.25 5.25 0 0 0-10.233 2.33A4.502 4.502 0 0 0 2.25 15Z" />
    </svg>
);

const FlatCloudIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 15a4.5 4.5 0 0 0 4.5 4.5H18a3.75 3.75 0 0 0 1.332-7.257 3 3 0 0 0-3.758-3.848 5.25 5.25 0 0 0-10.233 2.33A4.502 4.502 0 0 0 2.25 15Z" />
    </svg>
);

const FlatRainIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 19.5v-2.25m0-12v-2.25m6.364 4.136-1.591-1.591M21 12h-2.25m-.386 6.364-1.591-1.591M3 12h2.25m.386-6.364 1.591 1.591M12 4.5a7.5 7.5 0 0 0-7.5 7.5c0 1.954.743 3.734 1.957 5.068L12 21l4.543-3.932A7.502 7.502 0 0 0 12 4.5Z" />
    </svg>
);

const FlatStormIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 13.5l10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75z" />
    </svg>
);

const FlatSnowIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v18M6.364 6.364l11.272 11.272M21 12H3m14.636-5.636L6.364 17.636M9 6v3H6m12-3v3h3M9 18v-3H6m12 3v-3h3" />
    </svg>
);

const weatherIconMap: Record<WeatherCondition, React.FC<{ className?: string }>> = {
    'Sunny': FlatSunIcon,
    'Partly Cloudy': FlatCloudSunIcon,
    'Cloudy': FlatCloudIcon,
    'Rainy': FlatRainIcon,
    'Stormy': FlatStormIcon,
    'Snowy': FlatSnowIcon,
    'Windy': FlatCloudIcon,
    'Foggy': FlatCloudIcon
};

const WeatherConditionIcon: React.FC<{ condition: WeatherCondition; className?: string }> = ({ condition, className }) => {
    const IconComponent = weatherIconMap[condition] || FlatCloudIcon;
    return <IconComponent className={className} />;
};

export const BuyerWeatherWidget: React.FC<{ onToolClick: (id: string) => void, locationInfo: LocationInfo | null, onRequestLocation: () => void, title?: string }> = ({ onToolClick, locationInfo, onRequestLocation, title = "Farm Weather & Harvesting Conditions" }) => {
    const [weatherData, setWeatherData] = useState<WeatherData | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchWeather = async (lat: number, lon: number) => {
            try {
                const data = await getLiveDashboardWeather(lat, lon);
                setWeatherData({
                    ...data,
                    current: {
                        ...data.current,
                        precipitation: data.current.precipitation || 0
                    }
                });
            } catch (err) {
                console.error("Failed to fetch dashboard weather", err);
            } finally {
                setIsLoading(false);
            }
        };

        setIsLoading(true);
        if (locationInfo?.lat && locationInfo?.lon && locationInfo.city !== 'Location Not Found') {
            fetchWeather(locationInfo.lat, locationInfo.lon);
        } else {
            setIsLoading(false);
        }
    }, [locationInfo]);

    const getCropConditionSummary = () => {
        // Mock summary based on current month. In production, this ties to the Crop Calendar backend.
        const month = new Date().getMonth();
        if (month >= 2 && month <= 4) {
            return "Wheat is currently in its harvest season, bringing fresh arrivals to the market. Mangoes are in the growing phase and will be available soon.";
        } else if (month >= 5 && month <= 8) {
            return "Kharif crops like Rice and Cotton are actively growing. Fresh summer vegetables and early arrivals of some pulses are currently in harvest.";
        } else if (month >= 9 && month <= 11) {
            return "Rice (Kharif) and Cotton are actively being harvested, driving market volumes up. Rabi crops are just being planted.";
        } else {
            return "Winter vegetables and early Rabi crops like Mustard and Potatoes are currently arriving fresh in the market.";
        }
    };

    return (
        <div className="px-4 mb-8">
            <div className="flex justify-between items-end mb-4">
                <h2 className="text-xl font-['Playfair_Display'] font-bold text-gray-900 flex items-center">
                    {title}
                </h2>
            </div>

            <div
                onClick={() => onToolClick('weather')}
                className="bg-gradient-to-r from-slate-800 to-blue-900 rounded-[12px] p-5 text-white shadow-[0_4px_16px_rgba(251,146,60,0.15)] cursor-pointer hover:shadow-[0_6px_20px_rgba(251,146,60,0.25)] transition-all relative overflow-hidden group font-['Plus_Jakarta_Sans']"
            >
                {/* Decorative Background Icon */}
                <div className="absolute -right-6 -top-6 opacity-[0.05] pointer-events-none group-hover:scale-110 transition-transform duration-700">
                    <FlatSunIcon className="w-32 h-32" />
                </div>

                {isLoading ? (
                    // Skeleton Loader View
                    <div className="flex w-full animate-pulse h-[140px]">
                        <div className="flex-1 border-r border-white/20 pr-4">
                            <div className="h-4 w-12 bg-white/20 rounded mb-4"></div>
                            <div className="flex items-center gap-2 mb-4">
                                <div className="h-12 w-12 bg-white/20 rounded-full"></div>
                                <div className="h-10 w-16 bg-white/20 rounded"></div>
                            </div>
                            <div className="h-3 w-3/4 bg-white/20 rounded mb-2"></div>
                            <div className="h-3 w-1/2 bg-white/20 rounded"></div>
                        </div>
                        <div className="flex-1 pl-4">
                            <div className="h-4 w-16 bg-white/20 rounded mb-3"></div>
                            <div className="space-y-4">
                                {[1, 2, 3].map(i => (
                                    <div key={i} className="flex items-center justify-between">
                                        <div className="h-3 w-8 bg-white/20 rounded"></div>
                                        <div className="h-4 w-4 bg-white/20 rounded-full"></div>
                                        <div className="h-3 w-12 bg-white/20 rounded"></div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                ) : !weatherData ? (
                    // Location Request View
                    <div className="flex w-full items-center justify-center py-8">
                        <div className="text-center">
                            <FlatCloudSunIcon className="w-16 h-16 text-white/50 mx-auto mb-4" />
                            <h3 className="text-lg font-bold text-white mb-2">Enable Location for Weather</h3>
                            <button
                                onClick={async (e) => {
                                    e.stopPropagation();
                                    try {
                                        await onRequestLocation();
                                    } catch (error) {
                                        console.error('Location request failed:', error);
                                    }
                                }}
                                className="bg-white/20 hover:bg-white/30 text-white px-4 py-2 rounded-lg font-semibold transition-colors mt-2"
                            >
                                Enable Location
                            </button>
                        </div>
                    </div>
                ) : (
                    // Real Data View
                    <div className="flex flex-col">
                        <div className="flex w-full">
                            {/* Left Side (Current) */}
                            <div className="flex-1 flex flex-col justify-between items-start relative pr-4 border-r border-white/20 z-10 w-1/2">
                                <div className="text-sm font-bold tracking-wide text-blue-200">Current Weather</div>
                                <div className="flex items-center my-2">
                                    <WeatherConditionIcon condition={weatherData.current.condition} className="w-12 h-12 mr-2 text-blue-100" />
                                    <div>
                                        <span className="text-4xl font-black">{weatherData.current.temperature}&deg;</span>
                                        <div className="text-[12px] font-bold text-blue-200">{weatherData.current.condition}</div>
                                    </div>
                                </div>

                                <div className="w-full flex gap-3 text-[11px] font-bold text-blue-100/90 mt-2">
                                    <div className="flex items-center gap-1">
                                        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M12 11c0 3.517-1.009 6.799-2.753 9.571m-3.44-2.04l.054-.09A13.916 13.916 0 008 11a4 4 0 118 0c0 1.017-.07 2.019-.203 3m-2.118 6.844A21.88 21.88 0 0015.171 17m3.839 1.132c.645-2.266.99-4.659.99-7.132A8 8 0 008 4.07M3 15.364c.64-1.319 1-2.8 1-4.364 0-1.457.39-2.823 1.07-4" />
                                        </svg>
                                        Air: {weatherData.current.humidity}%
                                    </div>
                                    <div className="flex items-center gap-1">
                                        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M3 21v-4m0 0V5a2 2 0 012-2h6.5l1 1H21l-3 6 3 6h-8.5l-1-1H5a2 2 0 00-2 2zm9-13.5V9" />
                                        </svg>
                                        Wind: {weatherData.current.windSpeed}km/h
                                    </div>
                                </div>
                            </div>

                            {/* Right Side (Forecast) */}
                            <div className="flex-1 flex flex-col justify-between pl-4 py-0 z-10 w-1/2">
                                <div className="text-sm font-bold tracking-wide text-blue-200">4-Day Forecast</div>
                                <div className="space-y-2 flex flex-col mt-2">
                                    {weatherData.forecast.slice(0, 4).map((day, idx) => (
                                        <div key={idx} className="flex items-center justify-between text-[11px] font-bold text-blue-100/90 border-b border-white/5 pb-1 last:border-0 last:pb-0">
                                            <span className="w-8 shrink-0">{day.day}</span>
                                            <WeatherConditionIcon condition={day.condition} className="w-4 h-4 flex-shrink-0" />
                                            <span className="text-right whitespace-nowrap">{day.temp_max}&deg; / {day.temp_min}&deg;</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>

                        {/* Crop Condition Summary */}
                        <div className="w-full mt-4 pt-4 border-t border-white/20">
                            <p className="text-[11px] text-blue-100 font-medium leading-relaxed">
                                <span className="font-bold text-amber-300">Market Availability:</span> {getCropConditionSummary()}
                            </p>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};
