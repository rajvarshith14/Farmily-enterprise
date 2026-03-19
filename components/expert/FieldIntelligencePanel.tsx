import React from 'react';
import { IndiaMap3D } from '../IndiaMap3D';

const MapPinIcon = ({ className = "w-4 h-4" }) => (
  <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
  </svg>
);

const ShieldExclamationIcon = () => (
    <svg className="w-5 h-5 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
    </svg>
);

const CloudRainIcon = () => (
    <svg className="w-5 h-5 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
    </svg>
);

export const FieldIntelligencePanel: React.FC = () => {
    // Mock regional data
    const activeRegions = [
        { name: 'Jangaon District', cases: 14, alertLevel: 'High', coords: { top: '40%', left: '30%' } },
        { name: 'Khammam District', cases: 6, alertLevel: 'Moderate', coords: { top: '65%', left: '80%' } },
        { name: 'Warangal District', cases: 2, alertLevel: 'Stable', coords: { top: '25%', left: '60%' } }
    ];

    const outbreakTracker = [
        { disease: 'Early Blight', crop: 'Tomato', reports: 24, trend: 'Rising', region: 'Jangaon' },
        { disease: 'Pink Bollworm', crop: 'Cotton', reports: 18, trend: 'Stable', region: 'Khammam' },
        { disease: 'Leaf Rust', crop: 'Wheat', reports: 5, trend: 'Falling', region: 'Warangal' }
    ];

    const riskMatrix = [
        { factor: 'High Humidity (>85%)', cropsAtRisk: ['Tomato', 'Chilli'], disease: 'Fungal Blights', probability: '85%' },
        { factor: 'Unseasonal Rain', cropsAtRisk: ['Cotton', 'Paddy'], disease: 'Boll Rot, Neck Blast', probability: '60%' },
        { factor: 'Extended Dry Spell', cropsAtRisk: ['Maize', 'Groundnut'], disease: 'Fall Armyworm, Stress', probability: '40%' }
    ];

    return (
        <div className="p-6 h-full font-['Plus_Jakarta_Sans'] flex flex-col gap-6">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center">
                <div>
                    <h2 className="text-2xl font-bold font-['Playfair_Display'] text-[#113a20]">Field Intelligence</h2>
                    <p className="text-gray-500 text-sm mt-1">Real-time environmental monitoring across your specialization districts.</p>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 flex-1 h-full min-h-0">
                {/* Left: Regional Crop Health Map */}
                <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-gray-200 p-5 flex flex-col">
                    <div className="flex justify-between items-center mb-4">
                        <h3 className="font-bold text-[#113a20] font-['Playfair_Display'] text-lg">Regional Heatmap</h3>
                        <div className="flex space-x-3 text-xs font-bold text-gray-500">
                            <span className="flex items-center"><span className="w-2 h-2 rounded-full bg-red-500 mr-1"></span> High Alert</span>
                            <span className="flex items-center"><span className="w-2 h-2 rounded-full bg-amber-500 mr-1"></span> Moderate</span>
                            <span className="flex items-center"><span className="w-2 h-2 rounded-full bg-teal-500 mr-1"></span> Stable</span>
                        </div>
                    </div>
                    
                    {/* Map Container */}
                    <div className="flex-1 bg-[#eaf0ec] rounded-lg border border-[#c3d9cc] relative overflow-hidden">
                        <div className="absolute inset-0">
                            <IndiaMap3D onStateClick={(state) => console.log('Expert mapped:', state)} />
                        </div>
                        
                        {/* Map Insight Overlay */}
                        <div className="absolute top-4 left-4 pointer-events-none">
                            <div className="bg-white/90 backdrop-blur-sm px-3 py-2 rounded-lg shadow-sm border border-gray-200">
                                <p className="text-xs font-bold text-[#113a20] uppercase tracking-wider mb-1">Active Clusters</p>
                                {activeRegions.map((region, idx) => (
                                    <div key={idx} className="flex items-center gap-2 mb-1 last:mb-0">
                                        <div className={`w-2 h-2 rounded-full ${region.alertLevel === 'High' ? 'bg-red-500' : region.alertLevel === 'Moderate' ? 'bg-amber-500' : 'bg-teal-500'}`}></div>
                                        <span className="text-[10px] text-gray-700 font-bold w-24 truncate">{region.name}</span>
                                        <span className="text-[10px] text-gray-400">{region.cases}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Right Column: Trackers */}
                <div className="flex flex-col gap-6">
                    {/* Live Outbreak Tracker */}
                    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5 flex-1">
                        <h3 className="font-bold text-[#113a20] font-['Playfair_Display'] text-lg mb-1">Live Outbreak Tracker</h3>
                        <p className="text-xs text-gray-500 mb-4">Aggregated from farmer reports & govt data.</p>
                        <div className="space-y-3">
                            {outbreakTracker.map((outbreak, idx) => (
                                <div key={idx} className="bg-gray-50 rounded-lg p-3 border border-gray-100">
                                    <div className="flex justify-between items-start mb-1">
                                        <h4 className="font-bold text-sm text-gray-900 flex items-center gap-1">
                                            {outbreak.trend === 'Rising' && <ShieldExclamationIcon />}
                                            {outbreak.disease}
                                        </h4>
                                        <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${outbreak.trend === 'Rising' ? 'bg-red-100 text-red-700' : outbreak.trend === 'Stable' ? 'bg-amber-100 text-amber-700' : 'bg-teal-100 text-teal-700'}`}>
                                            {outbreak.trend.toUpperCase()}
                                        </span>
                                    </div>
                                    <p className="text-xs text-gray-500 mb-1"><span className="font-bold text-[#1f5c36]">{outbreak.crop}</span> in {outbreak.region}</p>
                                    <p className="text-[10px] text-gray-400 font-bold">{outbreak.reports} reports in last 48 hrs</p>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Weather Risk Matrix */}
                    <div className="bg-[#113a20] text-white rounded-xl shadow-sm border border-[#0d2a17] p-5">
                        <div className="flex items-center justify-between mb-2">
                            <h3 className="font-bold font-['Playfair_Display'] text-lg">Weather Risk Matrix</h3>
                            <CloudRainIcon />
                        </div>
                        <p className="text-xs text-teal-100/70 mb-4 border-b border-teal-800 pb-3">Forecast cross-referenced with epidemiological triggers.</p>
                        <div className="space-y-4">
                            {riskMatrix.map((risk, idx) => (
                                <div key={idx} className="border-l-2 border-teal-500 pl-3">
                                    <p className="text-sm font-bold text-white mb-0.5">{risk.factor}</p>
                                    <p className="text-xs text-teal-200 mb-1">{risk.disease} risk for {risk.cropsAtRisk.join(', ')}</p>
                                    <div className="flex items-center gap-2">
                                        <div className="flex-1 h-1.5 bg-[#0d2a17] rounded-full overflow-hidden">
                                            <div className={`h-full ${parseInt(risk.probability) > 70 ? 'bg-red-400' : 'bg-amber-400'}`} style={{ width: risk.probability }}></div>
                                        </div>
                                        <span className="text-[10px] font-bold flex-shrink-0">{risk.probability} PROB</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};
