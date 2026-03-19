import React, { useState, useEffect, useRef } from 'react';
import { CalendarIcon, CloseIcon } from './Icons';
import { LocationInfo } from '../types';

type Phase = 'Planting' | 'Growing' | 'Harvesting';

interface CropPhaseOption {
  phase: Phase;
  startMonth: number;
  endMonth: number;
}

interface CropScheduleData {
  crop: string;
  blocks: CropPhaseOption[];
}

const regionalData: Record<string, CropScheduleData[]> = {
  'South India': [
    { crop: 'Rice Kharif', blocks: [{ phase: 'Planting', startMonth: 5, endMonth: 6 }, { phase: 'Growing', startMonth: 7, endMonth: 9 }, { phase: 'Harvesting', startMonth: 10, endMonth: 11 }] },
    { crop: 'Rice Rabi', blocks: [{ phase: 'Planting', startMonth: 11, endMonth: 12 }, { phase: 'Growing', startMonth: 1, endMonth: 2 }, { phase: 'Harvesting', startMonth: 3, endMonth: 4 }] },
    { crop: 'Cotton', blocks: [{ phase: 'Planting', startMonth: 5, endMonth: 6 }, { phase: 'Growing', startMonth: 7, endMonth: 10 }, { phase: 'Harvesting', startMonth: 11, endMonth: 12 }] },
    { crop: 'Sugarcane', blocks: [{ phase: 'Planting', startMonth: 2, endMonth: 3 }, { phase: 'Growing', startMonth: 4, endMonth: 11 }, { phase: 'Harvesting', startMonth: 12, endMonth: 1 }] },
    { crop: 'Maize', blocks: [{ phase: 'Planting', startMonth: 6, endMonth: 7 }, { phase: 'Growing', startMonth: 8, endMonth: 9 }, { phase: 'Harvesting', startMonth: 10, endMonth: 11 }] },
    { crop: 'Groundnut', blocks: [{ phase: 'Planting', startMonth: 5, endMonth: 6 }, { phase: 'Growing', startMonth: 7, endMonth: 8 }, { phase: 'Harvesting', startMonth: 9, endMonth: 10 }] },
    { crop: 'Turmeric', blocks: [{ phase: 'Planting', startMonth: 4, endMonth: 5 }, { phase: 'Growing', startMonth: 6, endMonth: 11 }, { phase: 'Harvesting', startMonth: 12, endMonth: 2 }] },
    { crop: 'Chilli', blocks: [{ phase: 'Planting', startMonth: 6, endMonth: 7 }, { phase: 'Growing', startMonth: 8, endMonth: 10 }, { phase: 'Harvesting', startMonth: 11, endMonth: 12 }] },
    { crop: 'Tomato', blocks: [{ phase: 'Planting', startMonth: 7, endMonth: 8 }, { phase: 'Growing', startMonth: 9, endMonth: 10 }, { phase: 'Harvesting', startMonth: 11, endMonth: 12 }] },
    { crop: 'Onion', blocks: [{ phase: 'Planting', startMonth: 10, endMonth: 11 }, { phase: 'Growing', startMonth: 12, endMonth: 1 }, { phase: 'Harvesting', startMonth: 2, endMonth: 3 }] },
    { crop: 'Soybean', blocks: [{ phase: 'Planting', startMonth: 6, endMonth: 7 }, { phase: 'Growing', startMonth: 8, endMonth: 9 }, { phase: 'Harvesting', startMonth: 10, endMonth: 10 }] },
    { crop: 'Jowar', blocks: [{ phase: 'Planting', startMonth: 6, endMonth: 7 }, { phase: 'Growing', startMonth: 8, endMonth: 9 }, { phase: 'Harvesting', startMonth: 10, endMonth: 11 }] }
  ],
  'North India': [
    { crop: 'Wheat', blocks: [{ phase: 'Planting', startMonth: 10, endMonth: 11 }, { phase: 'Growing', startMonth: 12, endMonth: 3 }, { phase: 'Harvesting', startMonth: 4, endMonth: 5 }] },
    { crop: 'Rice Kharif', blocks: [{ phase: 'Planting', startMonth: 6, endMonth: 7 }, { phase: 'Growing', startMonth: 8, endMonth: 9 }, { phase: 'Harvesting', startMonth: 10, endMonth: 11 }] },
    { crop: 'Maize', blocks: [{ phase: 'Planting', startMonth: 5, endMonth: 6 }, { phase: 'Growing', startMonth: 7, endMonth: 8 }, { phase: 'Harvesting', startMonth: 9, endMonth: 10 }] },
    { crop: 'Sugarcane', blocks: [{ phase: 'Planting', startMonth: 2, endMonth: 3 }, { phase: 'Growing', startMonth: 4, endMonth: 10 }, { phase: 'Harvesting', startMonth: 11, endMonth: 12 }] },
    { crop: 'Mustard', blocks: [{ phase: 'Planting', startMonth: 9, endMonth: 10 }, { phase: 'Growing', startMonth: 11, endMonth: 12 }, { phase: 'Harvesting', startMonth: 2, endMonth: 3 }] },
    { crop: 'Potato', blocks: [{ phase: 'Planting', startMonth: 10, endMonth: 11 }, { phase: 'Growing', startMonth: 12, endMonth: 1 }, { phase: 'Harvesting', startMonth: 2, endMonth: 3 }] },
    { crop: 'Cotton', blocks: [{ phase: 'Planting', startMonth: 4, endMonth: 5 }, { phase: 'Growing', startMonth: 6, endMonth: 9 }, { phase: 'Harvesting', startMonth: 10, endMonth: 11 }] },
    { crop: 'Barley', blocks: [{ phase: 'Planting', startMonth: 10, endMonth: 11 }, { phase: 'Growing', startMonth: 12, endMonth: 2 }, { phase: 'Harvesting', startMonth: 3, endMonth: 4 }] },
    { crop: 'Soybean', blocks: [{ phase: 'Planting', startMonth: 6, endMonth: 7 }, { phase: 'Growing', startMonth: 8, endMonth: 9 }, { phase: 'Harvesting', startMonth: 10, endMonth: 10 }] },
    { crop: 'Sunflower', blocks: [{ phase: 'Planting', startMonth: 1, endMonth: 2 }, { phase: 'Growing', startMonth: 3, endMonth: 4 }, { phase: 'Harvesting', startMonth: 5, endMonth: 5 }] },
    { crop: 'Arhar Dal', blocks: [{ phase: 'Planting', startMonth: 6, endMonth: 7 }, { phase: 'Growing', startMonth: 8, endMonth: 11 }, { phase: 'Harvesting', startMonth: 12, endMonth: 1 }] },
    { crop: 'Onion', blocks: [{ phase: 'Planting', startMonth: 10, endMonth: 11 }, { phase: 'Growing', startMonth: 12, endMonth: 2 }, { phase: 'Harvesting', startMonth: 3, endMonth: 4 }] }
  ],
  'West India': [
    { crop: 'Cotton', blocks: [{ phase: 'Planting', startMonth: 5, endMonth: 6 }, { phase: 'Growing', startMonth: 7, endMonth: 10 }, { phase: 'Harvesting', startMonth: 11, endMonth: 12 }] },
    { crop: 'Groundnut', blocks: [{ phase: 'Planting', startMonth: 6, endMonth: 7 }, { phase: 'Growing', startMonth: 8, endMonth: 9 }, { phase: 'Harvesting', startMonth: 10, endMonth: 11 }] },
    { crop: 'Soybean', blocks: [{ phase: 'Planting', startMonth: 6, endMonth: 7 }, { phase: 'Growing', startMonth: 8, endMonth: 9 }, { phase: 'Harvesting', startMonth: 10, endMonth: 10 }] },
    { crop: 'Jowar', blocks: [{ phase: 'Planting', startMonth: 6, endMonth: 7 }, { phase: 'Growing', startMonth: 8, endMonth: 9 }, { phase: 'Harvesting', startMonth: 10, endMonth: 11 }] },
    { crop: 'Bajra', blocks: [{ phase: 'Planting', startMonth: 6, endMonth: 7 }, { phase: 'Growing', startMonth: 8, endMonth: 9 }, { phase: 'Harvesting', startMonth: 10, endMonth: 10 }] },
    { crop: 'Wheat', blocks: [{ phase: 'Planting', startMonth: 10, endMonth: 11 }, { phase: 'Growing', startMonth: 12, endMonth: 2 }, { phase: 'Harvesting', startMonth: 3, endMonth: 4 }] },
    { crop: 'Onion', blocks: [{ phase: 'Planting', startMonth: 10, endMonth: 11 }, { phase: 'Growing', startMonth: 12, endMonth: 1 }, { phase: 'Harvesting', startMonth: 2, endMonth: 3 }] },
    { crop: 'Sugarcane', blocks: [{ phase: 'Planting', startMonth: 2, endMonth: 3 }, { phase: 'Growing', startMonth: 4, endMonth: 11 }, { phase: 'Harvesting', startMonth: 12, endMonth: 12 }] },
    { crop: 'Tur Dal', blocks: [{ phase: 'Planting', startMonth: 6, endMonth: 7 }, { phase: 'Growing', startMonth: 8, endMonth: 11 }, { phase: 'Harvesting', startMonth: 12, endMonth: 1 }] },
    { crop: 'Maize', blocks: [{ phase: 'Planting', startMonth: 6, endMonth: 7 }, { phase: 'Growing', startMonth: 8, endMonth: 9 }, { phase: 'Harvesting', startMonth: 10, endMonth: 10 }] },
    { crop: 'Banana', blocks: [{ phase: 'Planting', startMonth: 3, endMonth: 4 }, { phase: 'Growing', startMonth: 5, endMonth: 10 }, { phase: 'Harvesting', startMonth: 11, endMonth: 12 }] },
    { crop: 'Grape', blocks: [{ phase: 'Planting', startMonth: 1, endMonth: 2 }, { phase: 'Growing', startMonth: 3, endMonth: 6 }, { phase: 'Harvesting', startMonth: 7, endMonth: 8 }] }
  ],
  'East India': [
    { crop: 'Rice Kharif', blocks: [{ phase: 'Planting', startMonth: 5, endMonth: 6 }, { phase: 'Growing', startMonth: 7, endMonth: 9 }, { phase: 'Harvesting', startMonth: 10, endMonth: 11 }] },
    { crop: 'Rice Rabi', blocks: [{ phase: 'Planting', startMonth: 11, endMonth: 12 }, { phase: 'Growing', startMonth: 1, endMonth: 2 }, { phase: 'Harvesting', startMonth: 3, endMonth: 4 }] },
    { crop: 'Jute', blocks: [{ phase: 'Planting', startMonth: 3, endMonth: 4 }, { phase: 'Growing', startMonth: 5, endMonth: 6 }, { phase: 'Harvesting', startMonth: 7, endMonth: 8 }] },
    { crop: 'Tea', blocks: [{ phase: 'Planting', startMonth: 2, endMonth: 3 }, { phase: 'Growing', startMonth: 4, endMonth: 10 }, { phase: 'Harvesting', startMonth: 5, endMonth: 11 }] },
    { crop: 'Mustard', blocks: [{ phase: 'Planting', startMonth: 9, endMonth: 10 }, { phase: 'Growing', startMonth: 11, endMonth: 12 }, { phase: 'Harvesting', startMonth: 1, endMonth: 2 }] },
    { crop: 'Potato', blocks: [{ phase: 'Planting', startMonth: 10, endMonth: 11 }, { phase: 'Growing', startMonth: 12, endMonth: 1 }, { phase: 'Harvesting', startMonth: 2, endMonth: 3 }] },
    { crop: 'Maize', blocks: [{ phase: 'Planting', startMonth: 3, endMonth: 4 }, { phase: 'Growing', startMonth: 5, endMonth: 6 }, { phase: 'Harvesting', startMonth: 7, endMonth: 8 }] },
    { crop: 'Groundnut', blocks: [{ phase: 'Planting', startMonth: 5, endMonth: 6 }, { phase: 'Growing', startMonth: 7, endMonth: 8 }, { phase: 'Harvesting', startMonth: 9, endMonth: 10 }] },
    { crop: 'Sesame', blocks: [{ phase: 'Planting', startMonth: 6, endMonth: 7 }, { phase: 'Growing', startMonth: 8, endMonth: 8 }, { phase: 'Harvesting', startMonth: 9, endMonth: 9 }] },
    { crop: 'Arhar Dal', blocks: [{ phase: 'Planting', startMonth: 6, endMonth: 7 }, { phase: 'Growing', startMonth: 8, endMonth: 10 }, { phase: 'Harvesting', startMonth: 11, endMonth: 12 }] },
    { crop: 'Sunflower', blocks: [{ phase: 'Planting', startMonth: 1, endMonth: 2 }, { phase: 'Growing', startMonth: 3, endMonth: 4 }, { phase: 'Harvesting', startMonth: 5, endMonth: 5 }] },
    { crop: 'Sugarcane', blocks: [{ phase: 'Planting', startMonth: 2, endMonth: 3 }, { phase: 'Growing', startMonth: 4, endMonth: 10 }, { phase: 'Harvesting', startMonth: 11, endMonth: 12 }] }
  ],
  'Central India': [
    { crop: 'Soybean', blocks: [{ phase: 'Planting', startMonth: 6, endMonth: 7 }, { phase: 'Growing', startMonth: 8, endMonth: 9 }, { phase: 'Harvesting', startMonth: 10, endMonth: 11 }] },
    { crop: 'Wheat', blocks: [{ phase: 'Planting', startMonth: 10, endMonth: 11 }, { phase: 'Growing', startMonth: 12, endMonth: 2 }, { phase: 'Harvesting', startMonth: 3, endMonth: 4 }] },
    { crop: 'Rice', blocks: [{ phase: 'Planting', startMonth: 6, endMonth: 7 }, { phase: 'Growing', startMonth: 8, endMonth: 9 }, { phase: 'Harvesting', startMonth: 10, endMonth: 11 }] },
    { crop: 'Cotton', blocks: [{ phase: 'Planting', startMonth: 5, endMonth: 6 }, { phase: 'Growing', startMonth: 7, endMonth: 10 }, { phase: 'Harvesting', startMonth: 11, endMonth: 12 }] },
    { crop: 'Maize', blocks: [{ phase: 'Planting', startMonth: 6, endMonth: 7 }, { phase: 'Growing', startMonth: 8, endMonth: 9 }, { phase: 'Harvesting', startMonth: 10, endMonth: 10 }] },
    { crop: 'Jowar', blocks: [{ phase: 'Planting', startMonth: 6, endMonth: 7 }, { phase: 'Growing', startMonth: 8, endMonth: 9 }, { phase: 'Harvesting', startMonth: 10, endMonth: 10 }] },
    { crop: 'Groundnut', blocks: [{ phase: 'Planting', startMonth: 6, endMonth: 7 }, { phase: 'Growing', startMonth: 8, endMonth: 9 }, { phase: 'Harvesting', startMonth: 10, endMonth: 10 }] },
    { crop: 'Mustard', blocks: [{ phase: 'Planting', startMonth: 9, endMonth: 10 }, { phase: 'Growing', startMonth: 11, endMonth: 12 }, { phase: 'Harvesting', startMonth: 2, endMonth: 3 }] },
    { crop: 'Gram', blocks: [{ phase: 'Planting', startMonth: 10, endMonth: 11 }, { phase: 'Growing', startMonth: 12, endMonth: 1 }, { phase: 'Harvesting', startMonth: 2, endMonth: 3 }] },
    { crop: 'Arhar Dal', blocks: [{ phase: 'Planting', startMonth: 6, endMonth: 7 }, { phase: 'Growing', startMonth: 8, endMonth: 11 }, { phase: 'Harvesting', startMonth: 12, endMonth: 1 }] },
    { crop: 'Linseed', blocks: [{ phase: 'Planting', startMonth: 10, endMonth: 11 }, { phase: 'Growing', startMonth: 12, endMonth: 1 }, { phase: 'Harvesting', startMonth: 2, endMonth: 3 }] },
    { crop: 'Sesame', blocks: [{ phase: 'Planting', startMonth: 6, endMonth: 6 }, { phase: 'Growing', startMonth: 7, endMonth: 7 }, { phase: 'Harvesting', startMonth: 8, endMonth: 9 }] }
  ]
};

