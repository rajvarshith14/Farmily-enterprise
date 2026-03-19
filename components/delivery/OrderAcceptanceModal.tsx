import React, { useState, useEffect } from 'react';
import { DeliveryRequest } from '../../types';
import { LocationIcon, CloseIcon, MapPinIcon, CheckCircleIcon, UpArrowIcon } from '../Icons';

interface OrderAcceptanceModalProps {
  order: DeliveryRequest;
  onAccept: () => void;
  onDecline: (reason: string) => void;
}

export const OrderAcceptanceModal: React.FC<OrderAcceptanceModalProps> = ({ order, onAccept, onDecline }) => {
  const [timeLeft, setTimeLeft] = useState(60); // 60-second window
  const [showDeclineReasons, setShowDeclineReasons] = useState(false);

  useEffect(() => {
    if (timeLeft <= 0) {
      onDecline('time_expired');
      return;
    }
    const timer = setInterval(() => setTimeLeft(prev => prev - 1), 1000);
    return () => clearInterval(timer);
  }, [timeLeft, onDecline]);

  const declineReasons = [
    'Vehicle at capacity',
    'Location too far',
    'Vehicle type mismatch',
    'Off shift soon',
    'Other'
  ];

  return (
    <div className="fixed inset-0 bg-gray-900/80 z-50 flex items-center justify-center p-4 backdrop-blur-sm animate-fade-in font-['Plus_Jakarta_Sans']">
      
      {/* Pulse effect rings */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
         <div className="w-full h-96 max-w-sm rounded-[3rem] border-4 border-amber-500/20 animate-ping absolute"></div>
      </div>

      <div className="bg-white rounded-[2rem] w-full max-w-sm overflow-hidden shadow-2xl relative z-10 animate-slide-up">
         
         {/* Live Progress Bar Header */}
         <div className="bg-gray-100 h-1.5 w-full">
            <div 
              className={`h-full transition-all duration-1000 linear ${timeLeft < 15 ? 'bg-red-500' : 'bg-amber-500'}`}
              style={{ width: `${(timeLeft / 60) * 100}%` }}
            ></div>
         </div>

         <div className="p-6">
            <div className="flex justify-between items-center mb-6">
               <h2 className="font-bold text-gray-900 text-lg flex items-center gap-2">
                 <span className="w-2.5 h-2.5 rounded-full bg-amber-500 animate-pulse"></span>
                 New Assignment
               </h2>
               <span className={`font-mono font-bold text-lg ${timeLeft < 15 ? 'text-red-500' : 'text-amber-500'}`}>00:{timeLeft.toString().padStart(2, '0')}</span>
            </div>

            {/* Simulated Map Header */}
            <div className="bg-slate-100 rounded-2xl h-32 mb-5 relative overflow-hidden flex items-center justify-center border border-gray-200">
               <div className="absolute inset-0 opacity-20 bg-[url('https://www.transparenttextures.com/patterns/cartographer.png')]"></div>
               
               {/* Route mock visual */}
               <div className="flex items-center w-3/4 z-10 relative">
                  <div className="w-4 h-4 bg-white border-4 border-amber-500 rounded-full shadow-md z-10"></div>
                  <div className="flex-1 h-1 bg-gray-400 border-t-2 border-dashed border-gray-400"></div>
                  <div className="w-4 h-4 bg-white border-4 border-emerald-500 rounded-full shadow-md z-10 relative">
                     <MapPinIcon className="w-6 h-6 text-emerald-500 absolute -top-6 -left-1 drop-shadow" />
                  </div>
               </div>
               
               <div className="absolute bottom-2 left-2 bg-white/90 backdrop-blur px-2 py-1 rounded-lg shadow-sm text-[10px] font-bold text-gray-700 flex items-center gap-1">
                 <LocationIcon className="w-3 h-3 text-amber-500" /> {order.distanceKm} km transit
               </div>
            </div>

            {/* Core Details */}
            <div className="mb-5">
              <h3 className="font-bold text-xl text-gray-900 leading-tight mb-3">{order.productName}</h3>
              
              <div className="bg-amber-50 border border-amber-100 rounded-2xl p-4 mb-4">
                 <div className="flex justify-between items-center mb-1 text-sm">
                    <span className="text-gray-600 font-medium">Estimated Net</span>
                    <span className="font-bold text-amber-600 line-through opacity-50 mr-2 text-xs">₹{order.earningsBreakdown.totalEarnings - order.earningsBreakdown.surgePremium}</span>
                 </div>
                 <div className="flex justify-between items-center">
                    <span className="text-xl font-extrabold text-gray-900">₹{order.earningsBreakdown.totalEarnings}</span>
                    <span className="bg-amber-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider shadow-sm flex items-center gap-1">
                       <UpArrowIcon className="w-3 h-3" /> Surge Applied
                    </span>
                 </div>
              </div>

              <div className="grid grid-cols-2 gap-3 mb-4">
                 <div className="bg-gray-50 rounded-xl p-3 border border-gray-100">
                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wide mb-1">Total Weight</p>
                    <p className="font-bold text-gray-800 text-sm">{order.cargoWeight} kg</p>
                 </div>
                 <div className="bg-gray-50 rounded-xl p-3 border border-gray-100">
                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wide mb-1">Cold Chain</p>
                    <p className="font-bold text-gray-800 text-sm">
                       {order.isColdChain ? `${order.temperatureRequirement?.min}° to ${order.temperatureRequirement?.max}° C` : 'Standard'}
                    </p>
                 </div>
              </div>

              {order.specialInstructions && (
                 <p className="text-xs text-rose-700 bg-rose-50 p-3 rounded-xl border border-rose-100 font-medium leading-relaxed italic">
                    "{order.specialInstructions}"
                 </p>
              )}
            </div>

            {/* Action Buttons */}
            {!showDeclineReasons ? (
                <div className="grid grid-cols-2 gap-3">
                   <button 
                     onClick={() => setShowDeclineReasons(true)}
                     className="bg-gray-100 text-gray-600 font-bold py-4 rounded-2xl hover:bg-gray-200 transition-colors"
                   >
                     Decline
                   </button>
                   <button 
                     onClick={onAccept}
                     className="bg-gray-900 text-white font-bold py-4 rounded-2xl shadow-xl shadow-gray-900/20 active:scale-95 transition-transform flex justify-center items-center gap-2"
                   >
                     Accept Route <CheckCircleIcon className="w-5 h-5 text-emerald-400 text-opacity-80" />
                   </button>
                </div>
            ) : (
                <div className="animate-fade-in">
                   <p className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-3 text-center">Select reason to decline</p>
                   <div className="space-y-2">
                     {declineReasons.map(r => (
                        <button key={r} onClick={() => onDecline(r)} className="w-full text-left bg-gray-50 hover:bg-red-50 text-gray-700 hover:text-red-700 font-medium p-3 rounded-xl text-sm transition-colors border border-transparent hover:border-red-100">
                           {r}
                        </button>
                     ))}
                   </div>
                   <button onClick={() => setShowDeclineReasons(false)} className="w-full mt-3 text-sm text-gray-400 font-bold p-2">Cancel</button>
                </div>
            )}
         </div>
      </div>
    </div>
  );
};
