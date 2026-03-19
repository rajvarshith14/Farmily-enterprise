import React from 'react';
import { ShieldCheckIcon, ChartLineIcon, DropletIcon } from './Icons';

export const FarmerProgress: React.FC<{ user: any }> = ({ user }) => {
  const level = 4;
  const xp = 2450;
  const nextLevelXp = 3000;
  const progressPercent = (xp / nextLevelXp) * 100;

  return (
    <div className="px-4 mb-6 mt-2">
      <div className="bg-gradient-to-br from-blue-50 to-white p-6 rounded-[2rem] border border-blue-100 shadow-sm relative overflow-hidden">
        <div className="absolute -right-10 -top-10 w-32 h-32 bg-blue-200 rounded-full opacity-40 blur-3xl"></div>
        <div className="absolute -left-10 -bottom-10 w-32 h-32 bg-green-200 rounded-full opacity-40 blur-3xl"></div>
        
        <div className="flex justify-between items-end mb-5 relative z-10">
          <div>
            <p className="text-[10px] font-black text-blue-600 uppercase tracking-[0.2em] mb-1">Your Progress</p>
            <h3 className="text-3xl font-black text-gray-800 tracking-tight">Level {level} <span className="text-xl font-bold text-gray-400">Master</span></h3>
          </div>
          <div className="bg-gradient-to-br from-blue-500 to-blue-700 text-white p-3 rounded-2xl shadow-lg shadow-blue-200 transform rotate-3">
            <ShieldCheckIcon className="w-8 h-8" />
          </div>
        </div>

        <div className="relative z-10 mb-6">
          <div className="flex justify-between text-xs font-bold text-gray-500 mb-2">
            <span>{xp} XP</span>
            <span>{nextLevelXp} XP to Level {level + 1}</span>
          </div>
          <div className="w-full bg-blue-100/50 rounded-full h-4 overflow-hidden border border-blue-100 p-0.5">
            <div 
              className="bg-gradient-to-r from-green-400 via-blue-400 to-blue-600 h-full rounded-full transition-all duration-1000 ease-out relative overflow-hidden" 
              style={{ width: `${progressPercent}%` }}
            >
                <div className="absolute inset-0 bg-white/20 w-full h-full" style={{ backgroundImage: 'linear-gradient(45deg, rgba(255,255,255,0.15) 25%, transparent 25%, transparent 50%, rgba(255,255,255,0.15) 50%, rgba(255,255,255,0.15) 75%, transparent 75%, transparent)', backgroundSize: '1rem 1rem' }}></div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 relative z-10">
           <div className="bg-white/80 backdrop-blur-sm p-4 rounded-2xl border border-white shadow-sm flex items-center">
              <div className="bg-green-100 p-2.5 rounded-xl mr-3">
                <ChartLineIcon className="w-5 h-5 text-green-600" />
              </div>
              <div>
                <p className="text-[10px] font-black text-gray-400 uppercase tracking-wider">Extra Profit</p>
                <p className="text-base font-black text-gray-800">₹4,250</p>
              </div>
           </div>
           <div className="bg-white/80 backdrop-blur-sm p-4 rounded-2xl border border-white shadow-sm flex items-center">
              <div className="bg-blue-100 p-2.5 rounded-xl mr-3">
                <DropletIcon className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <p className="text-[10px] font-black text-gray-400 uppercase tracking-wider">Water Saved</p>
                <p className="text-base font-black text-gray-800">1,200 L</p>
              </div>
           </div>
        </div>
      </div>
    </div>
  );
};
