import React, { useState, useEffect } from 'react';

interface BuyerSlide {
    id: string;
    title: string;
    subtitle: string;
    cta: string;
    image: string;
}

const slides: BuyerSlide[] = [
    {
        id: 'fresh-today',
        title: 'Fresh from Farmers',
        subtitle: 'Direct-to-door fresh veggies',
        cta: 'Shop Now',
        image: 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&q=80&w=400&h=300'
    },
    {
        id: 'organic-picks',
        title: '100% Organic Picks',
        subtitle: 'Certified pesticide-free produce',
        cta: 'Shop Organic',
        image: 'https://images.unsplash.com/photo-1610832958506-aa56368176cf?auto=format&fit=crop&q=80&w=400&h=300'
    },
    {
        id: 'bulk-orders',
        title: 'Bulk Orders',
        subtitle: 'Special rates for Retailers',
        cta: 'Request Quote',
        image: 'https://images.unsplash.com/photo-1574323347407-cc1a7c5b6ae0?auto=format&fit=crop&q=80&w=400&h=300'
    }
];

export const BuyerHeroBanner: React.FC<{ onActionClick: (id: string) => void }> = ({ onActionClick }) => {
    const [currentSlide, setCurrentSlide] = useState(0);
    const [imagesLoaded, setImagesLoaded] = useState<Record<string, boolean>>({});

    useEffect(() => {
        const timer = setInterval(() => {
            setCurrentSlide((prev) => (prev + 1) % slides.length);
        }, 5000);
        return () => clearInterval(timer);
    }, []);

    const handleImageLoad = (id: string) => {
        setImagesLoaded(prev => ({ ...prev, [id]: true }));
    };

    return (
        <div className="px-4 mb-6 mt-4">
            <div className="relative overflow-hidden rounded-[16px] shadow-[0_8px_30px_rgba(217,119,6,0.2)]">
                <div
                    className="flex transition-transform duration-700 ease-in-out"
                    style={{ transform: `translateX(-${currentSlide * 100}%)` }}
                >
                    {slides.map((slide, index) => (
                        <div
                            key={slide.id}
                            className={`min-w-full bg-[#d97706] flex flex-col justify-center text-white min-h-[160px] relative overflow-hidden`}
                            style={{ height: '40vh', maxHeight: '280px', minHeight: '220px' }}
                        >
                            {/* Full Background Image */}
                            <div className="absolute inset-0 z-0 flex overflow-hidden">
                                {!imagesLoaded[slide.id] && (
                                    <div className="absolute inset-0 bg-white/20 animate-pulse"></div>
                                )}
                                <img
                                    src={slide.image}
                                    alt={slide.title}
                                    loading="lazy"
                                    onLoad={() => handleImageLoad(slide.id)}
                                    className={`w-full h-full object-cover transition-opacity duration-500 ${imagesLoaded[slide.id] ? 'opacity-100' : 'opacity-0'}`}
                                />
                                {/* Strong gradient from left to right to ensure text readability */}
                                <div className="absolute inset-0 bg-gradient-to-r from-[#d97706] md:via-[#d97706]/90 via-[#d97706]/95 to-transparent w-full md:w-3/4"></div>
                            </div>

                            {/* Left Content */}
                            <div className="w-full sm:w-3/4 md:w-2/3 p-6 z-20 flex flex-col justify-center h-full">
                                <h3 className="font-['Playfair_Display'] font-black text-2xl md:text-3xl leading-tight tracking-tight mb-2 drop-shadow-md">{slide.title}</h3>
                                <p className="font-['Plus_Jakarta_Sans'] text-sm md:text-base text-white/95 font-medium mb-6 line-clamp-2 drop-shadow-sm">{slide.subtitle}</p>
                                <div>
                                    <button
                                        onClick={() => onActionClick(slide.id)}
                                        className="font-['Plus_Jakarta_Sans'] bg-white text-[#d97706] px-6 py-3 rounded-full font-black text-xs uppercase tracking-widest shadow-md hover:bg-orange-50 hover:scale-105 transition-all"
                                    >
                                        {slide.cta}
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Dots */}
                <div className="absolute bottom-4 left-0 right-0 flex justify-center space-x-2 z-30">
                    {slides.map((_, index) => (
                        <button
                            key={index}
                            onClick={() => setCurrentSlide(index)}
                            className={`w-2.5 h-2.5 rounded-full transition-all duration-300 shadow-sm ${currentSlide === index ? 'bg-white w-8' : 'bg-white/50 hover:bg-white/80'
                                }`}
                        />
                    ))}
                </div>
            </div>
        </div>
    );
};
