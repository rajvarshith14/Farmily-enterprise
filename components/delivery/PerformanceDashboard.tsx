import React from 'react';
import { PartnerPerformance } from '../../types';
import { ShieldCheckIcon, DocumentTextIcon } from '../Icons';

interface PerformanceDashboardProps {
  performance: PartnerPerformance;
}

export const PerformanceDashboard: React.FC<PerformanceDashboardProps> = ({ performance }) => {
  return (
    <div className="font-['Plus_Jakarta_Sans'] animate-fade-in pb-10">
        
        {/* Header Hero */}
        <div className="bg-gradient-to-r from-amber-500 to-orange-500 text-white rounded-3xl p-6 shadow-xl shadow-amber-500/20 mb-8 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/20 rounded-full blur-2xl"></div>
            
            <div className="flex justify-between items-start mb-6 relative z-10">
                <div>
                   <h2 className="font-['Playfair_Display'] text-2xl font-bold mb-1">Top {100 - performance.percentileRank}%</h2>
                   <p className="text-white/80 text-sm font-medium">Regional Ranking</p>
                </div>
                <div className="bg-white/20 backdrop-blur border border-white/30 rounded-2xl p-2 flex items-center justify-center">
                   <ShieldCheckIcon className="w-8 h-8" />
                </div>
            </div>

            <div className="flex items-end gap-3 relative z-10">
               <span className="text-5xl font-extrabold tracking-tighter">{performance.overallRating}</span>
               <div className="pb-1.5 flex gap-1 items-center">
                  {[1, 2, 3, 4, 5].map(star => (
                     <svg key={star} className={`w-4 h-4 ${star <= Math.round(performance.overallRating) ? 'text-white fill-current' : 'text-white/30 fill-current'}`} viewBox="0 0 24 24">
                        <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
                     </svg>
                  ))}
                  <span className="text-xs text-white/80 ml-1 font-bold">({performance.totalRatedDeliveries})</span>
               </div>
            </div>
        </div>

        {/* Micro-Metrics Grid */}
        <div className="mb-8">
            <h3 className="font-bold text-gray-900 mb-4 px-1">Quality Metrics</h3>
            <div className="grid grid-cols-2 gap-3">
                
                {/* On Time */}
                <div className="bg-white border border-gray-100 rounded-2xl p-4 shadow-sm">
                   <div className="flex justify-between items-center mb-2">
                      <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Punctuality</span>
                      <span className={`text-xs font-bold ${performance.onTimeDeliveryScore > 90 ? 'text-green-500' : 'text-orange-500'}`}>{performance.onTimeDeliveryScore}%</span>
                   </div>
                   <div className="w-full h-1.5 bg-gray-100 rounded-full overflow-hidden">
                      <div className={`h-full ${performance.onTimeDeliveryScore > 90 ? 'bg-green-500' : 'bg-orange-500'}`} style={{ width: `${performance.onTimeDeliveryScore}%` }}></div>
                   </div>
                </div>

                {/* Cargo */}
                <div className="bg-white border border-gray-100 rounded-2xl p-4 shadow-sm">
                   <div className="flex justify-between items-center mb-2">
                      <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Safe Cargo</span>
                      <span className={`text-xs font-bold ${performance.cargoConditionScore > 95 ? 'text-green-500' : 'text-orange-500'}`}>{performance.cargoConditionScore}%</span>
                   </div>
                   <div className="w-full h-1.5 bg-gray-100 rounded-full overflow-hidden">
                      <div className={`h-full ${performance.cargoConditionScore > 95 ? 'bg-green-500' : 'bg-orange-500'}`} style={{ width: `${performance.cargoConditionScore}%` }}></div>
                   </div>
                </div>

                {/* Cold Chain */}
                <div className="col-span-2 bg-gradient-to-r from-teal-50 to-blue-50 border border-teal-100 rounded-2xl p-4 shadow-sm flex items-center gap-4">
                   <div className="w-12 h-12 bg-teal-100 text-teal-600 rounded-full flex items-center justify-center flex-shrink-0 border bg-white">
                      ❄️
                   </div>
                   <div className="flex-1">
                       <div className="flex justify-between items-center mb-1">
                          <span className="text-[10px] font-bold text-teal-800 uppercase tracking-widest">Cold Chain Integrity</span>
                          <span className="text-sm font-extrabold text-teal-700">{performance.coldChainComplianceScore}%</span>
                       </div>
                       <p className="text-xs text-teal-600/80 font-medium">Perfect temperature maintenance</p>
                   </div>
                </div>

            </div>
        </div>

        {/* Badges / Accolades */}
        {performance.badges.length > 0 && (
           <div className="mb-8">
               <h3 className="font-bold text-gray-900 mb-4 px-1">Partner Accolades</h3>
               <div className="flex flex-wrap gap-2">
                   {performance.badges.map((badge, idx) => (
                       <div key={idx} className="bg-gray-900 border border-gray-800 text-amber-400 text-xs font-bold px-4 py-2 rounded-full shadow-md flex items-center gap-1.5">
                           <span className="text-sm">🏆</span> {badge}
                       </div>
                   ))}
               </div>
           </div>
        )}

        {/* Written Feedback Snippets */}
        <div>
           <div className="flex justify-between items-end mb-4 px-1">
               <h3 className="font-bold text-gray-900">Recent Network Feedback</h3>
               <DocumentTextIcon className="w-5 h-5 text-gray-400" />
           </div>
           
           <div className="space-y-3">
               {performance.recentComments.map((comment, idx) => (
                   <div key={idx} className="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm">
                       <div className="flex justify-between items-start mb-3">
                           <div>
                               <p className="font-bold text-gray-900 text-sm leading-tight">{comment.author}</p>
                               <span className="text-[10px] bg-gray-100 text-gray-500 px-2 py-0.5 rounded-md font-bold uppercase tracking-wider mt-1 inline-block">
                                  {comment.role}
                               </span>
                           </div>
                           <div className="flex text-amber-400">
                               {[1,2,3,4,5].map(s => (
                                   <svg key={s} className={`w-3 h-3 ${s <= comment.rating ? 'fill-current' : 'text-gray-200 fill-current'}`} viewBox="0 0 24 24">
                                      <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
                                   </svg>
                               ))}
                           </div>
                       </div>
                       <p className="text-gray-600 text-sm italic font-medium leading-relaxed">"{comment.comment}"</p>
                       <p className="text-[10px] font-bold text-gray-400 mt-3">{comment.date}</p>
                   </div>
               ))}
           </div>
        </div>

    </div>
  );
};
