
import React, { useState, useRef, useEffect } from 'react';
import { MicrophoneIcon } from './Icons';
import { callAI } from '../src/utils/aiWithFallback';
import { readAIProfile } from '../services/aiProfileStorage';
import { User, LocationInfo } from '../types';
import { useTranslation, Language } from '../contexts/LanguageContext';

// --- Language Configuration ---
const LANGUAGE_CODES: Record<string, string> = {
    en: 'en-IN',
    hi: 'hi-IN',
    te: 'te-IN',
    ta: 'ta-IN',
    kn: 'kn-IN',
    mr: 'mr-IN',
    bn: 'bn-IN',
    gu: 'gu-IN',
    ml: 'ml-IN',
    pa: 'pa-IN',
    or: 'or-IN',
    as: 'as-IN',
    ur: 'ur-IN'
};

// --- Navigation Intents Map ---
const NAVIGATION_INTENTS: Record<string, string> = {
    'price advisor': 'price-advisor',
    'crop doctor': 'crop-doctor',
    'government schemes': 'govt-schemes',
    'weather': 'weather',
    'mandi prices': 'mandi-prices',
    'crop care': 'crop-care',
    'fertilizer calculator': 'fertilizer-calc',
    'crop calendar': 'crop-calendar',
    'more tools': 'more',
    'loan calculator': 'loan-calculator',
    'irrigation planner': 'irrigation-planner',
    'seed rate calculator': 'seed-rate-calculator',
    'harvest planner': 'harvest-planner',
    'soil health tracker': 'soil-health-tracker',
    'crop rotation planner': 'crop-rotation-planner',
    'sell': 'sell',
    'market': 'market',
    'marketplace': 'market',
    'home': 'home',
    'learn': 'learn',
    'profile': 'profile',
    'connect': 'connect',
    'farmily connect': 'connect'
};

