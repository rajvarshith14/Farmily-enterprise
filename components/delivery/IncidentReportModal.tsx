import React, { useState } from 'react';
import { CloseIcon, CameraIcon, ExclamationTriangleIcon, CheckCircleIcon } from '../Icons';

interface IncidentReportModalProps {
  orderId: string;
  partnerId: string;
  onClose: () => void;
  onSubmit: (payload: any) => void;
}

export const IncidentReportModal: React.FC<IncidentReportModalProps> = ({ orderId, partnerId, onClose, onSubmit }) => {
  const [type, setType] = useState<string>('');
  const [description, setDescription] = useState('');
  const [hasPhoto, setHasPhoto] = useState(false);

  const incidentTypes = [
    { id: 'vehicle_breakdown', label: 'Vehicle Breakdown' },
    { id: 'road_blocked', label: 'Road Blocked / Impassable' },
    { id: 'address_incorrect', label: 'Address Incorrect' },
    { id: 'buyer_unavailable', label: 'Buyer Unavailable at Drop' },
    { id: 'cargo_damaged', label: 'Cargo Damaged in Transit' },
    { id: 'equipment_malfunction', label: 'Cold Chain Failure' },
    { id: 'safety_hazard', label: 'Safety / Security Hazard' }
  ];

  return (
    <div className="fixed inset-0 bg-gray-900/90 z-50 flex flex-col font-['Plus_Jakarta_Sans'] animate-fade-in p-4 justify-center items-center">
        
        <div className="bg-white rounded-[2rem] w-full max-w-md overflow-hidden shadow-2xl relative">
            {/* Header */}
            <div className="bg-red-600 border-b border-red-700 p-5 flex justify-between items-center text-white">
                <div>
                   <h2 className="font-bold text-lg font-['Playfair_Display'] flex items-center gap-2">
                      <ExclamationTriangleIcon className="w-5 h-5" />
                      Report Critical Incident
                   </h2>
                   <p className="text-red-200 text-xs">For active order: {orderId}</p>
                </div>
                <button onClick={onClose} className="p-2 -mr-2 text-red-200 hover:text-white transition-colors bg-red-700/50 rounded-full">
                   <CloseIcon className="w-5 h-5" />
                </button>
            </div>

            <div className="p-6">
               <p className="text-sm text-gray-600 mb-6 font-medium">
                  Select the category that best describes the issue. This report will be logged immediately against your route history.
               </p>

               {/* Type Selection */}
               <div className="mb-6 h-[200px] overflow-y-auto pr-2 custom-scrollbar">
                   <div className="space-y-2">
                       {incidentTypes.map(t => (
                           <button 
                             key={t.id}
                             onClick={() => setType(t.id)}
                             className={`w-full text-left font-medium p-3 rounded-xl text-sm transition-all border ${type === t.id ? 'bg-red-50 border-red-500 text-red-700 shadow-sm' : 'bg-gray-50 border-gray-200 text-gray-700 hover:border-red-200'}`}
                           >
                              <div className="flex justify-between items-center">
                                 {t.label}
                                 {type === t.id && <div className="w-2 h-2 rounded-full bg-red-500"></div>}
                              </div>
                           </button>
                       ))}
                   </div>
               </div>

               {/* Description */}
               <div className="mb-6">
                   <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Description / Context</label>
                   <textarea 
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="Be specific. This is auditable..."
                      className="w-full bg-gray-50 border border-gray-200 rounded-xl p-3 text-sm focus:border-red-500 focus:ring focus:ring-red-500/10 outline-none resize-none h-24"
                   ></textarea>
               </div>

               {/* Evidence Capture Container */}
               <div className="mb-8">
                   <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Visual Evidence (Required)</label>
                   <button 
                     onClick={() => setHasPhoto(true)}
                     className={`w-full border-2 border-dashed rounded-xl p-4 flex flex-col items-center justify-center transition-all ${hasPhoto ? 'border-green-500 bg-green-50' : 'border-gray-300 bg-gray-50 hover:border-red-300'}`}
                   >
                     {hasPhoto ? (
                        <>
                           <CheckCircleIcon className="w-8 h-8 text-green-500 mb-2" />
                           <span className="text-xs font-bold text-green-700">Evidence Captured & Geolocated</span>
                        </>
                     ) : (
                        <>
                           <CameraIcon className="w-8 h-8 text-gray-400 mb-2" />
                           <span className="text-xs font-bold text-gray-500">Tap to capture live image</span>
                        </>
                     )}
                   </button>
               </div>

               {/* Submit Array */}
               <button 
                  onClick={() => onSubmit({ orderId, partnerId, type, description, timestamp: new Date().toISOString() })}
                  disabled={!type || !hasPhoto || description.length < 5}
                  className={`w-full py-4 rounded-xl font-bold text-lg transition-all flex items-center justify-center gap-2 ${type && hasPhoto && description.length >= 5 ? 'bg-red-600 text-white shadow-xl shadow-red-600/20 active:scale-95' : 'bg-gray-200 text-gray-400 cursor-not-allowed'}`}
               >
                  Log Official Report
               </button>

            </div>
        </div>
    </div>
  );
};
