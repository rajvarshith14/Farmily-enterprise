import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Message, FarmerAIProfile, User } from '../types';
import { createFarmilyAICompanionChat, getFarmilyAIWelcomeMessage } from '../services/geminiService';
import { BrainIcon } from './Icons';
import { readAIProfile, writeAIProfile } from '../services/aiProfileStorage';
import { applyLanguage } from '../src/utils/language';

interface CompanionProps {
    user: User;
    pageContext: string;
    onToolClick: (id: string) => void;
}

const LANGUAGES = [
    { code: 'te', display: 'తెలుగు', full: 'Telugu' },
    { code: 'hi', display: 'हिंदी', full: 'Hindi' },
    { code: 'ta', display: 'தமிழ்', full: 'Tamil' },
    { code: 'kn', display: 'ಕನ್ನಡ', full: 'Kannada' },
    { code: 'mr', display: 'मराठी', full: 'Marathi' },
    { code: 'bn', display: 'বাংলা', full: 'Bengali' },
    { code: 'gu', display: 'ગુજરાતી', full: 'Gujarati' },
    { code: 'ml', display: 'മലയാളം', full: 'Malayalam' },
    { code: 'pa', display: 'ਪੰਜਾਬੀ', full: 'Punjabi' },
    { code: 'or', display: 'ଓଡ଼ିଆ', full: 'Odia' },
    { code: 'as', display: 'অসমীয়া', full: 'Assamese' },
    { code: 'ur', display: 'اردو', full: 'Urdu' },
    { code: 'en', display: 'EN', full: 'English' }
];

const TRANSLATIONS: Record<string, any> = {
    en: { ask: "Ask me anything about your farm...", error: "I could not connect right now. Please check your internet and try again.", retry: "Retry", clarify: "What would you like to know about your farm? Price, disease, or something else?" },
    hi: { ask: "अपने खेत के बारे में कुछ भी पूछें...", error: "मैं अभी कनेक्ट नहीं हो सका। कृपया अपना इंटरनेट जांचें और पुनः प्रयास करें।", retry: "पुनः प्रयास करें", clarify: "आप अपनी फसल के बारे में क्या जानना चाहेंगे? कीमत, बीमारी, या कुछ और?" },
    te: { ask: "మీ పొలం గురించి ఏదైనా అడగండి...", error: "నేను ప్రస్తుతం కనెక్ట్ కాలేను. దయచేసి మీ ఇంటర్నెట్ తనిఖీ చేసి మళ్లీ ప్రయత్నించండి.", retry: "మళ్లీ ప్రయత్నించు", clarify: "మీ పంట గురించి మీరు ఏమి తెలుసుకోవాలనుకుంటున్నారు? ధర, వ్యాధి లేదా ఇంకేమైనా?" }
};

const getT = (lang: string, key: string) => TRANSLATIONS[lang]?.[key] || TRANSLATIONS['hi']?.[key] || TRANSLATIONS['en'][key];

const getSpeechLang = (code: string) => {
    const map: Record<string, string> = { te: 'te-IN', hi: 'hi-IN', ta: 'ta-IN', kn: 'kn-IN', mr: 'mr-IN', bn: 'bn-IN', gu: 'gu-IN', ml: 'ml-IN', pa: 'pa-IN', en: 'en-IN' };
    return map[code] || 'en-IN';
};

