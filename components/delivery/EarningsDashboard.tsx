import React from 'react';
import { PartnerEarnings } from '../../types';
import { BanknotesIcon, ChartBarIcon, UpArrowIcon, CheckCircleIcon } from '../Icons';

interface EarningsDashboardProps {
  earnings: PartnerEarnings;
}

export const EarningsDashboard: React.FC<EarningsDashboardProps> = ({ earnings }) => {

  const maxDaily = Math.max(...earnings.dailyHistory.map(d => d.amount));

  return (
    <div className="font-['Plus_Jakarta_Sans'] animate-fade-in pb-10">
        <div className="flex justify-between items-center mb-6">
           <h2 className="font-['Playfair_Display'] text-2xl font-bold text-gray-900">Earnings</h2>
           <div className="bg-amber-100 text-amber-800 text-xs font-bold px-3 py-1 rounded-full border border-amber-200 uppercase tracking-widest whitespace-nowrap">
             Next payout: {new Date(earnings.nextSettlementDate).toLocaleDateString('en-US', {weekday: 'short', month: 'short', day: 'numeric'})}
           </div>
        </div>

        {/* Global Stats */}
        <div className="grid grid-cols-2 gap-4 mb-8">
            <div className="bg-gradient-to-br from-gray-900 to-slate-800 text-white rounded-2xl p-5 shadow-lg relative overflow-hidden">
                <div className="absolute top-0 right-0 w-24 h-24 bg-white/5 rounded-full blur-xl"></div>
                <div className="text-gray-400 text-[10px] font-bold uppercase tracking-widest mb-2 flex items-center gap-1.5">
                    <BanknotesIcon className="w-4 h-4 text-amber-500" /> Today
                </div>
                <div className="text-3xl font-extrabold tracking-tight">
                    <span className="text-amber-500 mr-0.5">₹</span>{earnings.todayEarnings}
                </div>
            </div>
            <div className="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm relative overflow-hidden">
                <div className="text-gray-400 text-[10px] font-bold uppercase tracking-widest mb-2 flex items-center gap-1.5">
                    <ChartBarIcon className="w-4 h-4 text-gray-400" /> This Week
                </div>
                <div className="text-3xl font-extrabold tracking-tight text-gray-900">
                    <span className="text-gray-400 font-medium text-2xl mr-0.5">₹</span>{earnings.weekEarnings}
                </div>
                <div className="text-xs text-green-600 font-bold mt-1 flex items-center gap-0.5">
                   <UpArrowIcon className="w-3 h-3" /> 12% vs last week
                </div>
            </div>
        </div>

        {/* Mini Chart */}
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 mb-8">
            <div className="flex justify-between items-end mb-6">
               <h3 className="font-bold text-gray-900">Weekly Breakdown</h3>
               <span className="text-xs font-bold text-gray-400">Mar 2 - 8</span>
            </div>
            
            <div className="flex items-end justify-between h-32 gap-2 mt-4">
                {earnings.dailyHistory.map((day, idx) => {
                    const heightPercent = (day.amount / maxDaily) * 100;
                    const isToday = idx === earnings.dailyHistory.length - 1;
                    return (
                        <div key={day.date} className="flex flex-col items-center flex-1 group">
                           <div className="w-full relative flex items-end justify-center h-full pb-2">
                               <div 
                                  className={`w-full max-w-[32px] rounded-t-lg transition-all ${isToday ? 'bg-amber-500' : 'bg-gray-200 group-hover:bg-gray-300'}`}
                                  style={{ height: `${Math.max(10, heightPercent)}%` }}
                               ></div>
                               {/* Tooltip hint invisible till hover (mock mostly for desktop but structural) */}
                               <div className="absolute bottom-full mb-1 opacity-0 group-hover:opacity-100 text-[10px] font-bold text-gray-600 transition-opacity whitespace-nowrap">
                                  ₹{day.amount}
                               </div>
                           </div>
                           <span className={`text-[10px] uppercase font-bold tracking-wider ${isToday ? 'text-amber-600' : 'text-gray-400'}`}>
                              {day.date}
                           </span>
                        </div>
                    );
                })}
            </div>
        </div>

        {/* Pending Settlement */}
        <div className="bg-amber-50 border border-amber-100 rounded-2xl p-5 flex justify-between items-center mb-8">
            <div>
               <p className="text-[10px] font-bold text-amber-800/60 uppercase tracking-widest mb-1">Transfer Processing</p>
               <p className="font-bold text-gray-900 text-lg">₹{earnings.pendingSettlement}</p>
            </div>
            <div className="bg-amber-200/50 text-amber-800 px-3 py-1.5 rounded-xl text-xs font-bold border border-amber-300">
               In Transit to Bank
            </div>
        </div>

        {/* History Ledger List */}
        <div>
           <h3 className="font-bold text-gray-900 mb-4 px-1">Settlement History</h3>
           <div className="space-y-3">
               {earnings.settlementHistory.map((s, idx) => (
                   <div key={idx} className="bg-gray-50 border border-gray-100 rounded-xl p-4 flex justify-between items-center">
                      <div className="flex items-center gap-3">
                          <div className={`w-10 h-10 rounded-full flex items-center justify-center bg-green-100 text-green-600`}>
                             <CheckCircleIcon className="w-5 h-5" />
                          </div>
                          <div>
                             <p className="font-bold text-gray-900 text-sm">₹{s.amount}</p>
                             <p className="text-xs text-gray-500">{new Date(s.date).toLocaleDateString('en-US', {month: 'long', day: 'numeric', year: 'numeric'})}</p>
                          </div>
                      </div>
                      <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">
                         {s.status}
                      </span>
                   </div>
               ))}
           </div>
        </div>
    </div>
  );
};
