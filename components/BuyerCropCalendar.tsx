import React, { useState, useEffect } from 'react';
import { CalendarIcon } from './Icons';
import { CropScheduleData, LocationInfo } from '../types';

type Phase = 'Planting/Sowing' | 'Growing' | 'Harvesting';

// Data format requires start/end months as 0-indexed (0=Jan, 11=Dec)
const regionalCropDataMap: Record<string, CropScheduleData[]> = {
    'North India': [
        { crop: 'Wheat (Rabi)', blocks: [{ phase: 'Planting/Sowing', startMonth: 9, endMonth: 10 }, { phase: 'Growing', startMonth: 11, endMonth: 2 }, { phase: 'Harvesting', startMonth: 3, endMonth: 4 }] },
        { crop: 'Rice (Kharif)', blocks: [{ phase: 'Planting/Sowing', startMonth: 4, endMonth: 5 }, { phase: 'Growing', startMonth: 6, endMonth: 8 }, { phase: 'Harvesting', startMonth: 9, endMonth: 10 }] },
        { crop: 'Sugarcane', blocks: [{ phase: 'Planting/Sowing', startMonth: 1, endMonth: 2 }, { phase: 'Growing', startMonth: 3, endMonth: 9 }, { phase: 'Harvesting', startMonth: 10, endMonth: 0 }] },
        { crop: 'Mustard', blocks: [{ phase: 'Planting/Sowing', startMonth: 8, endMonth: 9 }, { phase: 'Growing', startMonth: 10, endMonth: 0 }, { phase: 'Harvesting', startMonth: 1, endMonth: 2 }] },
        { crop: 'Cotton', blocks: [{ phase: 'Planting/Sowing', startMonth: 3, endMonth: 4 }, { phase: 'Growing', startMonth: 5, endMonth: 8 }, { phase: 'Harvesting', startMonth: 9, endMonth: 10 }] }
    ],
    'South India': [
        { crop: 'Rice (Kharif)', blocks: [{ phase: 'Planting/Sowing', startMonth: 5, endMonth: 6 }, { phase: 'Growing', startMonth: 7, endMonth: 9 }, { phase: 'Harvesting', startMonth: 10, endMonth: 11 }] },
        { crop: 'Rice (Rabi)', blocks: [{ phase: 'Planting/Sowing', startMonth: 11, endMonth: 0 }, { phase: 'Growing', startMonth: 1, endMonth: 2 }, { phase: 'Harvesting', startMonth: 3, endMonth: 4 }] },
        { crop: 'Cotton', blocks: [{ phase: 'Planting/Sowing', startMonth: 5, endMonth: 6 }, { phase: 'Growing', startMonth: 7, endMonth: 10 }, { phase: 'Harvesting', startMonth: 11, endMonth: 1 }] },
        { crop: 'Sugarcane', blocks: [{ phase: 'Planting/Sowing', startMonth: 11, endMonth: 1 }, { phase: 'Growing', startMonth: 2, endMonth: 9 }, { phase: 'Harvesting', startMonth: 10, endMonth: 11 }] },
        { crop: 'Maize', blocks: [{ phase: 'Planting/Sowing', startMonth: 5, endMonth: 6 }, { phase: 'Growing', startMonth: 7, endMonth: 8 }, { phase: 'Harvesting', startMonth: 9, endMonth: 10 }] }
    ],
    'Western India': [
        { crop: 'Cotton', blocks: [{ phase: 'Planting/Sowing', startMonth: 4, endMonth: 5 }, { phase: 'Growing', startMonth: 6, endMonth: 9 }, { phase: 'Harvesting', startMonth: 10, endMonth: 11 }] },
        { crop: 'Groundnut', blocks: [{ phase: 'Planting/Sowing', startMonth: 4, endMonth: 5 }, { phase: 'Growing', startMonth: 6, endMonth: 7 }, { phase: 'Harvesting', startMonth: 8, endMonth: 9 }] },
        { crop: 'Bajra', blocks: [{ phase: 'Planting/Sowing', startMonth: 5, endMonth: 6 }, { phase: 'Growing', startMonth: 7, endMonth: 8 }, { phase: 'Harvesting', startMonth: 9, endMonth: 10 }] },
        { crop: 'Wheat', blocks: [{ phase: 'Planting/Sowing', startMonth: 9, endMonth: 10 }, { phase: 'Growing', startMonth: 11, endMonth: 1 }, { phase: 'Harvesting', startMonth: 2, endMonth: 3 }] },
        { crop: 'Soybean', blocks: [{ phase: 'Planting/Sowing', startMonth: 4, endMonth: 5 }, { phase: 'Growing', startMonth: 6, endMonth: 7 }, { phase: 'Harvesting', startMonth: 8, endMonth: 9 }] }
    ],
    'Eastern India': [
        { crop: 'Rice (Kharif)', blocks: [{ phase: 'Planting/Sowing', startMonth: 4, endMonth: 5 }, { phase: 'Growing', startMonth: 6, endMonth: 9 }, { phase: 'Harvesting', startMonth: 10, endMonth: 11 }] },
        { crop: 'Rice (Boro)', blocks: [{ phase: 'Planting/Sowing', startMonth: 10, endMonth: 11 }, { phase: 'Growing', startMonth: 0, endMonth: 2 }, { phase: 'Harvesting', startMonth: 3, endMonth: 4 }] },
        { crop: 'Jute', blocks: [{ phase: 'Planting/Sowing', startMonth: 1, endMonth: 2 }, { phase: 'Growing', startMonth: 3, endMonth: 5 }, { phase: 'Harvesting', startMonth: 6, endMonth: 7 }] },
        { crop: 'Tea', blocks: [{ phase: 'Planting/Sowing', startMonth: 8, endMonth: 9 }, { phase: 'Growing', startMonth: 10, endMonth: 1 }, { phase: 'Harvesting', startMonth: 2, endMonth: 9 }] },
        { crop: 'Maize', blocks: [{ phase: 'Planting/Sowing', startMonth: 4, endMonth: 5 }, { phase: 'Growing', startMonth: 6, endMonth: 7 }, { phase: 'Harvesting', startMonth: 8, endMonth: 9 }] }
    ],
    'Central India': [
        { crop: 'Soybean', blocks: [{ phase: 'Planting/Sowing', startMonth: 4, endMonth: 5 }, { phase: 'Growing', startMonth: 6, endMonth: 7 }, { phase: 'Harvesting', startMonth: 8, endMonth: 9 }] },
        { crop: 'Wheat', blocks: [{ phase: 'Planting/Sowing', startMonth: 9, endMonth: 10 }, { phase: 'Growing', startMonth: 11, endMonth: 1 }, { phase: 'Harvesting', startMonth: 2, endMonth: 3 }] },
        { crop: 'Gram (Chana)', blocks: [{ phase: 'Planting/Sowing', startMonth: 8, endMonth: 9 }, { phase: 'Growing', startMonth: 10, endMonth: 0 }, { phase: 'Harvesting', startMonth: 1, endMonth: 2 }] },
        { crop: 'Cotton', blocks: [{ phase: 'Planting/Sowing', startMonth: 4, endMonth: 5 }, { phase: 'Growing', startMonth: 6, endMonth: 9 }, { phase: 'Harvesting', startMonth: 10, endMonth: 0 }] },
        { crop: 'Maize', blocks: [{ phase: 'Planting/Sowing', startMonth: 4, endMonth: 5 }, { phase: 'Growing', startMonth: 6, endMonth: 7 }, { phase: 'Harvesting', startMonth: 8, endMonth: 9 }] }
    ]
};

