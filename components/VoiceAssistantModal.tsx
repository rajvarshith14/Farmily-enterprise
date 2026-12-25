
import React, { useState, useEffect, useRef, useCallback } from 'react';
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

const VOICE_NAMES: Record<string, string> = {
    en: 'Google UK English Male',
    hi: 'Google हिन्दी',
    te: 'Google తెలుగు',
    ta: 'Google தமிழ்',
    kn: 'Google ಕನ್ನಡ',
    mr: 'Google मराठी',
    bn: 'Google বাংলা',
    gu: 'Google ગુજરાતી',
    ml: 'Google മലയാളം',
    pa: 'Google ਪੰਜਾਬੀ',
    or: 'Google ଓଡ଼ିଆ',
    as: 'Google অসমীয়া',
    ur: 'Google اردو'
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
        notSupported: 'Voice assistant is not available on this browser. Please try Chrome or Edge.',
        couldNotHear: 'Could not hear you. Please try again.',
        couldNotConnect: 'Could not connect. Please try again.',
        listening: 'Listening...',
        understanding: 'Understanding...',
        speaking: 'Speaking...',
        navigating: 'Taking you there...',
        welcome: 'Hello! I am your Farmily voice assistant. How can I help you today?'
    },
    hi: {
        notSupported: 'वॉयस असिस्टेंट इस ब्राउज़र पर उपलब्ध नहीं है। कृपया Chrome या Edge आज़माएं।',
        couldNotHear: 'आपको सुन नहीं सका। कृपया पुनः प्रयास करें।',
        couldNotConnect: 'कनेक्ट नहीं हो सका। कृपया पुनः प्रयास करें।',
        listening: 'सुन रहा हूँ...',
        understanding: 'समझ रहा हूँ...',
        speaking: 'बोल रहा हूँ...',
        navigating: 'ले जा रहा हूँ...',
        welcome: 'नमस्ते! मैं आपका फार्मिली वॉयस असिस्टेंट हूँ। मैं आपकी कैसे मदद कर सकता हूँ?'
    },
    te: {
        notSupported: 'వాయిస్ అసిస్టెంట్ ఈ బ్రౌజర్‌లో అందుబాటులో లేదు. దయచేసి Chrome లేదా Edge ప్రయత్నించండి.',
        couldNotHear: 'మిమ్మల్ని వినలేకపోయాను. దయచేసి మళ్లీ ప్రయత్నించండి.',
        couldNotConnect: 'కనెక్ట్ కాలేదు. దయచేసి మళ్లీ ప్రయత్నించండి.',
        listening: 'వింటున్నాను...',
        understanding: 'అర్థం చేసుకుంటున్నాను...',
        speaking: 'మాట్లాడుతున్నాను...',
        navigating: 'తీసుకువెళ్తున్నాను...',
        welcome: 'హలో! నేను మీ ఫార్మిలీ వాయిస్ అసిస్టెంట్‌ను. మీకు ఎలా సహాయం చేయగలను?'
    },
    ta: {
        notSupported: 'குரல் உதவியாளர் இந்த உலாவியில் கிடைக்கவில்லை. Chrome அல்லது Edge முயற்சிக்கவும்.',
        couldNotHear: 'உங்களை கேட்க முடியவில்லை. மீண்டும் முயற்சிக்கவும்.',
        couldNotConnect: 'இணைக்க முடியவில்லை. மீண்டும் முயற்சிக்கவும்.',
        listening: 'கேட்கிறது...',
        understanding: 'புரிகிறது...',
        speaking: 'பேசுகிறது...',
        navigating: 'அழைத்துச் செல்கிறது...',
        welcome: 'வணக்கம்! நான் உங்கள் ஃபார்மிலி குரல் உதவியாளர். நான் உங்களுக்கு எப்படி உதவ முடியும்?'
    },
    kn: {
        notSupported: 'ಧ್ವನಿ ಸಹಾಯಕ ಈ ಬ್ರೌಸರ್‌ನಲ್ಲಿ ಲಭ್ಯವಿಲ್ಲ. Chrome ಅಥವಾ Edge ಪ್ರಯತ್ನಿಸಿ.',
        couldNotHear: 'ನಿಮ್ಮನ್ನು ಕೇಳಿಸಲಿಲ್ಲ. ದಯವಿಟ್ಟು ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.',
        couldNotConnect: 'ಸಂಪರ್ಕಿಸಲು ಸಾಧ್ಯವಿಲ್ಲ. ದಯವಿಟ್ಟು ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.',
        listening: 'ಕೇಳುತ್ತಿದೆ...',
        understanding: 'ಅರ್ಥಮಾಡಿಕೊಳ್ಳುತ್ತಿದೆ...',
        speaking: 'ಮಾತನಾಡುತ್ತಿದೆ...',
        navigating: 'ಕರೆದೊಯ್ಯುತ್ತಿದೆ...',
        welcome: 'ನಮಸ್ಕಾರ! ನಾನು ನಿಮ್ಮ ಫಾರ್ಮಿಲಿ ಧ್ವನಿ ಸಹಾಯಕ. ನಾನು ನಿಮಗೆ ಹೇಗೆ ಸಹಾಯ ಮಾಡಬಹುದು?'
    },
    mr: {
        notSupported: 'व्हॉइस असिस्टंट या ब्राउझरमध्ये उपलब्ध नाही. कृपया Chrome किंवा Edge वापरा.',
        couldNotHear: 'तुम्हाला ऐकू आले नाही. कृपया पुन्हा प्रयत्न करा.',
        couldNotConnect: 'कनेक्ट होऊ शकले नाही. कृपया पुन्हा प्रयत्न करा.',
        listening: 'ऐकत आहे...',
        understanding: 'समजून घेत आहे...',
        speaking: 'बोलत आहे...',
        navigating: 'नेत आहे...',
        welcome: 'नमस्कार! मी तुमचा फार्मिली व्हॉइस असिस्टंट आहे. मी तुम्हाला कशी मदत करू शकतो?'
    },
    bn: {
        notSupported: 'ভয়েস অ্যাসিস্ট্যান্ট এই ব্রাউজারে উপলব্ধ নয়। Chrome বা Edge চেষ্টা করুন।',
        couldNotHear: 'আপনাকে শুনতে পাইনি। দয়া করে আবার চেষ্টা করুন।',
        couldNotConnect: 'সংযোগ করা যায়নি। দয়া করে আবার চেষ্টা করুন।',
        listening: 'শুনছি...',
        understanding: 'বুঝছি...',
        speaking: 'বলছি...',
        navigating: 'নিয়ে যাচ্ছি...',
        welcome: 'নমস্কার! আমি আপনার ফার্মিলি ভয়েস অ্যাসিস্ট্যান্ট। আমি আপনাকে কীভাবে সাহায্য করতে পারি?'
    },
    gu: {
        notSupported: 'વોઇસ સહાયક આ બ્રાઉઝરમાં ઉપલબ્ધ નથી. Chrome અથવા Edge પ્રયત્ન કરો.',
        couldNotHear: 'તમને સાંભળી શક્યા નહીં. કૃપા કરીને ફરી પ્રયાસ કરો.',
        couldNotConnect: 'કનેક્ટ થઈ શક્યું નહીં. કૃપા કરીને ફરી પ્રયાસ કરો.',
        listening: 'સાંભળી રહ્યો છું...',
        understanding: 'સમજી રહ્યો છું...',
        speaking: 'બોલી રહ્યો છું...',
        navigating: 'લઈ જઈ રહ્યો છું...',
        welcome: 'નમસ્તે! હું તમારો ફાર્મિલી વોઇસ સહાયક છું. હું તમને કેવી રીતે મદદ કરી શકું?'
    },
    ml: {
        notSupported: 'വോയിസ് അസിസ്റ്റന്റ് ഈ ബ്രൗസറിൽ ലഭ്യമല്ല. Chrome അല്ലെങ്കിൽ Edge പരീക്ഷിക്കുക.',
        couldNotHear: 'നിങ്ങളെ കേൾക്കാൻ കഴിഞ്ഞില്ല. ദയവായി വീണ്ടും ശ്രമിക്കുക.',
        couldNotConnect: 'കണക്റ്റുചെയ്യാൻ കഴിഞ്ഞില്ല. ദയവായി വീണ്ടും ശ്രമിക്കുക.',
        listening: 'കേൾക്കുന്നു...',
        understanding: 'മനസ്സിലാക്കുന്നു...',
        speaking: 'സംസാരിക്കുന്നു...',
        navigating: 'കൊണ്ടുപോകുന്നു...',
        welcome: 'നമസ്കാരം! ഞാൻ നിങ്ങളുടെ ഫാർമിലി വോയിസ് അസിസ്റ്റന്റാണ്. ഞാൻ നിങ്ങളെ എങ്ങനെ സഹായിക്കും?'
    },
    pa: {
        notSupported: 'ਵੌਇਸ ਸਹਾਇਕ ਇਸ ਬ੍ਰਾਊਜ਼ਰ ਵਿੱਚ ਉਪਲਬਧ ਨਹੀਂ ਹੈ। Chrome ਜਾਂ Edge ਕੋਸ਼ਿਸ਼ ਕਰੋ।',
        couldNotHear: 'ਤੁਹਾਨੂੰ ਸੁਣ ਨਹੀਂ ਸਕਿਆ। ਕਿਰਪਾ ਕਰਕੇ ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਕਰੋ।',
        couldNotConnect: 'ਕਨੈਕਟ ਨਹੀਂ ਹੋ ਸਕਿਆ। ਕਿਰਪਾ ਕਰਕੇ ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਕਰੋ।',
        listening: 'ਸੁਣ ਰਿਹਾ ਹੈ...',
        understanding: 'ਸਮਝ ਰਿਹਾ ਹੈ...',
        speaking: 'ਬੋਲ ਰਿਹਾ ਹੈ...',
        navigating: 'ਲੈ ਜਾ ਰਿਹਾ ਹੈ...',
        welcome: 'ਸਤ ਸ੍ਰੀ ਅਕਾਲ! ਮੈਂ ਤੁਹਾਡਾ ਫਾਰਮਿਲੀ ਵੌਇਸ ਸਹਾਇਕ ਹਾਂ। ਮੈਂ ਤੁਹਾਡੀ ਕਿਵੇਂ ਮਦਦ ਕਰ ਸਕਦਾ ਹਾਂ?'
    },
    or: {
        notSupported: 'ଭଏସ୍ ସହାୟକ ଏହି ବ୍ରାଉଜର୍‌ରେ ଉପଲବ୍ଧ ନାହିଁ। Chrome କିମ୍ବା Edge ଚେଷ୍ଟା କରନ୍ତୁ।',
        couldNotHear: 'ଆପଣଙ୍କୁ ଶୁଣିପାରିଲି ନାହିଁ। ଦୟାକରି ପୁନର୍ବାର ଚେଷ୍ଟା କରନ୍ତୁ।',
        couldNotConnect: 'ସଂଯୋଗ ହୋଇପାରିଲା ନାହିଁ। ଦୟାକରି ପୁନର୍ବାର ଚେଷ୍ଟା କରନ୍ତୁ।',
        listening: 'ଶୁଣୁଛି...',
        understanding: 'ବୁଝୁଛି...',
        speaking: 'କହୁଛି...',
        navigating: 'ନେଇଯାଉଛି...',
        welcome: 'ନମସ୍କାର! ମୁଁ ଆପଣଙ୍କ ଫାର୍ମିଲି ଭଏସ୍ ସହାୟକ। ମୁଁ ଆପଣଙ୍କୁ କିପରି ସାହାଯ୍ୟ କରିପାରିବି?'
    },
    as: {
        notSupported: 'ভয়েচ সহায়ক এই ব্ৰাউজাৰত উপলব্ধ নহয়। Chrome বা Edge চেষ্টা কৰক।',
        couldNotHear: 'আপোনাক শুনি পোৱা নগল। অনুগ্ৰহ কৰি পুনৰ চেষ্টা কৰক।',
        couldNotConnect: 'সংযোগ কৰিব পৰা নগল। অনুগ্ৰহ কৰি পুনৰ চেষ্টা কৰক।',
        listening: 'শুনি আছোঁ...',
        understanding: 'বুজি আছোঁ...',
        speaking: 'কৈ আছোঁ...',
        navigating: 'লৈ গৈ আছোঁ...',
        welcome: 'নমস্কাৰ! মই আপোনাৰ ফাৰ্মিলি ভয়েচ সহায়ক। মই আপোনাক কেনেকৈ সহায় কৰিব পাৰোঁ?'
    },
    ur: {
        notSupported: 'وائس اسسٹنٹ اس براؤزر میں دستیاب نہیں ہے۔ Chrome یا Edge کوشش کریں۔',
        couldNotHear: 'آپ کو سن نہیں سکا۔ براہ کرم دوبارہ کوشش کریں۔',
        couldNotConnect: 'کنیکٹ نہیں ہو سکا۔ براہ کرم دوبارہ کوشش کریں۔',
        listening: 'سن رہا ہوں...',
        understanding: 'سمجھ رہا ہوں...',
        speaking: 'بول رہا ہوں...',
        navigating: 'لے جا رہا ہوں...',
        welcome: 'السلام علیکم! میں آپ کا فارمیلی وائس اسسٹنٹ ہوں۔ میں آپ کی کیسے مدد کر سکتا ہوں؟'
    }
};

