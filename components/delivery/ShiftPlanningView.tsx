import React, { useState } from 'react';
import { DeliveryPartnerProfile } from '../../types';
import { LocationIcon, ChartBarIcon, MapPinIcon } from '../Icons';

export const HeatMapBackground = () => (
    <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none opacity-20 bg-[url('https://www.transparenttextures.com/patterns/black-scales.png')]">
        {/* Simulated Heat Spots */}
        <div className="absolute top-[20%] left-[30%] w-64 h-64 bg-amber-500 rounded-full mix-blend-multiply blur-3xl opacity-40"></div>
        <div className="absolute top-[60%] right-[10%] w-48 h-48 bg-orange-600 rounded-full mix-blend-multiply blur-3xl opacity-50"></div>
        <div className="absolute top-[40%] left-[10%] w-32 h-32 bg-red-600 rounded-full mix-blend-multiply blur-3xl opacity-30"></div>
    </div>
);

interface ShiftPlanningViewProps {
  profile: DeliveryPartnerProfile;
  onGoOnline: () => void;
}

export const ShiftPlanningView: React.FC<ShiftPlanningViewProps> = ({ profile, onGoOnline }) => {
  const [capacitySelected, setCapacitySelected] = useState(profile.vehicleCapacityKg);

  return (
    <div className="relative h-[calc(100vh-76px)] bg-slate-900 text-white font-['Plus_Jakarta_Sans'] flex flex-col pt-8">
        
        <HeatMapBackground />

        <div className="relative z-10 p-6 flex-1 flex flex-col">
            <h2 className="font-['Playfair_Display'] text-3xl font-bold mb-2">Shift Planning</h2>
            <p className="text-gray-400 text-sm mb-6">Review regional cargo volumes before bringing your vehicle online.</p>

            {/* Demand Insight Cards */}
            <div className="grid grid-cols-2 gap-4 mb-8">
                <div className="bg-white/5 border border-white/10 rounded-2xl p-4 backdrop-blur">
                    <div className="text-amber-500 mb-2"><ChartBarIcon className="w-6 h-6" /></div>
                    <div className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">High Demand Zone</div>
                    <div className="font-bold text-sm">Nagpur APMC</div>
                    <div className="text-xs text-amber-500 font-bold mt-1">+15% Surge</div>
                </div>
                <div className="bg-white/5 border border-white/10 rounded-2xl p-4 backdrop-blur">
                    <div className="text-emerald-400 mb-2"><MapPinIcon className="w-6 h-6" /></div>
                    <div className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Cold Chain Request</div>
                    <div className="font-bold text-sm">2.4 Tons Pending</div>
                    <div className="text-xs text-emerald-400 font-bold mt-1">{profile.vehicleType === 'refrigerated_van' ? 'Perfect Match' : 'Mismatched'}</div>
                </div>
            </div>

            {/* Config Box */}
            <div className="bg-gradient-to-br from-slate-800 to-gray-900 border border-slate-700/50 rounded-3xl p-6 mt-auto mb-8 shadow-2xl relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/10 rounded-full blur-2xl"></div>
                
                <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
                   Vehicle Operating Capacity
                </h3>
                
                <div className="flex items-center gap-4 mb-6">
                    <button 
                       onClick={() => setCapacitySelected(Math.max(100, capacitySelected - 100))}
                       className="w-12 h-12 rounded-full border border-gray-600 flex items-center justify-center font-bold text-xl hover:bg-white/10"
                    >-</button>
                    <div className="flex-1 text-center font-extrabold text-3xl tracking-tight text-amber-500">
                        {capacitySelected} <span className="text-sm text-gray-400">KG</span>
                    </div>
                    <button 
                       onClick={() => setCapacitySelected(capacitySelected + 100)}
                       className="w-12 h-12 rounded-full border border-gray-600 flex items-center justify-center font-bold text-xl hover:bg-white/10"
                    >+</button>
                </div>

                <div className="text-xs text-gray-500 text-center mb-6">
                    Declare how much empty capacity you currently have to be matched accurately. Max registered is {profile.vehicleCapacityKg}kg.
                </div>

                <button 
                  onClick={onGoOnline}
                  className="w-full bg-amber-500 hover:bg-amber-400 text-gray-900 font-bold py-4 rounded-2xl text-lg shadow-[0_0_20px_rgba(245,158,11,0.3)] transition-all active:scale-95 flex items-center justify-center gap-2 relative overflow-hidden group"
                >
                   <span className="relative z-10 flex items-center gap-2">
                       Go Online <LocationIcon className="w-5 h-5" />
                   </span>
                   {/* Shine effect */}
                   <div className="absolute top-0 -inset-full h-full w-1/2 z-5 block transform -skew-x-12 bg-gradient-to-r from-transparent to-white opacity-20 group-hover:animate-shine"></div>
                </button>
            </div>
            
            <p className="text-center text-[10px] text-gray-600 uppercase tracking-widest font-bold pb-4">
                Farmily Logistics Command
            </p>
        </div>
    </div>
  );
};