const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const mapStateToRegion = (stateStr: string) => {
    const s = stateStr.toLowerCase();
    if (s.includes('telangana') || s.includes('andhra') || s.includes('karnataka') || s.includes('kerala') || s.includes('tamil')) return 'South India';
    if (s.includes('punjab') || s.includes('haryana') || s.includes('himachal') || s.includes('uttarakhand') || s.includes('up') || s.includes('uttar') || s.includes('jammu') || s.includes('delhi')) return 'North India';
    if (s.includes('gujarat') || s.includes('rajasthan') || s.includes('maharashtra') || s.includes('goa')) return 'Western India';
    if (s.includes('bengal') || s.includes('bihar') || s.includes('odisha') || s.includes('jharkhand') || s.includes('assam') || s.includes('meghalaya') || s.includes('tripura') || s.includes('sikkim')) return 'Eastern India';
    if (s.includes('madhya') || s.includes('chhattisgarh') || s.includes('mp')) return 'Central India';
    return 'South India';
};

export const BuyerCropCalendar: React.FC<{ locationInfo?: LocationInfo | null, title?: string }> = ({ locationInfo, title = "Crop Availability & Harvest Calendar" }) => {
    const defaultRegion = locationInfo?.state ? mapStateToRegion(locationInfo.state) : 'South India';

    const [region, setRegion] = useState(defaultRegion);
    const [scheduleData, setScheduleData] = useState<CropScheduleData[]>(regionalCropDataMap[defaultRegion] || regionalCropDataMap['South India']);

    useEffect(() => {
        if (regionalCropDataMap[region]) {
            setScheduleData(regionalCropDataMap[region]);
        }
    }, [region]);

    const getPhaseColor = (phase: Phase) => {
        switch (phase) {
            case 'Planting/Sowing': return 'bg-[#d97706]/40'; // muted amber
            case 'Growing': return 'bg-[#65a30d]/40'; // muted sage/olive green
            case 'Harvesting': return 'bg-[#ea580c]'; // deep orange
            default: return 'bg-amber-200';
        }
    };

    return (
        <div className="px-4 mb-8">
            <h2 className="text-xl font-['Playfair_Display'] font-bold text-gray-900 flex items-center mb-4">
                {title}
            </h2>

            {/* Repeating radial gradient to somewhat simulate a textured/wood-grain like noise */}
            <div
                className="rounded-[12px] shadow-[0_4px_12px_rgba(245,158,11,0.08)] border border-amber-100 p-4 relative font-['Plus_Jakarta_Sans']"
                style={{
                    backgroundColor: '#fdfaf6',
                    backgroundImage: `url("data:image/svg+xml,%3Csvg width='100' height='100' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100' height='100' filter='url(%23noise)' opacity='0.04'/%3E%3C/svg%3E")`
                }}
            >
                <div className="absolute inset-0 bg-gradient-to-br from-[#fcfbf8]/80 to-[#fdfaf6]/90 rounded-[12px] z-0"></div>

                <div className="relative z-30">
                    {/* Region Selector */}
                    <div className="mb-4">
                        <select
                            value={region}
                            onChange={(e) => setRegion(e.target.value)}
                            className="w-full text-sm font-semibold border-amber-200 text-gray-700 bg-[#fdfaf6] rounded-lg shadow-sm focus:border-orange-500 focus:ring-orange-500 py-2 px-3 border appearance-none cursor-pointer"
                            style={{
                                backgroundImage: `url("data:image/svg+xml;charset=UTF-8,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23ea580c' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3e%3cpolyline points='6 9 12 15 18 9'%3e%3c/polyline%3e%3c/svg%3e")`,
                                backgroundRepeat: 'no-repeat',
                                backgroundPosition: 'right 0.5rem center',
                                backgroundSize: '1em'
                            }}
                        >
                            {locationInfo?.state && <option value={mapStateToRegion(locationInfo.state)}>{locationInfo.state} ({mapStateToRegion(locationInfo.state)})</option>}
                            <option value="South India">South India</option>
                            <option value="North India">North India</option>
                            <option value="Western India">Western India</option>
                            <option value="Central India">Central India</option>
                            <option value="Eastern India">Eastern India</option>
                        </select>
                    </div>

                    {/* Legend */}
                    <div className="flex justify-center items-center space-x-6 mb-6 mt-2 text-xs font-semibold text-gray-700">
                        <div className="flex items-center">
                            <div className="w-3 h-3 bg-[#d97706]/40 rounded-sm mr-2 border border-[#d97706]/20"></div>
                            Planting
                        </div>
                        <div className="flex items-center">
                            <div className="w-3 h-3 bg-[#65a30d]/40 rounded-sm mr-2 border border-[#65a30d]/20"></div>
                            Growing
                        </div>
                        <div className="flex items-center">
                            <div className="w-3 h-3 bg-[#ea580c] rounded-sm mr-2 shadow-sm"></div>
                            Harvesting
                        </div>
                    </div>

                    {/* Gantt Chart Grid */}
                    <div className="overflow-x-auto">
                        <div className="min-w-[600px] bg-white/50 rounded-lg p-2 border border-amber-100/50">
                            {/* Header Row */}
                            <div style={{ display: 'grid', gridTemplateColumns: '100px repeat(12, 1fr)', gap: '0px' }} className="border-b border-amber-200 pb-2 mb-2">
                                <div className="text-xs font-bold text-gray-800">Crop</div>
                                {months.map((m, i) => (
                                    <div key={i} className="text-[10px] font-bold text-gray-800 text-center">{m}</div>
                                ))}
                            </div>

                            {/* Schedule Rows */}
                            <div className="space-y-4 pt-2">
                                {scheduleData.map((schedule, idx) => (
                                    <div key={idx} style={{ display: 'grid', gridTemplateColumns: '100px repeat(12, 1fr)', gap: '0px' }} className="items-center h-6 relative group">
                                        <div className="text-[10px] font-bold text-gray-800 truncate pr-2 z-10 translate-y-0.5" title={schedule.crop}>
                                            {schedule.crop}
                                        </div>

                                        {/* Faint vertical grid lines for visual guidance */}
                                        {Array.from({ length: 12 }).map((_, i) => (
                                            <div key={`line-${i}`} style={{ gridColumn: i + 2 }} className="h-full border-l border-amber-100/30 absolute inset-y-0 w-full z-0 pointer-events-none" />
                                        ))}

                                        {/* Event bars */}
                                        {schedule.blocks.map((block, i) => {
                                            const startCol = block.startMonth + 1;
                                            let span = (block.endMonth - block.startMonth) + 1;
                                            if (span <= 0) {
                                                span = (12 - block.startMonth) + 1 + block.endMonth;
                                            }

                                            return (
                                                <div
                                                    key={i}
                                                    style={{ gridColumn: `${startCol} / span ${span}` }}
                                                    className={`h-4 w-full ${getPhaseColor(block.phase as Phase)} z-10 rounded-sm my-auto cursor-help transition-all hover:brightness-110 hover:shadow-md border border-white/20`}
                                                    title={`${schedule.crop} - ${block.phase} (${months[block.startMonth]} - ${months[block.endMonth]}) : Expect ${block.phase === 'Harvesting' ? 'high volume arrivals' : 'lower market volume'}`}
                                                />
                                            );
                                        })}
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};
