import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
    AIPriceAdvisorIcon, CropDoctorIcon, GovtSchemesIcon, WeatherIconTool, MandiPricesIcon, CropCareIcon,
    FertilizerCalcIcon, HomeIcon, MarketIcon, SellIcon, LearnIcon, ProfileIcon,
    CalendarIcon, FruitIcon, VegetableIcon, GrainsIcon, SearchIcon, MicrophoneIcon
} from './Icons';
import { User, LocationInfo } from '../types';
import { InlineVoiceAssistant } from './InlineVoiceAssistant';

type SearchAction = {
    type: 'navigate' | 'tool' | 'market_category' | 'market_search';
    payload: string;
};

interface SearchableItem {
    id: string;
    icon: React.FC<{ className?: string }>;
    keywords: string[];
    label: string;
    action: SearchAction;
}

const searchableDb: SearchableItem[] = [
    { id: 'cat_fruits', icon: FruitIcon, keywords: ['fruits', 'apple', 'mango', 'banana'], label: 'Search for Fruits', action: { type: 'market_category', payload: 'Fruits' } },
    { id: 'cat_veg', icon: VegetableIcon, keywords: ['vegetables', 'veg', 'potato', 'tomato'], label: 'Search for Vegetables', action: { type: 'market_category', payload: 'Vegetables' } },
    { id: 'cat_grains', icon: GrainsIcon, keywords: ['grains', 'rice', 'wheat'], label: 'Search for Grains', action: { type: 'market_category', payload: 'Grains' } },
    { id: 'nav_market', icon: MarketIcon, keywords: ['market', 'marketplace', 'bazaar'], label: 'Go to Farmers Market', action: { type: 'navigate', payload: 'market' } },
    { id: 'nav_sell', icon: SellIcon, keywords: ['sell', 'sell produce'], label: 'Go to Sell Page', action: { type: 'navigate', payload: 'sell' } },
    { id: 'nav_learn', icon: LearnIcon, keywords: ['learn', 'learning center', 'articles'], label: 'Go to Learning Center', action: { type: 'navigate', payload: 'learn' } },
    { id: 'nav_profile', icon: ProfileIcon, keywords: ['profile', 'account', 'settings'], label: 'Go to Profile', action: { type: 'navigate', payload: 'profile' } },
    { id: 'tool_price', icon: AIPriceAdvisorIcon, keywords: ['price advisor', 'price', 'rate'], label: 'Tool: AI Price Advisor', action: { type: 'tool', payload: 'price-advisor' } },
    { id: 'tool_doctor', icon: CropDoctorIcon, keywords: ['crop doctor', 'doctor', 'disease'], label: 'Tool: Crop Doctor', action: { type: 'tool', payload: 'crop-doctor' } },
    { id: 'tool_schemes', icon: GovtSchemesIcon, keywords: ['govt schemes', 'schemes'], label: 'Tool: Govt. Schemes', action: { type: 'tool', payload: 'govt-schemes' } },
    { id: 'tool_weather', icon: WeatherIconTool, keywords: ['weather', 'forecast'], label: 'Tool: Weather', action: { type: 'tool', payload: 'weather' } },
    { id: 'tool_mandi', icon: MandiPricesIcon, keywords: ['mandi prices', 'mandi'], label: 'Tool: Mandi Prices', action: { type: 'tool', payload: 'mandi-prices' } },
    { id: 'tool_care', icon: CropCareIcon, keywords: ['crop care', 'care'], label: 'Tool: Crop Care', action: { type: 'tool', payload: 'crop-care' } },
    { id: 'tool_fertilizer', icon: FertilizerCalcIcon, keywords: ['fertilizer calculator', 'fertilizer'], label: 'Tool: Fertilizer Calculator', action: { type: 'tool', payload: 'fertilizer-calc' } },
    { id: 'tool_harvest', icon: CalendarIcon, keywords: ['harvest planner', 'harvest'], label: 'Tool: Harvest Planner', action: { type: 'tool', payload: 'harvest-planner' } },
];

const placeholderKeywords = ['fruits', 'vegetables', 'Crop Doctor', 'Weather', 'buyers nearby', 'market prices'];

