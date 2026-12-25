import React, { useState, useRef } from 'react';
import { CameraIcon, ShieldCheckIcon, LeafIcon, AlertIcon } from './Icons';
import { diagnoseCropWithImages } from '../services/geminiService';
import { CropDiagnosisResult, FarmerAIProfile } from '../types';
import { useTranslation } from '../contexts/LanguageContext';
import { InlineAIGuidance } from './InlineAIGuidance';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { TutorialOverlay } from './tutorial/TutorialOverlay';

interface CropClinicModalProps {
    onClose: () => void;
    onDiscussWithDoctor?: (diagnosisText: string) => void;
}

export const CropClinicModal: React.FC<CropClinicModalProps> = ({ onClose, onDiscussWithDoctor }) => {
    const { t } = useTranslation();
    const [userProfile, setUserProfile] = useState<FarmerAIProfile | null>(() => {
        const stored = localStorage.getItem('farmily_ai_profile');
        return stored ? JSON.parse(stored) : null;
    });

    const [imageFiles, setImageFiles] = useState<File[]>([]);
    const [imagePreviewUrl, setImagePreviewUrl] = useState<string | null>(null);
    const [clinicStep, setClinicStep] = useState<'capture' | 'instant_scan' | 'results'>('capture');
    const [diagnosis, setDiagnosis] = useState<CropDiagnosisResult | null>(null);
    const [forceReplayTutorial, setForceReplayTutorial] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleImageCapture = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setImageFiles([file]);
            const url = URL.createObjectURL(file);
            setImagePreviewUrl(url);

            const reader = new FileReader();
            reader.onloadend = () => {
                const base64String = reader.result as string;
                const base64Data = base64String.split(',')[1];
                startDiagnosisFlow(base64Data);
            };
            reader.readAsDataURL(file);
        }
    };

    const startDiagnosisFlow = async (base64: string) => {
        setClinicStep('instant_scan');
        try {
            const result = await diagnoseCropWithImages(base64, "Please diagnose this crop image holistically.");
            if (!result || !result.quick_diagnosis) {
                throw new Error("Diagnosis failed or returned empty data.");
            }
            setDiagnosis(result);
            setClinicStep('results');
        } catch (err) {
            console.error(err);
            alert("Failed to diagnose image. Please try another clearer image.");
            setClinicStep('capture');
        }
    };

    const currentSeverityColor = () => {
        if (!diagnosis) return 'bg-gray-100 text-gray-800 border-gray-200';
        if (diagnosis.severity === 'High') return 'bg-red-50 text-red-700 border-red-200';
        if (diagnosis.severity === 'Medium') return 'bg-amber-50 text-amber-700 border-amber-200';
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
    };

    const redPulseIcon = L.divIcon({
        className: 'custom-pulse-icon',
        html: `<div class="relative w-3 h-3 flex items-center justify-center">
      <div class="w-3 h-3 bg-red-500 rounded-full animate-pulse shadow-[0_0_20px_rgba(239,68,68,1)] absolute z-10"></div>
      <span class="absolute w-8 h-8 bg-red-500 rounded-full opacity-30 animate-ping" style="animation-duration: 2s"></span>
    </div>`,
        iconSize: [12, 12],
        iconAnchor: [6, 6]
    });

    const amberPulseIcon = L.divIcon({
        className: 'custom-pulse-icon',
        html: `<div class="relative w-3 h-3 flex items-center justify-center">
      <div class="w-3 h-3 bg-amber-400 rounded-full animate-pulse shadow-[0_0_20px_rgba(251,191,36,1)] absolute z-10"></div>
      <span class="absolute w-8 h-8 bg-amber-400 rounded-full opacity-30 animate-ping" style="animation-duration: 2.5s"></span>
    </div>`,
        iconSize: [12, 12],
        iconAnchor: [6, 6]
    });

    const emeraldPulseIcon = L.divIcon({
        className: 'custom-pulse-icon',
        html: `<div class="relative w-3 h-3 flex items-center justify-center">
      <div class="w-2.5 h-2.5 bg-emerald-400 rounded-full animate-pulse shadow-[0_0_20px_rgba(52,211,153,1)] absolute z-10"></div>
      <span class="absolute w-7 h-7 bg-emerald-400 rounded-full opacity-30 animate-ping" style="animation-duration: 3s"></span>
    </div>`,
        iconSize: [12, 12],
        iconAnchor: [6, 6]
    });

    const diseaseSignals = [
        { id: 1, crop: "Tomato", disease: "Leaf Blight", lat: 17.0575, lng: 79.2684, district: "Nalgonda", risk: "High", reports: 12, icon: redPulseIcon, riskStyle: "bg-red-100 text-red-700" },
        { id: 2, crop: "Cotton", disease: "Aphids", lat: 17.9689, lng: 79.5941, district: "Warangal", risk: "Moderate", reports: 6, icon: amberPulseIcon, riskStyle: "bg-amber-100 text-amber-700" },
        { id: 3, crop: "Rice", disease: "Stem Borer", lat: 18.4386, lng: 79.1288, district: "Karimnagar", risk: "Low", reports: 2, icon: emeraldPulseIcon, riskStyle: "bg-emerald-100 text-emerald-700" }
    ];

    // Improved SVG Polygon mimicking the map of India
    const IndiaMapPath = "M150,10 C160,25 170,50 175,60 C200,60 230,80 250,90 C270,100 290,120 310,125 C320,130 315,145 300,150 C280,155 270,170 260,190 C250,220 230,280 210,330 C190,380 170,430 160,450 C150,430 130,380 110,330 C90,280 70,220 60,190 C50,170 30,155 10,150 C-5,145 -5,130 10,125 C30,120 50,100 70,90 C90,80 120,60 145,60 C150,50 160,25 150,10 Z";

    return (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-end sm:items-center justify-center animate-fade-in p-0 sm:p-4 backdrop-blur-sm font-['Poppins']">
            <div className="bg-slate-50 w-full max-w-lg h-[90vh] sm:h-auto sm:max-h-[90vh] rounded-t-3xl sm:rounded-3xl flex flex-col shadow-2xl overflow-hidden relative animate-slide-up">

                {/* Clinic Header */}
                <div className="bg-gradient-to-r from-teal-600 to-emerald-600 p-5 flex items-center justify-between shadow-sm relative z-10 text-white shrink-0">
                    <div className="flex items-center gap-3">
                        <div className="bg-white/20 p-2 rounded-xl backdrop-blur-sm">
                            <CameraIcon className="w-5 h-5" />
                        </div>
                        <div>
                            <h2 className="font-extrabold text-lg tracking-tight leading-tight">Farm Clinic</h2>
                            <p className="text-[10px] text-emerald-100 font-medium">Visual Diagnostics & Map</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-3">
                        <button onClick={() => setForceReplayTutorial(prev => !prev)} className="text-[10px] underline text-emerald-100 hover:text-white">
                            {t('tutorial.showMeAgain')}
                        </button>
                        <button onClick={onClose} className="bg-white/20 text-white w-8 h-8 rounded-full flex items-center justify-center hover:bg-white/30 text-lg leading-none pb-1 font-bold shadow-sm">
                            &times;
                        </button>
                    </div>
                </div>

                <div className="flex-1 overflow-y-auto relative p-4 scroll-smooth">
                    <TutorialOverlay toolId="crop-doctor" forceReplay={forceReplayTutorial} />
                    <InlineAIGuidance 
                        toolName="Crop Clinic" 
                        userProfile={userProfile} 
                        validationError={null} 
                        toolResult={diagnosis} 
                        inputValues={{ step: clinicStep }} 
                    />

                    {clinicStep === 'capture' && (
                        <div className="h-full flex flex-col pt-2 pb-8 animate-fade-in space-y-6">

                            {/* 1. EXISTING SCANNER UPLOAD SECTION (EXACT RESTORATION) */}
                            <div className="bg-white p-5 rounded-3xl shadow-sm border border-slate-200 text-center relative overflow-hidden shrink-0">
                                <div className="absolute -top-10 -right-10 w-32 h-32 bg-emerald-50 rounded-full blur-2xl opacity-60 pointer-events-none"></div>
                                <div className="w-20 h-20 bg-emerald-100 rounded-2xl flex items-center justify-center mb-4 relative mx-auto transform rotate-3 shadow-inner">
                                    <CameraIcon className="w-8 h-8 text-emerald-600" />
                                </div>
                                <h3 className="text-xl font-black text-slate-800 mb-1">Diagnose Your Crop</h3>
                                <p className="text-slate-500 font-medium text-[11px] leading-relaxed mb-6 max-w-[250px] mx-auto">
                                    Upload a photo of a sick leaf. Our AI Farm Clinic will instantly detect diseases and recommend treatments.
                                </p>
                                <button
                                    id="tutorial-crop-doctor-camera"
                                    onClick={() => fileInputRef.current?.click()}
                                    className="w-full py-4 bg-emerald-600 text-white rounded-2xl font-black text-sm shadow-[0_4px_15px_rgba(5,150,105,0.3)] hover:shadow-lg hover:-translate-y-0.5 hover:bg-emerald-700 transition-all active:scale-95 mx-auto block"
                                >
                                    Scan Crop Photo
                                </button>
                                <input type="file" accept="image/*" className="hidden" ref={fileInputRef} onChange={handleImageCapture} />

                                <div className="mt-5 flex justify-center gap-4 text-[10px] font-bold text-slate-400 bg-slate-50 p-2 rounded-xl">
                                    <span className="flex items-center"><ShieldCheckIcon className="w-3.5 h-3.5 mr-1 text-emerald-500" /> Private</span>
                                    <span className="flex items-center"><LeafIcon className="w-3.5 h-3.5 mr-1 text-emerald-500" /> ~2s AI Analysis</span>
                                </div>
                            </div>

                            {/* Title & Description Above Map */}
                            <div className="px-1 text-center sm:text-left">
                                <h2 className="text-lg font-black text-slate-800 mb-1.5">Regional Crop Disease Monitoring</h2>
                                <p className="text-xs text-slate-500 font-medium leading-relaxed">
                                    This map shows crop diseases detected by Farmily users in nearby regions. The signals are generated when farmers use Farm Clinic to diagnose plant issues. Pulses indicate areas where similar crop diseases are being reported.
                                </p>
                            </div>

                            {/* 2. CROP DISEASE MAP */}
                            <div className="bg-slate-900 rounded-3xl p-5 shadow-xl relative overflow-hidden border border-slate-800 shrink-0">
                                <div className="absolute inset-0 opacity-15 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-teal-500 via-slate-900 to-black pointer-events-none"></div>

                                <h3 className="text-white font-black text-xs mb-4 relative z-10 flex items-center justify-between tracking-wide">
                                    <span className="flex items-center gap-2">
                                        <div className="relative flex h-2.5 w-2.5">
                                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                                            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
                                        </div>
                                        LIVE DISEASE MAP
                                    </span>
                                    <span className="bg-slate-800 text-slate-300 text-[9px] px-2 py-1 rounded font-bold uppercase tracking-widest border border-slate-700">India</span>
                                </h3>

                                {/* Interactive React-Leaflet Container */}
                                <div className="relative h-72 w-full bg-slate-800/40 rounded-2xl border border-slate-700/50 overflow-hidden backdrop-blur-sm shadow-inner group mb-4 isolate z-0">
                                    <MapContainer center={[17.8, 79.3]} zoom={7} scrollWheelZoom={true} style={{ height: '100%', width: '100%' }} className="font-['Poppins']">
                                        <TileLayer
                                            attribution='&copy; CARTO'
                                            url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
                                        />
                                        {diseaseSignals.map(signal => (
                                            <Marker key={signal.id} position={[signal.lat, signal.lng]} icon={signal.icon}>
                                                <Popup className="font-['Poppins'] border-none rounded-xl" closeButton={false} autoPanPadding={[20, 20]}>
                                                    <div className="text-slate-800 p-1 min-w-[150px]">
                                                        <h4 className={`font-black text-[10px] px-2 py-0.5 rounded uppercase w-max mb-1.5 inline-block ${signal.riskStyle}`}>{signal.risk} Risk</h4>
                                                        <p className="font-bold text-sm leading-tight mb-1">{signal.crop} {signal.disease}</p>
                                                        <p className="text-[10px] text-slate-500 font-medium m-0 leading-tight">Location: {signal.district} District</p>
                                                        <p className="text-[9px] text-slate-400 font-medium m-0 mt-0.5 leading-tight">Lat: {signal.lat.toFixed(4)}, Lng: {signal.lng.toFixed(4)}</p>
                                                        <p className="text-[10px] text-slate-600 font-bold m-0 mt-2">Reports: {signal.reports} farmers</p>
                                                    </div>
                                                </Popup>
                                            </Marker>
                                        ))}
                                    </MapContainer>
                                </div>
                                {/* Map Footer Explanation */}
                                <div className="mt-4 bg-slate-800/50 p-4 rounded-xl border border-slate-700 relative z-10">
                                    <p className="text-[10px] font-bold text-slate-300 uppercase tracking-widest mb-1.5 flex items-center opacity-80">
                                        <span className="w-1.5 h-1.5 rounded-full bg-slate-400 mr-2"></span> Purpose of this map:
                                    </p>
                                    <ul className="text-[11px] font-medium text-slate-400 space-y-1.5 pl-3 border-l border-slate-700">
                                        <li className="flex items-center before:content-['•'] before:mr-2 before:text-slate-500">Helps detect disease outbreaks early</li>
                                        <li className="flex items-center before:content-['•'] before:mr-2 before:text-slate-500">Shows what is spreading nearby</li>
                                        <li className="flex items-center before:content-['•'] before:mr-2 before:text-slate-500">Encourages quick crop checks</li>
                                    </ul>
                                </div>
                            </div>

                            {/* 3. RECENT ALERTS LIST */}
                            <div className="px-1 shrink-0 pb-4">
                                <h3 className="text-sm font-black text-slate-800 mb-3 flex items-center">
                                    <AlertIcon className="w-4 h-4 text-amber-500 mr-2" /> Recent Alerts Near You
                                </h3>

                                <div className="grid grid-cols-1 gap-2.5">
                                    <div className="bg-white p-3 rounded-2xl border-l-4 border-red-500 shadow-sm flex flex-col">
                                        <div className="flex justify-between items-start mb-1">
                                            <h4 className="font-bold text-slate-800 text-xs flex items-center">
                                                <span className="w-1.5 h-1.5 rounded-full bg-red-500 mr-1.5 animate-pulse"></span> Tomato Leaf Blight
                                            </h4>
                                            <span className="text-[9px] font-black bg-red-50 text-red-600 px-1.5 py-0.5 rounded uppercase">High Risk</span>
                                        </div>
                                        <p className="text-[11px] text-slate-500 font-medium pl-3">Nalgonda District</p>
                                    </div>

                                    <div className="bg-white p-3 rounded-2xl border-l-4 border-amber-400 shadow-sm flex flex-col">
                                        <div className="flex justify-between items-start mb-1">
                                            <h4 className="font-bold text-slate-800 text-xs flex items-center">
                                                <span className="w-1.5 h-1.5 rounded-full bg-amber-400 mr-1.5 animate-pulse"></span> Cotton Aphids
                                            </h4>
                                            <span className="text-[9px] font-black bg-amber-50 text-amber-600 px-1.5 py-0.5 rounded uppercase">Moderate Risk</span>
                                        </div>
                                        <p className="text-[11px] text-slate-500 font-medium pl-3">Warangal District</p>
                                    </div>
                                </div>
                            </div>

                        </div>
                    )}

                    {/* STEP 2: SCANNING */}
                    {clinicStep === 'instant_scan' && (
                        <div id="tutorial-crop-doctor-loading" className="h-full flex flex-col items-center justify-center py-8 text-center animate-fade-in max-w-md mx-auto">
                            <div className="relative w-48 h-48 rounded-3xl overflow-hidden shadow-2xl mb-6 border-4 border-white mx-auto ring-4 ring-emerald-50">
                                <img src={imagePreviewUrl!} alt="Crop scan" className="w-full h-full object-cover filter brightness-75 blur-[2px] transform scale-105" />
                                <div className="absolute inset-0 bg-gradient-to-b from-transparent via-emerald-400/50 to-transparent h-16 w-full animate-[scan-y_1.5s_ease-in-out_infinite] shadow-[0_0_20px_rgba(52,211,153,0.8)]"></div>
                                <div className="absolute inset-0 border-2 border-emerald-400/40 rounded-3xl m-3">
                                    <div className="absolute top-0 left-0 w-3 h-3 border-t-4 border-l-4 border-emerald-400 rounded-tl-lg"></div>
                                    <div className="absolute top-0 right-0 w-3 h-3 border-t-4 border-r-4 border-emerald-400 rounded-tr-lg"></div>
                                    <div className="absolute bottom-0 left-0 w-3 h-3 border-b-4 border-l-4 border-emerald-400 rounded-bl-lg"></div>
                                    <div className="absolute bottom-0 right-0 w-3 h-3 border-b-4 border-r-4 border-emerald-400 rounded-br-lg"></div>
                                </div>
                            </div>
                            <div className="bg-white p-5 rounded-2xl shadow-lg w-full border border-slate-100 relative overflow-hidden mx-auto">
                                <div className="absolute top-0 left-0 w-full h-1 bg-slate-100">
                                    <div className="h-full bg-emerald-500 animate-[progress_2s_ease-in-out_infinite] w-2/3 rounded-full"></div>
                                </div>
                                <h3 className="text-base font-black text-slate-800 mb-1">Analyzing Image...</h3>
                                <p className="text-xs font-medium text-slate-500 flex items-center justify-center gap-1.5">
                                    <span className="w-3 h-3 rounded-full border-2 border-emerald-500 border-t-transparent animate-spin"></span>
                                    Running clinical checks against database
                                </p>
                            </div>
                        </div>
                    )}

                    {/* STEP 3: RESULTS */}
                    {clinicStep === 'results' && diagnosis && (
                        <div id="tutorial-crop-doctor-result" className="space-y-4 animate-fade-in pb-4">
                            <div className="relative h-40 rounded-2xl overflow-hidden shadow-md group">
                                <img src={imagePreviewUrl!} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent"></div>
                                <button onClick={() => setClinicStep('capture')} className="absolute bottom-3 right-3 bg-white/20 backdrop-blur-md px-3 py-1.5 rounded-xl text-[10px] font-bold text-white hover:bg-white/40 shadow-lg rings-2 ring-white/30 transition-all">
                                    Retake Photo
                                </button>
                            </div>

                            <div className={`p-4 rounded-3xl border-2 shadow-sm relative overflow-hidden ${currentSeverityColor()}`}>
                                <div className="flex justify-between items-start mb-3">
                                    <div>
                                        <h3 className="text-[10px] font-black uppercase tracking-[0.1em] opacity-70 mb-1 flex items-center">
                                            Analysis Complete <ShieldCheckIcon className="w-3 h-3 ml-1" />
                                        </h3>
                                        <h2 className="text-xl sm:text-2xl font-black tracking-tight leading-tight">{diagnosis.quick_diagnosis}</h2>
                                    </div>
                                    <div className="bg-white/60 backdrop-blur-md px-3 py-2 rounded-2xl text-center min-w-[50px] shadow-sm">
                                        <p className="text-[8px] uppercase font-bold opacity-70 mb-0">Conf.</p>
                                        <p className="text-base font-black">{diagnosis.confidence}%</p>
                                    </div>
                                </div>
                                <p className="text-xs font-bold opacity-90 leading-relaxed italic border-l-4 border-current pl-3 mb-4">
                                    "{diagnosis.explain_simple}"
                                </p>
                                <div className="bg-white/70 backdrop-blur-md rounded-2xl p-3 shadow-sm">
                                    <h4 className="text-[10px] font-black uppercase tracking-wider mb-2 opacity-90 flex items-center">
                                        <AlertIcon className="w-4 h-4 mr-1.5" /> First 24 Hours Action Plan
                                    </h4>
                                    <ul className="space-y-1.5">
                                        {diagnosis.action_plan?.map((action, i) => (
                                            <li key={i} className="flex items-start text-xs font-medium">
                                                <div className="mt-0.5 mr-2 w-2 h-2 rounded-full bg-white border border-current shadow-inner flex-shrink-0"></div>
                                                <span className="leading-snug">{action}</span>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            </div>

                            {/* Treatment Options */}
                            <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-4 space-y-4">
                                <div>
                                    <h4 className="text-sm font-black text-slate-800 mb-3 flex items-center">
                                        <LeafIcon className="w-4 h-4 mr-2 text-emerald-500" /> Professional Treatment
                                    </h4>
                                    <div className="space-y-3">
                                        {diagnosis.treatment_options?.map((opt, i) => (
                                            <div key={i} className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                                                <span className={`inline-block px-2 py-1 rounded-md text-[9px] font-black uppercase tracking-wider mb-1.5 ${opt.type === 'Organic' ? 'bg-green-100 text-green-700' : 'bg-blue-100 text-blue-700'}`}>
                                                    {opt.type} Protocol
                                                </span>
                                                <p className="text-xs text-slate-700 font-medium leading-relaxed">{opt.instruction}</p>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                {/* Footer Sticky Actions */}
                {clinicStep === 'results' && (
                    <div className="bg-white border-t border-slate-200 p-4 shrink-0 shadow-[0_-5px_20px_rgba(0,0,0,0.05)] sticky bottom-0 z-30">
                        <button
                            onClick={() => {
                                if (onDiscussWithDoctor) {
                                    onDiscussWithDoctor(`My crop was diagnosed with: ${diagnosis?.quick_diagnosis}. Can you help me manage this?`);
                                } else {
                                    onClose();
                                }
                            }}
                            className="w-full py-3.5 bg-slate-900 text-white rounded-2xl text-sm font-black tracking-wide hover:shadow-xl hover:bg-slate-800 active:scale-95 transition-all text-center block"
                        >
                            Discuss with Crop Doctor
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};
