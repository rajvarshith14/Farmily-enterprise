
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { ai, getMandiPrices } from '../services/geminiService';
import { MicrophoneIcon } from './Icons';

// --- RAG Knowledge Base & Retrieval Logic ---
interface KnowledgeDocument {
    id: string;
    title: string;
    content: string;
    keywords: string[];
}

const KNOWLEDGE_BASE: KnowledgeDocument[] = [
    {
        id: 'organic-pesticides',
        title: 'How to make organic pesticides',
        content: 'You can make organic pesticides at home. For example, a Neem Oil Spray is effective against aphids and whiteflies. Mix 5ml of neem oil with 2ml of liquid soap in 1 liter of water and spray weekly. Another option is a Garlic-Chili Spray, made by blending 10 garlic cloves and 5 hot chilies in 1 liter of water. It works against caterpillars and beetles.',
        keywords: ['organic', 'pesticide', 'pesticides', 'homemade', 'make', 'neem', 'garlic', 'aphids', 'whiteflies', 'caterpillars', 'pest', 'control'],
    },
    {
        id: 'water-conservation',
        title: 'Water conservation techniques',
        content: 'To conserve water, especially in dry seasons, you can use Drip Irrigation, which saves up to 60% of water. Mulching with straw or plastic also helps by reducing evaporation. Additionally, practicing Rainwater Harvesting by collecting water in ponds can provide a crucial backup.',
        keywords: ['water', 'conservation', 'save', 'irrigation', 'drip', 'mulching', 'rainwater', 'harvesting', 'dry'],
    },
    {
        id: 'tomato-guide',
        title: 'Tomato growing guide',
        content: 'Tomatoes thrive in rich, well-drained soil with a pH of 6.0-6.8. They need 6-8 hours of sunlight. Water them with 1-2 inches of water per week. When transplanting, bury about two-thirds of the stem to encourage strong root growth. Stake or cage indeterminate varieties.',
        keywords: ['tomato', 'tomatoes', 'growing', 'cultivation', 'planting', 'soil', 'water', 'sunlight'],
    },
    {
        id: 'paddy-guide',
        title: 'Paddy (Rice) cultivation',
        content: 'Rice cultivation requires standing water. Prepare the land by puddling the field. Transplant seedlings at a spacing of 20x10 cm. Maintain a shallow water level of 2-5 cm. Stop irrigation 10-15 days before harvesting.',
        keywords: ['paddy', 'rice', 'cultivation', 'growing', 'planting', 'water', 'transplanting'],
    },
    {
        id: 'cotton-guide',
        title: 'Cotton farming',
        content: 'Cotton grows best in deep, well-drained black soils. It requires a long frost-free period. Key pests include the Pink Bollworm and American Bollworm. Use pest-resistant varieties like Bt cotton and set up pheromone traps.',
        keywords: ['cotton', 'farming', 'growing', 'soil', 'pests', 'bollworm', 'bt cotton'],
    }
];

const retrieveContext = (query: string, maxResults = 2): string => {
    const queryWords = new Set(query.toLowerCase().split(/\s+/).filter(word => word.length > 2));
    const scoredDocs = KNOWLEDGE_BASE.map(doc => {
        const score = doc.keywords.reduce((acc, keyword) => {
            if (queryWords.has(keyword)) return acc + 2; // Higher score for keyword match
            if (query.toLowerCase().includes(keyword)) return acc + 1;
            return acc;
        }, 0);
        return { ...doc, score };
    }).filter(doc => doc.score > 0);

    scoredDocs.sort((a, b) => b.score - a.score);

    const context = scoredDocs.slice(0, maxResults).map(doc => `Title: ${doc.title}\nContent: ${doc.content}`).join('\n\n');
    return context;
};