const fullMonths = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const shortMonths = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];

const mapStateToRegion = (stateStr: string) => {
  const s = stateStr.toLowerCase();
  if (s.includes('telangana') || s.includes('andhra') || s.includes('karnataka') || s.includes('tamil') || s.includes('kerala')) return 'South India';
  if (s.includes('punjab') || s.includes('haryana') || s.includes('up') || s.includes('uttar') || s.includes('bihar') || s.includes('delhi')) return 'North India';
  if (s.includes('maharashtra') || s.includes('gujarat') || s.includes('rajasthan')) return 'West India';
  if (s.includes('bengal') || s.includes('odisha') || s.includes('assam') || s.includes('jharkhand')) return 'East India';
  if (s.includes('madhya') || s.includes('chhattisgarh') || s.includes('mp')) return 'Central India';
  return 'South India';
};

const getPhaseColorClass = (phase: Phase) => {
  switch (phase) {
    case 'Planting': return 'bg-[#4682b4]';
    case 'Growing': return 'bg-[#3cb371]';
    case 'Harvesting': return 'bg-[#ffbf00]';
    default: return 'bg-gray-200';
  }
};

interface TooltipData {
  top: number;
  left: number;
  crop: string;
  phase: string;
  startMonth: number;
  origStart: number;
  origEnd: number;
}