export const InteractiveSearchBar: React.FC<{ 
    onSearchAction: (action: SearchAction) => void, 
    onVoiceClick?: () => void, 
    customPlaceholders?: string[],
    user?: User | null,
    locationInfo?: LocationInfo | null,
    onNavigate?: (page: string) => void,
    language?: string
}> = ({ onSearchAction, onVoiceClick, customPlaceholders, user, locationInfo, onNavigate, language }) => {
    const [inputValue, setInputValue] = useState('');
    const [suggestions, setSuggestions] = useState<SearchableItem[]>([]);
    const [isFocused, setIsFocused] = useState(false);
    const [placeholderIndex, setPlaceholderIndex] = useState(0);
    const [activeIndex, setActiveIndex] = useState(-1);
    const searchContainerRef = useRef<HTMLDivElement>(null);
    const displayPlaceholders = customPlaceholders || placeholderKeywords;

    useEffect(() => {
        const interval = setInterval(() => {
            setPlaceholderIndex(prev => (prev + 1) % displayPlaceholders.length);
        }, 3000);
        return () => clearInterval(interval);
    }, []);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (searchContainerRef.current && !searchContainerRef.current.contains(event.target as Node)) {
                setIsFocused(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    useEffect(() => {
        if (inputValue.trim() === '') {
            setSuggestions([]);
            return;
        }
        const lowercasedInput = inputValue.toLowerCase();
        const filtered = searchableDb.filter(item =>
            item.keywords.some(kw => kw.toLowerCase().startsWith(lowercasedInput))
        ).slice(0, 5); // Limit to 5 suggestions
        setSuggestions(filtered);
        setActiveIndex(-1);
    }, [inputValue]);

    const handleAction = (action: SearchAction) => {
        onSearchAction(action);
        setInputValue('');
        setSuggestions([]);
        setIsFocused(false);
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'ArrowDown') {
            setActiveIndex(prev => (prev + 1) % suggestions.length);
        } else if (e.key === 'ArrowUp') {
            setActiveIndex(prev => (prev - 1 + suggestions.length) % suggestions.length);
        } else if (e.key === 'Enter') {
            e.preventDefault();
            if (activeIndex > -1 && suggestions[activeIndex]) {
                handleAction(suggestions[activeIndex].action);
            } else if (suggestions.length > 0) {
                handleAction(suggestions[0].action);
            } else {
                // Default action: search market
                handleAction({ type: 'market_search', payload: inputValue });
            }
        }
    };


    return (
        <div className="p-4" ref={searchContainerRef}>
            <div className="relative">
                <div className="absolute left-4 top-1/2 -translate-y-1/2">
                    <SearchIcon className="w-5 h-5 text-gray-400" />
                </div>
                <input
                    type="text"
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    onFocus={() => setIsFocused(true)}
                    onKeyDown={handleKeyDown}
                    className="w-full pl-11 pr-14 py-4 bg-white border border-gray-200 rounded-full text-lg text-gray-800 shadow-sm focus:ring-2 focus:ring-green-500 focus:outline-none"
                />

                {/* Embedded Voice Button */}
                {user && onNavigate && language ? (
                    <InlineVoiceAssistant user={user} locationInfo={locationInfo || null} language={language as any} onNavigate={onNavigate} />
                ) : onVoiceClick ? (
                    <div className="absolute right-2 top-1/2 -translate-y-1/2">
                        <button
                            className="bg-green-100 p-2.5 rounded-full text-green-700 hover:bg-green-200 hover:scale-105 active:scale-95 transition-all outline-none focus:ring-2 focus:ring-green-400"
                            onClick={onVoiceClick}
                            title="Voice Search"
                        >
                            <MicrophoneIcon className="w-5 h-5 flex-shrink-0" />
                        </button>
                    </div>
                ) : null}

                {!inputValue && (
                    <div className="absolute left-11 top-1/2 -translate-y-1/2 text-lg text-gray-400 pointer-events-none flex items-center">
                        Search for&nbsp;
                        <div className="relative h-6 w-48 overflow-hidden">
                            {displayPlaceholders.map((text, index) => (
                                <span
                                    key={text}
                                    className="absolute transition-all duration-500 font-semibold text-gray-500"
                                    style={{
                                        opacity: index === placeholderIndex ? 1 : 0,
                                        transform: index === placeholderIndex ? 'translateY(0)' : 'translateY(100%)',
                                    }}
                                >{text}</span>
                            ))}
                        </div>
                    </div>
                )}

                {isFocused && suggestions.length > 0 && (
                    <div className="absolute top-full mt-2 w-full bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden z-20">
                        <ul>
                            {suggestions.map((item, index) => {
                                const Icon = item.icon;
                                return (
                                    <li key={item.id}>
                                        <button
                                            onClick={() => handleAction(item.action)}
                                            className={`w-full text-left flex items-center gap-4 px-4 py-3 transition-colors ${activeIndex === index ? 'bg-green-50' : 'hover:bg-gray-50'}`}
                                        >
                                            <Icon className="w-6 h-6 text-green-600 flex-shrink-0" />
                                            <span className="text-gray-700">{item.label}</span>
                                        </button>
                                    </li>
                                )
                            })}
                        </ul>
                    </div>
                )}
            </div>
        </div>
    );
};