// --- Error Translations ---
const ERROR_MESSAGES: Record<string, Record<string, string>> = {
    en: {
        notSupported: 'Voice not available on this browser',
        couldNotHear: 'Could not hear you. Try again.',
        couldNotConnect: 'Could not connect. Try again.',
        listening: 'Listening...',
        understanding: 'Understanding...',
        takingYouThere: 'Taking you there...'
    },
    hi: {
        notSupported: 'इस ब्राउज़र पर वॉयस उपलब्ध नहीं',
        couldNotHear: 'आपको सुन नहीं सका। पुनः प्रयास करें।',
        couldNotConnect: 'कनेक्ट नहीं हो सका। पुनः प्रयास करें।',
        listening: 'सुन रहा हूँ...',
        understanding: 'समझ रहा हूँ...',
        takingYouThere: 'ले जा रहा हूँ...'
    },
    te: {
        notSupported: 'ఈ బ్రౌజర్‌లో వాయిస్ అందుబాటులో లేదు',
        couldNotHear: 'మిమ్మల్ని వినలేకపోయాను. మళ్లీ ప్రయత్నించండి.',
        couldNotConnect: 'కనెక్ట్ కాలేదు. మళ్లీ ప్రయత్నించండి.',
        listening: 'వింటున్నాను...',
        understanding: 'అర్థం చేసుకుంటున్నాను...',
        takingYouThere: 'తీసుకువెళ్తున్నాను...'
    },
    ta: {
        notSupported: 'இந்த உலாவியில் குரல் கிடைக்கவில்லை',
        couldNotHear: 'உங்களை கேட்க முடியவில்லை. மீண்டும் முயற்சிக்கவும்.',
        couldNotConnect: 'இணைக்க முடியவில்லை. மீண்டும் முயற்சிக்கவும்.',
        listening: 'கேட்கிறது...',
        understanding: 'புரிகிறது...',
        takingYouThere: 'அழைத்துச் செல்கிறது...'
    },
    kn: {
        notSupported: 'ಈ ಬ್ರೌಸರ್‌ನಲ್ಲಿ ಧ್ವನಿ ಲಭ್ಯವಿಲ್ಲ',
        couldNotHear: 'ನಿಮ್ಮನ್ನು ಕೇಳಿಸಲಿಲ್ಲ. ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.',
        couldNotConnect: 'ಸಂಪರ್ಕಿಸಲು ಸಾಧ್ಯವಿಲ್ಲ. ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.',
        listening: 'ಕೇಳುತ್ತಿದೆ...',
        understanding: 'ಅರ್ಥಮಾಡಿಕೊಳ್ಳುತ್ತಿದೆ...',
        takingYouThere: 'ಕರೆದೊಯ್ಯುತ್ತಿದೆ...'
    },
    mr: {
        notSupported: 'या ब्राउझरमध्ये व्हॉइस उपलब्ध नाही',
        couldNotHear: 'तुम्हाला ऐकू आले नाही. पुन्हा प्रयत्न करा.',
        couldNotConnect: 'कनेक्ट होऊ शकले नाही. पुन्हा प्रयत्न करा.',
        listening: 'ऐकत आहे...',
        understanding: 'समजून घेत आहे...',
        takingYouThere: 'नेत आहे...'
    },
    bn: {
        notSupported: 'এই ব্রাউজারে ভয়েস উপলব্ধ নয়',
        couldNotHear: 'আপনাকে শুনতে পাইনি। আবার চেষ্টা করুন।',
        couldNotConnect: 'সংযোগ করা যায়নি। আবার চেষ্টা করুন।',
        listening: 'শুনছি...',
        understanding: 'বুঝছি...',
        takingYouThere: 'নিয়ে যাচ্ছি...'
    },
    gu: {
        notSupported: 'આ બ્રાઉઝરમાં વોઇસ ઉપલબ્ધ નથી',
        couldNotHear: 'તમને સાંભળી શક્યા નહીં. ફરી પ્રયાસ કરો.',
        couldNotConnect: 'કનેક્ટ થઈ શક્યું નહીં. ફરી પ્રયાસ કરો.',
        listening: 'સાંભળી રહ્યો છું...',
        understanding: 'સમજી રહ્યો છું...',
        takingYouThere: 'લઈ જઈ રહ્યો છું...'
    },
    ml: {
        notSupported: 'ഈ ബ്രൗസറിൽ വോയിസ് ലഭ്യമല്ല',
        couldNotHear: 'നിങ്ങളെ കേൾക്കാൻ കഴിഞ്ഞില്ല. വീണ്ടും ശ്രമിക്കുക.',
        couldNotConnect: 'കണക്റ്റുചെയ്യാൻ കഴിഞ്ഞില്ല. വീണ്ടും ശ്രമിക്കുക.',
        listening: 'കേൾക്കുന്നു...',
        understanding: 'മനസ്സിലാക്കുന്നു...',
        takingYouThere: 'കൊണ്ടുപോകുന്നു...'
    },
    pa: {
        notSupported: 'ਇਸ ਬ੍ਰਾਊਜ਼ਰ ਵਿੱਚ ਵੌਇਸ ਉਪਲਬਧ ਨਹੀਂ',
        couldNotHear: 'ਤੁਹਾਨੂੰ ਸੁਣ ਨਹੀਂ ਸਕਿਆ। ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਕਰੋ।',
        couldNotConnect: 'ਕਨੈਕਟ ਨਹੀਂ ਹੋ ਸਕਿਆ। ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਕਰੋ।',
        listening: 'ਸੁਣ ਰਿਹਾ ਹੈ...',
        understanding: 'ਸਮਝ ਰਿਹਾ ਹੈ...',
        takingYouThere: 'ਲੈ ਜਾ ਰਿਹਾ ਹੈ...'
    },
    or: {
        notSupported: 'ଏହି ବ୍ରାଉଜର୍‌ରେ ଭଏସ୍ ଉପଲବ୍ଧ ନାହିଁ',
        couldNotHear: 'ଆପଣଙ୍କୁ ଶୁଣିପାରିଲି ନାହିଁ। ପୁନର୍ବାର ଚେଷ୍ଟା କରନ୍ତୁ।',
        couldNotConnect: 'ସଂଯୋଗ ହୋଇପାରିଲା ନାହିଁ। ପୁନର୍ବାର ଚେଷ୍ଟା କରନ୍ତୁ।',
        listening: 'ଶୁଣୁଛି...',
        understanding: 'ବୁଝୁଛି...',
        takingYouThere: 'ନେଇଯାଉଛି...'
    },
    as: {
        notSupported: 'এই ব্ৰাউজাৰত ভয়েচ উপলব্ধ নহয়',
        couldNotHear: 'আপোনাক শুনি পোৱা নগল। পুনৰ চেষ্টা কৰক।',
        couldNotConnect: 'সংযোগ কৰিব পৰা নগল। পুনৰ চেষ্টা কৰক।',
        listening: 'শুনি আছোঁ...',
        understanding: 'বুজি আছোঁ...',
        takingYouThere: 'লৈ গৈ আছোঁ...'
    },
    ur: {
        notSupported: 'اس براؤزر میں وائس دستیاب نہیں',
        couldNotHear: 'آپ کو سن نہیں سکا۔ دوبارہ کوشش کریں۔',
        couldNotConnect: 'کنیکٹ نہیں ہو سکا۔ دوبارہ کوشش کریں۔',
        listening: 'سن رہا ہوں...',
        understanding: 'سمجھ رہا ہوں...',
        takingYouThere: 'لے جا رہا ہوں...'
    }
};