export const CropCalendar: React.FC<{ locationInfo?: LocationInfo | null, title?: string }> = ({ locationInfo, title = "Regional Crop Calendar" }) => {
  const defaultRegion = locationInfo?.state ? mapStateToRegion(locationInfo.state) : 'South India';
  const [region, setRegion] = useState(defaultRegion);
  const [isAdviceOpen, setIsAdviceOpen] = useState(false);
  const [timelyAdvice, setTimelyAdvice] = useState<any>(null);
  
  const [tooltip, setTooltip] = useState<TooltipData | null>(null);

  useEffect(() => {
    const handleScroll = () => setTooltip(null);
    window.addEventListener('scroll', handleScroll, true);
    return () => window.removeEventListener('scroll', handleScroll, true);
  }, []);

  const handleGetAdvice = () => {
    if (isAdviceOpen) {
      setIsAdviceOpen(false);
      return;
    }
    
    const currentMonthIdx = new Date().getMonth() + 1;
    const crops = regionalData[region] || [];
    
    const planting: string[] = [];
    const growing: string[] = [];
    const harvesting: string[] = [];

    for (const c of crops) {
      for (const b of c.blocks) {
        let isActive = false;
        if (b.startMonth <= b.endMonth) {
           isActive = currentMonthIdx >= b.startMonth && currentMonthIdx <= b.endMonth;
        } else {
           isActive = currentMonthIdx >= b.startMonth || currentMonthIdx <= b.endMonth;
        }
        
        if (isActive) {
           if (b.phase === 'Planting') planting.push(c.crop);
           if (b.phase === 'Growing') growing.push(c.crop);
           if (b.phase === 'Harvesting') harvesting.push(c.crop);
        }
      }
    }

    const fallbackTranslate = (text: string) => text;
    
    setTimelyAdvice({
      planting,
      growing,
      harvesting,
      tips: {
        planting: fallbackTranslate("Ensure proper soil moisture and optimal seed spacing for sowing this month."),
        growing:  fallbackTranslate("Monitor leaves closely for seasonal pests and maintain consistent irrigation."),
        harvesting: fallbackTranslate("Harvest at optimal maturity and ensure proper drying to prevent moisture damage."),
        market: fallbackTranslate("Prices for recently harvested crops typically see initial fluctuations as new supply enters the market. Consider staggered selling or utilizing storage options to secure better margins.")
      }
    });
    
    setIsAdviceOpen(true);
  };

  const processBlocks = (blocks: CropPhaseOption[]) => {
    let processed: (CropPhaseOption & { isStart: boolean, isEnd: boolean, origStart: number, origEnd: number })[] = [];
    
    blocks.forEach(block => {
      if (block.startMonth <= block.endMonth) {
        processed.push({ ...block, isStart: true, isEnd: true, origStart: block.startMonth, origEnd: block.endMonth });
      } else {
        processed.push({ phase: block.phase, startMonth: block.startMonth, endMonth: 12, isStart: true, isEnd: false, origStart: block.startMonth, origEnd: block.endMonth });
        processed.push({ phase: block.phase, startMonth: 1, endMonth: block.endMonth, isStart: false, isEnd: true, origStart: block.startMonth, origEnd: block.endMonth });
      }
    });

    for (let i = 0; i < processed.length; i++) {
        const pHasPrev = processed.some(p => p.endMonth === processed[i].startMonth - 1);
        const pHasNext = processed.some(p => p.startMonth === processed[i].endMonth + 1);
        
        processed[i].isStart = !pHasPrev && processed[i].startMonth !== 1;
        processed[i].isEnd = !pHasNext && processed[i].endMonth !== 12;

        if (pHasPrev) processed[i].isStart = false; else processed[i].isStart = true;
        if (pHasNext) processed[i].isEnd = false; else processed[i].isEnd = true;
    }
    return processed;
  }

  const handleMouseEnter = (e: React.MouseEvent | React.TouchEvent, crop: string, phase: string, origStart: number, origEnd: number, startMonth: number) => {
     const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
     setTooltip({
        top: rect.top - 40,
        left: rect.left + (rect.width / 2),
        crop,
        phase,
        origStart,
        origEnd,
        startMonth
     });
  };

  return (
    <div id="demo-step-9" className="px-4 mb-8">
      <h2 className="text-xl font-bold text-gray-800 flex items-center mb-4">
        <CalendarIcon className="w-5 h-5 text-orange-500 mr-2" />
        {title}
      </h2>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 relative z-[1]">
        <div className="mb-4 relative z-10 w-full sm:w-1/2 md:w-1/3">
          <label className="block text-xs font-semibold text-gray-600 mb-1">Select Your Region:</label>
          <select
            value={region}
            onChange={(e) => { setRegion(e.target.value); setIsAdviceOpen(false); }}
            className="w-full text-sm font-['Plus_Jakarta_Sans'] text-gray-800 border-gray-300 rounded-lg shadow-sm focus:border-[#4A3728] focus:ring-[#4A3728] py-2 px-3 border appearance-none cursor-pointer bg-[#fdfbf7]"
            style={{
              backgroundImage: `url("data:image/svg+xml;charset=UTF-8,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3e%3cpolyline points='6 9 12 15 18 9'%3e%3c/polyline%3e%3c/svg%3e")`,
              backgroundRepeat: 'no-repeat',
              backgroundPosition: 'right 0.5rem center',
              backgroundSize: '1em'
            }}
          >
            <option value="South India">South India</option>
            <option value="North India">North India</option>
            <option value="West India">West India</option>
            <option value="East India">East India</option>
            <option value="Central India">Central India</option>
          </select>
        </div>

        <div className="flex flex-wrap justify-center items-center gap-6 mb-6 mt-2 relative z-10">
          <div className="flex items-center text-xs font-['Plus_Jakarta_Sans'] text-gray-600">
            <div className="w-3 h-3 bg-[#4682b4] rounded-full mr-2 shadow-sm"></div>
            Planting
          </div>
          <div className="flex items-center text-xs font-['Plus_Jakarta_Sans'] text-gray-600">
            <div className="w-3 h-3 bg-[#3cb371] rounded-full mr-2 shadow-sm"></div>
            Growing
          </div>
          <div className="flex items-center text-xs font-['Plus_Jakarta_Sans'] text-gray-600">
            <div className="w-3 h-3 bg-[#ffbf00] rounded-full mr-2 shadow-sm"></div>
            Harvesting
          </div>
        </div>

        <div className="relative border border-gray-100 rounded-lg overflow-hidden bg-white">
             <div className="overflow-x-auto w-full no-scrollbar">
                <div className="min-w-[600px] w-full flex flex-col font-['Plus_Jakarta_Sans'] pb-2">
                    <div className="flex w-full h-8 items-center border-b border-gray-200 bg-gray-50">
                        <div className="w-[140px] sticky left-0 z-20 bg-gray-50 flex-shrink-0 px-3 text-xs font-bold text-gray-500">
                            CROP
                        </div>
                        <div className="flex-1 flex relative h-full">
                            {shortMonths.map((m, i) => (
                                <div key={m} className="flex-1 flex items-center justify-center text-[10px] font-bold text-gray-500 relative">
                                    {m}
                                    {i > 0 && <div className="absolute left-0 top-0 bottom-0 w-[1px] bg-gray-100/50"></div>}
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="flex flex-col">
                        {(regionalData[region] || []).map((schedule, rIdx) => {
                            const bgClass = rIdx % 2 === 0 ? 'bg-white' : 'bg-[#fcfdfa]';
                            const rowSegments = processBlocks(schedule.blocks);
                            
                            return (
                                <div key={schedule.crop} className={`flex w-full h-[44px] items-center relative ${bgClass}`}>
                                    <div className={`w-[140px] sticky left-0 z-20 flex-shrink-0 px-3 flex items-center h-full border-r border-gray-100 font-semibold text-xs text-gray-800 ${bgClass}`}>
                                        {schedule.crop}
                                    </div>
                                    
                                    <div className="flex-1 relative h-full">
                                        <div className="absolute inset-0 flex w-full">
                                            {shortMonths.map((m, i) => (
                                                <div key={m} className={`flex-1 ${i > 0 ? 'border-l border-gray-100/50' : ''}`}></div>
                                            ))}
                                        </div>

                                        {rowSegments.map((seg, sIdx) => {
                                            const leftPct = ((seg.startMonth - 1) / 12) * 100;
                                            const widthPct = (((seg.endMonth - seg.startMonth) + 1) / 12) * 100;
                                            
                                            let radiusClass = "";
                                            if (seg.isStart && seg.isEnd) radiusClass = "rounded-[6px]";
                                            else if (seg.isStart) radiusClass = "rounded-l-[6px]";
                                            else if (seg.isEnd) radiusClass = "rounded-r-[6px]";

                                            return (
                                                <div 
                                                    key={sIdx}
                                                    onMouseEnter={(e) => handleMouseEnter(e, schedule.crop, seg.phase, seg.origStart, seg.origEnd, seg.startMonth)}
                                                    onTouchStart={(e) => handleMouseEnter(e, schedule.crop, seg.phase, seg.origStart, seg.origEnd, seg.startMonth)}
                                                    onMouseLeave={() => setTooltip(null)}
                                                    style={{ left: `${leftPct}%`, width: `${widthPct}%` }}
                                                    className={`absolute top-1/2 -translate-y-1/2 h-[16px] ${getPhaseColorClass(seg.phase)} ${radiusClass} z-10 cursor-pointer hover:opacity-90 transition-opacity`}
                                                ></div>
                                            )
                                        })}
                                    </div>
                                </div>
                            )
                        })}
                    </div>
                </div>
             </div>
        </div>

        {tooltip && (
            <div 
               className="fixed z-[100] bg-white text-gray-800 text-xs px-3 py-2 rounded-[8px] shadow-lg pointer-events-none transform -translate-x-1/2 font-['Plus_Jakarta_Sans'] border border-gray-100"
               style={{ top: tooltip.top, left: tooltip.left }}
            >
               <div className="font-bold relative z-10">{tooltip.crop} â€” {tooltip.phase}</div>
               <div className="text-gray-500 relative z-10">{fullMonths[tooltip.origStart - 1]} to {fullMonths[tooltip.origEnd - 1]}</div>
               <div className="absolute left-1/2 bottom-[-4px] transform -translate-x-1/2 w-2 h-2 bg-white rotate-45 border-r border-b border-gray-100"></div>
            </div>
        )}

        <div className="mt-6 relative z-10">
          <button 
             onClick={handleGetAdvice} 
             className="w-full bg-[#1b4332] hover:bg-green-900 text-white font-bold py-3.5 rounded-xl shadow-md transition-colors text-sm flex items-center justify-center font-['Plus_Jakarta_Sans']"
          >
             {isAdviceOpen ? 'Close Advice' : 'Get Timely Advice'}
          </button>

          {isAdviceOpen && timelyAdvice && (
             <div className="mt-4 overflow-hidden rounded-xl bg-green-50/50 border border-green-100 text-sm shadow-sm transition-all duration-300 font-['Plus_Jakarta_Sans']">
                <div className="p-5">
                    <div className="flex justify-between items-center mb-4">
                        <h3 className="font-bold text-green-900 text-base">Regional Advisory for {fullMonths[new Date().getMonth()]}</h3>
                        <button onClick={() => setIsAdviceOpen(false)} className="text-gray-400 hover:text-gray-600"><CloseIcon className="w-5 h-5" /></button>
                    </div>

                    <div className="space-y-4">
                        {timelyAdvice.planting.length > 0 && (
                            <div>
                                <h4 className="font-bold text-gray-800 mb-1 flex items-center"><span className="w-2 h-2 rounded-full bg-[#4682b4] mr-2"></span>What to Plant This Month</h4>
                                <ul className="pl-4 space-y-1">
                                    {timelyAdvice.planting.map((c: string) => (
                                        <li key={c} className="text-gray-600"><span className="font-semibold text-gray-700">{c}:</span> {timelyAdvice.tips.planting}</li>
                                    ))}
                                </ul>
                            </div>
                        )}
                        
                        {timelyAdvice.growing.length > 0 && (
                            <div>
                                <h4 className="font-bold text-gray-800 mb-1 flex items-center"><span className="w-2 h-2 rounded-full bg-[#3cb371] mr-2"></span>Crops Currently Growing</h4>
                                <ul className="pl-4 space-y-1">
                                    {timelyAdvice.growing.map((c: string) => (
                                        <li key={c} className="text-gray-600"><span className="font-semibold text-gray-700">{c}:</span> {timelyAdvice.tips.growing}</li>
                                    ))}
                                </ul>
                            </div>
                        )}

                        {timelyAdvice.harvesting.length > 0 && (
                            <div>
                                <h4 className="font-bold text-gray-800 mb-1 flex items-center"><span className="w-2 h-2 rounded-full bg-[#ffbf00] mr-2"></span>Ready to Harvest</h4>
                                <ul className="pl-4 space-y-1">
                                    {timelyAdvice.harvesting.map((c: string) => (
                                        <li key={c} className="text-gray-600"><span className="font-semibold text-gray-700">{c}:</span> {timelyAdvice.tips.harvesting}</li>
                                    ))}
                                </ul>
                            </div>
                        )}

                        <div className="pt-2 mt-2 border-t border-green-100">
                            <h4 className="font-bold text-gray-800 mb-1">Market Outlook</h4>
                            <p className="text-gray-600 leading-relaxed">{timelyAdvice.tips.market}</p>
                        </div>
                    </div>
                </div>
             </div>
          )}
        </div>

      </div>
    </div>
  );
};
