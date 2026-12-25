import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FarmerAIProfile, User } from '../types';
import { writeAIProfile } from '../services/aiProfileStorage';
import { useTranslation, Language } from '../contexts/LanguageContext';

interface FarmerAISetupProps {
    user: User;
    onComplete: (profile: FarmerAIProfile) => void;
}

const LANGUAGES = [
    { code: 'te', label: 'తెలుగు (Telugu)' },
    { code: 'hi', label: 'हिंदी (Hindi)' },
    { code: 'ta', label: 'தமிழ் (Tamil)' },
    { code: 'kn', label: 'ಕನ್ನಡ (Kannada)' },
    { code: 'mr', label: 'मराठी (Marathi)' },
    { code: 'bn', label: 'বাংলা (Bengali)' },
    { code: 'gu', label: 'ગુજરાતી (Gujarati)' },
    { code: 'ml', label: 'മലയാളം (Malayalam)' },
    { code: 'pa', label: 'ਪੰਜਾਬੀ (Punjabi)' },
    { code: 'or', label: 'ଓଡ଼ିଆ (Odia)' },
    { code: 'as', label: 'অসমীয়া (Assamese)' },
    { code: 'ur', label: 'اردو (Urdu)' },
    { code: 'en', label: 'English' }
];

const TRANSLATIONS: Record<string, Record<string, string>> = {
    en: {
        welcome: "Welcome to Farmily, {name}. We want to understand your farm so we can help you better. This will take one minute.",
        begin: "Let's Begin",
        q_crop: "What is your main crop this season?",
        q_land: "How much land do you farm?",
        q_exp: "How long have you been farming?",
        q_challenge: "What is your biggest problem right now?",
        q_stage: "Where is your crop right now?",
        other_crop: "Other (Type here)",
        next: "Next",
        skip: "Skip",
        finishing: "{name}, your farming companion is ready. It knows your farm and will help you every step of the way.",
        open: "Open Farmily",
        crop_tomato: "Tomato", crop_rice: "Rice", crop_wheat: "Wheat", crop_cotton: "Cotton",
        crop_onion: "Onion", crop_maize: "Maize", crop_chilli: "Chilli", crop_other: "Other",
        land_1: "Less than 2 acres", land_2: "2 to 5 acres", land_3: "5 to 10 acres", land_4: "More than 10 acres",
        exp_1: "This is my first season", exp_2: "1 to 5 years", exp_3: "5 to 15 years", exp_4: "More than 15 years",
        chal_1: "Getting a fair price for my crops", chal_2: "Disease or pest problems", chal_3: "Not knowing when and how much to spend on inputs", chal_4: "Finding buyers directly without middlemen",
        stage_1: "Just planted or preparing land", stage_2: "Growing stage", stage_3: "About to harvest", stage_4: "Already harvested and looking to sell"
    },
    hi: {
        welcome: "Farmily में आपका स्वागत है, {name}। हम आपके खेत को समझना चाहते हैं ताकि हम आपकी बेहतर मदद कर सकें। इसमें एक मिनट लगेगा।",
        begin: "शुरू करें",
        q_crop: "इस मौसम में आपकी मुख्य फसल क्या है?",
        q_land: "आप कितनी जमीन पर खेती करते हैं?",
        q_exp: "आप कितने समय से खेती कर रहे हैं?",
        q_challenge: "अभी आपकी सबसे बड़ी समस्या क्या है?",
        q_stage: "अभी आपकी फसल किस अवस्था में है?",
        other_crop: "अन्य (यहां टाइप करें)",
        next: "अगला",
        skip: "छोड़ें",
        finishing: "{name}, आपका कृषि साथी तैयार है। यह आपके खेत को जानता है और रास्ते के हर कदम पर आपकी मदद करेगा।",
        open: "Farmily खोलें",
        crop_tomato: "टमाटर", crop_rice: "चावल", crop_wheat: "गेहूँ", crop_cotton: "कपास",
        crop_onion: "प्याज़", crop_maize: "मक्का", crop_chilli: "मिर्च", crop_other: "अन्य",
        land_1: "2 एकड़ से कम", land_2: "2 से 5 एकड़", land_3: "5 से 10 एकड़", land_4: "10 एकड़ से अधिक",
        exp_1: "यह मेरा पहला मौसम है", exp_2: "1 से 5 वर्ष", exp_3: "5 से 15 वर्ष", exp_4: "15 वर्ष से अधिक",
        chal_1: "अपनी फसलों का उचित मूल्य प्राप्त करना", chal_2: "बीमारी या कीट की समस्या", chal_3: "यह नहीं जानना कि इनपुट पर कब और कितना खर्च करना है", chal_4: "बिचौलियों के बिना सीधे खरीदार ढूँढना",
        stage_1: "बस लगाया है या ज़मीन तैयार कर रहे हैं", stage_2: "बढ़ने की अवस्था", stage_3: "कटाई होने वाली है", stage_4: "पहले ही कटाई कर ली है और बेचने की सोच रहे हैं"
    },
    te: {
        welcome: "ఫార్మిలీకి స్వాగతం, {name}. మేము మీకు మెరుగ్గా సహాయపడేందుకు మీ పొలం గురించి తెలుసుకోవాలనుకుంటున్నాము. ఇందుకు ఒక్క నిమిషం పడుతుంది.",
        begin: "ప్రారంభిద్దాం",
        q_crop: "ఈ సీజన్‌లో మీ ప్రధాన పంట ఏది?",
        q_land: "మీరు ఎంత భూమిలో వ్యవసాయం చేస్తారు?",
        q_exp: "మీరు ఎంత కాలంగా వ్యవసాయం చేస్తున్నారు?",
        q_challenge: "ప్రస్తుతం మీ అతిపెద్ద సమస్య ఏమిటి?",
        q_stage: "ప్రస్తుతం మీ పంట ఏ దశలో ఉంది?",
        other_crop: "ఇతరం (ఇక్కడ టైప్ చేయండి)",
        next: "తర్వాత",
        skip: "దాటవేయి",
        finishing: "{name}, మీ వ్యవసాయ సహచరుడు సిద్ధంగా ఉన్నాడు. మీ పొలం గురించి దానికి తెలుసు మరియు అడుగడుగునా మీకు సహాయం చేస్తుంది.",
        open: "ఫార్మిలీని తెరవండి",
        crop_tomato: "టమాటా", crop_rice: "వరి", crop_wheat: "గోధుమ", crop_cotton: "పత్తి",
        crop_onion: "ఉల్లిపాయ", crop_maize: "మొక్కజొన్న", crop_chilli: "మిరప", crop_other: "ఇతరం",
        land_1: "2 ఎకరాల కన్నా తక్కువ", land_2: "2 నుండి 5 ఎకరాలు", land_3: "5 నుండి 10 ఎకరాలు", land_4: "10 ఎకరాల కన్నా ఎక్కువ",
        exp_1: "ఇది నా మొదటి సీజన్", exp_2: "1 నుండి 5 సంవత్సరాలు", exp_3: "5 నుండి 15 సంవత్సరాలు", exp_4: "15 సంవత్సరాల కన్నా ఎక్కువ",
        chal_1: "నా పంటలకు సరైన ధర పొందడం", chal_2: "వ్యాధి లేదా తెగులు సమస్యలు", chal_3: "పెట్టుబడుల కోసం ఎప్పుడు, ఎంత ఖర్చు చేయాలో తెలియకపోవడం", chal_4: "మధ్యవర్తులు లేకుండా నేరుగా కొనుగోలుదారులను కనుగొనడం",
        stage_1: "ఇప్పుడే నాటారు లేదా భూమిని సిద్ధం చేస్తున్నారు", stage_2: "పెరుగుతున్న దశ", stage_3: "కోతకు సిద్ధంగా ఉంది", stage_4: "ఇప్పటికే కోసారు, అమ్మడానికి చూస్తున్నారు"
    }
};

