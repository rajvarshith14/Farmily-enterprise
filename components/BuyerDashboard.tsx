import React, { useState, useEffect } from 'react';
import { User, LocationInfo } from '../types';
import {
    LocationIcon, BellIcon, HeartIcon,
    TruckIcon, QuestionMarkCircleIcon, StarIcon, LeafIcon, PlusCircleIcon, ChevronRightIcon,
    RootBranchIcon
} from './Icons';
import { BuyerSearchBar } from './BuyerSearchBar';
import { BuyerHeroBanner } from './BuyerHeroBanner';
import { BuyerWeatherWidget } from './BuyerWeatherWidget';
import { BuyerMandiWidget } from './BuyerMandiWidget';
import { BuyerCropCalendar } from './BuyerCropCalendar';
import { FloatingBuyerCart } from './FloatingBuyerCart';

// Mock Data for Buyer Dashboard
const sampleProducts = [
    { id: '1', name: "Tomato — Local", crop_type: "Vegetable", price: 42, unit: "kg", farmer_name: "R. Kumar", location: "Hyderabad", distance_km: 12, rating: 4.8, isOrganic: false, last_7day_prices: [45, 44, 42, 43, 40, 41, 42], img: "https://images.pexels.com/photos/1327838/pexels-photo-1327838.jpeg?auto=compress&cs=tinysrgb&w=400" },
    { id: '2', name: "Organic Potatoes", crop_type: "Vegetable", price: 35, unit: "kg", farmer_name: "S. Reddy", location: "Shamshabad", distance_km: 18, rating: 4.9, isOrganic: true, last_7day_prices: [36, 35, 35, 34, 35, 35, 35], img: "https://images.pexels.com/photos/2286776/pexels-photo-2286776.jpeg?auto=compress&cs=tinysrgb&w=400" },
    { id: '3', name: "Mini Tractor Blade", crop_type: "Machinery", price: 4500, unit: "unit", farmer_name: "Kisan Tools Co.", location: "Secunderabad", distance_km: 8, rating: 4.5, isOrganic: false, last_7day_prices: [4500, 4500, 4500, 4500, 4500, 4500, 4500], img: "https://images.pexels.com/photos/162553/tractor-field-agriculture-plow-162553.jpeg?auto=compress&cs=tinysrgb&w=400" },
    { id: '4', name: "Onions (Bulk Pack)", crop_type: "Vegetable", price: 2100, unit: "qtl", farmer_name: "M. Patel", location: "Kurnool", distance_km: 210, rating: 4.2, isOrganic: false, last_7day_prices: [2200, 2150, 2100, 2100, 2050, 2100, 2100], img: "https://images.pexels.com/photos/4197444/pexels-photo-4197444.jpeg?auto=compress&cs=tinysrgb&w=400" },
    { id: '5', name: "Fresh Cabbage", crop_type: "Vegetable", price: 25, unit: "kg", farmer_name: "A. Singh", location: "Medchal", distance_km: 25, rating: 4.6, isOrganic: false, last_7day_prices: [28, 27, 26, 25, 25, 26, 25], img: "https://images.pexels.com/photos/1592916/pexels-photo-1592916.jpeg?auto=compress&cs=tinysrgb&w=400" },
    { id: '6', name: "Organic Carrots", crop_type: "Vegetable", price: 55, unit: "kg", farmer_name: "Green Farms", location: "Moinabad", distance_km: 30, rating: 4.7, isOrganic: true, last_7day_prices: [60, 58, 55, 55, 56, 55, 55], img: "https://images.pexels.com/photos/1306559/pexels-photo-1306559.jpeg?auto=compress&cs=tinysrgb&w=400" },
];

const previouslyBought = sampleProducts.slice(0, 4);

// Simple SVG Sparkline for products
const Sparkline = ({ data, color = "#ea580c" }: { data: number[], color?: string }) => {
    if (!data || data.length === 0) return null;
    const min = Math.min(...data);
    const max = Math.max(...data);
    const range = max - min || 1;
    const padding = 2;
    const width = 40;
    const height = 15;

    const points = data.map((val, i) => {
        const x = (i / (data.length - 1)) * (width - 2 * padding) + padding;
        const y = height - padding - ((val - min) / range) * (height - 2 * padding);
        return `${x},${y}`;
    }).join(' ');

    return (
        <svg width={width} height={height} className="overflow-visible">
            <polyline fill="none" stroke={color} strokeWidth="1.5" points={points} strokeLinecap="round" strokeLinejoin="round" />
        </svg>
    );
};

interface BuyerDashboardProps {
    user: User;
    onNavigate: (tab: 'home' | 'market' | 'sell' | 'learn' | 'profile') => void;
    onOpenCart: () => void;
    cartCount: number;
    locationInfo?: LocationInfo | null;
    onVoiceClick?: () => void;
    onSupportClick?: () => void;
    wishlistCount?: number;
    onClickWishlist?: () => void;
    onNavigateToMarket?: (filter?: { type: 'category' | 'search', value: string }) => void;
}