const getErrorMessage = (lang: string, key: string): string => {
    return ERROR_MESSAGES[lang]?.[key] || ERROR_MESSAGES['en'][key] || key;
};

export const InlineVoiceAssistant: React.FC<{
    user: User | null;
    locationInfo: LocationInfo | null;
    language: Language;
    onNavigate: (page: string) => void;
}> = ({ user, locationInfo, language, onNavigate }) => {
    const [state, setState] = useState<'idle' | 'listening' | 'processing' | 'error' | 'answer'>('idle');
    const [errorMsg, setErrorMsg] = useState('');
    const [answerText, setAnswerText] = useState('');
    const { t } = useTranslation();
    const recognitionRef = useRef<any>(null);
    const timeoutRef = useRef<NodeJS.Timeout | null>(null);
    const farmerProfile = readAIProfile(user);

    const bcp47 = LANGUAGE_CODES[language] || 'en-IN';

    useEffect(() => {
        return () => {
            window.speechSynthesis.cancel();
            if (recognitionRef.current) recognitionRef.current.abort();
            if (timeoutRef.current) clearTimeout(timeoutRef.current);
        };
    }, []);

    const handleVoiceClick = () => {
        if (state !== 'idle' && state !== 'error' && state !== 'answer') return;

        const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

        if (!SpeechRecognition) {
            setState('error');
            setErrorMsg(getErrorMessage(language, 'notSupported'));
            resetAfter(3000);
            return;
        }

        setState('listening');
        const recognition = new SpeechRecognition();
        recognitionRef.current = recognition;
        recognition.lang = bcp47;
        recognition.continuous = false;
        recognition.interimResults = true;

        let speechDetected = false;

        // 7 second timeout
        timeoutRef.current = setTimeout(() => {
            if (!speechDetected) {
                recognition.abort();
                setState('error');
                setErrorMsg(getErrorMessage(language, 'couldNotHear'));
                resetAfter(3000);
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
                if (event.error === 'not-allowed' || event.error === 'permission-denied') {
                    setState('error');
                    setErrorMsg(language === 'hi' ? 'माइक अनुमति denied. सेटिंग्स में अनुमति दें।' :
                               language === 'te' ? 'మైక్ అనుమతి నిరాకరించబడింది.' :
                               'Microphone access denied.');
                    resetAfter(5000);
                } else if (event.error === 'no-speech') {
                    setState('error');
                    setErrorMsg(getErrorMessage(language, 'couldNotHear'));
                    resetAfter(3000);
                } else if (event.error === 'network' || event.error === 'service-not-allowed') {
                    // Fallback to demo query
                    console.log("Speech service unavailable, using demo fallback...");
                    setTimeout(() => {
                        processTranscript("show mandi prices");
                    }, 500);
                } else {
                    setState('error');
                    setErrorMsg(getErrorMessage(language, 'couldNotConnect'));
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
        if (!transcript.trim()) {
            setState('error');
            setErrorMsg(getErrorMessage(language, 'couldNotHear'));
            resetAfter(2000);
            return;
        }

        // Build farmer profile context
        const profile = farmerProfile || {
            name: user?.name || 'Farmer',
            mainCrop: 'crops',
            district: locationInfo?.city || 'Unknown Location',
            state: locationInfo?.state || 'Unknown State',
            experienceLevel: 'Unknown',
            primaryChallenge: 'Unknown',
            season: 'Current',
            languageCode: language
        };

        // Build system prompt with full farmer profile
        const systemPrompt = `You are Farmily Voice, the friendly AI assistant for ${profile.name}, a farmer from ${profile.district}, ${profile.state}.

Farmer Profile:
- Main crop: ${profile.mainCrop}
- Experience: ${profile.experienceLevel}
- Primary challenge: ${profile.primaryChallenge}
- Current season: ${profile.season}
- Language: ${profile.languageCode}

The farmer just said: "${transcript}"

Farmily has these tools and pages available:
- Home, Market/Marketplace, Sell, Learn, Profile, Farmily Connect
- Crop Doctor, AI Price Advisor, Mandi Prices, Weather
- Fertilizer Calculator, Irrigation Planner, Seed Rate Calculator
- Harvest Planner, Soil Health Tracker, Crop Rotation Planner
- Crop Care Guide, Government Schemes, Loan Calculator

IMPORTANT RESPONSE RULES:
1. Keep responses VERY short (1 sentence max for navigation, 2-3 for answers)
2. Respond in the SAME LANGUAGE the farmer used (${profile.languageCode})
3. Use simple, conversational words
4. If farmer wants to navigate, use exactly: [NAVIGATE:tool-name]
5. Be warm and friendly

Examples:
- "Opening Crop Doctor. [NAVIGATE:crop-doctor]"
- "Showing mandi prices. [NAVIGATE:mandi-prices]"
- For questions: give helpful 2-3 sentence answer in farmer's language`;

        try {
            // Use callAI utility (Gemini → Groq fallback)
            const responseText = await callAI(systemPrompt, transcript, [], false);

            // Check for navigation intent
            const navMatch = responseText.match(/\[NAVIGATE:([a-z-]+)\]/i);

            if (navMatch) {
                const page = navMatch[1].trim().toLowerCase();
                const cleanResponse = responseText.replace(/\[NAVIGATE:[a-z-]+\]/gi, '').trim();

                setState('processing');
                setErrorMsg(getErrorMessage(language, 'takingYouThere'));

                setTimeout(() => {
                    onNavigate(page);
                    setState('idle');
                    setErrorMsg('');
                }, 500);
            } else {
                // Regular answer
                setState('answer');
                setAnswerText(responseText);
                speakText(responseText);
                setTimeout(() => {
                    setState('idle');
                    setAnswerText('');
                }, 6000);
            }
        } catch (e) {
            console.error(e);
            setState('error');
            setErrorMsg(getErrorMessage(language, 'couldNotConnect'));
            resetAfter(2000);
        }
    };

    const speakText = (text: string) => {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = bcp47;
        utterance.rate = 0.9;
        utterance.pitch = 1.0;

        // Try to find appropriate voice
        const voices = window.speechSynthesis.getVoices();
        const preferredVoice = voices.find(v => v.lang.startsWith(language));
        if (preferredVoice) {
            utterance.voice = preferredVoice;
        }

        window.speechSynthesis.speak(utterance);
    };

    return (
        <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center z-10">
            {/* Microphone button */}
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

            {/* Pulsing ring while listening */}
            {state === 'listening' && (
                <div className="absolute inset-0 rounded-full border-2 border-red-500 animate-[ping_1.5s_cubic-bezier(0,0,0.2,1)_infinite] opacity-75 pointer-events-none"></div>
            )}

            {/* Floating status label */}
            {(state === 'listening' || state === 'processing' || state === 'error') && (
                <div className="absolute bottom-[calc(100%+12px)] right-0 whitespace-nowrap bg-gray-900 text-white text-xs font-semibold px-3 py-1.5 rounded-xl shadow-lg flex items-center gap-2 pointer-events-none z-20" style={{ animation: 'fade-in 0.2s ease-out' }}>
                    {state === 'listening' && (
                        <>
                            <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse"></div>
                            {getErrorMessage(language, 'listening')}
                        </>
                    )}
                    {state === 'processing' && errorMsg === getErrorMessage(language, 'takingYouThere') && (
                        <span>{errorMsg}</span>
                    )}
                    {state === 'processing' && errorMsg !== getErrorMessage(language, 'takingYouThere') && (
                        <>
                            <div className="w-3 h-3 border-2 border-white rounded-full border-t-transparent animate-spin"></div>
                            {getErrorMessage(language, 'understanding')}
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
                <div className="absolute bottom-[calc(100%+16px)] right-0 w-[280px] sm:w-[320px] bg-white text-gray-800 text-sm font-medium px-4 py-3 rounded-2xl shadow-[0_4px_20px_rgba(0,0,0,0.15)] border border-gray-100 origin-bottom-right z-20" style={{ animation: 'slide-up 0.3s cubic-bezier(0.16, 1, 0.3, 1)' }}>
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