const t = (lang: string, key: string, params: Record<string, string> = {}) => {
    let text = TRANSLATIONS[lang]?.[key] || TRANSLATIONS['hi']?.[key] || TRANSLATIONS['en'][key];
    if (!text) return key;
    Object.keys(params).forEach(p => {
        text = text.replace(`{${p}}`, params[p]);
    });
    return text;
};

const slideVariants = {
    enter: { x: '100%', opacity: 0 },
    center: { zIndex: 1, x: 0, opacity: 1 },
    exit: { zIndex: 0, x: '-100%', opacity: 0 }
};

export const FarmerAISetup: React.FC<FarmerAISetupProps> = ({ user, onComplete }) => {
    const { setLanguage } = useTranslation();
    const [step, setStep] = useState(0);
    const [lang, setLang] = useState('en');
    
    // Form answers
    const [mainCrop, setMainCrop] = useState('');
    const [customCrop, setCustomCrop] = useState('');
    const [landSize, setLandSize] = useState('');
    const [experience, setExperience] = useState('');
    const [challenge, setChallenge] = useState('');
    const [stage, setStage] = useState('');

    const handleNext = () => setStep(prev => prev + 1);

    const handleComplete = () => {
        // Build the profile object
        const d = new Date();
        const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
        const currentMonth = monthNames[d.getMonth()];
        const monthIndex = d.getMonth();
        
        let season = 'Zaid';
        if (monthIndex >= 5 && monthIndex <= 9) season = 'Kharif'; // Jun-Oct
        else if (monthIndex >= 10 || monthIndex <= 3) season = 'Rabi'; // Nov-Apr

        const profile: FarmerAIProfile = {
            name: user.name,
            languageCode: lang,
            mainCrop: mainCrop === 'Other' ? customCrop : mainCrop,
            landSize: landSize || 'Unknown',
            experienceLevel: experience || 'Unknown',
            primaryChallenge: challenge || 'Unknown',
            cropStage: stage || 'Unknown',
            district: user.location?.city && user.location.city !== 'Location Not Found' ? user.location.city : 'Unknown District',
            state: user.location?.state && user.location.state !== 'Unknown' ? user.location.state : 'Unknown State',
            currentMonth,
            season,
            recentChats: []
        };
        
        writeAIProfile(user, profile);
        onComplete(profile);
    };

    const ProgressBar = () => {
        // Total steps = 8 (0 to 7). Progress updates from step 1 onward.
        const progress = step === 0 ? 0 : (step / 7) * 100;
        return (
            <div className="absolute top-0 left-0 w-full h-1 bg-green-900/30">
                <motion.div 
                    className="h-full bg-green-300"
                    initial={{ width: 0 }}
                    animate={{ width: `${progress}%` }}
                    transition={{ duration: 0.5 }}
                />
            </div>
        );
    };

    const SkipButton = () => (
        <button 
            onClick={handleNext}
            className="absolute bottom-8 left-0 right-0 mx-auto text-green-100/60 text-sm hover:text-green-100 transition-colors bg-transparent border-none cursor-pointer"
        >
            {t(lang, 'skip')}
        </button>
    );

    const Button = ({ text, id, state, setState, CustomIcon }: { text: string, id: string, state: string, setState: (v: string) => void, CustomIcon?: string }) => {
        const isSelected = state === id;
        return (
            <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => {
                    setState(id);
                    if (id !== 'Other') {
                        setTimeout(() => handleNext(), 300); // 300ms delay to show checkmark before navigating
                    }
                }}
                className={`w-full min-h-[56px] px-6 py-4 rounded-2xl flex items-center shadow-sm transition-colors text-lg font-medium font-['Plus_Jakarta_Sans'] ${
                    isSelected ? 'bg-green-800 text-white' : 'bg-white/95 text-green-950 shadow-[0_4px_14px_rgba(0,0,0,0.1)]'
                }`}
            >
                {CustomIcon && <span className="mr-3 text-2xl">{CustomIcon}</span>}
                <span className="flex-1 text-left">{text}</span>
                {isSelected && (
                    <motion.svg 
                        initial={{ scale: 0 }} 
                        animate={{ scale: 1 }} 
                        className="w-6 h-6 text-white ml-2" 
                        fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}
                    >
                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </motion.svg>
                )}
            </motion.button>
        );
    };

    const renderStep = () => {
        switch (step) {
            case 0: // Language
                return (
                    <motion.div key="step-0" variants={slideVariants} initial="enter" animate="center" exit="exit" transition={{ type: "spring", stiffness: 300, damping: 30 }} className="absolute inset-0 flex flex-col items-center justify-center p-6 pb-20 overflow-y-auto">
                        <div className="w-full max-w-lg mx-auto">
                            <h2 className="text-3xl font-bold font-['Playfair_Display'] text-white text-center mb-8 leading-relaxed">
                                Choose your language<br/>अपनी भाषा चुनें<br/>మీ భాష ఎంచుకోండి
                            </h2>
                            <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
                                {LANGUAGES.map(l => (
                                    <button
                                        key={l.code}
                                        onClick={() => {
                                            setLang(l.code);
                                            
                                            // 1. Immediately apply the global language context
                                            setLanguage(l.code as Language);
                                            
                                            // 2. Google Translate fallback queue logic per requirements
                                            const applyGoogleTranslate = () => {
                                                if (typeof window !== 'undefined' && (window as any).applyLanguage) {
                                                    (window as any).applyLanguage(l.code);
                                                }
                                            };
                                            
                                            if (typeof window !== 'undefined' && (window as any).google) {
                                                applyGoogleTranslate();
                                            } else {
                                                // Queue it if it hasn't loaded yet
                                                const originalCb = (window as any).googleTranslateElementInit;
                                                (window as any).googleTranslateElementInit = () => {
                                                    if (originalCb) originalCb();
                                                    applyGoogleTranslate();
                                                };
                                            }

                                            // Slight delay to let user see selection
                                            setTimeout(() => handleNext(), 300);
                                        }}
                                        className="bg-white/95 hover:bg-white text-green-950 py-4 px-3 rounded-xl font-medium text-center shadow-md hover:shadow-lg transition-all"
                                    >
                                        {l.label}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </motion.div>
                );
            case 1: // Greeting
                return (
                    <motion.div key="step-1" variants={slideVariants} initial="enter" animate="center" exit="exit" transition={{ type: "spring", stiffness: 300, damping: 30 }} className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center">
                        <div className="text-5xl font-['Playfair_Display'] font-bold text-white mb-6">{user.name}</div>
                        <p className="text-2xl text-green-50 max-w-md mx-auto leading-relaxed mb-12 font-['Plus_Jakarta_Sans']">{t(lang, 'welcome', { name: user.name })}</p>
                        <button onClick={handleNext} className="bg-white text-green-900 px-10 py-5 rounded-2xl font-bold text-xl shadow-xl hover:scale-105 active:scale-95 transition-transform">{t(lang, 'begin')}</button>
                    </motion.div>
                );
            case 2: // Main Crop
                return (
                    <motion.div key="step-2" variants={slideVariants} initial="enter" animate="center" exit="exit" transition={{ type: "spring", stiffness: 300, damping: 30 }} className="absolute inset-0 flex flex-col p-6 max-w-lg mx-auto w-full pt-16">
                        <img src="/logos/Farmily.png" className="h-6 object-contain absolute top-6 left-0 right-0 mx-auto brightness-0 invert opacity-70" alt="Farmily" />
                        <h2 className="text-[28px] md:text-3xl font-bold font-['Playfair_Display'] text-white text-center mb-8">{t(lang, 'q_crop')}</h2>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <Button text={t(lang, 'crop_tomato')} id="Tomato" state={mainCrop} setState={setMainCrop} CustomIcon="🍅" />
                            <Button text={t(lang, 'crop_rice')} id="Rice" state={mainCrop} setState={setMainCrop} CustomIcon="🌾" />
                            <Button text={t(lang, 'crop_wheat')} id="Wheat" state={mainCrop} setState={setMainCrop} CustomIcon="🌾" />
                            <Button text={t(lang, 'crop_cotton')} id="Cotton" state={mainCrop} setState={setMainCrop} CustomIcon="☁️" />
                            <Button text={t(lang, 'crop_onion')} id="Onion" state={mainCrop} setState={setMainCrop} CustomIcon="🧅" />
                            <Button text={t(lang, 'crop_maize')} id="Maize" state={mainCrop} setState={setMainCrop} CustomIcon="🌽" />
                            <Button text={t(lang, 'crop_chilli')} id="Chilli" state={mainCrop} setState={setMainCrop} CustomIcon="🌶️" />
                            <Button text={t(lang, 'crop_other')} id="Other" state={mainCrop} setState={setMainCrop} />
                        </div>
                        {mainCrop === 'Other' && (
                            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mt-4 flex gap-2">
                                <input 
                                    type="text" 
                                    value={customCrop} 
                                    onChange={(e) => setCustomCrop(e.target.value)} 
                                    placeholder={t(lang, 'other_crop')} 
                                    className="flex-1 px-4 py-4 rounded-xl border-none outline-none font-['Plus_Jakarta_Sans'] text-lg text-green-950 shadow-inner"
                                    autoFocus
                                />
                                <button onClick={handleNext} disabled={!customCrop} className="bg-green-700 text-white px-6 rounded-xl font-bold hover:bg-green-600 disabled:opacity-50">{t(lang, 'next')}</button>
                            </motion.div>
                        )}
                        <SkipButton />
                    </motion.div>
                );
            case 3: // Land Size
                return (
                    <motion.div key="step-3" variants={slideVariants} initial="enter" animate="center" exit="exit" transition={{ type: "spring", stiffness: 300, damping: 30 }} className="absolute inset-0 flex flex-col p-6 max-w-lg mx-auto w-full pt-20">
                        <img src="/logos/Farmily.png" className="h-6 object-contain absolute top-6 left-0 right-0 mx-auto brightness-0 invert opacity-70" alt="Farmily" />
                        <h2 className="text-[28px] md:text-3xl font-bold font-['Playfair_Display'] text-white text-center mb-10">{t(lang, 'q_land')}</h2>
                        <div className="flex flex-col gap-4">
                            <Button text={t(lang, 'land_1')} id="Less than 2 acres" state={landSize} setState={setLandSize} />
                            <Button text={t(lang, 'land_2')} id="2 to 5 acres" state={landSize} setState={setLandSize} />
                            <Button text={t(lang, 'land_3')} id="5 to 10 acres" state={landSize} setState={setLandSize} />
                            <Button text={t(lang, 'land_4')} id="More than 10 acres" state={landSize} setState={setLandSize} />
                        </div>
                        <SkipButton />
                    </motion.div>
                );
            case 4: // Experience
                return (
                    <motion.div key="step-4" variants={slideVariants} initial="enter" animate="center" exit="exit" transition={{ type: "spring", stiffness: 300, damping: 30 }} className="absolute inset-0 flex flex-col p-6 max-w-lg mx-auto w-full pt-20">
                        <img src="/logos/Farmily.png" className="h-6 object-contain absolute top-6 left-0 right-0 mx-auto brightness-0 invert opacity-70" alt="Farmily" />
                        <h2 className="text-[28px] md:text-3xl font-bold font-['Playfair_Display'] text-white text-center mb-10">{t(lang, 'q_exp')}</h2>
                        <div className="flex flex-col gap-4">
                            <Button text={t(lang, 'exp_1')} id="First season" state={experience} setState={setExperience} />
                            <Button text={t(lang, 'exp_2')} id="1-5 years" state={experience} setState={setExperience} />
                            <Button text={t(lang, 'exp_3')} id="5-15 years" state={experience} setState={setExperience} />
                            <Button text={t(lang, 'exp_4')} id="15+ years" state={experience} setState={setExperience} />
                        </div>
                        <SkipButton />
                    </motion.div>
                );
            case 5: // Challenge
                return (
                    <motion.div key="step-5" variants={slideVariants} initial="enter" animate="center" exit="exit" transition={{ type: "spring", stiffness: 300, damping: 30 }} className="absolute inset-0 flex flex-col p-6 max-w-lg mx-auto w-full pt-20">
                        <img src="/logos/Farmily.png" className="h-6 object-contain absolute top-6 left-0 right-0 mx-auto brightness-0 invert opacity-70" alt="Farmily" />
                        <h2 className="text-[28px] md:text-3xl font-bold font-['Playfair_Display'] text-white text-center mb-10">{t(lang, 'q_challenge')}</h2>
                        <div className="flex flex-col gap-4">
                            <Button text={t(lang, 'chal_1')} id="Fair Price" state={challenge} setState={setChallenge} />
                            <Button text={t(lang, 'chal_2')} id="Disease/Pest" state={challenge} setState={setChallenge} />
                            <Button text={t(lang, 'chal_3')} id="Input Costs" state={challenge} setState={setChallenge} />
                            <Button text={t(lang, 'chal_4')} id="Finding Buyers" state={challenge} setState={setChallenge} />
                        </div>
                        <SkipButton />
                    </motion.div>
                );
            case 6: // Stage
                return (
                    <motion.div key="step-6" variants={slideVariants} initial="enter" animate="center" exit="exit" transition={{ type: "spring", stiffness: 300, damping: 30 }} className="absolute inset-0 flex flex-col p-6 max-w-lg mx-auto w-full pt-20">
                        <img src="/logos/Farmily.png" className="h-6 object-contain absolute top-6 left-0 right-0 mx-auto brightness-0 invert opacity-70" alt="Farmily" />
                        <h2 className="text-[28px] md:text-3xl font-bold font-['Playfair_Display'] text-white text-center mb-10">{t(lang, 'q_stage')}</h2>
                        <div className="flex flex-col gap-4">
                            <Button text={t(lang, 'stage_1')} id="Planting" state={stage} setState={setStage} CustomIcon="🌱" />
                            <Button text={t(lang, 'stage_2')} id="Growing" state={stage} setState={setStage} CustomIcon="🪴" />
                            <Button text={t(lang, 'stage_3')} id="Harvest" state={stage} setState={setStage} CustomIcon="🌾" />
                            <Button text={t(lang, 'stage_4')} id="Selling" state={stage} setState={setStage} CustomIcon="🛒" />
                        </div>
                        <SkipButton />
                    </motion.div>
                );
            case 7: // Completion
                return (
                    <motion.div key="step-7" variants={slideVariants} initial="enter" animate="center" exit="exit" transition={{ type: "spring", stiffness: 300, damping: 30 }} className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center">
                        <motion.div 
                            initial={{ scale: 0, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            transition={{ type: "spring", stiffness: 200, damping: 20 }}
                            className="mb-12 relative w-32 h-32 flex items-center justify-center rounded-full shadow-[0_0_40px_rgba(74,222,128,0.3)] border-4 border-green-800/30 overflow-hidden"
                        >
                            <img src="/plant_icon.png" alt="AI Farming Companion" className="w-full h-full object-cover mix-blend-lighten" />
                        </motion.div>
                        <p className="text-2xl text-white max-w-md mx-auto leading-relaxed mb-12 font-['Plus_Jakarta_Sans']">{t(lang, 'finishing', { name: user.name })}</p>
                        <button onClick={handleComplete} className="bg-white text-green-900 px-10 py-5 rounded-2xl font-bold text-xl shadow-xl hover:scale-105 active:scale-95 transition-transform">{t(lang, 'open')}</button>
                    </motion.div>
                );
            default: return null;
        }
    };

    return (
        <div className="fixed inset-0 z-[1000] bg-gradient-to-br from-[#0c3c26] to-[#041d11] overflow-hidden flex flex-col selection:bg-green-500/30 font-sans">
            <ProgressBar />
            <AnimatePresence mode="wait">
                {renderStep()}
            </AnimatePresence>
        </div>
    );
};