export const BuyerDashboard: React.FC<BuyerDashboardProps> = ({
    user, onNavigate, onOpenCart, cartCount, locationInfo, onVoiceClick, onSupportClick, wishlistCount, onClickWishlist, onNavigateToMarket
}) => {
    const [showTooltips, setShowTooltips] = useState(false);
    const [aiInsightStreaming, setAiInsightStreaming] = useState(false);
    const [insightText, setInsightText] = useState("");

    const buyerCategories = [
        { id: 'all', name: 'All', count: 1200, icon: '🛒' },
        { id: 'fruits', name: 'Fruits', count: 245, icon: '🍎' },
        { id: 'veg', name: 'Vegetables', count: 320, icon: '🥬' },
        { id: 'grains', name: 'Grains', count: 180, icon: '🌾' },
        { id: 'spices', name: 'Spices', count: 95, icon: '🌶️' },
        { id: 'seeds', name: 'Seeds', count: 85, icon: '🌱' },
        { id: 'pesticides', name: 'Pesticides', count: 70, icon: '🧪' },
        { id: 'fertilizers', name: 'Fertilizers', count: 120, icon: '🪴' },
        { id: 'machinery', name: 'Machinery', count: 42, icon: '🚜' },
        { id: 'organic', name: 'Organic Produce', count: 156, icon: '🌿' },
        { id: 'storage', name: 'Storage & Packaging', count: 54, icon: '📦' },
        { id: 'tools', name: 'Farm Tools & Parts', count: 210, icon: '🛠️' },
        { id: 'offers', name: 'Marketplace Offers', count: 64, icon: '🏷️' },
    ];

    const generateAiInsight = () => {
        setAiInsightStreaming(true);
        setInsightText("");
        const fullText = "Based on current mandi trends and local weather, Wheat arrivals in your region are increasing, driving prices down by 4% over the last week. We recommend procuring bulk grains now. However, expect Tomato prices to rise slightly next week due to localized rain delays picking. Consider purchasing tomatoes from Western districts via Farmily Cold Chain for stable rates.";

        let i = 0;
        const interval = setInterval(() => {
            setInsightText(prev => prev + fullText.charAt(i));
            i++;
            if (i >= fullText.length) {
                clearInterval(interval);
            }
        }, 30);
    };

    return (
        <div className="pb-24 bg-[#fcfbf8] font-['Plus_Jakarta_Sans'] min-h-screen">

            {/* Custom Floating Mobile Cart (only shows if items exist) */}
            {cartCount > 0 && (
                <FloatingBuyerCart
                    items={sampleProducts.slice(0, cartCount % sampleProducts.length + 1).map((p, i) => ({
                        id: p.id, image: p.img, price: p.price, quantity: 1
                    }))}
                    onViewCart={onOpenCart}
                />
            )}

            {/* Header - Saffron to Amber Gradient */}
            <header className="bg-gradient-to-r from-[#d97706] to-[#f59e0b] p-4 flex items-center justify-between shadow-md sticky top-0 z-40">
                <div className="flex items-center space-x-3 flex-1">
                    <div className="relative">
                        <img src={user.profileImage} alt="Profile" className="w-12 h-12 rounded-full border-2 border-white/80 shadow-sm" />
                    </div>
                    <div className="text-white">
                        <div className="font-bold text-sm">{user.name}</div>
                        <div className="text-[11px] font-medium flex items-center opacity-90 cursor-pointer hover:opacity-100 bg-black/10 px-2 py-0.5 rounded-full mt-0.5">
                            <LocationIcon className="w-3 h-3 mr-1" />
                            {locationInfo && locationInfo.city !== 'Location Not Found' ? (
                                `${locationInfo.city}`
                            ) : (
                                "Detecting location..."
                            )}
                        </div>
                    </div>
                </div>

                <div className="flex justify-center flex-1">
                    <img src="/logos/Farmily.png" alt="Farmily" className="h-10 object-contain drop-shadow-md brightness-0 invert opacity-95" />
                </div>

                <div className="flex items-center space-x-3 flex-1 justify-end">
                    <button className="text-white relative p-1.5 hover:bg-white/20 rounded-full transition-colors">
                        <BellIcon className="w-6 h-6" />
                        <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 border-2 border-[#f59e0b] bg-red-500 rounded-full"></span>
                    </button>
                    <button onClick={onClickWishlist} className="text-white relative p-1.5 hover:bg-white/20 rounded-full transition-colors mr-2">
                        <HeartIcon className="w-6 h-6" />
                        {(wishlistCount || 0) > 0 && (
                            <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center border border-[#f59e0b]">
                                {wishlistCount}
                            </span>
                        )}
                    </button>
                    <button
                        onClick={onSupportClick}
                        className="bg-[#1e3a8a] hover:bg-[#1e40af] text-white px-4 py-1.5 rounded-full font-bold text-xs shadow-md transition-colors flex items-center justify-center border border-blue-400/30"
                    >
                        Support
                    </button>
                </div>
            </header>

            <main className="pb-24">

                {/* Addition 1: Platform Stats Strip */}
                <div className="w-full bg-[#fdfbf6] border-b border-amber-200/60 py-2.5 px-4 flex justify-between items-center shadow-sm relative z-30">
                    <div className="flex flex-col items-center flex-1">
                        <span className="font-['Plus_Jakarta_Sans'] font-black tracking-tight text-[#ea580c] text-xl leading-tight">14,285</span>
                        <span className="font-['Plus_Jakarta_Sans'] font-medium text-[10px] text-gray-500 mt-0.5 uppercase tracking-wider">Farmers Online</span>
                    </div>
                    <div className="w-px h-6 bg-amber-200/50"></div>
                    <div className="flex flex-col items-center flex-1">
                        <span className="font-['Plus_Jakarta_Sans'] font-black tracking-tight text-[#ea580c] text-xl leading-tight">42.1k</span>
                        <span className="font-['Plus_Jakarta_Sans'] font-medium text-[10px] text-gray-500 mt-0.5 uppercase tracking-wider">kg Moved Today</span>
                    </div>
                    <div className="w-px h-6 bg-amber-200/50"></div>
                    <div className="flex flex-col items-center flex-1">
                        <span className="font-['Plus_Jakarta_Sans'] font-black tracking-tight text-[#ea580c] text-xl leading-tight">₹1.2M</span>
                        <span className="font-['Plus_Jakarta_Sans'] font-medium text-[10px] text-gray-500 mt-0.5 uppercase tracking-wider">Direct Payments</span>
                    </div>
                </div>

                {/* Search Bar section */}
                <div className="pt-4 px-1 pb-1 sticky top-[72px] z-30 bg-[#fcfbf8]/95 backdrop-blur-md">
                    <BuyerSearchBar
                        onSearchAction={(action) => onNavigate('market')}
                        onVoiceClick={onVoiceClick}
                    />
                </div>

                {/* Horizontal Navigation Strip injected just beneath the search/hero */}
                <div className="w-full bg-[#fdfbf7] border-b border-[#4A3728]/10 py-3 overflow-x-auto hide-scrollbar mb-2">
                  <div className="flex px-4 gap-3">
                     <button 
                       onClick={() => onNavigate('connect' as any)}
                       className="flex items-center gap-2 px-4 py-2 rounded-full bg-[#4A3728] text-white shadow-sm hover:bg-[#3A2A1E] transition-colors whitespace-nowrap"
                     >
                       <RootBranchIcon className="w-4 h-4" />
                       <span className="font-bold text-xs font-['Plus_Jakarta_Sans']">Farmily Connect</span>
                     </button>
                     <button className="flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-gray-200 text-gray-700 shadow-sm whitespace-nowrap" onClick={() => onNavigate('market')}>
                       <span>Marketplace Offers</span>
                     </button>
                     <button className="flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-gray-200 text-gray-700 shadow-sm whitespace-nowrap" onClick={() => onNavigate('market')}>
                       <span>Organic Produce</span>
                     </button>
                  </div>
                </div>

                {/* Hero Carousel */}
                <BuyerHeroBanner onActionClick={(id) => onNavigate('market')} />

                {/* Addition 2: What's Peaking Today */}
                <section className="mt-8 px-4 mb-2">
                    <div className="flex justify-between items-end mb-4">
                        <div className="flex items-center gap-2">
                            <h2 className="text-xl font-['Playfair_Display'] font-bold text-gray-900">What's Peaking Today</h2>
                            <span className="flex h-2 w-2 relative">
                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-orange-400 opacity-75"></span>
                                <span className="relative inline-flex rounded-full h-2 w-2 bg-[#ea580c]"></span>
                            </span>
                        </div>
                        <span className="text-[11px] text-gray-500 font-['Plus_Jakarta_Sans'] font-medium">{new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                    </div>
                    <div className="flex overflow-x-auto hide-scrollbar gap-4 pb-4">
                        {[
                            { name: 'Red Onions', photo: 'https://images.unsplash.com/photo-1620574387735-3624d75b2dbc?auto=format&fit=crop&q=80&w=200&h=200', farmilyPrice: 18, mandiRate: 26, harvest: 'Harvested Today' },
                            { name: 'Roma Tomatoes', photo: 'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&q=80&w=200&h=200', farmilyPrice: 22, mandiRate: 30, harvest: 'Harvested Today' },
                            { name: 'Green Chilies', photo: 'https://images.unsplash.com/photo-1596748443216-7241cfda6f23?auto=format&fit=crop&q=80&w=200&h=200', farmilyPrice: 45, mandiRate: 60, harvest: 'Harvested Yesterday' },
                            { name: 'Fresh Cilantro', photo: 'https://images.unsplash.com/photo-1596827878363-27e1f7360be1?auto=format&fit=crop&q=80&w=200&h=200', farmilyPrice: 12, mandiRate: 20, harvest: 'Harvested Today' },
                            { name: 'Potatoes', photo: 'https://images.unsplash.com/photo-1518977676601-b53f82aba655?auto=format&fit=crop&q=80&w=200&h=200', farmilyPrice: 25, mandiRate: 35, harvest: 'Harvested Yesterday' },
                        ].map((crop, i) => (
                            <div key={i} className="flex-shrink-0 w-[160px] rounded-[12px] overflow-hidden shadow-[0_4px_12px_rgba(245,158,11,0.08)] border border-amber-100/50 flex flex-col bg-[#fdfbf6] cursor-pointer" onClick={() => onNavigateToMarket ? onNavigateToMarket({ type: 'search', value: crop.name }) : onNavigate('market')}>
                                <div className="h-[120px] relative">
                                    <img src={crop.photo} alt={crop.name} className="w-full h-full object-cover" />
                                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent"></div>
                                    <div className="absolute top-2 left-2 bg-amber-100/90 text-amber-900 text-[9px] font-bold px-2 py-0.5 rounded shadow-sm border border-amber-200 backdrop-blur-sm">
                                        {crop.harvest}
                                    </div>
                                    <h3 className="absolute bottom-2 left-3 font-bold text-white text-sm">{crop.name}</h3>
                                </div>
                                <div className="p-3">
                                    <div className="flex justify-between items-baseline mb-2">
                                        <div className="flex flex-col">
                                            <span className="text-[9px] text-gray-500 font-medium">Farmily Price</span>
                                            <span className="font-black tracking-tight text-[#ea580c] text-[15px]">₹{crop.farmilyPrice}<span className="text-[10px] font-medium text-gray-500">/kg</span></span>
                                        </div>
                                        <div className="flex flex-col items-end">
                                            <span className="text-[9px] text-gray-500 font-medium">Mandi Rate</span>
                                            <span className="font-bold text-gray-400 text-xs strike-through line-through">₹{crop.mandiRate}</span>
                                        </div>
                                    </div>
                                    <div className="bg-green-100/80 text-green-700 text-[10px] font-black tracking-tight px-2 py-1 rounded-md text-center mb-2 border border-green-200">
                                        Save ₹{crop.mandiRate - crop.farmilyPrice}/kg
                                    </div>
                                    <button className="w-full bg-[#ea580c] text-white font-bold text-[11px] py-1.5 rounded-[8px] hover:bg-[#c2410c] transition-colors">
                                        Buy at Peak
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                </section>

                {/* Procurement Categories Grid */}
                <div className="px-4 mt-8 mb-8">
                    <div className={`flex items-center justify-between mb-4`}>
                        <h2 className="text-xl font-['Playfair_Display'] font-bold text-gray-900 flex items-center">
                            Procurement Categories
                        </h2>
                        <button onClick={() => setShowTooltips(!showTooltips)} className={`text-sm font-semibold text-amber-600 hover:text-orange-600 transition-colors`}>
                            View All
                        </button>
                    </div>

                    <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-4">
                        {buyerCategories.map((cat, index) => (
                            <div
                                key={cat.id}
                                onClick={() => onNavigateToMarket ? onNavigateToMarket({ type: 'category', value: cat.name }) : onNavigate('market')}
                                className={`relative flex flex-col items-center justify-center p-4 cursor-pointer transition-all duration-300 hover:scale-[1.03] hover:-translate-y-1 bg-amber-50/70 hover:bg-amber-100/80 rounded-[16px] shadow-[0_4px_12px_rgba(245,158,11,0.06)] hover:shadow-[0_8px_20px_rgba(245,158,11,0.12)] border border-amber-100/50 group min-h-[110px]`}
                            >
                                <div className={`absolute -top-2 -right-2 bg-[#ea580c] text-white text-[10px] font-black tracking-tight px-2 py-0.5 rounded-full z-10 shadow-md border-[2px] border-white`}>
                                    {cat.count}
                                </div>
                                <div className="w-14 h-14 mb-3 flex items-center justify-center text-3xl bg-white rounded-full border-[3px] border-amber-100/50 shadow-sm transition-transform duration-300 group-hover:rotate-6">
                                    {cat.icon}
                                </div>
                                <span className="text-xs font-bold text-center text-gray-800 leading-tight group-hover:text-amber-900 transition-colors">{cat.name}</span>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Previously Bought section with faint wood-grain texture */}
                <section className="mt-8 mb-8" style={{
                    backgroundColor: '#fdfaf6',
                    backgroundImage: `url("data:image/svg+xml,%3Csvg width='100' height='100' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100' height='100' filter='url(%23noise)' opacity='0.02'/%3E%3C/svg%3E")`
                }}>
                    <div className="py-6 border-y border-amber-100">
                        <div className={`flex justify-between items-end mb-4 px-4`}>
                            <h2 className="text-xl font-['Playfair_Display'] font-bold text-gray-900">Previously Bought</h2>
                        </div>
                        {previouslyBought.length > 0 ? (
                            <div className="flex overflow-x-auto hide-scrollbar gap-4 pb-2 px-4">
                                {previouslyBought.map((item, index) => (
                                    <div key={item.id} className="flex-shrink-0 w-[150px] bg-white p-3 rounded-[12px] shadow-[0_4px_12px_rgba(217,119,6,0.08)] border border-amber-200 flex flex-col items-center cursor-pointer hover:shadow-lg transition-all duration-300 hover:scale-[1.02] hover:-translate-y-1" onClick={() => onNavigateToMarket ? onNavigateToMarket({ type: 'search', value: item.name }) : onNavigate('market')}>
                                        <div className="w-16 h-16 rounded-full overflow-hidden mb-3 shadow-[0_2px_8px_rgba(0,0,0,0.1)] border-2 border-amber-50">
                                            <img src={item.img} alt={item.name} className="w-full h-full object-cover" />
                                        </div>
                                        <h3 className="font-bold text-xs text-center text-gray-800 line-clamp-2 h-8 leading-tight">{item.name}</h3>
                                        <div className="text-[10px] text-gray-400 mb-0.5 truncate w-full text-center tracking-wide">from {item.farmer_name}</div>
                                        <div className="flex items-center gap-1 mb-3">
                                            <span className="text-[10px] text-gray-400 line-through">₹{Math.round(item.price * 1.1)}</span>
                                            <span className="text-lg font-black tracking-tight text-[#ea580c]">₹{item.price}</span>
                                        </div>
                                        <button
                                            className="w-full text-[11px] font-bold text-[#ea580c] border border-amber-200 bg-amber-50 py-1.5 rounded-lg transition-all duration-200 hover:bg-[#ea580c] hover:text-white"
                                            onClick={(e) => { e.stopPropagation(); alert(`Added ${item.name} to cart`); }}
                                        >
                                            Buy Again
                                        </button>
                                    </div>
                                ))}
                            </div>
                        ) : null}
                    </div>
                </section>

                {/* Addition 3: Your Savings with Farmily */}
                <section className="mt-8 mb-8 px-4">
                    <h2 className="text-xl font-['Playfair_Display'] font-bold text-gray-900 mb-4">Your Savings with Farmily</h2>
                    <div className="w-full rounded-[12px] p-5 shadow-[0_4px_16px_rgba(245,158,11,0.12)] border border-amber-100 relative overflow-hidden flex flex-col pt-4" style={{
                        backgroundColor: '#fdfaf6',
                        backgroundImage: `url("data:image/svg+xml,%3Csvg width='100' height='100' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100' height='100' filter='url(%23noise)' opacity='0.03'/%3E%3C/svg%3E")`
                    }}>
                        <div className="flex gap-4 items-center">
                            <div className="flex flex-col gap-4 flex-1">
                                <div>
                                    <div className="text-[10px] text-gray-500 font-medium uppercase tracking-wider mb-0.5">Total Saved</div>
                                    <div className="text-2xl font-black text-[#ea580c] leading-none mb-1">₹8,450</div>
                                    <div className="text-[10px] text-gray-400 line-clamp-1">vs Open Market Since Joined</div>
                                </div>
                                <div>
                                    <div className="text-[10px] text-gray-500 font-medium uppercase tracking-wider mb-0.5">Avg Saving</div>
                                    <div className="text-sm font-bold text-gray-800 leading-none">₹12/kg</div>
                                </div>
                                <div>
                                    <div className="text-[10px] text-gray-500 font-medium uppercase tracking-wider mb-0.5">Direct Impact</div>
                                    <div className="text-sm font-bold text-gray-800 leading-none">14 Farmers</div>
                                </div>
                            </div>
                            <div className="flex-1 flex justify-end items-end h-24 gap-2 border-l border-amber-100 pl-4">
                                {[
                                    { height: '30%', label: 'Oct' },
                                    { height: '45%', label: 'Nov' },
                                    { height: '40%', label: 'Dec' },
                                    { height: '65%', label: 'Jan' },
                                    { height: '80%', label: 'Feb' },
                                    { height: '100%', label: 'Mar' },
                                ].map((bar, i) => (
                                    <div key={i} className="flex flex-col justify-end items-center h-full w-full max-w-[12px]">
                                        <div className="w-full bg-[#f59e0b] rounded-t-sm" style={{ height: bar.height }}></div>
                                        <div className="text-[8px] text-gray-400 mt-1">{bar.label}</div>
                                    </div>
                                ))}
                            </div>
                        </div>
                        <div className="w-full border-t border-amber-100/60 mt-4 pt-3 text-center">
                            <p className="font-['Playfair_Display'] italic outline-none text-amber-600 text-[13px]">
                                "You've helped 14 farmers sell directly this month"
                            </p>
                        </div>
                    </div>
                </section>

                {/* Fresh From Nearby Farmers */}
                <section className="mt-8 px-4 mb-10">
                    <div className="flex justify-between items-end mb-4">
                        <h2 className="text-2xl font-['Playfair_Display'] font-bold text-gray-900">Fresh From Nearby Farmers</h2>
                    </div>

                    {/* Filter Pills */}
                    <div className="flex overflow-x-auto hide-scrollbar gap-2 mb-6">
                        {['Nearest', 'Best Price', 'Freshness', 'Organic'].map((chip, idx) => (
                            <button key={chip} className={`flex-shrink-0 px-4 py-1.5 rounded-full text-[11px] font-bold border transition-all duration-200 ${idx === 0 ? 'bg-amber-100 border-amber-200 text-amber-900 shadow-sm' : 'bg-white text-gray-600 border-amber-200 hover:bg-amber-50'}`}>
                                {chip}
                            </button>
                        ))}
                    </div>

                    {/* Flowing Grid */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        {sampleProducts.map((product, index) => (
                            <React.Fragment key={product.id}>
                                {/* Addition 6: Farmer Storefront Preview Card (Every 5th card) */}
                                {index > 0 && index % 4 === 0 && (
                                    <div className="bg-white rounded-[16px] shadow-[0_4px_16px_rgba(245,158,11,0.08)] border border-amber-100 overflow-hidden flex flex-col relative group cursor-pointer h-full">
                                        <div className="flex-1 relative min-h-[160px]">
                                            <img src="https://images.unsplash.com/photo-1595844730298-b960ff86bed6?auto=format&fit=crop&q=80&w=400&h=500" alt="Farmer" className="w-full h-full object-cover absolute inset-0" />
                                            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent"></div>
                                            <div className="absolute bottom-4 left-3 right-3">
                                                <h3 className="font-bold text-white text-base leading-tight">M. Narayana</h3>
                                                <p className="text-white/80 text-[10px] font-light mb-1">Palguta Village, Medak</p>
                                                <p className="text-white text-[10.5px] font-medium leading-snug mb-2">Growing organic vegetables on Farmily for 3 years.</p>
                                                <div className="flex items-center gap-0.5">
                                                    <StarIcon className="w-2.5 h-2.5 text-yellow-400" />
                                                    <StarIcon className="w-2.5 h-2.5 text-yellow-400" />
                                                    <StarIcon className="w-2.5 h-2.5 text-yellow-400" />
                                                    <StarIcon className="w-2.5 h-2.5 text-yellow-400" />
                                                    <StarIcon className="w-2.5 h-2.5 text-yellow-400 opacity-50" />
                                                    <span className="text-white/80 text-[9px] ml-1">(128)</span>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="p-3 bg-white flex gap-2">
                                            <button className="flex-1 bg-[#ea580c] text-white font-bold text-[10px] py-2 rounded-[8px] hover:bg-[#c2410c] transition-colors shadow-sm">
                                                Shop Harvest
                                            </button>
                                            <button className="flex-1 bg-white text-gray-700 font-bold text-[10px] py-2 rounded-[8px] border border-gray-300 hover:bg-gray-50 transition-colors flex items-center justify-center gap-1 group/btn shadow-sm"
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    e.currentTarget.innerHTML = '<svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path></svg> Following';
                                                    e.currentTarget.style.backgroundColor = '#fef3c7';
                                                    e.currentTarget.style.borderColor = '#fde68a';
                                                    e.currentTarget.style.color = '#d97706';
                                                }}
                                            >
                                                <PlusCircleIcon className="w-3 h-3 group-hover/btn:text-[#ea580c]" /> Follow
                                            </button>
                                        </div>
                                    </div>
                                )}

                                <div className="bg-white rounded-[16px] shadow-[0_4px_16px_rgba(245,158,11,0.08)] border border-amber-100 overflow-hidden flex flex-col relative group cursor-pointer hover:shadow-[0_8px_24px_rgba(245,158,11,0.15)] transition-all duration-300 hover:scale-[1.02] h-full">

                                    {/* Photo layer */}
                                    <div className="h-[140px] relative overflow-hidden bg-amber-50">
                                        <img src={product.img} alt={product.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                                        <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent opacity-100 transition-opacity duration-300"></div>

                                        {/* Labels overlay */}
                                        <div className="absolute top-2 left-2 flex flex-col gap-1">
                                            {product.isOrganic && (
                                                <div className="bg-green-600/90 backdrop-blur-sm text-white text-[9px] font-bold px-2 py-0.5 rounded shadow-sm z-10 flex items-center">
                                                    Organic
                                                </div>
                                            )}
                                            <div className="bg-orange-500/90 backdrop-blur-sm text-white text-[9px] font-bold px-2 py-0.5 rounded shadow-sm z-10 flex items-center">
                                                Fresh Harvest
                                            </div>
                                        </div>

                                        {/* Verified check */}
                                        <div className="absolute top-2 right-2 bg-white/95 backdrop-blur-sm text-green-600 p-1 rounded-full shadow-sm z-10">
                                            <LeafIcon className="w-3 h-3" />
                                        </div>
                                    </div>

                                    <div className="p-3 flex flex-col flex-1">
                                        <h3 className="font-bold text-gray-900 text-sm leading-tight mb-1">{product.name}</h3>
                                        <div className="flex items-center gap-1.5 mb-2">
                                            <div className="w-5 h-5 rounded-full bg-amber-100 flex items-center justify-center text-[10px] font-bold text-amber-800">
                                                {product.farmer_name.charAt(0)}
                                            </div>
                                            <span className="text-[10px] font-medium text-gray-600">{product.farmer_name}</span>
                                        </div>

                                        {/* Addition 5: Freshness Timeline */}
                                        <div className="w-full flex items-center gap-1 mb-3 pt-1 relative">
                                            {/* Use Soon Pill */}
                                            {product.price % 2 !== 0 && (
                                                <div className="absolute -top-[14px] left-[20%] bg-amber-100 text-amber-800 text-[6.5px] font-bold px-1.5 py-0.5 rounded border border-amber-200 whitespace-nowrap z-10">
                                                    Use Soon — Better Price
                                                </div>
                                            )}
                                            <LeafIcon className="w-[10px] h-[10px] text-green-600 flex-shrink-0" />
                                            <span className="text-[7px] text-gray-500 font-medium whitespace-nowrap">Aug 12</span>
                                            <div className="flex-1 h-1 rounded-full relative bg-gray-100 mx-0.5">
                                                {product.price % 2 !== 0 ? (
                                                    <>
                                                        <div className="absolute inset-y-0 left-0 w-[75%] bg-gradient-to-r from-green-500 via-amber-400 to-red-400 rounded-l-full"></div>
                                                        <div className="absolute top-1/2 -translate-y-1/2 left-[75%] w-2 h-2 rounded-full bg-white shadow-sm border-[1px] border-red-400 z-10"></div>
                                                    </>
                                                ) : (
                                                    <>
                                                        <div className="absolute inset-y-0 left-0 w-[35%] bg-gradient-to-r from-green-500 to-green-400 rounded-l-full"></div>
                                                        <div className="absolute top-1/2 -translate-y-1/2 left-[35%] w-2 h-2 rounded-full bg-white shadow-sm border-[1px] border-green-500 z-10"></div>
                                                    </>
                                                )}
                                            </div>
                                            <span className="text-[7px] text-gray-500 font-medium whitespace-nowrap">Aug 20</span>
                                        </div>

                                        <div className="flex items-end justify-between mt-auto mb-3">
                                            <div>
                                                <div className="font-black text-lg text-[#ea580c] leading-none">₹{product.price}<span className="text-[10px] font-medium text-gray-500 pl-0.5">/{product.unit}</span></div>

                                                {/* Addition 4: Platform Price Band */}
                                                <div className="flex items-center gap-1 mt-1">
                                                    <div className="w-10 h-1 bg-amber-100 rounded-full relative">
                                                        {product.price % 3 === 0 ? (
                                                            <div className="absolute top-1/2 -translate-y-1/2 left-[20%] w-[5px] h-[5px] rounded-full bg-green-500 border-[1px] border-white"></div>
                                                        ) : product.price % 2 === 0 ? (
                                                            <div className="absolute top-1/2 -translate-y-1/2 left-[50%] w-[5px] h-[5px] rounded-full bg-[#f59e0b] border-[1px] border-white"></div>
                                                        ) : (
                                                            <div className="absolute top-1/2 -translate-y-1/2 left-[80%] w-[5px] h-[5px] rounded-full bg-[#ea580c] border-[1px] border-white"></div>
                                                        )}
                                                    </div>
                                                    <span className={`text-[6.5px] font-bold tracking-wider uppercase ${product.price % 3 === 0 ? 'text-green-600' : product.price % 2 === 0 ? 'text-amber-600' : 'text-[#ea580c]'}`}>
                                                        {product.price % 3 === 0 ? 'Great Price' : product.price % 2 === 0 ? 'Fair Price' : 'Peak Price'}
                                                    </span>
                                                </div>
                                            </div>
                                            <div className="h-4 w-12 flex justify-end">
                                                <Sparkline data={product.last_7day_prices} />
                                            </div>
                                        </div>

                                        <button
                                            className="w-full bg-[#ea580c] text-white font-bold text-xs py-2 rounded-[8px] shadow-sm transition-all duration-200 hover:bg-[#c2410c] hover:shadow-md active:scale-95"
                                            onClick={(e) => { e.stopPropagation(); alert(`Added 1 ${product.unit} of ${product.name} to cart`); }}
                                        >
                                            Add to Cart
                                        </button>
                                    </div>
                                </div>
                            </React.Fragment>
                        ))}
                    </div>
                </section>

                {/* Offer Cards Strip */}
                <section className="mb-10 mt-8 overflow-hidden">
                    <div className="px-4 mb-4">
                        <h2 className="text-xl font-['Playfair_Display'] font-bold text-gray-900">Special Offers</h2>
                    </div>
                    <div className="flex overflow-x-auto hide-scrollbar gap-4 px-4 pb-4">
                        {[
                            { id: 1, title: "10% off Bulk Orders", desc: "Use code BULK10. Valid till Friday.", bg: "bg-amber-100 border-amber-200", text: "text-amber-900", btn: "bg-amber-600 hover:bg-amber-700 text-white", icon: "📦" },
                            { id: 2, title: "Free Farm-to-Door", desc: "On organic produce > ₹2000.", bg: "bg-orange-100 border-orange-200", text: "text-orange-900", btn: "bg-[#ea580c] hover:bg-[#c2410c] text-white", icon: "🚚" },
                            { id: 3, title: "₹500 Cash Bonus", desc: "When you fund Farmily Wallet.", bg: "bg-red-50 border-red-100", text: "text-red-900", btn: "bg-red-600 hover:bg-red-700 text-white", icon: "💰" }
                        ].map((deal) => (
                            <div key={deal.id} className={`flex-shrink-0 w-[280px] p-4 rounded-[16px] border shadow-[0_4px_12px_rgba(0,0,0,0.03)] flex flex-col justify-between cursor-pointer hover:shadow-md transition-all duration-300 hover:-translate-y-1 ${deal.bg}`}>
                                <div className="flex items-start gap-4 mb-4">
                                    <div className="text-3xl filter drop-shadow-sm">{deal.icon}</div>
                                    <div>
                                        <h3 className={`font-bold text-sm leading-tight mb-1 ${deal.text}`}>{deal.title}</h3>
                                        <p className={`text-[11px] font-medium opacity-80 ${deal.text}`}>{deal.desc}</p>
                                    </div>
                                </div>
                                <div className="flex justify-end">
                                    <button className={`${deal.btn} px-4 py-1.5 rounded-full text-xs font-bold shadow-sm transition-colors`}>Claim</button>
                                </div>
                            </div>
                        ))}
                    </div>
                </section>

                {/* Addition 7: Group Buys in Your Area */}
                <section className="mb-10 mt-8">
                    <div className="px-4 mb-3">
                        <h2 className="text-xl font-['Playfair_Display'] font-bold text-gray-900 leading-tight">Group Buys in Your Area</h2>
                        <p className="text-[11px] font-['Plus_Jakarta_Sans'] text-gray-500 font-medium">Join neighbours to unlock bulk pricing</p>
                    </div>
                    <div className="flex overflow-x-auto hide-scrollbar gap-4 px-4 pb-4">
                        {[
                            { name: 'Sona Masuri Rice', variety: 'New Crop', photo: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&q=80&w=300&h=200', target: 500, current: 340, unit: 'kg', individualPrice: 62, bulkPrice: 54, hoursLeft: 14 },
                            { name: 'Alphonso Mangoes', variety: 'Grade A', photo: 'https://images.unsplash.com/photo-1601493700631-2b16ec4b4716?auto=format&fit=crop&q=80&w=300&h=200', target: 100, current: 85, unit: 'box', individualPrice: 850, bulkPrice: 600, hoursLeft: 5 },
                            { name: 'Toor Dal', variety: 'Unpolished', photo: 'https://images.unsplash.com/photo-1585996611352-8706dd65deae?auto=format&fit=crop&q=80&w=300&h=200', target: 200, current: 40, unit: 'kg', individualPrice: 160, bulkPrice: 135, hoursLeft: 42 },
                        ].map((gb, i) => (
                            <div key={i} className="flex-shrink-0 w-[240px] rounded-[16px] overflow-hidden shadow-[0_4px_16px_rgba(245,158,11,0.08)] border border-amber-100 flex flex-col bg-[#fdfbf6]">
                                <div className="h-[100px] relative">
                                    <img src={gb.photo} alt={gb.name} className="w-full h-full object-cover" />
                                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent"></div>
                                    <div className="absolute top-2 right-2 bg-black/60 backdrop-blur-md text-white text-[9px] font-bold px-2 py-1 rounded shadow-sm flex items-center gap-1 border border-white/20">
                                        <svg className="w-2.5 h-2.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                                        {gb.hoursLeft}h left
                                    </div>
                                    <div className="absolute bottom-2 left-3">
                                        <h3 className="font-bold text-white text-sm">{gb.name}</h3>
                                        <p className="text-white/80 text-[10px] font-medium leading-none">{gb.variety}</p>
                                    </div>
                                </div>
                                <div className="p-3">
                                    <div className="flex justify-between items-end mb-1">
                                        <span className="text-[10px] font-bold text-gray-700">{gb.current} / {gb.target} {gb.unit} joined</span>
                                        <span className="text-[9px] text-amber-600 font-bold">{Math.round((gb.current / gb.target) * 100)}%</span>
                                    </div>
                                    <div className="w-full h-1.5 bg-amber-100 rounded-full mb-3 overflow-hidden">
                                        <div className="h-full bg-[#ea580c] rounded-full" style={{ width: `${(gb.current / gb.target) * 100}%` }}></div>
                                    </div>

                                    <div className="flex justify-between items-center mb-3 border-t border-amber-100/50 pt-2">
                                        <div className="flex flex-col">
                                            <span className="text-[9px] text-gray-500">Individual</span>
                                            <span className="font-semibold text-gray-400 text-xs strike-through line-through">₹{gb.individualPrice}</span>
                                        </div>
                                        <div className="flex flex-col items-end">
                                            <div className="flex items-center gap-1.5">
                                                <span className="text-[9px] text-[#ea580c] font-bold uppercase">Bulk Price</span>
                                                <span className="bg-green-100 text-green-700 text-[8px] font-bold px-1.5 py-0.5 rounded">Save ₹{gb.individualPrice - gb.bulkPrice}</span>
                                            </div>
                                            <span className="font-black text-[#ea580c] text-lg leading-none">₹{gb.bulkPrice}<span className="text-[10px] text-gray-500 font-medium">/{gb.unit}</span></span>
                                        </div>
                                    </div>
                                    <button className="w-full bg-[#ea580c] text-white font-bold text-[11px] py-2 rounded-[8px] hover:bg-[#c2410c] transition-colors shadow-sm">
                                        Join Group Buy
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                </section>

                {/* Dashboard Widgets */}
                <BuyerWeatherWidget locationInfo={locationInfo || null} onToolClick={() => { }} onRequestLocation={() => { }} />
                <BuyerMandiWidget />
                <BuyerCropCalendar locationInfo={locationInfo || null} />

                {/* Addition 8: Book Before Harvest */}
                <section className="mb-8 px-0 mt-8">
                    <div className="px-4 mb-3">
                        <h2 className="text-xl font-['Playfair_Display'] font-bold text-gray-900 leading-tight">Book Before Harvest</h2>
                        <p className="text-[11px] font-['Plus_Jakarta_Sans'] text-gray-500 font-medium">Lock today's price on crops still growing</p>
                    </div>
                    <div className="flex overflow-x-auto hide-scrollbar gap-4 px-4 pb-4">
                        {[
                            { name: 'Hass Avocados', farmer: 'Nili Estate', state: 'Tamil Nadu', photo: 'https://images.unsplash.com/photo-1523049673857-eb18f1d7b578?auto=format&fit=crop&q=80&w=200&h=200', days: 18, price: 320, unit: 'kg' },
                            { name: 'Turmeric (Raw)', farmer: 'V. Naidu', state: 'Telangana', photo: 'https://images.unsplash.com/photo-1615486171448-4cbab8f51a1d?auto=format&fit=crop&q=80&w=200&h=200', days: 42, price: 110, unit: 'kg' },
                            { name: 'Cherry Tomatoes', farmer: 'GreenHouse Co.', state: 'Maharashtra', photo: 'https://images.unsplash.com/photo-1561136594-7f68413baa99?auto=format&fit=crop&q=80&w=200&h=200', days: 12, price: 85, unit: 'kg' },
                        ].map((booking, i) => (
                            <div key={i} className="flex-shrink-0 w-[200px] bg-[#fdfbf6] rounded-[16px] border border-amber-200 shadow-[0_4px_16px_rgba(245,158,11,0.06)] overflow-hidden">
                                <div className="h-[110px] relative">
                                    <img src={booking.photo} alt={booking.name} className="w-full h-full object-cover" />
                                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent"></div>
                                    <div className="absolute top-2 left-2 bg-amber-100 text-[#ea580c] text-[9px] font-bold px-2 py-0.5 rounded shadow-md border border-amber-300">
                                        Ready in {booking.days} days
                                    </div>
                                    <h3 className="absolute bottom-2 left-3 font-bold text-white text-sm">{booking.name}</h3>
                                </div>
                                <div className="p-3">
                                    <div className="flex items-center gap-1 mb-2">
                                        <LeafIcon className="w-3 h-3 text-green-600" />
                                        <span className="text-[10px] font-bold text-gray-800">{booking.farmer}</span>
                                        <span className="text-[8px] text-gray-400 bg-gray-100 px-1 py-0.5 rounded">{booking.state}</span>
                                    </div>
                                    <div className="flex justify-between items-end mb-1">
                                        <span className="text-[9px] text-gray-500 font-medium leading-tight">Advance Lock:</span>
                                        <span className="font-black text-[#ea580c] text-base leading-none">₹{booking.price}<span className="text-[9px] font-medium text-gray-500 pl-0.5">/{booking.unit}</span></span>
                                    </div>
                                    <p className="text-[8px] text-gray-400 mb-3 text-right">Pay when dispatched</p>
                                    <button className="w-full bg-[#ea580c] text-white font-bold text-[11px] py-1.5 rounded-[8px] hover:bg-[#c2410c] transition-colors shadow-sm">
                                        Book Now, Pay at Harvest
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                </section>

                {/* AI Insights Panel */}
                <section className="px-4 mb-6">
                    <div className="bg-gradient-to-br from-[#fcfbf8] to-amber-50 rounded-[16px] p-5 shadow-[0_8px_30px_rgba(245,158,11,0.12)] border border-amber-200 relative overflow-hidden">

                        {/* Decorative background glow */}
                        <div className="absolute -right-20 -top-20 w-64 h-64 bg-amber-300 rounded-full mix-blend-multiply filter blur-3xl opacity-20"></div>
                        <div className="absolute -left-20 -bottom-20 w-64 h-64 bg-orange-300 rounded-full mix-blend-multiply filter blur-3xl opacity-20"></div>

                        <div className="relative z-10 flex justify-between items-start mb-4">
                            <div>
                                <h2 className="text-2xl font-['Playfair_Display'] font-bold text-gray-900 mb-1">AI-Powered Insights</h2>
                                <p className="text-xs text-amber-800 font-semibold">For {locationInfo?.city || 'Your Region'}</p>
                            </div>
                            <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center shadow-sm border border-amber-100 text-2xl animate-pulse">
                                🤖
                            </div>
                        </div>

                        {!aiInsightStreaming && !insightText ? (
                            <button
                                onClick={generateAiInsight}
                                className="w-full bg-[#ea580c] hover:bg-[#c2410c] text-white font-bold py-3 rounded-xl shadow-md transition-all active:scale-95 flex justify-center items-center gap-2"
                            >
                                <Sparkline data={[1, 3, 2, 5, 4]} color="white" />
                                Get Timely Advice
                            </button>
                        ) : (
                            <div className="bg-white/80 backdrop-blur-sm border border-amber-100 rounded-xl p-4 min-h-[100px]">
                                <p className="text-sm font-medium text-gray-800 leading-relaxed">
                                    {insightText}
                                    {aiInsightStreaming && <span className="inline-block w-1.5 h-4 ml-1 bg-amber-500 animate-pulse align-middle"></span>}
                                </p>
                            </div>
                        )}
                    </div>
                </section>

                {/* Addition 9: Your Last Order vs Open Market */}
                <section className="mt-8 mb-8 px-4">
                    <h2 className="text-xl font-['Playfair_Display'] font-bold text-gray-900 mb-4">Your Last Order vs Open Market</h2>
                    <div className="w-full bg-[#fdfbf6] rounded-[16px] shadow-[0_4px_16px_rgba(245,158,11,0.12)] border border-amber-100 border-l-[6px] border-l-[#ea580c] relative overflow-hidden p-5 flex flex-col">

                        <div className="grid grid-cols-12 mb-2 border-b border-amber-200/50 pb-2">
                            <div className="col-span-6 text-[10px] font-bold text-gray-400 uppercase tracking-wider">Item</div>
                            <div className="col-span-3 text-[10px] font-bold text-[#ea580c] uppercase tracking-wider text-right pr-2">Farmily</div>
                            <div className="col-span-3 text-[10px] font-bold text-gray-400 uppercase tracking-wider text-right">Market</div>
                        </div>

                        {[
                            { name: 'Yellow Onions', weight: '20 kg', farmily: 420, market: 680 },
                            { name: 'Organic Turmeric', weight: '5 kg', farmily: 650, market: 900 },
                            { name: 'Desi Tomatoes', weight: '15 kg', farmily: 300, market: 525 }
                        ].map((item, i) => (
                            <div key={i} className="grid grid-cols-12 py-2 items-center">
                                <div className="col-span-6">
                                    <div className="font-bold text-gray-800 text-[13px]">{item.name}</div>
                                    <div className="text-[10px] text-gray-500">{item.weight}</div>
                                </div>
                                <div className="col-span-3 font-semibold text-gray-900 text-sm text-right pr-2">₹{item.farmily}</div>
                                <div className="col-span-3 font-medium text-gray-400 text-xs strike-through line-through text-right">₹{item.market}</div>
                            </div>
                        ))}

                        <div className="grid grid-cols-12 pt-3 mt-1 border-t border-amber-200 flex items-center mb-4">
                            <div className="col-span-6 font-black text-gray-900 text-sm">Total Paid</div>
                            <div className="col-span-3 font-black text-gray-900 text-base text-right pr-2">₹1,370</div>
                            <div className="col-span-3 font-bold text-gray-400 text-sm strike-through line-through text-right">₹2,105</div>
                        </div>

                        <div className="flex items-center justify-between bg-orange-50/80 rounded-[8px] p-3 border border-orange-100 mb-4">
                            <span className="font-bold text-[#ea580c] text-sm">You Saved</span>
                            <span className="font-black text-[#ea580c] text-xl">₹735</span>
                        </div>

                        <div className="flex justify-between items-end">
                            <div className="flex-1">
                                <p className="font-['Plus_Jakarta_Sans'] italic text-amber-700 text-[11px] font-medium leading-relaxed max-w-[85%]">
                                    Because you bought direct, <span className="font-bold">92%</span> of this purchase went to the farmers. In a supermarket, they would have received <span className="font-bold">28%</span>.
                                </p>
                            </div>
                            <button className="flex-shrink-0 flex items-center justify-center gap-1.5 px-3 py-1.5 border border-amber-300 text-amber-700 bg-amber-50 hover:bg-amber-100 rounded-full font-bold text-[10px] transition-colors shadow-sm">
                                <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z"></path></svg>
                                Share
                            </button>
                        </div>
                    </div>
                </section>

                {/* Spacing for floating navigation and cart */}
                <div className="h-8"></div>

            </main>
        </div>
    );
};
