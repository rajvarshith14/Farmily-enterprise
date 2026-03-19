import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { marketData } from '../data/marketData';
import { TagIcon } from './Icons';

export const MarketSlideshow: React.FC<{
    onDealClick?: (categoryId?: string) => void;
}> = ({ onDealClick }) => {
    const [currentIndex, setCurrentIndex] = useState(0);
    const [isHovered, setIsHovered] = useState(false);
    const deals = marketData.deals;
    const timeoutRef = useRef<number | null>(null);

    const resetTimeout = () => {
        if (timeoutRef.current) {
            clearTimeout(timeoutRef.current);
        }
    };

    useEffect(() => {
        resetTimeout();
        if (!isHovered) {
            timeoutRef.current = window.setTimeout(
                () =>
                    setCurrentIndex((prevIndex) =>
                        prevIndex === deals.length - 1 ? 0 : prevIndex + 1
                    ),
                4000 // Change slide every 4 seconds
            );
        }

        return () => {
            resetTimeout();
        };
    }, [currentIndex, deals.length, isHovered]);

    const goToSlide = (slideIndex: number) => {
        setCurrentIndex(slideIndex);
    };

    return (
        <div className="mb-8">
            <h2 className="text-xl font-bold text-gray-800 flex items-center mb-3">
                <TagIcon className="w-5 h-5 text-red-500 mr-2" />
                Today's Deals
            </h2>
            <div 
                className="relative w-full h-[200px] md:h-[240px] rounded-2xl overflow-hidden shadow-sm cursor-pointer"
                onMouseEnter={() => setIsHovered(true)}
                onMouseLeave={() => setIsHovered(false)}
            >
                <div
                    className="whitespace-nowrap transition-transform duration-500 ease-in-out h-full flex"
                    style={{ transform: `translateX(-${currentIndex * 100}%)` }}
                >
                    {deals.map((deal, index) => (
                        <div 
                            className="w-full h-full flex-shrink-0 relative overflow-hidden" 
                            key={index}
                            onClick={() => onDealClick && onDealClick(deal.actionCategory)}
                            style={{
                                background: `repeating-linear-gradient(45deg, transparent, transparent 10px, rgba(255,255,255,0.03) 10px, rgba(255,255,255,0.03) 20px), linear-gradient(to right, ${deal.gradientFrom || '#1C1C1C'}, ${deal.gradientTo || '#2C3E6B'})`
                            }}
                        >
                            {/* Overlay Gradient */}
                            <div className="absolute inset-0 bg-gradient-to-t from-[rgba(0,0,0,0.75)] to-transparent pointer-events-none" />

                            {/* Badge */}
                            {deal.badgeText && (
                                <div className="absolute top-3 right-3 bg-red-600/85 text-white font-bold text-[11px] uppercase tracking-wide rounded-[6px] px-[8px] py-[3px] shadow-sm z-10">
                                    {deal.badgeText}
                                </div>
                            )}

                            {/* Content */}
                            <div className="absolute inset-0 flex flex-col justify-end p-[20px] whitespace-normal z-10">
                                {deal.buttonText && (
                                    <motion.button 
                                        whileTap={{ scale: 0.96 }}
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            if (onDealClick) onDealClick(deal.actionCategory);
                                        }}
                                        className="bg-white text-gray-900 rounded-[10px] text-[14px] font-bold px-4 py-2 w-max mb-3 mb-2"
                                        style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
                                    >
                                        {deal.buttonText}
                                    </motion.button>
                                )}
                                <h3 className="text-white font-bold text-[22px] leading-tight mb-1" style={{ fontFamily: "'Playfair Display', serif" }}>
                                    {deal.title}
                                </h3>
                                <p className="text-white/85 text-[13px] line-clamp-2" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
                                    {deal.description}
                                </p>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Dots indicator */}
                <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex space-x-2 z-20 items-center justify-center">
                    {deals.map((_, slideIndex) => {
                        const isActive = currentIndex === slideIndex;
                        return (
                            <button
                                key={slideIndex}
                                onClick={(e) => {
                                    e.stopPropagation();
                                    goToSlide(slideIndex);
                                }}
                                className="relative rounded-full transition-all duration-300 flex items-center justify-center outline-none"
                                aria-label={`Go to slide ${slideIndex + 1}`}
                                style={{ width: isActive ? 20 : 6, height: 6 }}
                            >
                                <div className="absolute inset-0 rounded-full bg-white/40" style={{ width: 6, height: 6, margin: 'auto', display: isActive ? 'none' : 'block' }} />
                                {isActive && (
                                    <motion.div
                                        layoutId="activeSlideIndicator"
                                        className="absolute inset-0 bg-white rounded-full w-full h-full shadow-sm"
                                        transition={{ type: "spring", stiffness: 300, damping: 30 }}
                                    />
                                )}
                            </button>
                        );
                    })}
                </div>
            </div>
        </div>
    );
};