// --- Helper Types & Constants ---
type Status = 'idle' | 'listening' | 'processing' | 'speaking';
const SpeakerIcon: React.FC<{ className?: string }> = (props) => (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" d="M19.114 5.636a9 9 0 0 1 0 12.728M16.463 8.288a5.25 5.25 0 0 1 0 7.424M6.75 8.25l4.72-4.72a.75.75 0 0 1 1.28.53v15.88a.75.75 0 0 1-1.28.53l-4.72-4.72H4.51c-.88 0-1.704-.507-1.938-1.354A9.01 9.01 0 0 1 2.25 12c0-.83.112-1.633.322-2.396C2.806 8.756 3.63 8.25 4.51 8.25H6.75z" />
    </svg>
);
const navigationIntents: { [key: string]: string } = {
    'price advisor': 'price-advisor', 'crop doctor': 'crop-doctor', 'government schemes': 'govt-schemes', 'weather': 'weather', 'mandi prices': 'mandi-prices',
    'crop care': 'crop-care', 'fertilizer calculator': 'fertilizer-calc', 'crop calendar': 'crop-calendar', 'more tools': 'more',
    'cart': 'cart', 'home': 'home', 'market': 'market', 'sell': 'sell', 'learn': 'learn', 'profile': 'profile'
};
const allCrops = ['rice', 'wheat', 'maize', 'tomato', 'potato', 'onion', 'brinjal', 'cabbage', 'cauliflower', 'chilli', 'mango', 'banana', 'grapes', 'apple', 'orange', 'sugarcane', 'cotton', 'mustard', 'soybean', 'cashewnuts'];


// --- Main Component ---
interface VoiceAssistantModalProps {
    onClose: () => void;
    onNavigate: (destination: string) => void;
}

