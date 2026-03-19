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

export const WeatherWidget: React.FC<{ onToolClick: (id: string) => void, locationInfo: LocationInfo | null, onRequestLocation: () => void, title?: string }> = ({ onToolClick, locationInfo, onRequestLocation, title = "AI Weather Dashboard" }) => {
    const [weatherData, setWeatherData] = useState<WeatherData | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [gpsError, setGpsError] = useState<string | null>(null);

    // Default fallback coordinates (New Delhi)
    const DEFAULT_LAT = 28.6139;
    const DEFAULT_LON = 77.2090;

    useEffect(() => {
        const fetchWeather = async (lat: number, lon: number) => {
            try {
                const data = await getLiveDashboardWeather(lat, lon);
                setWeatherData({
                    ...data,
                    // Convert Open-Meteo format to match expected Component format if needed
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
            // Use props if already provided and valid
            fetchWeather(locationInfo.lat, locationInfo.lon);
        } else {
            // Don't fetch weather if location not available
            setIsLoading(false);
        }
    }, [locationInfo]);

    return (
        <div id="demo-step-2" className="px-4 mb-8">
            {/* Header */}
            <div className="flex justify-between items-end mb-4">
                <h2 className="text-xl font-bold text-gray-800 flex items-center">
                    <FlatCloudSunIcon className="w-6 h-6 text-sky-500 mr-2" />
                    {title}
                </h2>
                {gpsError && !isLoading && (
                    <span className="text-[10px] text-orange-500 font-bold bg-orange-50 px-2 py-1 rounded-md">{gpsError}</span>
                )}
            </div>

            <div
                onClick={() => onToolClick('weather')}
                className="bg-gradient-to-r from-[#40A5FF] to-[#39C2FF] rounded-xl p-5 text-white shadow-sm cursor-pointer hover:shadow-md transition-all flex pt-6 pb-6 relative overflow-hidden group"
            >
                {/* Decorative Background Icon */}
                <div className="absolute -right-6 -top-6 opacity-10 pointer-events-none group-hover:scale-110 transition-transform duration-700">
                    <FlatSunIcon className="w-32 h-32" />
                </div>

                {isLoading ? (
                    // Skeleton Loader View
                    <div className="flex w-full animate-pulse">
                        <div className="flex-1 flex flex-col justify-between items-center pr-2 border-r border-white/20">
                            <div className="h-4 w-12 bg-white/30 rounded mb-4"></div>
                            <div className="flex items-center my-3 gap-2">
                                <div className="h-12 w-12 bg-white/30 rounded-full"></div>
                                <div className="h-12 w-16 bg-white/30 rounded"></div>
                            </div>
                            <div className="h-3 w-20 bg-white/30 rounded mb-5"></div>
                            <div className="w-full flex justify-between px-2 gap-4">
                                <div className="h-3 w-12 bg-white/30 rounded"></div>
                                <div className="h-3 w-16 bg-white/30 rounded"></div>
                            </div>
                        </div>
                        <div className="flex-1 flex flex-col justify-between pl-6 py-1">
                            <div className="h-4 w-16 bg-white/30 rounded mb-3"></div>
                            <div className="space-y-4 w-full">
                                {[1, 2, 3, 4].map(i => (
                                    <div key={i} className="flex items-center justify-between gap-4">
                                        <div className="h-3 w-8 bg-white/30 rounded"></div>
                                        <div className="h-4 w-4 bg-white/30 rounded-full"></div>
                                        <div className="h-3 w-12 bg-white/30 rounded"></div>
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
                            <p className="text-white/80 text-sm mb-4">Get accurate weather forecasts for your area</p>
                            <button
                                onClick={async (e) => {
                                    e.stopPropagation();
                                    console.log('WeatherWidget Enable Location button clicked');
                                    try {
                                        await onRequestLocation();
                                    } catch (error) {
                                        console.error('Location request failed:', error);
                                    }
                                }}
                                className="bg-white/20 hover:bg-white/30 text-white px-4 py-2 rounded-lg font-semibold transition-colors"
                            >
                                Enable Location
                            </button>
                        </div>
                    </div>
                ) : (
                    // Real Data View
                    <>
                        {/* Left Side (Current) */}
                        <div className="flex-1 flex flex-col justify-between items-center relative pr-2 border-r border-white/20 z-10">
                            <div className="text-sm font-bold tracking-wide drop-shadow-md">Today</div>
                            <div className="flex items-center -ml-4 my-3">
                                <WeatherConditionIcon condition={weatherData.current.condition} className="w-14 h-14 mr-1 drop-shadow-md text-white" />
                                <span className="text-5xl font-black drop-shadow-lg">{weatherData.current.temperature}&deg;</span>
                            </div>
                            <div className="text-[14px] font-extrabold mb-5 tracking-wide drop-shadow-md">{weatherData.current.condition}</div>

                            <div className="w-full flex justify-between px-2 text-[11px] font-bold tracking-wider drop-shadow-sm text-white/95">
                                <div className="flex items-center gap-1">
                                    <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 11c0 3.517-1.009 6.799-2.753 9.571m-3.44-2.04l.054-.09A13.916 13.916 0 008 11a4 4 0 118 0c0 1.017-.07 2.019-.203 3m-2.118 6.844A21.88 21.88 0 0015.171 17m3.839 1.132c.645-2.266.99-4.659.99-7.132A8 8 0 008 4.07M3 15.364c.64-1.319 1-2.8 1-4.364 0-1.457.39-2.823 1.07-4" />
                                    </svg>
                                    {weatherData.current.humidity}%
                                </div>
                                <div className="flex items-center gap-1">
                                    <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M3 21v-4m0 0V5a2 2 0 012-2h6.5l1 1H21l-3 6 3 6h-8.5l-1-1H5a2 2 0 00-2 2zm9-13.5V9" />
                                    </svg>
                                    {weatherData.current.windSpeed}km/h
                                </div>
                            </div>
                        </div>

                        {/* Right Side (Forecast) */}
                        <div className="flex-1 flex flex-col justify-between pl-6 py-2 z-10">
                            <div className="text-sm font-bold tracking-wide drop-shadow-md">Forecast</div>
                            <div className="space-y-3 flex flex-col mt-2">
                                {weatherData.forecast.slice(0, 4).map((day, idx) => (
                                    <div key={idx} className="flex items-center justify-between text-xs font-bold drop-shadow-sm text-white/95">
                                        <span className="w-8 shrink-0">{day.day}</span>
                                        <WeatherConditionIcon condition={day.condition} className="w-5 h-5 drop-shadow-md flex-shrink-0" />
                                        <span className="w-16 text-right whitespace-nowrap">{day.temp_max}&deg; / {day.temp_min}&deg;</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
};
