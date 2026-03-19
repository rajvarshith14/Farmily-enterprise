import React, { useState } from 'react';
import { DeliveryRequest } from '../../types';
import { CameraIcon, CheckCircleIcon, CloseIcon, ShieldCheckIcon } from '../Icons';

interface VerificationModalProps {
  type: 'pickup' | 'delivery';
  order: DeliveryRequest;
  onComplete: () => void;
  onCancel: () => void;
}

export const VerificationModal: React.FC<VerificationModalProps> = ({ type, order, onComplete, onCancel }) => {
  const [step, setStep] = useState(1);
  const [otp, setOtp] = useState(['', '', '', '']);
  const [capturedImages, setCapturedImages] = useState(0);
  
  const requiredImages = type === 'pickup' ? 2 : 1;
  const isDelivery = type === 'delivery';

  const handleCapture = () => {
    if (capturedImages < requiredImages) {
        setCapturedImages(prev => prev + 1);
    }
  };

  const handleOtpChange = (index: number, value: string) => {
    if (value.length > 1) value = value.slice(-1); // Only allow 1 char
    
    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);

    // Auto focus next
    if (value && index < 3) {
       const nextInput = document.getElementById(`otp-${index + 1}`);
       nextInput?.focus();
    }
  };

  return (
    <div className="fixed inset-0 bg-gray-900/90 z-50 flex flex-col font-['Plus_Jakarta_Sans'] animate-fade-in">
        
        {/* Header */}
        <div className="bg-gray-900 border-b border-gray-800 p-4 flex justify-between items-center text-white sticky top-0">
            <div>
               <h2 className="font-bold text-lg font-['Playfair_Display']">
                 {isDelivery ? 'Delivery Handshake' : 'Pickup Verification'}
               </h2>
               <p className="text-gray-400 text-xs">{order.orderId}</p>
            </div>
            <button onClick={onCancel} className="p-2 -mr-2 text-gray-400 hover:text-white transition-colors">
               <CloseIcon className="w-6 h-6" />
            </button>
        </div>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto p-6 bg-gray-50 flex flex-col justify-center max-w-lg w-full mx-auto">
            
            {/* Step 1: Photographic Evidence */}
            {step === 1 && (
                <div className="animate-slide-up w-full">
                   <div className="text-center mb-8">
                       <div className="w-16 h-16 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center mx-auto mb-4">
                           <CameraIcon className="w-8 h-8" />
                       </div>
                       <h3 className="font-bold text-gray-900 text-xl mb-2">Photographic Proof Setup</h3>
                       <p className="text-gray-500 text-sm">
                         {isDelivery 
                            ? "Take a clear picture of the cargo at the drop-off location." 
                            : "Take one top-down picture, and one showing the seal."}
                       </p>
                   </div>

                   {/* Mock Camera Viewfinder */}
                   <div className="bg-black rounded-3xl aspect-[3/4] mb-6 relative overflow-hidden shadow-2xl flex items-center justify-center border-4 border-gray-800">
                       <div className="absolute inset-4 border-2 border-white/30 border-dashed rounded-2xl pointer-events-none"></div>
                       {/* Crosshairs */}
                       <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 pointer-events-none">
                           <div className="absolute top-0 bottom-0 left-1/2 w-[1px] bg-white/50 -translate-x-1/2"></div>
                           <div className="absolute left-0 right-0 top-1/2 h-[1px] bg-white/50 -translate-y-1/2"></div>
                       </div>
                       
                       <p className="text-white/60 font-bold uppercase tracking-widest text-xs relative z-10">Live Sensor Array Active</p>

                       {/* Capture Indicator */}
                       <div className="absolute top-4 right-4 bg-black/60 backdrop-blur rounded-full px-3 py-1 text-white text-[10px] font-bold tracking-wider">
                           {capturedImages} / {requiredImages} Captured
                       </div>
                       
                       {/* The Shutter Button overlayed directly on viewfinder for one-handed operation */}
                       <button 
                         onClick={handleCapture}
                         disabled={capturedImages >= requiredImages}
                         className={`absolute bottom-6 left-1/2 -translate-x-1/2 w-16 h-16 rounded-full border-4 flex items-center justify-center transition-all ${capturedImages >= requiredImages ? 'border-green-500 bg-green-500/20' : 'border-white bg-white/20 active:scale-90'}`}
                       >
                           <div className={`w-12 h-12 rounded-full ${capturedImages >= requiredImages ? 'bg-green-500' : 'bg-white'}`}></div>
                       </button>
                   </div>
                   
                   {/* Proceed */}
                   <button 
                      onClick={() => setStep(2)}
                      disabled={capturedImages < requiredImages}
                      className={`w-full py-4 rounded-xl font-bold text-lg transition-all ${capturedImages >= requiredImages ? 'bg-gray-900 text-white shadow-xl shadow-gray-900/20 active:scale-95' : 'bg-gray-200 text-gray-400 cursor-not-allowed'}`}
                   >
                       Proceed to Verification Verification
                   </button>
                </div>
            )}

            {/* Step 2: Weight or OTP */}
            {step === 2 && (
                <div className="animate-slide-up w-full">
                    {isDelivery ? (
                        // DELIVERY OTP
                        <div className="bg-white rounded-[2rem] p-8 shadow-xl border border-gray-100 text-center">
                            <div className="w-16 h-16 bg-amber-100 text-amber-600 rounded-full flex items-center justify-center mx-auto mb-6">
                                <ShieldCheckIcon className="w-8 h-8" />
                            </div>
                            <h3 className="font-bold text-gray-900 text-xl mb-2">Buyer Confirmation</h3>
                            <p className="text-gray-500 text-sm mb-8">Ask <span className="font-bold text-gray-800">{order.buyerName}</span> for the 4-digit release code sent to their Farmily app.</p>

                            <div className="flex justify-center gap-4 mb-8">
                                {otp.map((digit, index) => (
                                    <input 
                                       key={index}
                                       id={`otp-${index}`}
                                       type="number"
                                       pattern="\d*"
                                       maxLength={1}
                                       value={digit}
                                       onChange={(e) => handleOtpChange(index, e.target.value)}
                                       className="w-14 h-16 rounded-2xl bg-gray-50 border-2 border-gray-200 text-center text-2xl font-extrabold text-gray-900 focus:border-amber-500 focus:bg-white outline-none transition-all shadow-inner"
                                    />
                                ))}
                            </div>

                            <button 
                               onClick={onComplete}
                               disabled={otp.some(d => d === '')}
                               className={`w-full py-4 rounded-xl font-bold text-lg transition-all flex items-center justify-center gap-2 ${otp.every(d => d !== '') ? 'bg-amber-500 text-white shadow-xl shadow-amber-500/20 active:scale-95' : 'bg-gray-200 text-gray-400 cursor-not-allowed'}`}
                            >
                               Complete Delivery <CheckCircleIcon className="w-5 h-5 flex-shrink-0" />
                            </button>
                        </div>
                    ) : (
                        // PICKUP WEIGHT
                        <div className="bg-white rounded-[2rem] p-8 shadow-xl border border-gray-100 text-center">
                            <div className="w-16 h-16 bg-indigo-100 text-indigo-600 rounded-full flex items-center justify-center mx-auto mb-6">
                                <span className="font-extrabold text-2xl">KG</span>
                            </div>
                            <h3 className="font-bold text-gray-900 text-xl mb-2">Weight Confirmation</h3>
                            <p className="text-gray-500 text-sm mb-6">Manifest states <span className="font-bold text-gray-800">{order.cargoWeight} kg</span>. Please enter the actual measured weight at pickup.</p>
                            
                            <div className="relative mb-8 max-w-[200px] mx-auto">
                                <input 
                                   type="number"
                                   defaultValue={order.cargoWeight}
                                   className="w-full h-16 rounded-2xl bg-gray-50 border-2 border-gray-200 text-center text-3xl font-extrabold text-gray-900 focus:border-indigo-500 focus:bg-white outline-none transition-all shadow-inner pr-12"
                                />
                                <span className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 font-bold uppercase tracking-widest text-sm">kg</span>
                            </div>

                            <button 
                               onClick={onComplete}
                               className="w-full py-4 rounded-xl font-bold text-lg bg-indigo-600 text-white shadow-xl shadow-indigo-600/20 active:scale-95 transition-all flex items-center justify-center gap-2"
                            >
                               Initialize Transit <CheckCircleIcon className="w-5 h-5 flex-shrink-0" />
                            </button>
                        </div>
                    )}
                </div>
            )}
        </div>
    </div>
  );
};
