import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { diagnoseCropWithImages, getMandiPrices, ai } from '../services/geminiService';
import { useTranslation, Language } from '../contexts/LanguageContext';

type SOSFlowStatus = 'idle' | 'menu' | 'camera_loading' | 'diagnosis_result' | 'price_loading' | 'price_result' | 'error';

// Removed speakText as per user request

// Helper for dynamic AI translation
const translateText = async (text: string, targetLang: Language): Promise<string> => {
    if (targetLang === 'en' || !text) return text;
    try {
        const prompt = `Translate the following text into ${targetLang === 'hi' ? 'Hindi' : 'Telugu'}. Provide ONLY the translation, nothing else. Text: "${text}"`;
        const res = await ai.models.generateContent({ model: 'gemini-3-flash-preview', contents: prompt });
        return res.text || text;
    } catch (e) {
        console.error("SOS Translation failed", e);
        return text;
    }
};

export const SOSButton: React.FC<{ user: any, locationInfo: any, onToolClick?: (id: string) => void }> = ({ user, locationInfo, onToolClick }) => {
    const { language } = useTranslation();

    // Bypass broken global translations locally
    const t = (text: string, options?: any) => {
        if (!options) return text;
        let res = text;
        for (const key in options) {
            res = res.replace(new RegExp(`{{${key}}}`, 'g'), String(options[key]));
        }
        return res;
    };
    const [status, setStatus] = useState<SOSFlowStatus>('idle');
    const [errorMessage, setErrorMessage] = useState('');
    
    // Diagnosis State
    const [diagnosis, setDiagnosis] = useState<any>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    // Price State
    const [priceData, setPriceData] = useState<any>(null);
    const [farmerCrop, setFarmerCrop] = useState('');
    const [otherMandis, setOtherMandis] = useState<any[]>([]);

    const handleBackToHome = () => {
        setStatus('idle');
        setDiagnosis(null);
        setPriceData(null);
    };

    const handleCameraCapture = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setStatus('camera_loading');
        
        try {
            const reader = new FileReader();
            reader.readAsDataURL(file);
            reader.onload = async () => {
                const base64Image = (reader.result as string).split(',')[1];
                try {
                    const result = await diagnoseCropWithImages(base64Image, "Farmer took photo of crop using SOS button.");
                    
                    // Translate dynamic content if needed
                    if (language !== 'en') {
                        result.quick_diagnosis = await translateText(result.quick_diagnosis, language);
                        result.explain_simple = await translateText(result.explain_simple, language);
                        
                        if (result.treatment_options && result.treatment_options.length > 0) {
                            for (let i = 0; i < result.treatment_options.length; i++) {
                                result.treatment_options[i].instruction = await translateText(result.treatment_options[i].instruction, language);
                            }
                        }
                    }

                    setDiagnosis(result);
                    setStatus('diagnosis_result');

                    // Analytics tracking for Farmer Health Dashboard
                    try {
                        const key = 'farmily_crop_diagnoses';
                        const existing = JSON.parse(localStorage.getItem(key) || '[]');
                        existing.push({
                            date: new Date().toISOString(),
                            disease: result.quick_diagnosis
                        });
                        localStorage.setItem(key, JSON.stringify(existing));
                    } catch (e) {
                        console.error("Failed to log diagnosis", e);
                    }
                } catch (apiError) {
                    setErrorMessage(t('Could not analyse right now. Please try again or describe your problem to the Crop Doctor.'));
                    setStatus('error');
                }
            };
        } catch (error) {
            setErrorMessage(t('Could not analyse right now. Please try again or describe your problem to the Crop Doctor.'));
            setStatus('error');
        }
    };

    const triggerCropProblem = () => {
        setStatus('idle'); // Temporarily hide menu
        if (fileInputRef.current) {
            fileInputRef.current.click();
        }
    };

    const triggerPriceHelp = async () => {
        setStatus('price_loading');
        
        const crop = user?.primaryCrop || localStorage.getItem('farmily_primary_crop') || 'Unknown';
        setFarmerCrop(crop);

        const stateContext = locationInfo?.state || 'Unknown Set';
        const districtContext = locationInfo?.city || 'Unknown Location';
        const locationString = `${districtContext}, ${stateContext}`;

        try {
            const prompt = `You are an Indian agricultural market expert. The farmer grows ${crop} in ${locationString}. Today is ${new Date().toLocaleDateString()}. Give a realistic current fair price range for this crop in this region. Reply in this exact format only: FAIR_MIN:[number] FAIR_MAX:[number] UNIT:[kg or quintal] ADVICE:[maximum 15 words on whether to sell now]`;
            const result = await ai.models.generateContent({ model: 'gemini-3-flash-preview', contents: prompt });
            
            const text = result.text || '';
            const minMatch = text.match(/FAIR_MIN:\s*(\d+)/i);
            const maxMatch = text.match(/FAIR_MAX:\s*(\d+)/i);
            const unitMatch = text.match(/UNIT:\s*([a-zA-Z]+)/i);
            const adviceMatch = text.match(/ADVICE:\s*(.+)/i);

            if (minMatch && maxMatch && unitMatch) {
                 const min = parseInt(minMatch[1], 10);
                 const max = parseInt(maxMatch[1], 10);
                 
                 setPriceData({
                     crop: crop,
                     mandiInfo: locationString,
                     min: min,
                     max: max,
                     modal: Math.floor((min + max) / 2),
                     unit: unitMatch[1].toLowerCase() === 'quintal' ? 'quintal' : 'kg',
                     advice: adviceMatch ? adviceMatch[1] : 'Evaluate the market and sell when you get a fair offer.'
                 });
                 setOtherMandis([]); 
                 setStatus('price_result');
            } else {
                 setErrorMessage(t('Could not fetch price data for your region right now.'));
                 setStatus('error');
            }
        } catch (err) {
            setErrorMessage(t('Could not fetch price data for your region right now.'));
            setStatus('error');
        }
    };

    return (
        <>
            {/* Hidden File Input for Native Camera access */}
            <input 
                type="file" 
                accept="image/*" 
                capture="environment" 
                ref={fileInputRef} 
                className="hidden" 
                onChange={handleCameraCapture} 
            />

            {/* Permanent SOS Floating Button */}
            <div className="fixed bottom-[176px] right-4 md:right-6 md:bottom-[196px] flex flex-col items-center z-[900]">
                 <motion.button 
                    whileTap={{ scale: 0.9 }}
                    transition={{ duration: 0.15 }}
                    onClick={() => setStatus('menu')}
                    className="w-[56px] h-[56px] rounded-full flex items-center justify-center bg-[#D32F2F] text-white outline-none shadow-lg shadow-red-900/40 hover:-translate-y-1 hover:scale-105 transition-all"
                 >
                    <span className="font-['Plus_Jakarta_Sans'] font-black text-lg tracking-wider">SOS</span>
                 </motion.button>
            </div>

            {/* Bottom Sheet Menu */}
            <AnimatePresence>
                {status === 'menu' && (
                    <div className="fixed inset-0 z-[1000] flex flex-col justify-end">
                        <motion.div 
                            initial={{ opacity: 0 }} 
                            animate={{ opacity: 1 }} 
                            exit={{ opacity: 0 }} 
                            transition={{ duration: 0.2 }}
                            className="absolute inset-0 bg-black/50"
                            onClick={() => setStatus('idle')}
                        />
                        <motion.div 
                            initial={{ y: 300, opacity: 0 }}
                            animate={{ y: 0, opacity: 1 }}
                            exit={{ y: 300, opacity: 0 }}
                            transition={{ duration: 0.3, ease: "easeOut" }}
                            className="bg-white rounded-t-[20px] shadow-[0_-4px_24px_rgba(0,0,0,0.1)] relative z-10 p-5 pb-8 min-h-[45vh] flex flex-col"
                        >
                            <div className="w-10 h-1 bg-gray-300 rounded-full mx-auto mb-6"></div>
                            <h2 className="text-2xl font-['Playfair_Display'] font-bold text-gray-800 mb-6 text-center">
                                {t('What do you need help with?')}
                            </h2>

                            <motion.button 
                                whileTap={{ scale: 0.97 }}
                                whileHover={{ filter: 'brightness(0.95)' }}
                                onClick={triggerCropProblem}
                                className="w-full bg-[#FFF3F3] border-[1.5px] border-[#D32F2F] rounded-xl h-[72px] flex items-center px-4 mb-3 text-left"
                            >
                                <div className="w-10 h-10 rounded-full bg-[#FFEAEB] flex items-center justify-center mr-4 shrink-0">
                                    <svg className="w-5 h-5 text-[#D32F2F]" fill="currentColor" viewBox="0 0 20 20">
                                        <path fillRule="evenodd" d="M10 1.944A11.954 11.954 0 012.166 5C2.056 5.649 2 6.319 2 7c0 5.225 3.34 9.67 8 11.317C14.66 16.67 18 12.225 18 7c0-.682-.057-1.35-.166-1.998A11.954 11.954 0 0110 1.944zM11 14a1 1 0 11-2 0 1 1 0 012 0zm0-7a1 1 0 10-2 0v3a1 1 0 102 0V7z" clipRule="evenodd" />
                                    </svg>
                                </div>
                                <div className="flex-1">
                                    <div className="font-['Plus_Jakarta_Sans'] font-bold text-[#b71c1c] text-base">{t('My Crop Has a Problem')}</div>
                                    <div className="text-[#d32f2f]/80 text-xs font-medium font-['Plus_Jakarta_Sans']">{t('Take a photo — get instant diagnosis')}</div>
                                </div>
                            </motion.button>

                            <motion.button 
                                whileTap={{ scale: 0.97 }}
                                whileHover={{ filter: 'brightness(0.95)' }}
                                onClick={triggerPriceHelp}
                                className="w-full bg-[#FFFBF0] border-[1.5px] border-[#F57F17] rounded-xl h-[72px] flex items-center px-4 mb-3 text-left"
                            >
                                <div className="w-10 h-10 rounded-full bg-[#FFF4CD] flex items-center justify-center mr-4 shrink-0">
                                    <svg className="w-5 h-5 text-[#F57F17]" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                        <path d="M12 1v22"></path>
                                        <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path>
                                    </svg>
                                </div>
                                <div className="flex-1">
                                    <div className="font-['Plus_Jakarta_Sans'] font-bold text-[#e65100] text-base">{t('I Need Help With My Price')}</div>
                                    <div className="text-[#f57f17]/90 text-xs font-medium font-['Plus_Jakarta_Sans']">{t("See today's fair price for your crop")}</div>
                                </div>
                            </motion.button>
                            
                            <motion.button 
                                whileTap={{ scale: 0.97 }}
                                whileHover={{ filter: 'brightness(0.95)' }}
                                onClick={() => {
                                    setStatus('idle');
                                    window.dispatchEvent(new CustomEvent('farmily-navigate-language-settings'));
                                }}
                                className="w-full bg-[#F0FDF4] border-[1.5px] border-[#16A34A] rounded-xl h-[72px] flex items-center px-4 mb-3 text-left"
                            >
                                <div className="w-10 h-10 rounded-full bg-[#DCFCE7] flex items-center justify-center mr-4 shrink-0">
                                    <svg className="w-5 h-5 text-[#16A34A]" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                        <path stroke="none" d="M0 0h24v24H0z" fill="none"/>
                                        <path d="M4 5h7" />
                                        <path d="M9 3v2c0 4.418 -2.239 8 -5 8" />
                                        <path d="M5 9c0 2.144 2.952 3.908 6.7 4" />
                                        <path d="M12 20l4 -9l4 9" />
                                        <path d="M19.1 18h-6.2" />
                                    </svg>
                                </div>
                                <div className="flex-1">
                                    <div className="font-['Plus_Jakarta_Sans'] font-bold text-[#15803D] text-base">{t('Change Language')}</div>
                                    <div className="text-[#16a34a]/90 text-xs font-medium font-['Plus_Jakarta_Sans']">{t('English, हिन्दी, తెలుగు')}</div>
                                </div>
                            </motion.button>

                            <motion.button 
                                whileTap={{ scale: 0.97 }}
                                whileHover={{ filter: 'brightness(0.95)' }}
                                onClick={() => {
                                    setStatus('idle');
                                    if (onToolClick) onToolClick('emergency');
                                }}
                                className="w-full bg-[#FFF0F0] border-[1.5px] border-[#D32F2F] rounded-xl h-[72px] flex items-center px-4 mb-5 text-left"
                            >
                                <div className="w-10 h-10 rounded-full bg-[#FFEAEB] flex items-center justify-center mr-4 shrink-0">
                                    <svg className="w-6 h-6 text-[#D32F2F]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                                    </svg>
                                </div>
                                <div className="flex-1">
                                    <div className="font-['Plus_Jakarta_Sans'] font-bold text-[#b71c1c] text-base">{t('Emergency Help')}</div>
                                    <div className="text-[#d32f2f]/80 text-xs font-medium font-['Plus_Jakarta_Sans']">{t('Hospitals, call centers, relief')}</div>
                                </div>
                            </motion.button>

                            <button onClick={handleBackToHome} className="mt-auto mx-auto text-gray-400 font-bold text-sm hover:text-gray-600 transition tracking-wide font-['Plus_Jakarta_Sans']">
                                {t('Cancel')}
                            </button>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            {/* FULLSCREEN LOADING MENUS */}
            <AnimatePresence>
                {(status === 'camera_loading' || status === 'price_loading') && (
                    <motion.div 
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-[1100] bg-white flex flex-col items-center justify-center p-6"
                    >
                        <div className="w-16 h-16 border-4 border-green-100 border-t-green-600 rounded-full animate-spin mb-6"></div>
                        <h3 className="text-xl font-bold font-['Plus_Jakarta_Sans'] text-gray-800 flex items-center">
                            {status === 'camera_loading' ? t('Analysing your crop') : t('Fetching live mandi data')}
                            <span className="flex space-x-1 ml-2 mt-1.5">
                                <motion.span animate={{ opacity: [0, 1, 0] }} transition={{ repeat: Infinity, duration: 1.5, delay: 0 }} className="w-1.5 h-1.5 bg-green-600 rounded-full"></motion.span>
                                <motion.span animate={{ opacity: [0, 1, 0] }} transition={{ repeat: Infinity, duration: 1.5, delay: 0.2 }} className="w-1.5 h-1.5 bg-green-600 rounded-full"></motion.span>
                                <motion.span animate={{ opacity: [0, 1, 0] }} transition={{ repeat: Infinity, duration: 1.5, delay: 0.4 }} className="w-1.5 h-1.5 bg-green-600 rounded-full"></motion.span>
                            </span>
                        </h3>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* FULLSCREEN DIAGNOSIS RESULT */}
            <AnimatePresence>
                <div style={{ position: 'relative', zIndex: 1100, display: status === 'diagnosis_result' ? 'block' : 'none' }}>
                {status === 'diagnosis_result' && diagnosis && (
                    <motion.div 
                        initial={{ y: "100%" }}
                        animate={{ y: 0 }}
                        exit={{ y: "100%" }}
                        transition={{ type: "spring", bounce: 0, duration: 0.4 }}
                        className="fixed inset-0 bg-white z-[1100] flex flex-col overflow-y-auto border-t-[4px] border-green-600"
                    >
                        {/* Header */}
                        <div className="sticky top-0 bg-white/90 backdrop-blur-md p-4 flex items-center border-b border-gray-100 z-10 shrink-0">
                            <button onClick={handleBackToHome} className="w-10 h-10 flex items-center justify-center bg-gray-100 rounded-full hover:bg-gray-200">
                                <svg className="w-6 h-6 text-gray-800" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                                </svg>
                            </button>
                            <div className="flex-1 text-center font-bold font-['Plus_Jakarta_Sans'] text-gray-800">Crop Doctor</div>
                            <div className="w-10"></div>
                        </div>

                        <div className="p-6 pb-32 flex-1">
                             <div className="flex justify-center mb-6">
                                 {diagnosis.confidence > 80 ? (
                                    <span className="bg-green-100 text-green-700 px-4 py-1 rounded-full text-xs font-bold uppercase tracking-wide">{t('Diagnosed')}</span>
                                 ) : diagnosis.confidence > 50 ? (
                                    <span className="bg-amber-100 text-amber-700 px-4 py-1 rounded-full text-xs font-bold uppercase tracking-wide">{t('Possible Match')}</span>
                                 ) : (
                                    <span className="bg-red-100 text-red-700 px-4 py-1 rounded-full text-xs font-bold uppercase tracking-wide">{t('Unclear — Consult Expert')}</span>
                                 )}
                             </div>

                             <h2 className="text-3xl font-['Playfair_Display'] font-black text-green-900 text-center mb-4 leading-tight">
                                {diagnosis.quick_diagnosis}
                             </h2>

                             <div className="flex justify-center items-center mb-8 gap-1.5">
                                 <span className="text-xs font-semibold text-gray-500 mr-2 uppercase tracking-wide">Severity</span>
                                 {[1,2,3].map(i => (
                                     <div key={i} className={`w-2.5 h-2.5 rounded-full ${
                                         diagnosis.severity === 'High' ? 'bg-red-600' :
                                         diagnosis.severity === 'Medium' && i <= 2 ? 'bg-amber-500' :
                                         diagnosis.severity === 'Low' && i === 1 ? 'bg-green-500' : 'bg-gray-200'
                                     }`} />
                                 ))}
                             </div>

                             <div className="mb-6">
                                 <h3 className="font-['Plus_Jakarta_Sans'] font-bold text-gray-800 text-lg mb-2">{t('What you see')}</h3>
                                 <p className="text-gray-600 leading-relaxed font-medium">{t(diagnosis.explain_simple)}</p>
                             </div>

                             <div className="mb-8">
                                 <h3 className="font-['Plus_Jakarta_Sans'] font-bold text-gray-800 text-lg mb-3">{t('What to do')}</h3>
                                 <div className="space-y-3">
                                     {diagnosis.treatment_options?.map((t_opt: any, index: number) => (
                                         <div key={index} className={`p-4 rounded-xl shadow-sm border ${t_opt.type === 'Organic' ? 'bg-green-50 border-green-100 border-l-4 border-l-green-500' : 'bg-blue-50 border-blue-100 border-l-4 border-l-blue-500'}`}>
                                            <div className={`text-xs font-bold uppercase mb-1 ${t_opt.type === 'Organic' ? 'text-green-700' : 'text-blue-700'}`}>{t_opt.type} Treatment</div>
                                            <p className="text-gray-800 text-sm font-medium">{t(t_opt.instruction)}</p>
                                         </div>
                                     ))}
                                 </div>
                             </div>

                             <div>
                                 <h3 className="font-['Plus_Jakarta_Sans'] font-bold text-gray-800 text-lg mb-2">{t('How serious is this')}</h3>
                                 <p className="text-gray-600 leading-relaxed font-medium">
                                     {diagnosis.severity === 'High' ? t('Act today. The infection is severe and will destroy the harvest if untreated immediately.') : 
                                      diagnosis.severity === 'Medium' ? t('Act this week. The problem is established, you must begin treatment to prevent crop yield loss.') : 
                                      t('Monitor for now. Problem is minor, implement organic prevention over the coming days.')}
                                 </p>
                             </div>
                        </div>

                        {/* Fixed Actions Bottom Bar */}
                        <div className="fixed bottom-0 left-0 right-0 p-4 bg-white border-t flex gap-3 shadow-[0_-10px_20px_rgba(0,0,0,0.05)]">
                             <button className="flex-1 bg-white border-2 border-green-600 text-green-700 font-bold h-14 rounded-xl flex justify-center items-center">
                                 {t('Ask Crop Doctor More')}
                             </button>
                        </div>
                    </motion.div>
                )}
                </div>
            </AnimatePresence>

            {/* FULLSCREEN PRICE HELP RESULT */}
            <AnimatePresence>
                <div style={{ position: 'relative', zIndex: 1100, display: status === 'price_result' ? 'block' : 'none' }}>
                {status === 'price_result' && priceData && (
                    <motion.div 
                        initial={{ y: "100%" }}
                        animate={{ y: 0 }}
                        exit={{ y: "100%" }}
                        transition={{ type: "spring", bounce: 0, duration: 0.4 }}
                        className="fixed inset-0 bg-white z-[1100] flex flex-col overflow-y-auto"
                    >
                        {/* Gradient Header BG mapped to content */}
                        <div className="absolute top-0 left-0 right-0 h-96 bg-gradient-to-b from-[#FFF8E1] to-white -z-10"></div>
                        
                        <div className="sticky top-0 bg-[#FFF8E1]/80 backdrop-blur-md p-4 flex items-center shrink-0 z-10">
                            <button onClick={handleBackToHome} className="w-10 h-10 flex items-center justify-center bg-white/50 rounded-full hover:bg-white/80 transition shadow-sm">
                                <svg className="w-6 h-6 text-amber-900" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                                </svg>
                            </button>
                        </div>

                        <div className="px-6 py-4">
                            <h2 className="text-3xl font-['Playfair_Display'] font-black text-[#F57F17] text-center mb-1 leading-tight">
                                {priceData.crop}
                            </h2>
                            <p className="text-center font-['Plus_Jakarta_Sans'] text-amber-800/70 font-bold tracking-wide text-xs uppercase mb-10">
                                {priceData.mandiInfo}
                            </p>

                            <div className="mb-10 w-full max-w-sm mx-auto">
                                <p className="text-center font-bold text-gray-800 text-lg mb-6">{t("Today's Fair Price Range")}</p>
                                
                                <div className="relative w-full h-[18px] bg-gray-100 rounded-full flex shadow-inner">
                                    <div className="h-full bg-green-500 rounded-l-full" style={{width: '60%'}}></div>
                                    <div className="h-full bg-[#fbc02d] rounded-r-full" style={{width: '40%'}}></div>
                                    
                                    {/* Markers */}
                                    <div className="absolute top-[28px] left-0 transform -translate-x-1/2 flex flex-col items-center">
                                        <div className="text-xs text-gray-400 font-bold mb-0.5">{t('Min')}</div>
                                        <div className="font-black text-gray-800 bg-white shadow-sm border px-2 py-0.5 rounded-lg">₹{priceData.min}</div>
                                    </div>
                                    
                                    <div className="absolute top-[-10px] left-[60%] transform -translate-x-1/2 flex flex-col items-center">
                                        <div className="w-6 h-6 bg-white border-2 border-green-600 rounded-full shadow-md z-10 flex items-center justify-center">
                                            <div className="w-2 h-2 bg-green-600 rounded-full"></div>
                                        </div>
                                        <div className="font-black text-green-700 bg-green-50 border border-green-100 px-3 py-1 rounded-lg mt-2 shadow-sm text-lg">₹{priceData.modal}</div>
                                    </div>

                                    <div className="absolute top-[28px] right-0 transform translate-x-1/2 flex flex-col items-center">
                                        <div className="text-xs text-gray-400 font-bold mb-0.5">{t('Max')}</div>
                                        <div className="font-black text-gray-800 bg-white shadow-sm border px-2 py-0.5 rounded-lg">₹{priceData.max}</div>
                                    </div>
                                </div>
                            </div>

                            <div className="mt-20 text-center px-2">
                                <p className="font-['Plus_Jakarta_Sans'] font-bold text-green-900 text-2xl leading-snug">
                                    {t('You should receive between ₹{{min}} and ₹{{max}} per {{unit}} for your {{crop}} today.', { min: priceData.min, max: priceData.max, unit: priceData.unit, crop: priceData.crop })}
                                </p>
                            </div>

                            <div className="mt-8 bg-[#FFF59D] border border-[#FBC02D] p-5 rounded-2xl shadow-[0_4px_12px_rgba(24bc02d,0.2)]">
                                <div className="flex items-start">
                                    <svg className="w-6 h-6 text-[#F57F17] mr-3 mt-1 shrink-0" fill="currentColor" viewBox="0 0 20 20">
                                        <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                                    </svg>
                                    <p className="font-bold text-amber-900 text-lg leading-tight tracking-tight">
                                        {priceData.advice}
                                    </p>
                                </div>
                            </div>
                        </div>
                        
                        <div className="px-6 pb-10 mt-6 space-y-3">
                            <button className="w-full h-14 rounded-xl flex justify-center items-center font-bold text-white bg-green-600 shadow-[0_4px_16px_rgba(22,163,74,0.3)] hover:bg-green-700">
                                {t('Talk to a Buyer')}
                            </button>
                        </div>
                    </motion.div>
                )}
                </div>
            </AnimatePresence>

            {/* FULLSCREEN ERROR MENU */}
            <AnimatePresence>
                {status === 'error' && (
                    <motion.div 
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-[1100] bg-white flex flex-col items-center justify-center p-6 text-center"
                    >
                        <div className="w-16 h-16 bg-red-100 text-red-600 rounded-full flex items-center justify-center mb-6">
                            <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                        </div>
                        <h3 className="text-xl font-bold font-['Plus_Jakarta_Sans'] text-gray-800 mb-2">
                             {t('Oops, something went wrong')}
                        </h3>
                        <p className="text-gray-500 font-medium mb-10 max-w-xs">{errorMessage}</p>

                        <button onClick={handleBackToHome} className="w-full max-w-xs h-14 bg-gray-100 font-bold text-gray-700 rounded-xl mb-4 hover:bg-gray-200">
                            {t('Cancel')}
                        </button>
                        <button className="w-full max-w-xs h-14 bg-green-50 text-green-700 border border-green-200 font-bold rounded-xl hover:bg-green-100">
                            {t('Open Crop Doctor')}
                        </button>
                    </motion.div>
                )}
            </AnimatePresence>
        </>
    );
};
