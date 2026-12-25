import React, { useState } from 'react';
import { MarketProduct, MarketFarmer } from '../types';
import { marketData } from '../data/marketData';
import { HeartIcon, CheckCircleIcon, InformationCircleIcon, LocationIcon, ShieldCheckIcon } from './Icons';

interface ProductDetailModalProps {
    product: MarketProduct;
    onClose: () => void;
    onAddToCart: (product: MarketProduct, quantity: number) => void;
    onViewFarmer: (farmer: MarketFarmer) => void;
    isWishlisted: boolean;
    onToggleWishlist: (product: MarketProduct) => void;
}

const VerifiedBadge: React.FC<{ isFpo?: boolean }> = ({ isFpo }) => (
    <div className="flex items-center text-[10px] font-bold text-green-700 bg-green-50 px-1.5 py-0.5 rounded border border-green-200 mt-1">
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

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({ product, onClose, onAddToCart, onViewFarmer, isWishlisted, onToggleWishlist }) => {
    const [currentImageIndex, setCurrentImageIndex] = useState(0);
    const [quantity, setQuantity] = useState(1);
    const farmer = marketData.farmers.find(f => f.id === product.farmerId)!;

    const handleQuantityChange = (amount: number) => {
        setQuantity(prev => {
            const newQuantity = prev + amount;
            if (newQuantity < 1) return 1;
            if (newQuantity > product.quantity) return product.quantity;
            return newQuantity;
        });
    };

    const discountPercentage = product.originalPrice
        ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
        : 0;

    // Price comparison logic
    const mandiMin = product.mandiPriceRange.min;
    const mandiMax = product.mandiPriceRange.max;
    const price = product.price;

    const rangeMin = Math.min(mandiMin, price);
    const rangeMax = Math.max(mandiMax, price);
    const totalRange = rangeMax - rangeMin;

    const pricePosition = totalRange > 0 ? ((price - rangeMin) / totalRange) * 100 : 50;
    const mandiMinPosition = totalRange > 0 ? ((mandiMin - rangeMin) / totalRange) * 100 : 0;
    const mandiMaxPosition = totalRange > 0 ? ((mandiMax - rangeMin) / totalRange) * 100 : 100;

    const isGoodDeal = price <= mandiMax;
    const priceDiffPercentage = mandiMax > 0 ? Math.round(((price - mandiMax) / mandiMax) * 100) : 0;


    return (
        <div className="fixed inset-0 bg-black bg-opacity-40 z-[60] flex flex-col justify-end" onClick={onClose}>
            <div 
                className="bg-white rounded-t-2xl w-full max-h-[90vh] flex flex-col overflow-hidden animate-slide-up" 
                onClick={e => e.stopPropagation()}
            >
                {/* Drag Handle */}
                <div className="p-2 flex justify-center flex-shrink-0">
                    <div className="w-10 h-1.5 bg-gray-300 rounded-full"></div>
                </div>

                <div className="flex-1 overflow-y-auto pb-28">
                    {/* Image Gallery */}
                    <div className="relative">
                        <img src={product.images[currentImageIndex]} alt={product.name} className="w-full h-64 object-cover" />
                         {product.images.length > 1 && (
                            <div className="absolute bottom-4 left-0 right-0 flex justify-center space-x-2">
                               {product.images.map((img, index) => (
                                <img 
                                    key={index} 
                                    src={img} 
                                    onClick={() => setCurrentImageIndex(index)} 
                                    className={`w-14 h-14 rounded-lg object-cover cursor-pointer border-2 shadow-md ${currentImageIndex === index ? 'border-green-500' : 'border-white/50'}`} 
                                    alt={`thumbnail ${index+1}`}
                                 />
                               ))}
                            </div>
                        )}
                    </div>
                    
                    {/* Product Info */}
                    <div className="p-4 space-y-4">
                        <div className="flex justify-between items-start">
                             <div>
                                 <div className="flex items-center gap-2 mb-1">
                                    <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">{product.category}</span>
                                    {product.isOrganic && <span className="text-[10px] font-bold text-white bg-emerald-500 px-1.5 py-0.5 rounded">Organic</span>}
                                 </div>
                                 <h2 className="text-2xl font-bold text-gray-800 pr-4 leading-tight">{product.name}</h2>
                             </div>
                             <button
                                onClick={() => onToggleWishlist(product)}
                                className={`p-2 rounded-full transition-colors ${isWishlisted ? 'bg-red-100 text-red-500' : 'bg-gray-100 text-gray-500 hover:bg-red-50'}`}
                             >
                                <HeartIcon className="w-6 h-6" filled={isWishlisted} />
                             </button>
                        </div>
                        
                        <div className="flex flex-wrap gap-2 text-sm text-gray-600">
                            <span className="flex items-center bg-gray-100 px-2 py-1 rounded-md">
                                <LocationIcon className="w-4 h-4 mr-1 text-gray-500" />
                                {product.location?.city || farmer.location.district}, {product.location?.state || farmer.location.state}
                            </span>
                            {product.grade && (
                                <span className="bg-gray-100 px-2 py-1 rounded-md">Grade: <span className="font-semibold">{product.grade}</span></span>
                            )}
                        </div>

                        {/* Price & Rating */}
                        <div className="flex items-center justify-between">
                             <div>
                                <span className="text-3xl font-extrabold text-green-700">₹{product.price}</span>
                                <span className="text-lg text-gray-500"> / {product.unit}</span>
                                {product.originalPrice && (
                                    <div className="flex items-center">
                                        <span className="text-gray-500 line-through mr-2">₹{product.originalPrice}</span>
                                        <span className="text-green-600 font-bold bg-green-100 px-2 py-0.5 rounded-md text-sm">{discountPercentage}% OFF</span>
                                    </div>
                                )}
                             </div>
                             <div className="text-right">
                                 <div className="flex items-center justify-end text-yellow-500">
                                    <span className="font-bold text-lg mr-1">{farmer.rating.toFixed(1)}</span>
                                    <span>★</span>
                                 </div>
                                 <span className="text-xs text-gray-500">({farmer.reviews} reviews)</span>
                             </div>
                        </div>

                        {/* Price Comparison Section */}
                        <div>
                            <h3 className="font-bold text-lg text-gray-800 mb-2">Price Analysis</h3>
                            <div className="bg-gray-50 p-4 rounded-lg border">
                                {/* Container for the price visualization */}
                                <div className="relative h-12">
                                    {/* The full range track */}
                                    <div className="absolute top-6 w-full h-2 bg-gray-200 rounded-full">
                                        {/* Mandi Range Highlight */}
                                        <div
                                            className="absolute h-2 bg-green-200 rounded-full"
                                            style={{ left: `${mandiMinPosition}%`, width: `${mandiMaxPosition - mandiMinPosition}%` }}
                                        ></div>
                                        
                                        {/* Your Price Marker dot */}
                                        <div 
                                            className="absolute top-1/2 -translate-y-1/2"
                                            style={{ left: `${pricePosition}%`, transform: 'translateX(-50%)' }}
                                        >
                                            <div className="w-4 h-4 rounded-full bg-blue-500 border-2 border-white shadow-md"></div>
                                        </div>
                                    </div>
                                    
                                    {/* Your Price Label (positioned above the bar) */}
                                    <div 
                                        className="absolute top-0 text-center"
                                        style={{ 
                                            left: `${pricePosition}%`, 
                                            transform: pricePosition < 15 ? 'translateX(0)' : pricePosition > 85 ? 'translateX(-100%)' : 'translateX(-50%)'
                                        }}
                                    >
                                        <div className="text-xs font-bold text-blue-600 whitespace-nowrap">Your Price</div>
                                        <div className="text-sm font-bold text-blue-600">₹{price}</div>
                                    </div>
                                </div>
                                
                                {/* Mandi Range Labels below the bar */}
                                <div className="relative h-4 mt-1 text-xs text-gray-600">
                                    <span 
                                        className="absolute font-semibold whitespace-nowrap" 
                                        style={{ 
                                            left: `${mandiMinPosition}%`, 
                                            transform: mandiMinPosition < 15 ? 'translateX(0)' : mandiMinPosition > 85 ? 'translateX(-100%)' : 'translateX(-50%)'
                                        }}
                                    >
                                        Mandi: ₹{mandiMin}
                                    </span>
                                    <span 
                                        className="absolute font-semibold whitespace-nowrap" 
                                        style={{ 
                                            left: `${mandiMaxPosition}%`,
                                            transform: mandiMaxPosition < 15 ? 'translateX(0)' : mandiMaxPosition > 85 ? 'translateX(-100%)' : 'translateX(-50%)'
                                        }}
                                    >
                                        ₹{mandiMax}
                                    </span>
                                </div>

                                {/* Info Box */}
                                <div className={`mt-4 flex items-start p-3 rounded-md ${isGoodDeal ? 'bg-green-50 text-green-800' : 'bg-yellow-50 text-yellow-800'}`}>
                                    {isGoodDeal ? <CheckCircleIcon className="w-5 h-5 mr-2 flex-shrink-0 text-green-600"/> : <InformationCircleIcon className="w-5 h-5 mr-2 flex-shrink-0 text-yellow-600"/>}
                                    <p className="text-sm font-medium">
                                        {isGoodDeal 
                                            ? `Great Deal! This price is within or below the current mandi range.`
                                            : `Higher Price. This is ${priceDiffPercentage}% above the current mandi maximum.`
                                        }
                                    </p>
                                </div>
                            </div>
                        </div>


                        {/* Description */}
                        <div>
                            <p className="text-sm text-gray-800 mt-1">{product.description}</p>
                            <ul className="list-disc list-inside text-sm text-gray-800 mt-2 space-y-1 pl-1">
                                {product.benefits.map((benefit, i) => <li key={i}>{benefit}</li>)}
                            </ul>
                        </div>
                        
                        {/* Delivery */}
                        {product.deliveryOptions ? (
                            <div>
                                <h3 className="font-bold text-lg text-gray-800">Logistics & Delivery</h3>
                                <div className="bg-blue-50 p-3 rounded-xl border border-blue-100 flex flex-col gap-2 mt-2">
                                    <div className="flex items-center justify-between">
                                        <span className="text-sm font-medium text-blue-800">Available Options:</span>
                                        <span className="text-sm text-blue-700">{product.deliveryOptions.join(', ')}</span>
                                    </div>
                                    {product.eta && (
                                        <div className="flex items-center justify-between">
                                            <span className="text-sm font-medium text-blue-800">Estimated ETA:</span>
                                            <span className="text-sm font-bold text-blue-700">{product.eta}</span>
                                        </div>
                                    )}
                                </div>
                            </div>
                        ) : (
                            <div>
                                <h3 className="font-bold text-lg text-gray-800">Delivery</h3>
                                <div className="flex items-center text-sm text-gray-600 mt-1">
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2 text-green-600" viewBox="0 0 24 24" fill="currentColor">
                                      <path d="M18.5 18a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0zM6.5 18a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0z" />
                                      <path d="M19.875 4.5A2.625 2.625 0 0017.25 1.875h-8.5A2.625 2.625 0 006.125 4.5v11.25c0 .173.013.343.037.51a3.001 3.001 0 005.101 2.593 2.98 2.98 0 00.737 0 3.001 3.001 0 005.101-2.593c.024-.167.037-.337.037-.51V4.5zM8.625 15a.75.75 0 11-1.5 0 .75.75 0 011.5 0zm5.25 0a.75.75 0 11-1.5 0 .75.75 0 011.5 0z" />
                                    </svg>
                                    Same day harvest & delivery available.
                                </div>
                            </div>
                        )}

                        <div 
                            onClick={() => onViewFarmer(farmer)} 
                            className="bg-gray-50 p-3 rounded-xl border border-gray-100 flex items-center justify-between cursor-pointer hover:bg-gray-100 transition-colors"
                        >
                             <div className="flex items-center">
                                <img src={farmer.image} alt={farmer.name} className="w-12 h-12 rounded-full mr-3 object-cover border border-gray-200" />
                                <div>
                                    <p className="text-sm text-gray-400">Sold by</p>
                                    <p className="font-semibold text-gray-800">{farmer.name}</p>
                                    <div className="flex flex-wrap gap-2 mt-1">
                                        {farmer.isVerified && <VerifiedBadge isFpo={farmer.isFpo} />}
                                        {product.assay?.assayed && <AssayedBadge grade={product.assay.grade} />}
                                    </div>
                                </div>
                            </div>
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M14 5l7 7m0 0l-7 7m7-7H3" />
                            </svg>
                        </div>

                        {/* Availability & Quantity */}
                        <div className="flex justify-between items-center bg-gray-100 p-3 rounded-lg">
                            <span className="text-gray-400">Available: {product.quantity} {product.unit}</span>
                             <div className="flex items-center bg-white rounded-full shadow-md">
                                <button onClick={() => handleQuantityChange(-1)} className="px-3 py-1 text-xl font-bold text-gray-800">-</button>
                                <span className="px-4 text-md font-bold w-12 text-center text-gray-900">{quantity}</span>
                                <button onClick={() => handleQuantityChange(1)} className="px-3 py-1 text-xl font-bold text-gray-800">+</button>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Fixed Bottom Bar */}
                <div className="absolute bottom-0 left-0 right-0 bg-white p-3 border-t flex items-center space-x-3 shadow-[0_-2px_10px_rgba(0,0,0,0.05)]">
                    <button 
                        onClick={() => { onAddToCart(product, quantity); onClose(); }} 
                        className="flex-1 bg-white text-green-700 rounded-lg font-bold py-3 text-center border-2 border-green-600 hover:bg-green-50"
                    >
                        Add to Cart
                    </button>
                    <button className="flex-1 bg-orange-500 text-white rounded-lg font-bold py-3 text-center hover:bg-orange-600">
                        Buy Now
                    </button>
                </div>
            </div>
             <style>{`
                @keyframes slideUp {
                    from { transform: translateY(100%); }
                    to { transform: translateY(0); }
                }
                .animate-slide-up {
                    animation: slideUp 0.3s ease-out;
                }
            `}</style>
        </div>
    );
};
