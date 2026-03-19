import React from 'react';
import { DeliveryRequest } from '../../types';
import { LocationIcon, PhoneIcon, UpArrowIcon, CheckCircleIcon, ClockIcon } from '../Icons';

interface ActiveOrdersBoardProps {
  orders: DeliveryRequest[];
  currentTime: Date;
  onTriggerVerification: (orderId: string, type: 'pickup' | 'delivery') => void;
  onReportIncident: (orderId: string) => void;
}

export const ActiveOrdersBoard: React.FC<ActiveOrdersBoardProps> = ({ orders, currentTime, onTriggerVerification, onReportIncident }) => {
  
  const pending = orders.filter(o => o.status === 'pending' || o.status === 'accepted');
  const inTransit = orders.filter(o => o.status === 'in_transit');
  const completed = orders.filter(o => o.status === 'delivered');

  const getStatusColor = (status: DeliveryRequest['status']) => {
    switch(status) {
      case 'pending': 
      case 'accepted': return 'bg-amber-500';
      case 'in_transit': return 'bg-orange-600';
      case 'delivered': return 'bg-green-600';
      default: return 'bg-gray-400';
    }
  };

  const calculateTimeRemaining = (endTime: string) => {
    const end = new Date(endTime).getTime();
    const now = currentTime.getTime();
    const diffMins = Math.floor((end - now) / 60000);
    
    if (diffMins < 0) return <span className="text-red-500 font-bold">LATE ({Math.abs(diffMins)}m)</span>;
    if (diffMins < 60) return <span className="text-orange-500 font-bold">{diffMins}m remaining</span>;
    return <span>{Math.floor(diffMins / 60)}h {diffMins % 60}m</span>;
  };

  const OrderCard = ({ order, type }: { order: DeliveryRequest, type: 'pickup'|'transit'|'delivered' }) => (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden relative mb-4 flex flex-col">
       {/* Left Border Accent */}
       <div className={`absolute left-0 top-0 bottom-0 w-1.5 ${getStatusColor(order.status)}`}></div>
       
       <div className="p-4 pl-5">
          <div className="flex justify-between items-start mb-3">
             <div>
                <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">{order.orderId}</span>
                <h3 className="font-bold text-gray-900 leading-tight">{order.productName}</h3>
             </div>
             {order.isColdChain && (
                 <div className="bg-teal-50 border border-teal-100 text-teal-700 px-2 py-1 rounded-lg flex flex-col items-center">
                    <span className="text-[10px] uppercase font-bold tracking-widest leading-none mb-0.5">Cold</span>
                    <span className="text-xs font-extrabold">{order.temperatureRequirement?.min}-{order.temperatureRequirement?.max}°C</span>
                 </div>
             )}
          </div>

          <div className="flex items-center gap-4 text-xs text-gray-600 mb-4 bg-gray-50 p-2 rounded-lg">
              <div className="flex items-center gap-1.5">
                  <div className="bg-gray-200 text-gray-600 w-5 h-5 rounded flex items-center justify-center font-bold">W</div>
                  {order.cargoWeight} kg
              </div>
              <div className="h-4 w-px bg-gray-300"></div>
              <div className="flex items-center gap-1.5">
                  <div className="bg-gray-200 text-gray-600 w-5 h-5 rounded flex items-center justify-center font-bold">V</div>
                  {order.cargoVolume} m³
              </div>
          </div>

          <div className="space-y-4 mb-5">
             {/* Path Representation */}
             <div className="relative pl-6">
                 {/* Timeline Line */}
                 <div className="absolute left-[9px] top-2 bottom-3 w-0.5 bg-gray-200"></div>
                 
                 {/* Pickup */}
                 <div className="relative mb-4">
                     <div className={`absolute -left-6 top-1 w-3 h-3 rounded-full border-2 bg-white ${type === 'pickup' ? 'border-amber-500' : 'border-gray-300'}`}></div>
                     <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wide mb-0.5">Pickup Frm</p>
                     <p className="font-bold text-sm text-gray-800 leading-tight">{order.sellerName}</p>
                     <p className="text-xs text-gray-500">{order.sellerAddress}</p>
                 </div>

                 {/* Delivery */}
                 <div className="relative">
                     <div className={`absolute -left-6 top-1 w-3 h-3 rounded-full border-2 bg-white ${type === 'transit' ? 'border-orange-600' : 'border-gray-300'}`}></div>
                     <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wide mb-0.5">Deliver To</p>
                     <p className="font-bold text-sm text-gray-800 leading-tight">{order.buyerName}</p>
                     <p className="text-xs text-gray-500">{order.buyerAddress}</p>
                 </div>
             </div>
          </div>

          {/* Window & Earnings */}
          <div className="flex items-center justify-between border-t border-gray-100 pt-3 mb-2">
             <div className="flex items-center gap-1.5 text-xs text-gray-600">
                <ClockIcon className="w-4 h-4 text-gray-400" />
                {calculateTimeRemaining(order.promisedDeliveryWindow.end)}
             </div>
             <div className="text-right">
                <div className="text-lg font-extrabold text-gray-900 leading-none">₹{order.earningsBreakdown.totalEarnings}</div>
             </div>
          </div>
       </div>

       {/* Action Area based on status */}
       <div className="bg-gray-50 p-3 mt-auto flex gap-2">
           {type === 'pickup' && (
               <>
                 <button className="flex-1 bg-white border border-gray-200 text-gray-700 font-bold text-xs py-2.5 rounded-xl shadow-sm flex items-center justify-center gap-1.5">
                    <LocationIcon className="w-4 h-4" /> Nav
                 </button>
                 <button className="flex-1 bg-white border border-gray-200 text-gray-700 font-bold text-xs py-2.5 rounded-xl shadow-sm flex items-center justify-center gap-1.5">
                    <PhoneIcon className="w-4 h-4" /> Call
                 </button>
                 <button onClick={() => onTriggerVerification(order.id, 'pickup')} className="flex-[2] bg-amber-500 text-white font-bold text-xs py-2.5 rounded-xl shadow-md active:scale-95 transition-transform">
                    Confirm Pickup
                 </button>
               </>
           )}

           {type === 'transit' && (
               <>
                 <button className="flex-1 bg-white border border-gray-200 text-gray-700 font-bold text-xs py-2.5 rounded-xl shadow-sm flex items-center justify-center gap-1.5">
                    <LocationIcon className="w-4 h-4" /> Nav
                 </button>
                 <button className="flex-1 bg-white border border-gray-200 text-gray-700 font-bold text-xs py-2.5 rounded-xl shadow-sm flex items-center justify-center gap-1.5">
                    <PhoneIcon className="w-4 h-4" /> Call
                 </button>
                 <button onClick={() => onTriggerVerification(order.id, 'delivery')} className="flex-[2] bg-orange-600 text-white font-bold text-xs py-2.5 rounded-xl shadow-md flex items-center justify-center gap-1 active:scale-95 transition-transform">
                    Verify Drop <CheckCircleIcon className="w-4 h-4" />
                 </button>
               </>
           )}

           {type === 'delivered' && (
               <div className="w-full text-center text-green-600 font-bold text-sm py-1 flex justify-center items-center gap-2">
                   <CheckCircleIcon className="w-5 h-5" /> Completed Successfully
               </div>
           )}
       </div>
    </div>
  );

  return (
    <div className="scroll-mt-4">
       {/* Transit Section - Top Priority visually */}
       {inTransit.length > 0 && (
         <div className="mb-8">
            <h2 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3 flex items-center gap-2">
               <span className="w-2 h-2 rounded-full bg-orange-600"></span> In Transit
            </h2>
            {inTransit.map(order => <OrderCard key={order.id} order={order} type="transit" />)}
         </div>
       )}

       {/* Pickup Pending */}
       {(pending.length > 0 || inTransit.length === 0) && (
         <div className="mb-8">
            <h2 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3 flex items-center gap-2">
               <span className="w-2 h-2 rounded-full bg-amber-500"></span> Pickup Pending
            </h2>
            {pending.length === 0 ? (
                <div className="bg-gray-50 border border-dashed border-gray-200 rounded-xl p-6 text-center text-gray-400 text-sm">
                    No pending orders assigned.
                </div>
            ) : (
                pending.map(order => <OrderCard key={order.id} order={order} type="pickup" />)
            )}
         </div>
       )}

       {/* Completed Section (Collapsed visually) */}
       {completed.length > 0 && (
         <div className="mb-4">
            <h2 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3 flex items-center gap-2">
               <span className="w-2 h-2 rounded-full bg-green-500"></span> Delivered Today
            </h2>
            <div className="opacity-75">
               {completed.map(order => <OrderCard key={order.id} order={order} type="delivered" />)}
            </div>
         </div>
       )}
    </div>
  );
};
