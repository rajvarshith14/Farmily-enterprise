import React, { useState, useEffect } from 'react';
import { AIPriceAdvisorIcon, CropDoctorIcon, WeatherIcon, MarketIcon } from './Icons';

interface HeroBannerProps {
  onToolClick: (id: string) => void;
}

export const HeroBanner: React.FC<HeroBannerProps> = ({ onToolClick }) => {
  const [currentSlide, setCurrentSlide] = useState(0);

  const slides = [
    {
      id: 'price-advisor',
      title: 'AI Suggested Fair Price',
      subtitle: 'Your tomatoes could get ₹120 (12% more)',
      bg: 'bg-gradient-to-r from-orange-400 to-orange-500',
      icon: <AIPriceAdvisorIcon className="w-6 h-6 text-white" />,
      actionText: 'Sell Now',
    },
    {
      id: 'crop-doctor',
      title: 'Crop Doctor AI',
      subtitle: 'Scan your crops to detect diseases instantly',
      bg: 'bg-gradient-to-r from-violet-500 to-violet-600',
      icon: <CropDoctorIcon className="w-6 h-6 text-white" />,
      actionText: 'Scan Crop',
    },
    {
      id: 'mandi-prices',
      title: 'Live Mandi Prices',
      subtitle: 'Track the latest market rates in your region',
      bg: 'bg-gradient-to-r from-red-500 to-red-600',
      icon: <MarketIcon className="w-6 h-6 text-white" />,
      actionText: 'View Prices',
    },
    {
      id: 'weather',
      title: 'Hyperlocal Weather',
      subtitle: 'Plan your farming with accurate forecasts',
      bg: 'bg-gradient-to-r from-blue-400 to-blue-500',
      icon: <WeatherIcon className="w-6 h-6 text-white" />,
      actionText: 'Check Weather',
    },
  ];

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 4000);
    return () => clearInterval(timer);
  }, [slides.length]);

  return (
    <div className="px-4 mb-8 mt-2">
      <div className="relative overflow-hidden rounded-[2rem] shadow-lg">
        <div
          className="flex transition-transform duration-700 ease-in-out"
          style={{ transform: `translateX(-${currentSlide * 100}%)` }}
        >
          {slides.map((slide, index) => (
            <div
              key={index}
              className={`min-w-full ${slide.bg} p-6 flex flex-col justify-between text-white min-h-[160px] relative overflow-hidden`}
            >
              <div className="absolute -right-10 -top-10 w-40 h-40 bg-white/10 rounded-full blur-2xl"></div>
              <div className="absolute -left-10 -bottom-10 w-40 h-40 bg-black/10 rounded-full blur-2xl"></div>
              
              <div className="flex items-start justify-between relative z-10 mb-4">
                <div className="flex items-center space-x-4">
                  <div className="bg-white/20 p-3.5 rounded-2xl backdrop-blur-sm shadow-sm border border-white/10">
                    {slide.icon}
                  </div>
                  <div>
                    <h3 className="font-black text-xl leading-tight tracking-tight">{slide.title}</h3>
                    <p className="text-sm text-white/90 font-medium mt-1">{slide.subtitle}</p>
                  </div>
                </div>
              </div>
              <div className="flex justify-end relative z-10">
                <button
                  onClick={() => onToolClick(slide.id)}
                  className="bg-white text-gray-900 px-5 py-2.5 rounded-full font-black text-xs uppercase tracking-widest whitespace-nowrap shadow-md hover:bg-gray-50 hover:scale-105 transition-all"
                >
                  {slide.actionText}
                </button>
              </div>
            </div>
          ))}
        </div>
        <div className="absolute bottom-4 left-0 right-0 flex justify-center space-x-2 z-20">
          {slides.map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrentSlide(index)}
              className={`w-2 h-2 rounded-full transition-all duration-300 ${
                currentSlide === index ? 'bg-white w-6' : 'bg-white/50 hover:bg-white/80'
              }`}
            />
          ))}
        </div>
      </div>
    </div>
  );
};
