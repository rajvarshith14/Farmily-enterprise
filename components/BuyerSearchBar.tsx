import React, { useState, useEffect, useRef } from 'react';
import { SearchIcon, MicrophoneIcon } from './Icons';

type SearchAction = {
    type: 'navigate' | 'tool' | 'market_category' | 'market_search';
    payload: string;
};

// Mock data for autocomplete presentation
const mockProducts = [
    { id: 'p1', name: 'Fresh Tomato', farmer: 'R. Kumar', price: '₹42/kg', img: 'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?w=50&h=50&fit=crop' },
    { id: 'p2', name: 'Organic Potatoes', farmer: 'S. Reddy', price: '₹35/kg', img: 'https://images.unsplash.com/photo-1518977676601-b53f82aba655?w=50&h=50&fit=crop' },
    { id: 'p3', name: 'Bulk Onions', farmer: 'M. Patel', price: '₹2100/qtl', img: 'https://images.unsplash.com/photo-1620574387735-3624d75b2dbc?w=50&h=50&fit=crop' }
];

const mockCategories = ['Vegetables & Fruits', 'Organic Produce', 'Bulk Orders'];
const recentSearches = ['tomatoes near me', 'tractor rent', 'best price onions'];

export const BuyerSearchBar: React.FC<{ onSearchAction: (action: SearchAction) => void, onVoiceClick?: () => void }> = ({ onSearchAction, onVoiceClick }) => {
    const [inputValue, setInputValue] = useState('');
    const [isFocused, setIsFocused] = useState(false);
    const searchContainerRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);

    // AI suggestion simulation for the placeholder
    const [placeholderIndex, setPlaceholderIndex] = useState(0);
    const buyerPlaceholders = [
        "Search for bulk tomatoes...",
        "Find organic potatoes near me...",
        "Search for seed varieties...",
        "Compare mandi rates for wheat..."
    ];

    useEffect(() => {
        const interval = setInterval(() => {
            if (!isFocused && !inputValue) {
                setPlaceholderIndex(prev => (prev + 1) % buyerPlaceholders.length);
            }
        }, 4000);
        return () => clearInterval(interval);
    }, [isFocused, inputValue]);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (searchContainerRef.current && !searchContainerRef.current.contains(event.target as Node)) {
                setIsFocused(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleAction = (payload: string, type: SearchAction['type'] = 'market_search') => {
        onSearchAction({ type, payload });
        setInputValue('');
        setIsFocused(false);
        inputRef.current?.blur();
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' && inputValue.trim()) {
            handleAction(inputValue);
        }
    };

    const showAutocomplete = isFocused && inputValue.trim().length > 0;

    return (
        <div className="px-4 py-2 w-full z-30" ref={searchContainerRef}>
            <div className="relative font-['Plus_Jakarta_Sans']">
                {/* Search Input */}
                <div className={`relative flex items-center bg-white rounded-[32px] transition-all duration-300 ${isFocused ? 'ring-2 ring-orange-500 shadow-[0_4px_20px_rgba(245,158,11,0.25)]' : 'shadow-[0_4px_16px_rgba(217,119,6,0.12)] border border-amber-50'}`}>
                    <div className="pl-5 text-amber-600/60">
                        <SearchIcon className="w-5 h-5" />
                    </div>

                    <div className="relative flex-1">
                        <input
                            ref={inputRef}
                            type="text"
                            value={inputValue}
                            onChange={(e) => setInputValue(e.target.value)}
                            onFocus={() => setIsFocused(true)}
                            onKeyDown={handleKeyDown}
                            className="w-full py-3.5 px-3 bg-transparent text-[15px] text-gray-800 outline-none font-medium z-10 relative"
                        />
                        {/* Placeholder Animation */}
                        {!inputValue && (
                            <div className="absolute inset-0 flex items-center px-3 pointer-events-none overflow-hidden">
                                <span className="text-gray-400/80 text-[15px] font-medium transition-all duration-500 transform translate-y-0 opacity-100">
                                    {buyerPlaceholders[placeholderIndex]}
                                </span>
                            </div>
                        )}
                    </div>

                    {/* Voice Icon */}
                    {onVoiceClick && (
                        <div className="pr-2">
                            <button
                                onClick={onVoiceClick}
                                className="p-2.5 bg-amber-50 hover:bg-orange-100 text-orange-600 rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-orange-300"
                                title="Use Voice Search"
                            >
                                <MicrophoneIcon className="w-5 h-5" />
                            </button>
                        </div>
                    )}
                </div>

                {/* Autocomplete Dropdown */}
                {showAutocomplete && (
                    <div className="absolute top-[calc(100%+8px)] left-0 w-full bg-[#fdfaf6] rounded-[24px] shadow-[0_8px_30px_rgba(245,158,11,0.15)] border border-amber-100 overflow-hidden z-50 flex flex-col py-2 max-h-[60vh] overflow-y-auto hidden-scrollbar">

                        {/* Matched Products */}
                        <div className="px-4 py-2">
                            <h4 className="text-[10px] font-bold text-amber-700/70 uppercase tracking-wider mb-2">Products</h4>
                            <div className="space-y-1">
                                {mockProducts.filter(p => p.name.toLowerCase().includes(inputValue.toLowerCase())).map(product => (
                                    <div
                                        key={product.id}
                                        onClick={() => handleAction(product.name)}
                                        className="flex items-center gap-3 p-2 hover:bg-white rounded-xl cursor-pointer transition-colors border border-transparent hover:border-amber-100 hover:shadow-sm"
                                    >
                                        <img src={product.img} alt={product.name} className="w-10 h-10 rounded-lg object-cover" />
                                        <div className="flex-1">
                                            <div className="text-sm font-bold text-gray-800">{product.name}</div>
                                            <div className="text-[10px] text-gray-500 font-medium">Sold by: {product.farmer}</div>
                                        </div>
                                        <div className="text-sm font-black text-orange-600">{product.price}</div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Matched Categories */}
                        <div className="px-4 py-2 bg-gradient-to-b from-transparent to-amber-50/30 border-t border-amber-100/50 mt-1">
                            <h4 className="text-[10px] font-bold text-amber-700/70 uppercase tracking-wider mb-2">Categories</h4>
                            <div className="flex flex-wrap gap-2">
                                {mockCategories.filter(c => c.toLowerCase().includes(inputValue.toLowerCase()) || inputValue.length > 2).map((category, idx) => (
                                    <button
                                        key={idx}
                                        onClick={() => handleAction(category, 'market_category')}
                                        className="px-3 py-1.5 bg-white border border-amber-200 text-amber-800 text-xs font-bold rounded-full hover:bg-orange-50 hover:border-orange-300 transition-colors"
                                    >
                                        {category}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Recent Searches */}
                        <div className="px-4 py-3 border-t border-amber-100/50">
                            <h4 className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-2">Recent Searches</h4>
                            <div className="space-y-1">
                                {recentSearches.map((search, idx) => (
                                    <div
                                        key={idx}
                                        onClick={() => handleAction(search)}
                                        className="flex items-center gap-2 px-2 py-1.5 hover:bg-white rounded-lg cursor-pointer text-sm font-medium text-gray-600 transition-colors"
                                    >
                                        <SearchIcon className="w-3.5 h-3.5 text-gray-400" />
                                        {search}
                                    </div>
                                ))}
                            </div>
                        </div>

                    </div>
                )}
            </div>
        </div>
    );
};