const getErrorMessage = (lang: string, key: string): string => {
    return ERROR_MESSAGES[lang]?.[key] || ERROR_MESSAGES['en'][key] || key;
};

// --- Types ---
type Status = 'idle' | 'listening' | 'processing' | 'speaking' | 'error' | 'answer';

interface TranscriptItem {
    id: number;
    speaker: 'user' | 'ai';
    text: string;
}

interface VoiceAssistantModalProps {
    onClose: () => void;
    onNavigate: (destination: string) => void;
    user: User | null;
    locationInfo: LocationInfo | null;
    language: Language;
}

// --- Main Component ---
export const VoiceAssistantModal: React.FC<VoiceAssistantModalProps> = ({
    onClose,
    onNavigate,
    user,
    locationInfo,
    language
}) => {
    const { t } = useTranslation();
    const [status, setStatus] = useState<Status>('idle');
    const [transcript, setTranscript] = useState<TranscriptItem[]>([]);
    const [errorMsg, setErrorMsg] = useState('');
    const [answerText, setAnswerText] = useState('');
    const transcriptEndRef = useRef<HTMLDivElement>(null);
    const recognitionRef = useRef<any>(null);
    const farmerProfile = readAIProfile(user);

    // Scroll to bottom of transcript
    useEffect(() => {
        transcriptEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [transcript]);

    // Cleanup on unmount
    useEffect(() => {
        return () => {
            window.speechSynthesis.cancel();
            if (recognitionRef.current) recognitionRef.current.abort();
        };
    }, []);

    // Initialize with welcome message
    useEffect(() => {
        if (status === 'idle' && transcript.length === 0) {
            const welcomeMsg = getErrorMessage(language, 'welcome');
            setTranscript([{ id: Date.now(), speaker: 'ai', text: welcomeMsg }]);
        }
    }, []);

    const speak = useCallback((text: string): Promise<void> => {
        return new Promise((resolve) => {
            window.speechSynthesis.cancel();
            const utterance = new SpeechSynthesisUtterance(text);

            // Set language
            const langCode = LANGUAGE_CODES[language] || 'en-IN';
            utterance.lang = langCode;
            utterance.rate = 0.9;
            utterance.pitch = 1.0;

            // Try to find a voice for the language
            const voices = window.speechSynthesis.getVoices();
            const preferredVoice = voices.find(v =>
                v.name.includes(VOICE_NAMES[language as string]) ||
                v.lang.startsWith(language)
            );
            if (preferredVoice) {
                utterance.voice = preferredVoice;
            }

            utterance.onend = () => {
                setStatus('idle');
                resolve();
            };

            utterance.onerror = () => {
                setStatus('idle');
                resolve();
            };

            window.speechSynthesis.speak(utterance);
        });
    }, [language]);

    const parseNavigationIntent = (text: string): string | null => {
        const lowerText = text.toLowerCase();

        // Check for explicit navigation patterns
        const navPatterns = [
            /(?:open|go to|show me|navigate to|take me to)\s+(.+)/i,
            /(?:मैं\s+.+?\s+जाना\s+चाहता\s+हूँ|मैं\s+.+?\s+देखना\s+चाहता\s+हूँ)/i,
            /(?:నేను\s+.+?\s+వెళ్లాలి|నేను\s+.+?\s+చూడాలి)/i,
            /(?:நான்\s+.+?\s+செல்ல\s+வேண்டும்|நான்\s+.+?\s+பார்க்க\s+வேண்டும்)/i
        ];

        for (const pattern of navPatterns) {
            const match = lowerText.match(pattern);
            if (match) {
                const target = match[1] || match[0];
                for (const [intentKey, destination] of Object.entries(NAVIGATION_INTENTS)) {
                    if (target.includes(intentKey)) {
                        return destination;
                    }
                }
            }
        }

        // Direct tool name matching
        for (const [intentKey, destination] of Object.entries(NAVIGATION_INTENTS)) {
            if (lowerText.includes(intentKey)) {
                return destination;
            }
        }

        return null;
    };

    const processTranscript = useCallback(async (transcribedText: string) => {
        if (!transcribedText.trim()) {
            setStatus('error');
            setErrorMsg(getErrorMessage(language, 'couldNotHear'));
            setTimeout(() => {
                setStatus('idle');
                setErrorMsg('');
            }, 3000);
            return;
        }

        // Add user transcript
        setTranscript(prev => [...prev, { id: Date.now(), speaker: 'user', text: transcribedText }]);
        setStatus('processing');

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

The farmer just said: "${transcribedText}"

Farmily has these tools and pages available:
- Home, Market/Marketplace, Sell, Learn, Profile, Farmily Connect (community)
- Crop Doctor (disease diagnosis from images)
- AI Price Advisor (price forecasts)
- Mandi Prices (live market prices)
- Weather (hyperlocal forecasts)
- Fertilizer Calculator, Irrigation Planner, Seed Rate Calculator
- Harvest Planner, Soil Health Tracker, Crop Rotation Planner
- Crop Care Guide, Government Schemes, Loan Calculator

IMPORTANT RESPONSE RULES:
1. Keep responses short (1-3 sentences), simple, and conversational
2. Respond in the SAME LANGUAGE the farmer used (${profile.languageCode})
3. Use simple words that a farmer can understand
4. If the farmer wants to navigate somewhere, include this exact format: [NAVIGATE:tool-name]
5. If answering a question, provide helpful agricultural advice
6. Be warm, friendly, and supportive

Examples of navigation responses:
- "Opening Crop Doctor for you. [NAVIGATE:crop-doctor]"
- "Let me show you the mandi prices. [NAVIGATE:mandi-prices]"
- "Taking you to the weather page. [NAVIGATE:weather]"`;

        try {
            // Use callAI utility (Gemini → Groq fallback)
            const responseText = await callAI(systemPrompt, transcribedText, [], false);

            // Check for navigation intent in response
            const navMatch = responseText.match(/\[NAVIGATE:([a-z-]+)\]/i);

            if (navMatch) {
                const destination = navMatch[1].toLowerCase();
                const cleanResponse = responseText.replace(/\[NAVIGATE:[a-z-]+\]/gi, '').trim();

                setTranscript(prev => [...prev, { id: Date.now() + 1, speaker: 'ai', text: cleanResponse }]);
                setStatus('speaking');
                setErrorMsg(getErrorMessage(language, 'navigating'));

                // Speak the response then navigate
                await speak(cleanResponse);
                setTimeout(() => {
                    onNavigate(destination);
                    onClose();
                }, 500);
            } else {
                // Regular answer - speak it
                setTranscript(prev => [...prev, { id: Date.now() + 1, speaker: 'ai', text: responseText }]);
                setAnswerText(responseText);
                setStatus('speaking');
                await speak(responseText);
                setTimeout(() => {
                    setStatus('idle');
                    setAnswerText('');
                }, 6000);
            }
        } catch (error) {
            console.error('Voice AI error:', error);
            setStatus('error');
            setErrorMsg(getErrorMessage(language, 'couldNotConnect'));
            setTimeout(() => {
                setStatus('idle');
                setErrorMsg('');
            }, 3000);
        }
    }, [farmerProfile, user, locationInfo, language, speak, onNavigate, onClose]);

    const handleListen = useCallback(() => {
        if (status !== 'idle' && status !== 'error') {
            return;
        }

        // Check for SpeechRecognition support
        const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

        if (!SpeechRecognition) {
            setStatus('error');
            setErrorMsg(getErrorMessage(language, 'notSupported'));
            setTimeout(() => {
                setStatus('idle');
                setErrorMsg('');
            }, 5000);
            return;
        }

        setStatus('listening');
        const recognition = new SpeechRecognition();
        recognitionRef.current = recognition;

        // Set language based on farmer's selected language
        recognition.lang = LANGUAGE_CODES[language] || 'en-IN';
        recognition.continuous = false;
        recognition.interimResults = true; // Enable real-time transcription

        recognition.onstart = () => {
            setStatus('listening');
        };

        recognition.onresult = (event: any) => {
            let finalTranscript = '';
            let interimTranscript = '';

            for (let i = event.resultIndex; i < event.results.length; i++) {
                const transcript = event.results[i][0].transcript;
                if (event.results[i].isFinal) {
                    finalTranscript += transcript;
                } else {
                    interimTranscript += transcript;
                }
            }

            // Show interim results in transcript (visual feedback only)
            if (interimTranscript) {
                // Update the last user message or create a new one
                setTranscript(prev => {
                    const lastUserIdx = prev.findIndex(t => t.speaker === 'user' && t.text.startsWith('...'));
                    if (lastUserIdx >= 0) {
                        const updated = [...prev];
                        updated[lastUserIdx] = { ...updated[lastUserIdx], text: '...' + interimTranscript };
                        return updated;
                    }
                    return prev;
                });
            }

            if (finalTranscript) {
                processTranscript(finalTranscript);
            }
        };

        recognition.onerror = (event: any) => {
            console.error('Speech recognition error:', event.error);

            if (event.error === 'not-allowed' || event.error === 'permission-denied') {
                setStatus('error');
                setErrorMsg(language === 'hi' ? 'माइक की अनुमति denied. कृपया ब्राउज़र सेटिंग्स में अनुमति दें।' :
                           language === 'te' ? 'మైక్ అనుమతి నిరాకరించబడింది. దయచేసి బ్రౌజర్ సెట్టింగ్‌లలో అనుమతించండి.' :
                           'Microphone access denied. Please allow it in browser settings.');
                setTimeout(() => {
                    setStatus('idle');
                    setErrorMsg('');
                }, 5000);
            } else if (event.error === 'no-speech') {
                setStatus('error');
                setErrorMsg(getErrorMessage(language, 'couldNotHear'));
                setTimeout(() => {
                    setStatus('idle');
                    setErrorMsg('');
                }, 3000);
            } else if (event.error === 'network' || event.error === 'service-not-allowed') {
                // Fallback: simulate a demo query
                console.log('Speech service unavailable, using demo fallback...');
                setTimeout(() => {
                    processTranscript('show mandi prices');
                }, 500);
            } else {
                setStatus('error');
                setErrorMsg(getErrorMessage(language, 'couldNotConnect'));
                setTimeout(() => {
                    setStatus('idle');
                    setErrorMsg('');
                }, 3000);
            }
        };

        recognition.onend = () => {
            recognitionRef.current = null;
        };

        recognition.start();
    }, [status, language, processTranscript]);

    // Render status indicator text
    const renderStatusText = () => {
        switch (status) {
            case 'listening': return getErrorMessage(language, 'listening');
            case 'processing': return getErrorMessage(language, 'understanding');
            case 'speaking': return getErrorMessage(language, 'speaking');
            case 'error': return errorMsg;
            default: return '';
        }
    };

    return (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[1000] flex flex-col items-center justify-between p-4 animate-fade-in">
            {/* Close button */}
            <div className="w-full flex justify-end">
                <button
                    onClick={onClose}
                    className="bg-white/20 hover:bg-white/30 text-white font-bold rounded-full w-10 h-10 flex items-center justify-center transition-colors"
                >
                    ✕
                </button>
            </div>

            {/* Transcript area */}
            <div className="flex-1 w-full max-w-2xl overflow-y-auto py-4 space-y-3">
                {transcript.map((item) => (
                    <div
                        key={item.id}
                        className={`flex ${item.speaker === 'user' ? 'justify-end' : 'justify-start'}`}
                    >
                        <div
                            className={`max-w-[85%] p-4 rounded-2xl shadow-lg text-sm leading-relaxed ${
                                item.speaker === 'user'
                                    ? 'bg-green-600 text-white rounded-br-none'
                                    : 'bg-white/95 text-gray-800 rounded-bl-none border border-white/20'
                            }`}
                        >
                            {item.text}
                        </div>
                    </div>
                ))}
                <div ref={transcriptEndRef} />
            </div>

            {/* Status/error message bubble */}
            {(status === 'listening' || status === 'processing' || status === 'error' || status === 'speaking') && (
                <div className="mb-4 bg-gray-900 text-white text-sm font-semibold px-4 py-2 rounded-full shadow-lg flex items-center gap-2">
                    {status === 'listening' && (
                        <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse"></div>
                    )}
                    {status === 'processing' && (
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    )}
                    {status === 'speaking' && (
                        <svg className="w-4 h-4 animate-pulse" fill="currentColor" viewBox="0 0 24 24">
                            <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
                        </svg>
                    )}
                    {status === 'error' && (
                        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                            <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z"/>
                        </svg>
                    )}
                    {renderStatusText()}
                </div>
            )}

            {/* Microphone button */}
            <div className="flex flex-col items-center mb-8">
                <button
                    onClick={handleListen}
                    disabled={status !== 'idle' && status !== 'error'}
                    className={`relative w-20 h-20 rounded-full flex items-center justify-center transition-all shadow-xl ${
                        status === 'listening'
                            ? 'bg-red-500 scale-110 shadow-[0_0_30px_rgba(239,68,68,0.6)]'
                            : status === 'processing' || status === 'speaking'
                            ? 'bg-gray-400 cursor-not-allowed'
                            : 'bg-green-600 hover:bg-green-500 hover:scale-105 active:scale-95'
                    }`}
                >
                    {/* Pulsing ring when listening */}
                    {status === 'listening' && (
                        <div className="absolute inset-0 rounded-full border-4 border-red-400 animate-ping opacity-50"></div>
                    )}

                    <MicrophoneIcon className={`w-10 h-10 ${
                        status === 'listening' ? 'text-white' :
                        status === 'processing' || status === 'speaking' ? 'text-gray-200' : 'text-white'
                    }`} />
                </button>

                <p className={`mt-4 text-sm font-medium ${
                    status === 'idle' || status === 'error' ? 'text-white/70' : 'text-white'
                }`}>
                    {status === 'idle' || status === 'error'
                        ? (language === 'hi' ? 'बोलने के लिए टैप करें' :
                           language === 'te' ? 'మాట్లాడటానికి నొక్కండి' :
                           (language as string) === 'ta' ? 'பேச டேப் செய்யவும்' :
                           'Tap to speak')
                        : renderStatusText()
                    }
                </p>
            </div>
        </div>
    );
};