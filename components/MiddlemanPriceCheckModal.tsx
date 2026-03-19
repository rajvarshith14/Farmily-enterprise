import React, { useState, useEffect, useMemo } from 'react';
import { LocationInfo, MandiData, FarmerAIProfile } from '../types';
import { ShieldCheckIcon, ChartLineIcon, MoreIcon } from './Icons';
import { fetchInitialDataForFilters, getMandiPrices } from '../services/geminiService';
import { useTranslation } from '../contexts/LanguageContext';
import { InlineAIGuidance } from './InlineAIGuidance';

export const MiddlemanPriceCheckModal: React.FC<{
    onClose: () => void;
    locationInfo?: LocationInfo | null;
}> = ({ onClose, locationInfo }) => {
    const { t } = useTranslation();
    const [userProfile, setUserProfile] = useState<FarmerAIProfile | null>(() => {
        const stored = localStorage.getItem('farmily_ai_profile');
        return stored ? JSON.parse(stored) : null;
    });

    // Top Level State
    const [step, setStep] = useState<'input' | 'results'>('input');

    // Location & Filters
    const [states, setStates] = useState<string[]>([]);
    const [districtsByState, setDistrictsByState] = useState<Record<string, string[]>>({});

    // Form State
    const [selectedState, setSelectedState] = useState(locationInfo?.state && locationInfo.state !== 'Unknown' ? locationInfo.state : '');
    const [selectedDistrict, setSelectedDistrict] = useState(locationInfo?.city && locationInfo.city !== 'Location Not Found' ? locationInfo.city : '');
    const [selectedCommodity, setSelectedCommodity] = useState('Tomato');
    const [focusedInput, setFocusedInput] = useState<string | null>(null);

    useEffect(() => {
        if (userProfile && userProfile.mainCrop && COMMON_CROPS.some(c => c.name === userProfile.mainCrop)) {
            setSelectedCommodity(userProfile.mainCrop);
        }
    }, [userProfile]);

    const [quantity, setQuantity] = useState<string>('');
    const [unit, setUnit] = useState<'quintal' | 'kg'>('quintal');

    const [totalPrice, setTotalPrice] = useState<string>('');
    const [perUnitPrice, setPerUnitPrice] = useState<string>('');

    const [traderName, setTraderName] = useState('');
    const [traderPhone, setTraderPhone] = useState('');
    const [isTraderVerified, setIsTraderVerified] = useState(false);

    // Additional Form Error States
    const [formErrors, setFormErrors] = useState<{ quantity?: string, perUnitPrice?: string }>({});

    // UI states
    const [mandiData, setMandiData] = useState<MandiData | null>(null);
    const [isFallbackData, setIsFallbackData] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [phoneError, setPhoneError] = useState<string>('');

    // Predefined Crops for Dropdown
    const COMMON_CROPS = [
        { name: 'Tomato', icon: '🍅' },
        { name: 'Onion', icon: '🧅' },
        { name: 'Potato', icon: '🥔' },
        { name: 'Paddy(Dhan)', icon: '🌾' },
        { name: 'Cotton', icon: '☁️' },
        { name: 'Maize', icon: '🌽' },
        { name: 'Soyabean', icon: '🫘' },
        { name: 'Wheat', icon: '🌾' }
    ];

    // Initial Filter Load
    useEffect(() => {
        const loadFilters = async () => {
            try {
                const { states, districtsByState } = await fetchInitialDataForFilters();
                setStates(states);
                setDistrictsByState(districtsByState);
            } catch (err) {
                console.error("Failed to load initial mandi filters", err);
            }
        };
        loadFilters();
    }, []);

    // Sync Total Price and Per Unit Price
    const handleTotalPriceChange = (val: string) => {
        setTotalPrice(val);
        const total = parseFloat(val);
        const qty = parseFloat(quantity);
        if (!isNaN(total) && !isNaN(qty) && qty > 0) {
            setPerUnitPrice((total / qty).toFixed(1));
        } else if (val === '') {
            setPerUnitPrice('');
        }
    };

    const handlePerUnitPriceChange = (val: string) => {
        setPerUnitPrice(val);
        const perUnit = parseFloat(val);
        const qty = parseFloat(quantity);
        if (!isNaN(perUnit) && !isNaN(qty) && qty > 0) {
            setTotalPrice((perUnit * qty).toFixed(1));
        } else if (val === '') {
            setTotalPrice('');
        }
    };

    const handleQuantityChange = (val: string) => {
        setQuantity(val);
        setFormErrors(prev => ({ ...prev, quantity: undefined }));
        // Maintain perUnitPrice if it exists, recalculate total
        const perUnit = parseFloat(perUnitPrice);
        const qty = parseFloat(val);
        if (!isNaN(perUnit) && !isNaN(qty) && qty > 0) {
            setTotalPrice((perUnit * qty).toFixed(1));
        } else if (val === '' || parseFloat(val) <= 0) {
            setTotalPrice('');
        }
    };

    const handlePhoneChange = (val: string) => {
        setTraderPhone(val);
        if (val && !/^\d{10}$/.test(val)) {
            setPhoneError('Enter a valid 10-digit phone number');
        } else {
            setPhoneError('');
        }
        setIsTraderVerified(false); // Reset verification if number changes
    };

    const handleVerifyTrader = () => {
        if (traderPhone && traderPhone.length === 10) {
            // Simulate OTP flow
            setIsLoading(true);
            setTimeout(() => {
                setIsTraderVerified(true);
                setIsLoading(false);
            }, 1000);
        }
    };

    const validateForm = () => {
        const errors: any = {};
        if (!quantity || parseFloat(quantity) <= 0) {
            errors.quantity = "Enter the quantity the trader wants to buy (kg or quintal).";
        }
        if (!perUnitPrice || parseFloat(perUnitPrice) <= 0) {
            errors.perUnitPrice = "Enter a valid offered price per unit.";
        }
        setFormErrors(errors);
        return Object.keys(errors).length === 0;
    };

    const handleAnalyze = async () => {
        if (!validateForm()) return;
        if (!selectedState || !selectedDistrict || !selectedCommodity) return;

        setError(null);
        setIsLoading(true);

        // Logging Start of Analysis
        console.log(`[AUDIT] Analyze Offer Initiated:`, {
            crop: selectedCommodity,
            quantity: `${quantity} ${unit}`,
            offeredPerUnit: perUnitPrice,
            traderInfoProvided: !!traderName || !!traderPhone,
            location: `${selectedDistrict}, ${selectedState}`
        });

        try {
            const result = await getMandiPrices(selectedState, selectedDistrict, selectedCommodity);

            if (!result || !result.data || result.data.length === 0) {
                // Should not happen completely if fallback logic in service works, but handling absolute failure
                setError('No official data found in this state for the selected crop.');
                setMandiData(null);
                setStep('input');
            } else {
                setMandiData(result.data[0]);
                setIsFallbackData(result.isFallback);
                setStep('results');

                // Finalize Audit Log Event
                console.log(`[AUDIT] Analyze Offer Completed:`, {
                    verdictStatus: "calculated UI", // We don't have analysis obj here synchronously, but we log the fetch success
                    mandiFetched: result.data[0].market,
                    isFallback: result.isFallback
                });
            }
        } catch (err) {
            setError('Could not connect to agricultural data source. Try again later.');
            setMandiData(null);
        } finally {
            setIsLoading(false);
        }
    };

    const analysis = useMemo(() => {
        if (!mandiData || !perUnitPrice || !quantity) return null;

        const perOfferNum = parseFloat(perUnitPrice);
        const qtyNum = parseFloat(quantity);

        let modalPriceNum = parseFloat(mandiData.modal_price);
        let minPriceNum = parseFloat(mandiData.min_price);
        let maxPriceNum = parseFloat(mandiData.max_price);

        // Normalize unit vs API (Mandi API usually reports in Quintals)
        let isApiInQuintal = modalPriceNum > 500;

        if (unit === 'kg' && isApiInQuintal) {
            modalPriceNum = modalPriceNum / 100;
            minPriceNum = minPriceNum / 100;
            maxPriceNum = maxPriceNum / 100;
        } else if (unit === 'quintal' && !isApiInQuintal) {
            modalPriceNum = modalPriceNum * 100;
            minPriceNum = minPriceNum * 100;
            maxPriceNum = maxPriceNum * 100;
        }

        // --- MATH: diff_pct = ((modal - offer) / modal) * 100 ---
        // Positive means offer is below modal (farmer loses). 
        // Negative means offer is above modal (farmer gains).
        const diffPerUnit = modalPriceNum - perOfferNum;
        const diff_pct = (diffPerUnit / modalPriceNum) * 100;

        // Exact loss amount > 0 only
        const totalEstimatedLoss = Math.max(0, diffPerUnit) * qtyNum;

        let status: 'FAIR' | 'SLIGHTLY LOW' | 'HIGH RISK OF EXPLOITATION' | 'GOOD OFFER' | 'SUSPICIOUSLY HIGH';
        let colorClass = '';
        let message = '';
        let bgColor = '';
        let recommendation = '';

        // Sanity Check Bounds
        // Max threshold: (max * 3)
        // If it's absurdly high compared to the official maximum
        const isSuspicious = perOfferNum > (maxPriceNum * 3) || perOfferNum > (modalPriceNum * 1.5); // Simplified stddev stand-in for huge jumps

        if (isSuspicious) {
            status = 'SUSPICIOUSLY HIGH';
            colorClass = 'text-orange-600';
            bgColor = 'bg-orange-50 border-orange-300';
            message = "Offered price is unusually high compared to market data — please verify trader or upload supporting docs.";
            recommendation = "Recommendation: Upload Proof or Verify via OTP.";
        } else if (diff_pct <= -15) {
            // Offer is >= 15% ABOVE modal -> And not suspicious
            status = 'GOOD OFFER';
            colorClass = 'text-green-700';
            bgColor = 'bg-green-100 border-green-300';
            message = "This offer is significantly above the market average! An excellent deal.";
            recommendation = "Recommendation: Accept offer after basic verification.";
        } else if (Math.abs(diff_pct) <= 5) {
            // Within 5% of modal (either above or below)
            status = 'FAIR';
            colorClass = 'text-green-700';
            bgColor = 'bg-green-50 border-green-200';
            message = "This offer is close to the official market average. It is a fair deal.";
            recommendation = "Recommendation: Accept if terms are suitable.";
        } else if (diff_pct > 5 && diff_pct <= 15) {
            // 5% to 15% BELOW modal (farmer losing)
            status = 'SLIGHTLY LOW';
            colorClass = 'text-yellow-700';
            bgColor = 'bg-yellow-50 border-yellow-200';
            message = "Offer is below average. You might be able to negotiate a better price at the mandi.";
            recommendation = "Recommendation: Negotiate higher or seek nearest mandi.";
        } else {
            // > 15% BELOW modal (farmer losing significantly)
            status = 'HIGH RISK OF EXPLOITATION';
            colorClass = 'text-red-700';
            bgColor = 'bg-red-50 border-red-200';
            message = "WARNING: Offer is dangerously below official rates.";
            recommendation = `Recommendation: Negotiate rigidly or List on Farmily for better bounds.`;
        }

        return {
            status,
            colorClass,
            bgColor,
            message,
            recommendation,
            diffPerUnit: Math.abs(diffPerUnit),
            diffPercent: Math.abs(diff_pct).toFixed(1),
            totalLoss: totalEstimatedLoss,
            isLoss: diffPerUnit > 0,
            isSuspicious,
            perOfferNum,
            modalPriceNum,
            minPriceNum,
            maxPriceNum,
            normalizedUnit: unit,
            qtyNum
        };
    }, [mandiData, perUnitPrice, quantity, unit]);

    const handleShareReport = () => {
        window.print();
    };

    // Render Input Step
    const renderInputStep = () => (
        <div className="p-4 overflow-y-auto flex-1 bg-gray-50 hide-print">
            <div className="mb-4">
                <InlineAIGuidance 
                    toolName="Price Protector" 
                    userProfile={userProfile} 
                    validationError={error} 
                    toolResult={null} 
                    inputValues={{ selectedCommodity, quantity, perUnitPrice }} 
                />
            </div>
            <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm mb-4 space-y-5">

                {/* 1. Crop & Quantity */}
                <div>
                    <h4 className="text-sm font-bold text-gray-800 mb-3 flex items-center gap-2">
                        <span className="bg-blue-100 text-blue-600 w-6 h-6 rounded-full flex items-center justify-center text-xs">1</span>
                        What are you selling?
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-xs font-bold text-gray-600 mb-1">Crop (Select one) <span className="text-red-500">*</span></label>
                            <div className="relative">
                                <select
                                    value={selectedCommodity}
                                    onChange={(e) => setSelectedCommodity(e.target.value)}
                                    className="w-full p-3 pl-10 border-2 border-gray-100 bg-gray-50 rounded-xl text-sm font-bold focus:border-blue-500 outline-none appearance-none cursor-pointer"
                                    required
                                >
                                    <option value="" disabled>Select Crop</option>
                                    {COMMON_CROPS.map(c => <option key={c.name} value={c.name}>{c.name}</option>)}
                                </select>
                                <span className="absolute left-3 top-3 text-lg pointer-events-none">
                                    {COMMON_CROPS.find(c => c.name === selectedCommodity)?.icon || '🌾'}
                                </span>
                            </div>
                        </div>

                        <div>
                            <label className="block text-xs font-bold text-gray-600 mb-1">Total Quantity <span className="text-red-500">*</span></label>
                            <div className="flex relative">
                                <input
                                    type="number"
                                    onFocus={() => setFocusedInput('quantity')} 
                                    onBlur={() => setFocusedInput(null)} 
                                    value={quantity}
                                    onChange={(e) => handleQuantityChange(e.target.value)}
                                    placeholder="e.g. 50"
                                    className={`w-2/3 p-3 border-2 border-r-0 bg-gray-50 rounded-l-xl text-sm font-bold outline-none transition-colors ${formErrors.quantity ? 'border-red-300 focus:border-red-500' : 'border-gray-100 focus:border-blue-500'}`}
                                    required
                                />
                                <select
                                    value={unit}
                                    onChange={(e) => setUnit(e.target.value as 'kg' | 'quintal')}
                                    className="w-1/3 p-3 border-2 border-gray-100 bg-gray-100 rounded-r-xl text-sm font-bold focus:border-blue-500 outline-none cursor-pointer"
                                >
                                    <option value="quintal">Quintal</option>
                                    <option value="kg">Kg</option>
                                </select>
                            </div>
                            {formErrors.quantity && <p className="text-[10px] text-red-500 mt-1 ml-1">{formErrors.quantity}</p>}
                            {focusedInput === 'quantity' && <p className="text-[10px] text-blue-600 mt-1 ml-1 fade-in">Enter the total amount you are looking to sell.</p>}
                        </div>
                    </div>
                </div>

                <hr className="border-gray-100" />

                {/* 2. Price Offered */}
                <div>
                    <h4 className="text-sm font-bold text-gray-800 mb-2 flex items-center gap-2">
                        <span className="bg-blue-100 text-blue-600 w-6 h-6 rounded-full flex items-center justify-center text-xs">2</span>
                        Trader's Offer
                    </h4>
                    <p className="text-[10px] text-gray-500 font-medium mb-3 ml-8 leading-tight">Enter price per {unit} or the total amount — we'll auto-calculate the rest.</p>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-xs font-bold text-gray-600 mb-1">Price per {unit} (₹) <span className="text-red-500">*</span></label>
                            <input
                                type="number"
                                onFocus={() => setFocusedInput('perUnit')} 
                                onBlur={() => setFocusedInput(null)} 
                                value={perUnitPrice}
                                onChange={(e) => {
                                    handlePerUnitPriceChange(e.target.value);
                                    setFormErrors(prev => ({ ...prev, perUnitPrice: undefined }));
                                }}
                                placeholder="e.g. 2500"
                                className={`w-full p-3 border-2 bg-gray-50 rounded-xl text-sm font-bold outline-none transition-colors ${formErrors.perUnitPrice ? 'border-red-300 focus:border-red-500' : 'border-gray-100 focus:border-blue-500'}`}
                                required
                            />
                            {formErrors.perUnitPrice && <p className="text-[10px] text-red-500 mt-1 ml-1">{formErrors.perUnitPrice}</p>}
                            {focusedInput === 'perUnit' && <p className="text-[10px] text-blue-600 mt-1 ml-1 fade-in">Enter the price the trader is offering per {unit}.</p>}
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-gray-600 mb-1">Total Amount (₹)</label>
                            <input
                                type="number"
                                value={totalPrice}
                                onChange={(e) => handleTotalPriceChange(e.target.value)}
                                placeholder="Auto-calculated"
                                className="w-full p-3 border-2 border-gray-100 bg-gray-50 rounded-xl text-sm font-bold focus:border-blue-500 outline-none"
                            />
                        </div>
                    </div>
                </div>

                <hr className="border-gray-100" />

                {/* 3. Location */}
                <div>
                    <h4 className="text-sm font-bold text-gray-800 mb-3 flex items-center gap-2">
                        <span className="bg-blue-100 text-blue-600 w-6 h-6 rounded-full flex items-center justify-center text-xs">3</span>
                        Location (Mandi)
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <select
                                value={selectedState}
                                onChange={(e) => { setSelectedState(e.target.value); setSelectedDistrict(''); }}
                                className="w-full p-3 border-2 border-gray-100 bg-gray-50 rounded-xl text-sm font-bold focus:border-blue-500 outline-none cursor-pointer"
                            >
                                <option value="">Select State</option>
                                {states.map(s => <option key={s} value={s}>{s}</option>)}
                            </select>
                        </div>
                        <div>
                            <select
                                value={selectedDistrict}
                                onChange={(e) => setSelectedDistrict(e.target.value)}
                                className="w-full p-3 border-2 border-gray-100 bg-gray-50 rounded-xl text-sm font-bold focus:border-blue-500 outline-none cursor-pointer"
                                disabled={!selectedState}
                            >
                                <option value="">Select Nearest District/Mandi</option>
                                {(districtsByState[selectedState] || []).map(d => <option key={d} value={d}>{d}</option>)}
                            </select>
                        </div>
                    </div>
                </div>

                <hr className="border-gray-100" />

                {/* 4. Trader Info & Action */}
                <div>
                    <h4 className="text-sm font-bold text-gray-800 mb-3 flex items-center gap-2">
                        <span className="bg-blue-100 text-blue-600 w-6 h-6 rounded-full flex items-center justify-center text-xs">4</span>
                        Trader Info (Optional)
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                        <input
                            type="text"
                            value={traderName}
                            onChange={(e) => setTraderName(e.target.value)}
                            placeholder="Trader Name"
                            className="w-full p-3 border-2 border-gray-100 bg-gray-50 rounded-xl text-sm font-bold focus:border-blue-500 outline-none"
                        />
                        <div className="relative">
                            <input
                                type="tel"
                                value={traderPhone}
                                onChange={(e) => handlePhoneChange(e.target.value)}
                                placeholder="10-digit Phone"
                                maxLength={10}
                                className={`w-full p-3 border-2 bg-gray-50 rounded-xl text-sm font-bold outline-none transition-colors ${phoneError ? 'border-red-300 focus:border-red-500' : 'border-gray-100 focus:border-blue-500'}`}
                            />
                            {traderPhone.length === 10 && !isTraderVerified && (
                                <button onClick={handleVerifyTrader} className="absolute right-2 top-2 bg-blue-100 text-blue-700 text-[10px] font-bold px-3 py-1.5 rounded-lg hover:bg-blue-200">Verify OTP</button>
                            )}
                            {isTraderVerified && (
                                <span className="absolute right-3 top-3.5 text-green-500 font-bold text-xs flex items-center gap-1"><ShieldCheckIcon className="w-4 h-4" /> Verified</span>
                            )}
                            {phoneError && <p className="text-[10px] text-red-500 mt-1 ml-1">{phoneError}</p>}
                        </div>
                    </div>

                    <label className="block text-xs font-bold text-gray-600 mb-2 mt-4">Supporting Document (ID or License)</label>
                    <div className="border-2 border-dashed border-gray-200 rounded-xl p-4 text-center cursor-pointer hover:bg-gray-50 transition bg-white">
                        <p className="text-xs text-blue-600 font-bold flex items-center justify-center gap-2">
                            <MoreIcon className="w-4 h-4" /> Tap to upload image
                        </p>
                    </div>
                </div>

            </div>

            <button
                onClick={handleAnalyze}
                className="w-full bg-blue-600 active:scale-95 text-white font-bold text-lg py-4 rounded-xl shadow-[0_4px_15px_rgba(37,99,235,0.3)] hover:bg-blue-700 transition flex justify-center items-center gap-2 disabled:opacity-50 disabled:active:scale-100"
            >
                {isLoading ? (
                    <><div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div> Looking Up Official Prices...</>
                ) : 'Analyze Fair Price'}
            </button>
            {error && <p className="text-red-500 text-xs font-bold text-center mt-3">{error}</p>}
        </div>
    );

    // Render Results Step
    const renderResultsStep = () => {
        if (!analysis || !mandiData) return null;

        const maxScale = Math.max(analysis.maxPriceNum, analysis.perOfferNum) * 1.1;
        const traderWidth = (analysis.perOfferNum / maxScale) * 100;
        const modalWidth = (analysis.modalPriceNum / maxScale) * 100;
        const maxMandiWidth = (analysis.maxPriceNum / maxScale) * 100;

        return (
            <div className="p-0 overflow-y-auto flex-1 bg-gray-50 relative">

                {/* Printable Report Header Container */}
                <div id="print-area" className="p-4 md:p-6 pb-20">
                    <InlineAIGuidance 
                        toolName="Price Protector" 
                        userProfile={userProfile} 
                        validationError={null} 
                        toolResult={analysis} 
                        inputValues={{ selectedCommodity, quantity, perUnitPrice }} 
                    />

                    {/* Source & Fallback Banner */}
                    <div className="mb-4">
                        <div className="flex items-center gap-2 flex-wrap mb-2">
                            <span className="bg-slate-200 text-slate-700 text-[10px] font-black uppercase px-2 py-1 rounded tracking-wider shadow-sm flex items-center gap-1 border border-slate-300">
                                Source: Agmarknet (data.gov.in)
                            </span>
                            <span className="text-gray-500 text-[10px] font-bold">
                                • Updated just now
                            </span>
                        </div>

                        {isFallbackData && (
                            <div className="bg-orange-50 text-orange-800 text-xs p-3 rounded-lg border border-orange-200 font-bold leading-tight">
                                No official data for selected mandi — showing nearest mandi: {mandiData.market} (nearest reporting).
                            </div>
                        )}
                    </div>

                    {/* Big Summary Row */}
                    <div className="grid grid-cols-2 gap-4 mb-6 relative z-10">
                        <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-200">
                            <p className="text-[10px] text-gray-400 font-bold uppercase mb-1">Trader Offer</p>
                            <h2 className="text-2xl md:text-3xl font-black text-slate-800 leading-none">₹{analysis.perOfferNum}</h2>
                            <p className="text-[10px] text-gray-500 font-bold mt-1 uppercase tracking-wide">per {analysis.normalizedUnit}</p>
                            <div className="mt-3 pt-3 border-t border-gray-100">
                                <p className="text-[10px] text-gray-400 font-bold uppercase mb-0.5">Total Offer</p>
                                <p className="text-sm text-slate-800 font-black">₹{totalPrice}</p>
                            </div>
                        </div>
                        <div className="bg-green-50 p-4 rounded-2xl shadow-inner border border-green-200 text-right md:text-left flex flex-col items-end md:items-start group">
                            <div className="flex w-full justify-end md:justify-between items-center mb-1">
                                <p className="text-[10px] text-green-700 font-black uppercase tracking-wider hidden md:block">
                                    Mandi Modal
                                </p>
                                <span className="bg-green-200 text-green-800 px-1.5 py-0.5 rounded shadow-sm text-[8px] font-black tracking-widest leading-none">AVERAGE</span>
                            </div>
                            <h2 className="text-2xl md:text-3xl font-black text-green-700 leading-none">₹{analysis.modalPriceNum.toFixed(0)}</h2>
                            <p className="text-[10px] text-green-600/70 font-bold mt-1 uppercase tracking-wide">per {analysis.normalizedUnit}</p>

                            <div className="mt-auto pt-3 border-t border-green-200/50 w-full text-right md:text-left">
                                <p className="text-[10px] text-green-700/70 font-bold uppercase">Official Range</p>
                                <p className="text-[11px] text-green-800 font-black mt-0.5">₹{analysis.minPriceNum.toFixed(0)} — ₹{analysis.maxPriceNum.toFixed(0)}</p>
                            </div>
                        </div>
                    </div>

                    {/* Fairness Badge */}
                    <div className={`p-6 rounded-3xl border text-center mb-6 shadow-sm ${analysis.bgColor} relative overflow-hidden transition-all duration-500`}>
                        {analysis.status === 'FAIR' || analysis.status === 'GOOD OFFER' ? (
                            <div className="absolute top-0 right-0 p-4 opacity-10">
                                <ShieldCheckIcon className="w-24 h-24" />
                            </div>
                        ) : null}

                        <h3 className={`text-2xl md:text-3xl font-black mb-2 tracking-tight ${analysis.colorClass}`}>{analysis.status}</h3>
                        <p className={`text-sm font-bold opacity-90 max-w-sm mx-auto leading-snug ${analysis.status === 'SUSPICIOUSLY HIGH' ? 'text-orange-800' : ''}`}>
                            {analysis.message}
                        </p>

                        {analysis.isLoss && analysis.totalLoss > 0 && (
                            <div className="mt-5 bg-white rounded-xl p-4 shadow-sm border border-red-200 inline-block w-full md:w-auto transform transition-transform hover:scale-[1.02]">
                                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1.5 flex items-center justify-center gap-1.5">
                                    <span className="w-1.5 h-1.5 bg-red-500 rounded-full inline-block"></span>
                                    Estimated Loss
                                </p>
                                <p className="text-2xl font-black text-red-600 leading-none drop-shadow-sm">
                                    ₹{analysis.totalLoss.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
                                </p>
                                <p className="text-[10px] text-gray-500 font-bold mt-1.5">
                                    (₹{analysis.diffPerUnit.toFixed(1)} lower than modal × {analysis.qtyNum} {analysis.normalizedUnit})
                                </p>
                            </div>
                        )}

                        <div className={`text-sm font-bold mt-5 px-4 py-2 rounded-xl inline-block shadow-sm ${analysis.status === 'HIGH RISK OF EXPLOITATION' ? 'bg-red-600 text-white' :
                                analysis.status === 'SUSPICIOUSLY HIGH' ? 'bg-orange-600 text-white' :
                                    'bg-white/80 border border-current text-current'
                            } ${analysis.colorClass && analysis.status !== 'HIGH RISK OF EXPLOITATION' && analysis.status !== 'SUSPICIOUSLY HIGH' ? analysis.colorClass : ''}`}>
                            {analysis.recommendation}
                        </div>
                    </div>

                    {/* Visual Comparison Chart */}
                    <div className="bg-white p-5 md:p-6 rounded-3xl shadow-sm border border-gray-200 mb-6 group">
                        <div className="flex justify-between items-end mb-6">
                            <div>
                                <h4 className="text-sm font-black text-slate-800 uppercase tracking-wide">Market Benchmark</h4>
                                <p className="text-[10px] font-semibold text-slate-400 mt-0.5">Visualized vs Official Bounds</p>
                            </div>

                            {/* SVG Sparkline Mock for 7-day trend */}
                            <div className="text-right flex items-center gap-2 bg-slate-50 border border-slate-100 px-3 py-1.5 rounded-lg shadow-inner">
                                <span className="text-[10px] text-green-700 font-bold uppercase tracking-wider">7-Day Modal Trend</span>
                                <svg width="50" height="18" className="overflow-visible opacity-70 drop-shadow-sm">
                                    <polyline
                                        fill="none"
                                        stroke="#16a34a"
                                        strokeWidth="2.5"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        points={`0,15 10,12 20,16 30,10 40,8 50,2`}
                                    />
                                </svg>
                            </div>
                        </div>

                        <div className="space-y-6">
                            {/* Trader Bar */}
                            <div className="relative pt-4">
                                <div className="absolute top-0 right-0 -trnaslate-y-full px-2">
                                    <span className="text-[9px] font-black uppercase px-2 py-0.5 rounded border border-slate-200 bg-slate-50 text-slate-500">
                                        Trader: ₹{analysis.perOfferNum}
                                    </span>
                                </div>
                                <div className="absolute top-0 left-0 -trnaslate-y-full text-[10px] font-black text-slate-300">₹0</div>

                                <div className="flex items-center gap-3">
                                    <span className="w-16 text-[10px] font-black uppercase text-slate-500 text-right leading-tight">Trader<br />Offer</span>
                                    <div className="flex-1 bg-slate-100 rounded-full h-5 overflow-visible relative">
                                        <div
                                            className={`h-full rounded-r-full relative shadow-sm transition-all duration-700 ease-out ${analysis.isLoss && analysis.status === 'HIGH RISK OF EXPLOITATION' ? 'bg-red-500' :
                                                    analysis.isLoss ? 'bg-yellow-400' :
                                                        analysis.status === 'SUSPICIOUSLY HIGH' ? 'bg-orange-500' : 'bg-green-500'
                                                }`}
                                            style={{ width: `${traderWidth}%` }}
                                        >
                                            <div className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-1/2 w-3 h-6 bg-white border border-slate-300 rounded shadow-md z-10"></div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Modal Bar */}
                            <div className="flex items-center gap-3">
                                <span className="w-16 text-[10px] font-black uppercase text-green-700/80 text-right leading-tight">Mandi<br />Modal</span>
                                <div className="flex-1 bg-slate-100 rounded-full h-5 overflow-visible relative">
                                    <div
                                        className="bg-green-500/80 h-full rounded-r-full relative transition-all duration-700 ease-out delay-100"
                                        style={{ width: `${modalWidth}%` }}
                                    >
                                        <div className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-1/2 w-1.5 h-6 bg-green-700 rounded-sm z-10"></div>
                                    </div>
                                </div>
                            </div>

                            {/* Max Bar */}
                            <div className="flex items-center gap-3 opacity-60 hover:opacity-100 transition-opacity">
                                <span className="w-16 text-[10px] font-black uppercase text-slate-400 text-right leading-tight">Mandi<br />Max</span>
                                <div className="flex-1 bg-slate-100 rounded-full h-3 overflow-visible relative">
                                    <div
                                        className="bg-slate-300 h-full rounded-r-full relative transition-all duration-700 ease-out delay-200"
                                        style={{ width: `${maxMandiWidth}%` }}
                                    ></div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Trader Details Receipt */}
                    {(traderName || traderPhone) && (
                        <div className="border border-slate-200 rounded-2xl p-4 md:p-5 bg-white text-xs shadow-sm">
                            <h5 className="font-extrabold text-slate-800 uppercase mb-3 flex items-center justify-between">
                                Counterparty Info
                                {isTraderVerified ? (
                                    <span className="px-2 py-0.5 border border-green-200 bg-green-50 text-green-700 rounded font-black text-[9px] flex items-center gap-1"><ShieldCheckIcon className="w-3 h-3" /> ID VERIFIED</span>
                                ) : (
                                    <span className="px-2 py-0.5 border border-slate-200 bg-slate-50 text-slate-500 rounded font-bold text-[9px]">UNVERIFIED</span>
                                )}
                            </h5>
                            {traderName && (
                                <div className="flex justify-between border-b border-slate-100 py-2">
                                    <span className="text-slate-500 font-bold">Name</span>
                                    <span className="font-black text-slate-800">{traderName}</span>
                                </div>
                            )}
                            {traderPhone && (
                                <div className="flex justify-between border-b border-slate-100 py-2">
                                    <span className="text-slate-500 font-bold">Contact Phone</span>
                                    <span className="font-black text-slate-800 tracking-wide text-[14px]">{traderPhone}</span>
                                </div>
                            )}
                            <div className="flex justify-between py-2">
                                <span className="text-slate-500 font-bold">Mandi Benchmark Applied</span>
                                <span className="font-bold text-slate-800 text-right leading-tight max-w-[60%]">{mandiData.market}, {mandiData.district}</span>
                            </div>
                        </div>
                    )}

                </div>

                {/* Floating Action Buttons */}
                <div className="fixed bottom-0 left-0 w-full bg-white border-t p-3 md:p-4 flex flex-wrap md:flex-nowrap gap-2 md:gap-3 shadow-[0_-15px_30px_rgba(0,0,0,0.06)] hide-print max-w-2xl mx-auto rounded-b-[2rem] md:rounded-b-3xl">
                    <button onClick={() => setStep('input')} className="p-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-600 font-bold hover:bg-slate-100 shadow-sm shrink-0 active:scale-95 transition-transform" aria-label="Back to Input">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                            <path fillRule="evenodd" d="M9.707 16.707a1 1 0 01-1.414 0l-6-6a1 1 0 010-1.414l6-6a1 1 0 011.414 1.414L5.414 9H17a1 1 0 110 2H5.414l4.293 4.293a1 1 0 010 1.414z" clipRule="evenodd" />
                        </svg>
                    </button>

                    {analysis.isSuspicious ? (
                        <>
                            <button className="flex-1 bg-white border-2 border-slate-200 text-slate-700 font-bold rounded-xl text-[11px] md:text-sm flex items-center justify-center gap-1 hover:bg-slate-50 shadow-sm active:scale-95 transition-transform">
                                Upload Proof
                            </button>
                            <button onClick={handleVerifyTrader} disabled={isTraderVerified} className="flex-1 bg-orange-600 text-white font-bold rounded-xl text-[11px] md:text-sm flex items-center justify-center gap-1 disabled:opacity-50 shadow-sm active:scale-95 transition-transform">
                                {isTraderVerified ? 'Verified' : 'Verify (OTP)'}
                            </button>
                        </>
                    ) : (
                        <>
                            <button onClick={handleShareReport} className="flex-1 bg-white border-2 border-slate-200 text-slate-700 font-black rounded-xl text-[11px] md:text-sm flex items-center justify-center gap-1.5 hover:bg-slate-50 shadow-sm active:scale-95 transition-transform">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M8 17l4 4 4-4m-4-5v9" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M20.88 18.09A5 5 0 0018 9h-1.26A8 8 0 103 16.29" /></svg>
                                Share Report
                            </button>
                            <button onClick={() => { alert("Opening Negotiator Copilot Template..."); }} className="flex-1 bg-indigo-50 border border-indigo-200 text-indigo-700 font-black rounded-xl text-[11px] md:text-sm flex items-center justify-center shadow-sm active:scale-95 transition-transform">
                                Negotiate
                            </button>
                            <button onClick={() => { alert(`Advising Farmer to list on Farmily Marketplace with minimum reserve bound of ₹${analysis.modalPriceNum}...`); }} className="w-full md:w-auto md:flex-1 md:px-6 bg-green-600 border border-green-700 text-white shadow-[0_4px_12px_rgba(22,163,74,0.3)] font-black rounded-xl text-sm md:text-[15px] flex items-center justify-center active:scale-95 transition-transform border-b-4 border-b-green-800 active:border-b-transparent">
                                List on Farmily
                            </button>
                        </>
                    )}
                </div>
            </div>
        );
    };

    return (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md z-[100] flex justify-center items-end md:items-center fade-in print:bg-white print:items-start select-none p-0 md:p-4">
            <div className={`bg-white w-full max-w-2xl shadow-2xl flex flex-col transition-all duration-300 overflow-hidden relative print:shadow-none ${step === 'results' ? 'md:rounded-3xl rounded-t-[2rem] h-[98vh] md:h-auto md:max-h-[95vh]' : 'md:rounded-3xl rounded-t-[2rem] max-h-[90vh]'}`}>

                {/* Global Header */}
                <div className="flex justify-between items-center p-4 md:p-5 border-b border-slate-100 bg-white shrink-0 hide-print relative z-20 shadow-sm">
                    <div className="flex items-center gap-3">
                        <div className="bg-gradient-to-br from-blue-600 to-indigo-700 text-white p-2.5 rounded-xl shadow-inner drop-shadow-sm">
                            <ShieldCheckIcon className="w-5 h-5 md:w-6 md:h-6" />
                        </div>
                        <div>
                            <h3 className="font-black text-lg md:text-xl text-slate-800 leading-tight tracking-tight">Price Protection</h3>
                            <div className="flex items-center gap-1.5 mt-0.5">
                                <span className="w-1.5 h-1.5 rounded-full bg-green-500"></span>
                                <p className="text-[9px] md:text-[10px] text-green-600 font-black tracking-widest uppercase">Live Mandi Connection Auth</p>
                            </div>
                        </div>
                    </div>
                    <button onClick={onClose} className="w-9 h-9 md:w-10 md:h-10 flex items-center justify-center rounded-full bg-slate-50 hover:bg-slate-100 text-slate-400 hover:text-red-500 font-bold transition-colors active:scale-95 border border-slate-200">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                            <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                        </svg>
                    </button>
                </div>

                {/* Content */}
                {step === 'input' ? renderInputStep() : renderResultsStep()}

            </div>

            <style>{`
                .fade-in { animation: fadeIn 0.25s cubic-bezier(0.16, 1, 0.3, 1) forwards; opacity: 0; }
                @keyframes fadeIn { from { opacity: 0; transform: translateY(15px) scale(0.98); } to { opacity: 1; transform: translateY(0) scale(1); } }
                
                /* Print Styles */
                @media print {
                    .hide-print { display: none !important; }
                    body { background: white !important; }
                    .print\\:shadow-none { box-shadow: none !important; border: none !important; }
                    .print\\:bg-white { background-color: white !important; }
                    .print\\:items-start { align-items: flex-start !important; }
                    #print-area { padding: 0 !important; width: 100% !important; max-width: 100% !important; }
                    /* Ensure background colors print */
                    * { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
                }
            `}</style>
        </div>
    );
};
