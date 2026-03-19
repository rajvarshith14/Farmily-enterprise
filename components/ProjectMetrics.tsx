import React from 'react';
import { UsersIcon, ChartLineIcon, TractorIcon } from './Icons';

export const ProjectMetrics: React.FC = () => {
  return (
    <div className="px-4 mb-12">
      <h2 className="text-sm font-black text-slate-400 uppercase tracking-[0.2em] mb-4 flex items-center">
        <ChartLineIcon className="w-4 h-4 text-emerald-600 mr-2" />
        Farmily Impact
      </h2>
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-gradient-to-br from-emerald-50 to-emerald-100 p-6 rounded-[2rem] border border-emerald-200 shadow-sm flex flex-col items-center justify-center text-center relative overflow-hidden">
          <div className="absolute -right-4 -top-4 w-16 h-16 bg-emerald-200 rounded-full opacity-50 blur-xl"></div>
          <UsersIcon className="w-10 h-10 text-emerald-600 mb-3 relative z-10" />
          <h3 className="text-4xl font-black text-emerald-900 tracking-tighter relative z-10">1.2M+</h3>
          <p className="text-[10px] font-black text-emerald-700 uppercase tracking-widest mt-2 relative z-10">Farmers Empowered</p>
        </div>
        <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-6 rounded-[2rem] border border-blue-200 shadow-sm flex flex-col items-center justify-center text-center relative overflow-hidden">
          <div className="absolute -left-4 -bottom-4 w-16 h-16 bg-blue-200 rounded-full opacity-50 blur-xl"></div>
          <ChartLineIcon className="w-10 h-10 text-blue-600 mb-3 relative z-10" />
          <h3 className="text-4xl font-black text-blue-900 tracking-tighter relative z-10">₹450Cr</h3>
          <p className="text-[10px] font-black text-blue-700 uppercase tracking-widest mt-2 relative z-10">Extra Value Created</p>
        </div>
        <div className="bg-gradient-to-br from-orange-50 to-orange-100 p-6 rounded-[2rem] border border-orange-200 shadow-sm flex flex-col items-center justify-center text-center col-span-2 relative overflow-hidden">
          <div className="absolute right-10 -top-10 w-32 h-32 bg-orange-200 rounded-full opacity-50 blur-3xl"></div>
          <TractorIcon className="w-10 h-10 text-orange-600 mb-3 relative z-10" />
          <h3 className="text-4xl font-black text-orange-900 tracking-tighter relative z-10">500,000+</h3>
          <p className="text-[10px] font-black text-orange-700 uppercase tracking-widest mt-2 relative z-10">Acres Monitored by AI</p>
        </div>
      </div>
    </div>
  );
};