export const FarmilyAICompanion: React.FC<CompanionProps> = ({ user, pageContext, onToolClick }) => {
    const [isOpen, setIsOpen] = useState(false);
    const [profile, setProfile] = useState<FarmerAIProfile | null>(null);
    const [hasOpenedOnce, setHasOpenedOnce] = useState(false);
    const [messages, setMessages] = useState<Message[]>([]);
    const [input, setInput] = useState('');
    const [isTyping, setIsTyping] = useState(false);
    const [isRecording, setIsRecording] = useState(false);
    const [showLangMenu, setShowLangMenu] = useState(false);

    const chatRef = useRef<any>(null);
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const sessionRestored = useRef(false);

    useEffect(() => {
        const parsed = readAIProfile(user);
        if (parsed) {
            setProfile(parsed);
            if (parsed.recentChats && parsed.recentChats.length > 0) {
                setMessages(parsed.recentChats);
                sessionRestored.current = true;
            }
        }
    }, [user]);

    // Scroll to bottom
    useEffect(() => {
        if (isOpen && messagesEndRef.current) {
            messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
        }
    }, [messages, isOpen, isTyping]);

    // Save history periodically
    useEffect(() => {
        // Only save if we have a profile and we've actually added messages
        if (profile && messages.length > 0) {
            const updatedProfile = { ...profile, recentChats: messages.slice(-10) };
            writeAIProfile(user, updatedProfile);
        }
    }, [messages, profile, user]);

    const initChatAndWelcome = async () => {
        if (!profile) return;

        chatRef.current = createFarmilyAICompanionChat(profile, pageContext, sessionRestored.current ? messages : []);
        setHasOpenedOnce(true);

        // If no prior messages in this physical session view, append the contextual welcome
        if (messages.length === 0) {
            setIsTyping(true);
            const welcomeText = await getFarmilyAIWelcomeMessage(profile, pageContext);
            if (welcomeText) {
                setMessages([{ id: Date.now().toString(), role: 'model', text: welcomeText }]);
            }
            setIsTyping(false);
        }
    };

    const handleOpen = () => {
        setIsOpen(true);
        if (!hasOpenedOnce && profile) {
            initChatAndWelcome();
        }
    };

    const handleClose = () => {
        setIsOpen(false);
    };

    const handleSend = async (text: string = input) => {
        if (!text.trim() || !profile) return;

        const userMsg: Message = { id: Date.now().toString(), role: 'user', text: text.trim() };
        setMessages(prev => [...prev, userMsg]);
        setInput('');
        setIsTyping(true);

        const textLower = text.toLowerCase().trim();

        let detectedLangCode = '';
        let detectedLangName = '';

        for (const l of LANGUAGES) {
            const pattern = new RegExp(`change language to|switch to|translate to`, 'i');
            const hasKeyword = pattern.test(textLower);
            const isExactMatch = textLower === l.full.toLowerCase() || textLower === l.display.toLowerCase();
            const containsLangMatch = hasKeyword && (textLower.includes(l.full.toLowerCase()) || textLower.includes(l.display.toLowerCase()));

            if (isExactMatch || containsLangMatch) {
                detectedLangCode = l.code;
                detectedLangName = l.display;
                break;
            }
        }

        if (detectedLangCode) {
            applyLanguage(detectedLangCode);
            const newProfile = { ...profile, languageCode: detectedLangCode };
            setProfile(newProfile);
            writeAIProfile(user, newProfile);

            setTimeout(() => {
                let responseText = `Done! I have switched the app to ${detectedLangName}.`;
                if (detectedLangCode === 'hi') responseText = `हो गया! मैंने ऐप को ${detectedLangName} में बदल दिया है।`;
                if (detectedLangCode === 'te') responseText = `పూర్తయింది! నేను యాప్‌ను ${detectedLangName}కి మార్చాను.`;
                if (detectedLangCode === 'ta') responseText = `முடிந்தது! நான் பயன்பாட்டை ${detectedLangName}க்கு மாற்றியுள்ளேன்.`;
                if (detectedLangCode === 'kn') responseText = `ಮುಗಿದಿದೆ! ನಾನು ಅಪ್ಲಿಕೇಶನ್ ಅನ್ನು ${detectedLangName}ಗೆ ಬದಲಾಯಿಸಿದ್ದೇನೆ.`;
                if (detectedLangCode === 'mr') responseText = `झाले! मी अॅप ${detectedLangName}मध्ये बदलले आहे.`;

                const botMsg: Message = { id: (Date.now() + 1).toString(), role: 'model', text: responseText };
                setMessages(prev => [...prev, botMsg]);
                setIsTyping(false);
            }, 600);
            return;
        }

        try {
            if (!chatRef.current) {
                chatRef.current = createFarmilyAICompanionChat(profile, pageContext, messages);
            }
            const response = await chatRef.current.sendMessage({ message: text.trim() });
            const botMsg: Message = { id: (Date.now() + 1).toString(), role: 'model', text: response.text || '' };
            setMessages(prev => [...prev, botMsg]);
        } catch (error) {
            const errorMsg: Message = { id: 'err_' + Date.now().toString(), role: 'model', text: getT(profile.languageCode, 'error') };
            setMessages(prev => [...prev, errorMsg]);
        } finally {
            setIsTyping(false);
        }
    };

    const handleMic = () => {
        if (!profile) return;
        const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
        if (!SpeechRecognition) return alert('Speech recognition is not supported in this browser.');

        const recognition = new SpeechRecognition();
        recognition.lang = getSpeechLang(profile.languageCode);
        recognition.interimResults = false;

        recognition.onstart = () => setIsRecording(true);
        recognition.onend = () => setIsRecording(false);
        recognition.onerror = () => setIsRecording(false);

        recognition.onresult = (event: any) => {
            const transcript = event.results[0][0].transcript;
            setInput(transcript);
            // Auto-send after a tiny delay
            setTimeout(() => handleSend(transcript), 300);
        };

        recognition.start();
    };

    const changeLanguage = (code: string) => {
        if (profile) {
            const newProfile = { ...profile, languageCode: code };
            setProfile(newProfile);
            writeAIProfile(user, newProfile);
            chatRef.current = createFarmilyAICompanionChat(newProfile, pageContext, messages);
        }
        setShowLangMenu(false);
    };

    const renderToolButton = (text: string) => {
        const textLower = text.toLowerCase();
        const tools = [
            { key: 'fertilizer', id: 'fertilizer-calc', label: 'Open Fertilizer Calculator' },
            { key: 'disease', id: 'crop-doctor', label: 'Open Crop Doctor' },
            { key: 'price', id: 'mandi-prices', label: 'Check Live Mandi Price' },
            { key: 'sell', id: 'sell', label: 'Open Sell Page' },
            { key: 'weather', id: 'weather', label: 'Check Smart Weather' },
            { key: 'scheme', id: 'govt-schemes', label: 'View Gov Schemes' },
            { key: 'loan', id: 'loan-calculator', label: 'Open Loan Calculator' },
            { key: 'irrigation', id: 'irrigation-planner', label: 'Open Irrigation Planner' },
            { key: 'seed', id: 'seed-rate-calculator', label: 'Open Seed Calculator' },
        ];

        for (const tool of tools) {
            if (textLower.includes(tool.key)) {
                return (
                    <button
                        onClick={() => {
                            handleClose();
                            if (tool.id === 'sell') {
                                // Assume this implies navigate tab in App
                            } else {
                                onToolClick(tool.id);
                            }
                        }}
                        className="mt-3 bg-white/90 text-green-800 border border-green-200 px-4 py-2 rounded-xl text-sm font-bold shadow-sm hover:bg-green-50 hover:border-green-300 transition-colors w-full text-center"
                    >
                        {tool.label}
                    </button>
                );
            }
        }
        return null;
    };

    if (!profile) return null;

    const currentLangDisplay = LANGUAGES.find(l => l.code === profile.languageCode)?.display || 'EN';

    return (
        <>
            <style>{`
                @keyframes pulse-glow { 0% { box-shadow: 0 0 15px rgba(22, 101, 52, 0.5); } 50% { box-shadow: 0 0 25px rgba(34, 197, 94, 0.8), 0 0 40px rgba(34, 197, 94, 0.4) inset; } 100% { box-shadow: 0 0 15px rgba(22, 101, 52, 0.5); } }
                @keyframes fade-pulse { 0% { opacity: 0; transform: translateX(10px); } 20% { opacity: 1; transform: translateX(0); } 80% { opacity: 1; transform: translateX(0); } 100% { opacity: 0; transform: translateX(10px); } }
                @keyframes wave { 0% { transform: translateY(0); } 50% { transform: translateY(-4px); } 100% { transform: translateY(0); } }
                @keyframes ai-blink { 0%, 96%, 98%, 100% { transform: scaleY(1); } 97% { transform: scaleY(0.1); } }
                @keyframes leaf-glow { 0% { filter: drop-shadow(0 0 2px rgba(187,247,208,0.5)); transform: scale(1) rotate(0deg); } 50% { filter: drop-shadow(0 0 6px rgba(134,239,172,0.9)); transform: scale(1.05) rotate(2deg); } 100% { filter: drop-shadow(0 0 2px rgba(187,247,208,0.5)); transform: scale(1) rotate(0deg); } }
            `}</style>

            {/* AI Companion Floating Button */}
            <AnimatePresence>
                {!isOpen && (
                    <motion.div
                        initial={{ scale: 0.8, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 0.5, opacity: 0 }}
                        transition={{ type: "spring", stiffness: 300, damping: 25 }}
                        className="fixed z-[950] flex items-center"
                        style={{ right: '20px', bottom: '90px' }}
                    >
                        {/* Label */}
                        {!hasOpenedOnce && (
                            <div className="mr-3 bg-white text-green-900 font-['Plus_Jakarta_Sans'] font-medium text-sm px-3 py-1.5 rounded-full shadow-md border border-green-100" style={{ animation: 'fade-pulse 4s infinite' }}>
                                Farmily AI
                            </div>
                        )}

                        {/* Button (Agri-Bot shape) */}
                        <button
                            onClick={handleOpen}
                            className="bg-green-800 flex items-center justify-center relative shadow-lg cursor-pointer hover:bg-green-700 transition-colors"
                            style={{
                                width: '64px',
                                height: '64px',
                                borderRadius: '50%',
                                animation: 'pulse-glow 3s infinite ease-in-out',
                                border: '2px solid rgba(134, 239, 172, 0.7)'
                            }}
                        >
                            <div className="relative w-10 h-10 flex items-center justify-center">
                                {/* Signal Waves (Ping) */}
                                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                                    <div className="w-10 h-10 border border-green-400 rounded-full animate-ping opacity-30" style={{ animationDuration: '3s' }}></div>
                                </div>

                                {/* Standard AI Sparkles / Replaced with Image */}
                                <img src="/logos/ai-companion.png" alt="Farmily AI" className="w-full h-full object-cover rounded-full relative z-10" />
                            </div>
                        </button>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Expanded Chat Interface */}
            <AnimatePresence>
                {isOpen && (
                    <>
                        {/* Backdrop */}
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="fixed inset-0 bg-black/40 z-[940]"
                            onClick={handleClose}
                        />

                        {/* Panel */}
                        <motion.div
                            initial={{ scale: 0.2, opacity: 0, x: '30%', y: '40%', borderRadius: '30px 30px 5px 30px' }}
                            animate={{ scale: 1, opacity: 1, x: '-50%', y: '-50%', borderRadius: '24px' }}
                            exit={{ scale: 0.2, opacity: 0, x: '30%', y: '40%', borderRadius: '30px 30px 5px 30px' }}
                            transition={{ type: "spring", stiffness: 260, damping: 25 }}
                            className="fixed top-1/2 left-1/2 w-[90%] max-w-[420px] h-[75%] max-h-[700px] bg-[#fdfdf9] z-[950] overflow-hidden flex flex-col shadow-2xl origin-bottom-right"
                            style={{
                                backgroundImage: `radial-gradient(rgba(22, 101, 52, 0.03) 1px, transparent 1px)`,
                                backgroundSize: '16px 16px'
                            }}
                        >
                            {/* Header */}
                            <div className="bg-green-900 px-4 py-3 flex items-center justify-between text-white shrink-0 z-10">
                                <div className="flex items-center gap-2">
                                    <div className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center relative">
                                        <BrainIcon className="w-4 h-4 text-white" />
                                    </div>
                                    <h3 className="font-['Playfair_Display'] font-medium text-lg">Farmily AI</h3>
                                </div>

                                <div className="flex items-center gap-3">
                                    {/* Language Switcher */}
                                    <div className="relative">
                                        <button
                                            onClick={() => setShowLangMenu(!showLangMenu)}
                                            className="bg-white/10 hover:bg-white/20 px-3 py-1 rounded-full text-sm font-medium transition-colors border border-white/20"
                                        >
                                            {currentLangDisplay}
                                        </button>

                                        {showLangMenu && (
                                            <div className="absolute right-0 mt-2 py-2 w-32 bg-white rounded-xl shadow-xl border border-gray-100 max-h-48 overflow-y-auto">
                                                {LANGUAGES.map(l => (
                                                    <button
                                                        key={l.code}
                                                        onClick={() => changeLanguage(l.code)}
                                                        className={`w-full text-left px-4 py-2 text-sm hover:bg-green-50 text-gray-800 ${profile.languageCode === l.code ? 'bg-green-50 font-bold text-green-700' : ''}`}
                                                    >
                                                        {l.display} - {l.full}
                                                    </button>
                                                ))}
                                            </div>
                                        )}
                                    </div>

                                    {/* Close Button */}
                                    <button onClick={handleClose} className="text-white/80 hover:text-white p-1 rounded-full hover:bg-white/10 transition-colors">
                                        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                                    </button>
                                </div>
                            </div>

                            {/* Conversation Area */}
                            <motion.div
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1, transition: { delay: 0.2 } }}
                                className="flex-1 overflow-y-auto p-4 space-y-4 font-['Plus_Jakarta_Sans']"
                            >
                                {messages.map((msg, idx) => (
                                    <div key={msg.id || idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                                        <div className={`max-w-[85%] rounded-2xl px-4 py-3 shadow-sm ${msg.role === 'user'
                                                ? 'bg-green-800 text-white rounded-br-none'
                                                : 'bg-white text-gray-800 rounded-bl-none border border-green-100 border-l-4 border-l-green-400'
                                            }`}>
                                            {msg.role === 'model' && (
                                                <div className="w-4 h-4 mb-1 opacity-60"><BrainIcon /></div>
                                            )}
                                            <p className="text-[15px] leading-relaxed whitespace-pre-wrap">{(msg.text || '').replace(/\*/g, '')}</p>

                                            {msg.role === 'model' && msg.id?.startsWith('err_') && (
                                                <button onClick={() => handleSend(messages[idx - 1]?.text)} className="mt-2 text-xs font-bold text-red-500 bg-red-50 px-3 py-1 rounded-full w-full">{getT(profile.languageCode, 'retry')}</button>
                                            )}

                                            {/* Tool Injection */}
                                            {msg.role === 'model' && !msg.id?.startsWith('err_') && !msg.id?.startsWith('clarify_') && renderToolButton(msg.text)}
                                        </div>
                                    </div>
                                ))}

                                {isTyping && (
                                    <div className="flex justify-start">
                                        <div className="bg-white rounded-2xl rounded-bl-none border border-green-100 border-l-4 border-l-green-400 px-5 py-4 shadow-sm flex items-center gap-1">
                                            <div className="w-2 h-2 bg-green-500 rounded-full" style={{ animation: 'wave 1.2s infinite 0.1s' }}></div>
                                            <div className="w-2 h-2 bg-green-500 rounded-full" style={{ animation: 'wave 1.2s infinite 0.2s' }}></div>
                                            <div className="w-2 h-2 bg-green-500 rounded-full" style={{ animation: 'wave 1.2s infinite 0.3s' }}></div>
                                        </div>
                                    </div>
                                )}
                                <div ref={messagesEndRef} />
                            </motion.div>

                            {/* Input Area */}
                            <motion.div
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1, transition: { delay: 0.2 } }}
                                className="p-3 bg-white border-t border-gray-100 flex items-center gap-2 shrink-0"
                            >
                                <button
                                    onClick={handleMic}
                                    className={`p-3 rounded-full shrink-0 transition-colors ${isRecording ? 'bg-red-100 text-red-600 animate-pulse' : 'bg-green-50 text-green-700 hover:bg-green-100'}`}
                                >
                                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" /></svg>
                                </button>

                                <div className="flex-1 bg-gray-50 rounded-full flex items-center overflow-hidden border border-gray-200 focus-within:border-green-500 focus-within:ring-2 focus-within:ring-green-100 transition-all">
                                    <input
                                        type="text"
                                        value={input}
                                        onChange={(e) => setInput(e.target.value)}
                                        onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                                        placeholder={getT(profile.languageCode, 'ask')}
                                        className="w-full bg-transparent px-4 py-3 outline-none text-[15px] font-['Plus_Jakarta_Sans']"
                                        disabled={isRecording || isTyping}
                                    />
                                </div>

                                <button
                                    onClick={() => handleSend()}
                                    disabled={!input.trim() || isTyping}
                                    className="p-3 bg-green-800 text-white rounded-full shrink-0 hover:bg-green-700 disabled:opacity-50 disabled:bg-gray-400 transition-colors"
                                >
                                    <svg className="w-5 h-5 -ml-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" /></svg>
                                </button>
                            </motion.div>
                        </motion.div>
                    </>
                )}
            </AnimatePresence>
        </>
    );
};
