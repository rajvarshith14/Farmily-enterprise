import React, { useState, useEffect } from 'react';
import { getInlineWelcomeMessage, getInlineResultExplanation } from '../services/geminiService';
import { FarmerAIProfile } from '../types';

interface InlineAIGuidanceProps {
    toolName: string;
    userProfile: FarmerAIProfile | null;
    validationError: string | null;
    toolResult: any | null;
    inputValues: any;
    // Optional translation lookup if we want to pass language down, but we rely on Gemini to respond in correct language
}

export const InlineAIGuidance: React.FC<InlineAIGuidanceProps> = ({
    toolName,
    userProfile,
    validationError,
    toolResult,
    inputValues
}) => {
    const [message, setMessage] = useState<string>('');
    const [isLoading, setIsLoading] = useState<boolean>(true);
    const [hasReadResult, setHasReadResult] = useState<boolean>(false);

    // Initial Welcome Message
    useEffect(() => {
        // Only fetch welcome if we haven't processed a result yet
        if (toolResult) return;
        if (validationError) return; // Validation error takes precedence

        let isMounted = true;
        const fetchWelcome = async () => {
            const cacheKey = `farmily_inline_welcome_${toolName}_${userProfile?.languageCode || 'en'}`;
            const cached = sessionStorage.getItem(cacheKey);
            
            if (cached) {
                if (isMounted) {
                    setMessage(cached);
                    setIsLoading(false);
                }
                return;
            }

            setIsLoading(true);
            const welcomeMsg = await getInlineWelcomeMessage(toolName, userProfile);
            if (isMounted && welcomeMsg) {
                sessionStorage.setItem(cacheKey, welcomeMsg);
                setMessage(welcomeMsg);
                setIsLoading(false);
            }
        };

        fetchWelcome();
        return () => { isMounted = false; };
    }, [toolName, userProfile, toolResult, validationError]);

    // Validation Override
    useEffect(() => {
        if (validationError && !toolResult) {
            setMessage(validationError);
            setIsLoading(false);
        }
    }, [validationError, toolResult]);

    // Result Explanation Override
    useEffect(() => {
        if (!toolResult) {
            setHasReadResult(false);
            return;
        }

        // Avoid re-fetching for the exact same result object if we already have it
        if (hasReadResult) return;

        let isMounted = true;
        const fetchExplanation = async () => {
            setIsLoading(true);
            setMessage('Reading your results...');
            const explanation = await getInlineResultExplanation(toolName, userProfile, inputValues, toolResult);
            if (isMounted && explanation) {
                setMessage(explanation);
                setIsLoading(false);
                setHasReadResult(true);
            }
        };

        fetchExplanation();
        return () => { isMounted = false; };
    }, [toolResult, toolName, userProfile, inputValues, hasReadResult]);

    const handleSpeak = () => {
        if (!message || message === 'Reading your results...') return;
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(message);
        // Map language code to BCP 47
        const langMap: Record<string, string> = {
            te: 'te-IN', hi: 'hi-IN', en: 'en-IN', ta: 'ta-IN', kn: 'kn-IN', mr: 'mr-IN'
        };
        utterance.lang = langMap[userProfile?.languageCode || 'en'] || 'en-US';
        window.speechSynthesis.speak(utterance);
    };

    return (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-3 mb-6 flex items-start gap-3 shadow-sm transition-all relative overflow-hidden">
            <div className="bg-amber-100 p-2 rounded-full flex-shrink-0 mt-0.5 shadow-sm border border-amber-200">
                <svg className="w-5 h-5 text-amber-700" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
                </svg>
            </div>
            
            <div className="flex-1 min-h-[2.5rem] flex items-center pt-0.5">
                {isLoading ? (
                    <div className="flex items-center gap-2 text-amber-700 font-medium text-sm animate-pulse">
                        <div className="flex gap-1">
                            <div className="w-1.5 h-1.5 bg-amber-500 rounded-full animate-bounce"></div>
                            <div className="w-1.5 h-1.5 bg-amber-500 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                            <div className="w-1.5 h-1.5 bg-amber-500 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}></div>
                        </div>
                        {message || 'Connecting to Farmily AI...'}
                    </div>
                ) : (
                    <p className="text-amber-900 text-sm leading-relaxed font-medium">
                        {message}
                    </p>
                )}
            </div>

            <button 
                onClick={handleSpeak}
                disabled={isLoading}
                className={`p-2 rounded-full transition-colors flex-shrink-0 mt-0.5 ${isLoading ? 'opacity-50 cursor-not-allowed text-amber-300' : 'text-amber-600 hover:bg-amber-100 hover:text-amber-800'}`}
                title="Read aloud"
            >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
                </svg>
            </button>
        </div>
    );
};