export const VoiceAssistantModal: React.FC<VoiceAssistantModalProps> = ({ onClose, onNavigate }) => {
    const [status, setStatus] = useState<Status>('idle');
    const [transcript, setTranscript] = useState<{ id: number; speaker: 'user' | 'ai'; text: string }[]>([]);
    const transcriptEndRef = useRef<HTMLDivElement>(null);
    const recognitionRef = useRef<any>(null); // SpeechRecognition instance

    const updateTranscript = (speaker: 'user' | 'ai', text: string) => {
        setTranscript(prev => [...prev, { id: Date.now(), speaker, text }]);
    };

    useEffect(() => {
        transcriptEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [transcript]);

    const speak = useCallback((text: string): Promise<void> => {
        return new Promise((resolve) => {
            setStatus('speaking');
            const utterance = new SpeechSynthesisUtterance(text);
            utterance.lang = 'en-US';
            utterance.onend = () => {
                setStatus('idle');
                resolve();
            };
            window.speechSynthesis.speak(utterance);
        });
    }, []);

    const processUserQuery = useCallback(async (query: string) => {
        setStatus('processing');
        updateTranscript('user', query);

        // 1. Check for navigation intent
        const navRegex = new RegExp(`(open|go to|show me|navigate to) (${Object.keys(navigationIntents).join('|')})`);
        const navMatch = query.toLowerCase().match(navRegex);
        if (navMatch && navMatch[2]) {
            const destination = navigationIntents[navMatch[2]];
            await speak(`Navigating to ${navMatch[2]}.`);
            onNavigate(destination);
            onClose();
            return;
        }

        // 2. Check for market price intent
        const priceRegex = new RegExp(`(price of|price for) (${allCrops.join('|')})`);
        const priceMatch = query.toLowerCase().match(priceRegex);
        if (priceMatch && priceMatch[2]) {
            const crop = priceMatch[2];
            await speak(`Checking the latest mandi price for ${crop}...`);
            try {
                // Assuming a default location for now if no profile is passed down.
                const { data: results } = await getMandiPrices('Default', 'Default', crop);
                if (results.length > 0) {
                    const price = results[0].modal_price;
                    const market = results[0].market;
                    const response = `The current modal price for ${crop} in ${market} is ${price} rupees per quintal.`;
                    updateTranscript('ai', response);
                    await speak(response);
                } else {
                    const response = `I couldn't find any live mandi prices for ${crop} right now. Please try again later.`;
                    updateTranscript('ai', response);
                    await speak(response);
                }
            } catch (e) {
                const response = `I had trouble fetching the price data. Please check your connection and try again.`;
                updateTranscript('ai', response);
                await speak(response);
            }
            return;
        }

        // 3. Fallback to RAG + LLM
        const context = retrieveContext(query);
        const prompt = `You are Farmily Voice, a helpful AI assistant for farmers. 
        Based on the provided context, answer the user's question clearly and concisely. 
        If the context is not relevant, answer based on your general knowledge.
        
        Context:
        ${context || "No specific context found."}
        
        Question:
        ${query}`;

        try {
            // FIX: Use gemini-3-flash-preview as per the coding guidelines for general text tasks
            const response = await ai.models.generateContent({ model: 'gemini-3-flash-preview', contents: prompt });
            const responseText = response.text || "I'm sorry, I couldn't generate a response.";
            updateTranscript('ai', responseText);
            await speak(responseText);
        } catch (error) {
            console.error("Gemini API error:", error);
            const errorMsg = "I'm sorry, I encountered an error while processing your request. Please try again.";
            updateTranscript('ai', errorMsg);
            await speak(errorMsg);
        }
    }, [speak, onNavigate, onClose]);

    const handleListen = useCallback(() => {
        if (status !== 'idle' || !('webkitSpeechRecognition' in window)) {
            console.warn("Speech recognition not supported or assistant is busy.");
            return;
        }

        setStatus('listening');
        const recognition = new (window as any).webkitSpeechRecognition();
        recognitionRef.current = recognition;
        recognition.lang = 'en-US';
        recognition.continuous = false;
        recognition.interimResults = false;

        recognition.onresult = (event: any) => {
            const userQuery = event.results[0][0].transcript;
            processUserQuery(userQuery);
        };

        recognition.onerror = (event: any) => {
            console.error("Speech recognition error", event.error);
            setStatus('idle');
        };

        recognition.onend = () => {
            // FIX: Use functional update to avoid TypeScript narrowing issues with stale closure 'status'
            setStatus(prev => prev === 'listening' ? 'idle' : prev);
        };

        recognition.start();
    }, [status, processUserQuery]);

    useEffect(() => {
        updateTranscript('ai', "Welcome to Farmily Voice! Tap the microphone and ask me anything about farming.");
        // Cleanup speech synthesis on unmount
        return () => {
            window.speechSynthesis.cancel();
            recognitionRef.current?.abort();
        };
    }, []);

    const StatusIndicator = () => {
        switch (status) {
            case 'listening': return <p className="text-white font-semibold h-6 animate-pulse">Listening...</p>;
            case 'processing': return <p className="text-white font-semibold h-6">Thinking...</p>;
            case 'speaking': return <p className="text-white font-semibold h-6">Speaking...</p>;
            default: return <p className="text-white/70 font-semibold h-6">Tap to speak</p>;
        }
    };

    const MicButtonIcon = () => {
        switch (status) {
            case 'processing': return <div className="spinner w-10 h-10 border-white"></div>;
            case 'speaking': return <SpeakerIcon className="w-10 h-10 text-white" />;
            default: return <MicrophoneIcon className="w-10 h-10 text-white" />;
        }
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-80 z-50 flex flex-col items-center justify-between p-4 fade-in">
            <div className="w-full text-right">
                <button onClick={onClose} className="bg-white/20 text-white font-bold rounded-full w-8 h-8 text-lg hover:bg-white/30 transition-colors">
                    &times;
                </button>
            </div>

            <div className="flex-1 flex flex-col justify-end w-full max-w-2xl overflow-y-auto text-white text-lg py-4">
                {transcript.map((item) => (
                    <div key={item.id} className={`my-2 p-3 rounded-xl max-w-xl transition-all ${item.speaker === 'user' ? 'bg-green-600/70 self-end text-right' : 'bg-white/30 self-start text-left'}`}>
                        {item.text}
                    </div>
                ))}
                <div ref={transcriptEndRef} />
            </div>

            <div className="flex flex-col items-center flex-shrink-0">
                <button
                    onClick={handleListen}
                    disabled={status !== 'idle'}
                    className="relative w-24 h-24 mb-4"
                >
                    <div className={`absolute inset-0 rounded-full transition-colors ${status === 'listening' ? 'bg-green-50 animate-pulse' : 'bg-green-600'}`}></div>
                    <div className="absolute inset-2 bg-white/20 rounded-full flex items-center justify-center backdrop-blur-sm">
                        <MicButtonIcon />
                    </div>
                </button>
                <StatusIndicator />
            </div>
        </div>
    );
};
