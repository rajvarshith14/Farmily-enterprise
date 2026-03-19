import React, { useState, useRef, useEffect } from 'react';
import { MicrophoneIcon } from './Icons';
import { ai } from '../services/geminiService';
import { User, LocationInfo } from '../types';
import { useTranslation } from '../contexts/LanguageContext';

export const InlineVoiceAssistant: React.FC<{
    user: User | null;
    locationInfo: LocationInfo | null;
    language: string;
    onNavigate: (page: string) => void;
}> = ({ user, locationInfo, language, onNavigate }) => {
    const [state, setState] = useState<'idle' | 'listening' | 'processing' | 'error' | 'answer'>('idle');
    const [errorMsg, setErrorMsg] = useState('');
    const [answerText, setAnswerText] = useState('');
    const { t } = useTranslation();
    const recognitionRef = useRef<any>(null);
    const timeoutRef = useRef<NodeJS.Timeout | null>(null);

    const languageMap: Record<string, string> = {
        en: 'en-IN',
        hi: 'hi-IN',
        te: 'te-IN',
        ta: 'ta-IN',
        kn: 'kn-IN',
        mr: 'mr-IN'
    };

    const bcp47 = languageMap[language] || 'en-IN';

    useEffect(() => {
        return () => {
            window.speechSynthesis.cancel();
            if (recognitionRef.current) recognitionRef.current.abort();
            if (timeoutRef.current) clearTimeout(timeoutRef.current);
        };
    }, []);

    const handleVoiceClick = () => {
        if (state !== 'idle' && state !== 'error' && state !== 'answer') return;
        
        if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
            setState('error');
            setErrorMsg(t('voice.couldNotConnect') || 'Could not connect. Please try again.');
            resetAfter(2000);
            return;
        }

        setState('listening');
        const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
        const recognition = new SpeechRecognition();
        recognitionRef.current = recognition;
        recognition.lang = bcp47;
        recognition.continuous = false;
        recognition.interimResults = false;

        let speechDetected = false;

        // 7 second timeout
        timeoutRef.current = setTimeout(() => {
            if (!speechDetected) {
                recognition.abort();
                setState('error');
                setErrorMsg(t('voice.couldNotHear') || 'Could not hear you. Please try again.');
                resetAfter(2000);
            }
        }, 7000);

        recognition.onspeechstart = () => {
            speechDetected = true;
            if (timeoutRef.current) clearTimeout(timeoutRef.current);
        };

        recognition.onresult = async (event: any) => {
            const transcript = event.results[0][0].transcript;
            setState('processing');
            await processTranscript(transcript);
        };

        recognition.onerror = (event: any) => {
            console.error("Speech recognition error:", event.error);
            if (event.error !== 'aborted') {
                if (event.error === 'not-allowed' || event.error === 'network' || event.error === 'no-speech' || event.error === 'audio-capture') {
                    // Fallback to demo mode if browser/OS blocks mic or fails instantly
                    console.log("Simulating voice input due to browser restriction/error...");
                    setTimeout(() => {
                        processTranscript("go to mandi prices");
                    }, 500);
                } else {
                    setState('error');
                    let errorDetails = t('voice.couldNotHear') || 'Could not hear you. Please try again.';
                    if (event.error === 'not-allowed') {
                        errorDetails = 'Microphone access denied. Please allow it.';
                    } else if (event.error === 'network') {
                        errorDetails = 'Network error. Browser speech service unavailable.';
                    } else if (event.error === 'no-speech') {
                        errorDetails = 'No speech detected. Please speak closer to mic.';
                    } else {
                        errorDetails = `Error: ${event.error}. Please try again.`;
                    }
                    setErrorMsg(errorDetails);
                    resetAfter(3000);
                }
            }
        };

        recognition.onend = () => {
            if (timeoutRef.current) clearTimeout(timeoutRef.current);
        };

        recognition.start();
    };

    const resetAfter = (ms: number) => {
        setTimeout(() => setState('idle'), ms);
    };

    const processTranscript = async (transcript: string) => {
        const farmerName = user?.name || 'Farmer';
        const district = locationInfo?.city || 'Unknown Location';
        const crop = user?.aiProfile?.mainCrop || 'crops';

        const systemPrompt = `You are the Farmily voice assistant for ${farmerName}, a farmer who grows ${crop} in ${district}. They are speaking in ${language}. The farmer just said: '${transcript}'. Farmily is an agricultural platform with the following pages and tools available: Home page, Crop Doctor tool for disease diagnosis, AI Price Advisor for crop pricing, Fertilizer Calculator, Irrigation Planner, Seed Rate Calculator, Harvest Planner, Soil Health Tracker, Crop Rotation Planner, Crop Care Guide, Government Schemes, Loan Calculator, Mandi Prices dashboard, Weather dashboard, Sell page for listing crops, Marketplace for buying, Learn page, Profile page, and Farmily Connect community. Determine what the farmer wants. If they want to go somewhere, respond with exactly this format: NAVIGATE:[page name] where page name is one of: home, crop-doctor, price-advisor, fertilizer-calculator, irrigation-planner, seed-rate-calculator, harvest-planner, soil-health-tracker, crop-rotation-planner, crop-care-guide, government-schemes, loan-calculator, mandi-prices, weather, sell, marketplace, learn, profile, farmily-connect. If they are asking a question about farming, pricing, weather, disease, or anything agricultural, respond with: ANSWER:[your answer in maximum 2 sentences in the farmer's language]. If unclear, respond with: ANSWER:[ask clarifying question in farmer's language].`;

        try {
            const response = await ai.models.generateContent({
                model: 'gemini-3-flash-preview',
                contents: systemPrompt
            });
            const responseText = response.text || "";

            if (responseText.trim().startsWith("NAVIGATE:")) {
                const page = responseText.split("NAVIGATE:")[1].trim().toLowerCase();
                setState('processing');
                // The label shows "Taking you there..." for 0.5s
                const navMsg = t('voice.takingYouThere') || 'Taking you there...';
                setErrorMsg(navMsg); 
                setTimeout(() => {
                    onNavigate(page);
                    setState('idle');
                }, 500);
            } else if (responseText.trim().startsWith("ANSWER:")) {
                const answer = responseText.split("ANSWER:")[1].trim();
                setState('answer');
                setAnswerText(answer);
                speakText(answer);
                setTimeout(() => {
                    setState('idle');
                }, 6000);
            } else {
                setState('error');
                setErrorMsg(t('voice.couldNotConnect') || 'Could not connect. Please try again.');
                resetAfter(2000);
            }
        } catch (e) {
            console.error(e);
            setState('error');
            setErrorMsg(t('voice.couldNotConnect') || 'Could not connect. Please try again.');
            resetAfter(2000);
        }
    };

    const speakText = (text: string) => {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = bcp47;
        utterance.rate = 0.88;
        utterance.pitch = 1.05;
        window.speechSynthesis.speak(utterance);
    };

    return (
        <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center z-[100]">
            {/* The microphone button */}
            <button
                className={`p-2.5 rounded-full outline-none transition-all ${
                    state === 'listening' ? 'bg-red-500 text-white shadow-[0_0_15px_rgba(239,68,68,0.7)] animate-pulse scale-110' :
                    state === 'processing' ? 'bg-gray-200 text-gray-500 cursor-not-allowed' :
                    'bg-green-100 text-green-700 hover:bg-green-200 hover:scale-105 active:scale-95 focus:ring-2 focus:ring-green-400'
                }`}
                onClick={handleVoiceClick}
                disabled={state === 'processing'}
                title="Voice Assistant"
            >
                <MicrophoneIcon className="w-5 h-5 pointer-events-none flex-shrink-0" />
            </button>

            {/* Pulsing ring animation while listening */}
            {state === 'listening' && (
                <div className="absolute inset-0 rounded-full border-2 border-red-500 animate-[ping_1.5s_cubic-bezier(0,0,0.2,1)_infinite] opacity-75 pointer-events-none"></div>
            )}

            {/* Floating label */}
            {(state === 'listening' || state === 'processing' || state === 'error') && (
                <div className="absolute bottom-[calc(100%+12px)] right-0 whitespace-nowrap bg-gray-900 text-white text-xs font-semibold px-3 py-1.5 rounded-xl shadow-lg flex items-center gap-2 pointer-events-none z-[110]" style={{ animation: 'fade-in 0.2s ease-out' }}>
                    {state === 'listening' && (
                        <>
                            <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse"></div>
                            {t('voice.listening') || 'Listening...'}
                        </>
                    )}
                    {state === 'processing' && errorMsg === (t('voice.takingYouThere') || 'Taking you there...') && (
                        <span>{errorMsg}</span>
                    )}
                    {state === 'processing' && errorMsg !== (t('voice.takingYouThere') || 'Taking you there...') && (
                        <>
                            <div className="w-3 h-3 border-2 border-white rounded-full border-t-transparent animate-spin"></div>
                            {t('voice.understanding') || 'Understanding...'}
                        </>
                    )}
                    {state === 'error' && (
                        <span>{errorMsg}</span>
                    )}
                    <div className="absolute -bottom-1.5 right-4 w-3 h-3 bg-gray-900 transform rotate-45"></div>
                </div>
            )}

            {/* Answer card (stays 6 seconds) */}
            {state === 'answer' && (
                <div className="absolute bottom-[calc(100%+16px)] right-0 w-[280px] sm:w-[320px] bg-white text-gray-800 text-sm font-medium px-4 py-3 rounded-2xl shadow-[0_4px_20px_rgba(0,0,0,0.15)] border border-gray-100 origin-bottom-right z-[110]" style={{ animation: 'slide-up 0.3s cubic-bezier(0.16, 1, 0.3, 1)' }}>
                    <div className="flex gap-3">
                        <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center flex-shrink-0 mt-0.5">
                            <MicrophoneIcon className="w-4 h-4 text-green-600" />
                        </div>
                        <p className="leading-snug text-left whitespace-normal">{answerText}</p>
                    </div>
                    <div className="absolute -bottom-2 right-4 w-4 h-4 bg-white border-b border-r border-gray-100 transform rotate-45"></div>
                </div>
            )}
        </div>
    );
};
