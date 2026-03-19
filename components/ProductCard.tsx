import React from 'react';
import { MarketProduct, MarketFarmer } from '../types';
import { marketData } from '../data/marketData';
import { HeartIcon, LocationIcon, ShieldCheckIcon } from './Icons';

interface ProductCardProps {
    product: MarketProduct;
    onClick: (product: MarketProduct) => void;
    isWishlisted: boolean;
    onToggleWishlist: (product: MarketProduct) => void;
    onAddToCart: (product: MarketProduct, quantity: number) => void;
    distance?: number;
}

const VerifiedBadge: React.FC<{ isFpo?: boolean }> = ({ isFpo }) => (
    <div className="flex items-center text-[10px] font-bold text-green-700 bg-green-50 px-1.5 py-0.5 rounded border border-green-200">
        <ShieldCheckIcon className="mr-1 h-3 w-3" />
        {isFpo ? 'Verified FPO' : 'Verified Farmer'}
    </div>
);

const AssayedBadge: React.FC<{ grade: string }> = ({ grade }) => (
    <div className="flex items-center text-[10px] font-bold text-blue-700 bg-blue-50 px-1.5 py-0.5 rounded border border-blue-200 mt-1">
        <svg xmlns="http://www.w3.org/2000/svg" className="mr-1 h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        Assayed: {grade}
    </div>
);

export const ProductCard: React.FC<ProductCardProps> = ({ product, onClick, isWishlisted, onToggleWishlist, onAddToCart, distance }) => {
    const farmer = marketData.farmers.find(f => f.id === product.farmerId) || {
        id: product.farmerId,
        name: (product as any).farmerName || 'Local Farmer',
        image: 'https://cdn-icons-png.flaticon.com/512/3135/3135715.png',
        isVerified: true,
        rating: 5.0,
        reviews: 0,
        location: { district: product.location?.city || (product.location as any)?.name || 'Local', state: 'Local' },
        bio: 'Local Farmer',
        salesCount: 1,
        memberSince: new Date().getFullYear(),
    } as any;

    if (!farmer) return null;

    const { min, max, modal } = product.mandiPriceRange;
    const priceDifference = product.price - max;
    const priceDiffPercentage = (priceDifference / max) * 100;
    const isGoodDeal = priceDifference <= 0;

    // Price Position Logic
    let pricePosition = 'Mid';
    let positionColor = 'text-orange-500';
    if (product.price <= min) {
        pricePosition = 'Low';
        positionColor = 'text-green-600';
    } else if (product.price >= max) {
        pricePosition = 'High';
        positionColor = 'text-red-500';
    }

    const handleWishlistClick = (e: React.MouseEvent) => {
        e.stopPropagation();
        onToggleWishlist(product);
    };

    const handleAddToCartClick = (e: React.MouseEvent) => {
        e.stopPropagation();
        onAddToCart(product, 1);
    };

    return (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden flex flex-col hover:shadow-md transition-shadow">
            <div className="relative cursor-pointer" onClick={() => onClick(product)}>
                <img src={product.images[0]} alt={product.name} className="w-full h-36 object-cover" />
                <div className={`absolute top-2 right-2 px-2 py-1 rounded-md text-[10px] font-bold text-white shadow-sm ${isGoodDeal ? 'bg-green-600' : 'bg-red-500'}`}>
                    {isGoodDeal ? 'Great Price' : `+${priceDiffPercentage.toFixed(0)}% vs Mandi`}
                </div>
                {product.isOrganic && (
                    <div className="absolute bottom-2 left-2 px-2 py-1 rounded-md text-[10px] font-bold text-white bg-emerald-500 shadow-sm">
                        Organic
                    </div>
                )}
                <button
                    onClick={handleWishlistClick}
                    className="absolute top-2 left-2 bg-white/80 p-1.5 rounded-full text-red-500 hover:bg-white transition-colors shadow-sm"
                >
                    <HeartIcon className="w-4 h-4" filled={isWishlisted} />
                </button>
            </div>

            <div className="p-3 flex-grow flex flex-col cursor-pointer" onClick={() => onClick(product)}>
                <div className="flex justify-between items-start mb-1">
                    <span className="text-[10px] font-semibold text-gray-500 uppercase tracking-wider">{product.category}</span>
                    <span className="text-[10px] text-gray-400 flex items-center">
                        <LocationIcon className="w-3 h-3 mr-0.5" />
                        {product.location?.city || farmer.location.district}
                        {distance !== undefined && ` (${distance.toFixed(1)} km)`}
                    </span>
                </div>

                <h3 className="font-bold text-sm text-gray-800 leading-tight mb-1 line-clamp-2">{product.name}</h3>

                <div className="flex items-baseline gap-1 mb-2">
                    <span className="text-lg font-black text-green-700">₹{product.price}</span>
                    <span className="text-xs text-gray-500 font-medium">/ {product.unit}</span>
                </div>

                {/* Price Context Bar */}
                <div className="mb-3 bg-gray-50 p-2 rounded-lg border border-gray-100">
                    <div className="flex justify-between text-[9px] text-gray-500 mb-1 font-medium">
                        <span>Mandi: ₹{min}-₹{max}</span>
                        <span className={positionColor}>{pricePosition} Price</span>
                    </div>
                    <div className="w-full h-1.5 bg-gray-200 rounded-full overflow-hidden relative">
                        {/* Gradient background representing the range */}
                        <div className="absolute inset-0 bg-gradient-to-r from-green-400 via-orange-400 to-red-400 opacity-50"></div>

                        {/* Marker for current price */}
                        <div
                            className="absolute top-0 bottom-0 w-1.5 bg-gray-800 rounded-full z-10"
                            style={{
                                left: `${Math.max(0, Math.min(100, max === min ? 50 : ((product.price - min) / (max - min)) * 100))}%`,
                                transform: 'translateX(-50%)'
                            }}
                        ></div>
                    </div>
                </div>

                <div className="flex flex-wrap gap-1 mb-3">
                    <span className="text-[10px] bg-gray-100 text-gray-600 px-1.5 py-0.5 rounded font-medium">Qty: {product.quantity} {product.unit}</span>
                    {product.eta && <span className="text-[10px] bg-blue-50 text-blue-600 px-1.5 py-0.5 rounded font-medium">ETA: {product.eta}</span>}
                </div>

                <div className="mt-auto pt-3 border-t border-gray-100 flex items-center">
                    <img src={farmer.image} alt={farmer.name} className="w-8 h-8 rounded-full mr-2 object-cover border border-gray-200" />
                    <div className="flex-1 min-w-0">
                        <p className="text-xs font-bold text-gray-900 truncate">{farmer.name}</p>
                        <div className="flex flex-col items-start mt-0.5">
                            {farmer.isVerified && <VerifiedBadge isFpo={farmer.isFpo} />}
                            {product.assay?.assayed && <AssayedBadge grade={product.assay.grade} />}
                        </div>
                    </div>
                </div>
            </div>

            <button
                onClick={handleAddToCartClick}
                className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-2.5 text-sm text-center transition-colors"
            >
                Add to Cart
            </button>
        </div>
    );
};
