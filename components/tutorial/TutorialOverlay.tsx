import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslation } from '../../contexts/LanguageContext';
import { toolsTutorialConfig } from './TutorialConfig';

const languageMap: Record<string, string> = {
    'en': 'en-IN',
    'hi': 'hi-IN',
    'te': 'te-IN'
};

interface TutorialOverlayProps {
    toolId: string;
    forceReplay?: boolean;
}

export const TutorialOverlay: React.FC<TutorialOverlayProps> = ({ toolId, forceReplay = false }) => {
    const { t, language } = useTranslation();
    const steps = toolsTutorialConfig[toolId] || [];
    
    const [currentStepIndex, setCurrentStepIndex] = useState(0);
    const [targetRect, setTargetRect] = useState<DOMRect | null>(null);
    const [isActive, setIsActive] = useState(false);
    const [toastVisible, setToastVisible] = useState(false);
    const [isComplete, setIsComplete] = useState(false);
    
    // Check local storage on mount
    useEffect(() => {
        const seenKey = `farmily_tutorial_seen_${toolId}`;
        const hasSeen = localStorage.getItem(seenKey);
        
        if (forceReplay) {
            localStorage.removeItem(seenKey);
            setCurrentStepIndex(0);
            setIsComplete(false);
            setIsActive(true);
        } else if (!hasSeen && steps.length > 0) {
            setIsActive(true);
        }
    }, [toolId, forceReplay, steps.length]);

    // Handle spotlight tracking
    useEffect(() => {
        if (!isActive || currentStepIndex >= steps.length) return;
        
        const step = steps[currentStepIndex];
        let animationFrameId: number;
        
        const updateRect = () => {
            const el = document.getElementById(step.targetId);
            if (el) {
                const rect = el.getBoundingClientRect();
                setTargetRect(rect);
                
                // Skip logic if prefilled
                if (step.skipIfPrefilled) {
                    if (el instanceof HTMLInputElement || el instanceof HTMLSelectElement) {
                        if (el.value && el.value.trim() !== '') {
                            goNext();
                            return;
                        }
                    }
                }
            } else {
                setTargetRect(null);
            }
            animationFrameId = requestAnimationFrame(updateRect);
        };
        
        updateRect();
        
        return () => {
            cancelAnimationFrame(animationFrameId);
        };
    }, [isActive, currentStepIndex, steps]);

    // Handle voice and advancement logic
    useEffect(() => {
        if (!isActive || currentStepIndex >= steps.length) return;
        
        const step = steps[currentStepIndex];
        const voiceText = t(step.voiceKey);
        
        // Speak
        if ('speechSynthesis' in window) {
            window.speechSynthesis.cancel();
            const utterance = new SpeechSynthesisUtterance(voiceText);
            utterance.lang = languageMap[language] || 'en-IN';
            utterance.rate = 0.85;
            utterance.pitch = 1.05;
            window.speechSynthesis.speak(utterance);
        }

        // Advance Setup
        const el = document.getElementById(step.targetId);
        let timeoutId: any;

        const handleAdvance = () => goNext();

        if (step.advanceTrigger === 'click' && el) {
            el.addEventListener('click', handleAdvance);
        } else if (step.advanceTrigger === 'change' && el) {
            el.addEventListener('change', handleAdvance);
            // Also handle blur or custom react events if needed
            el.addEventListener('blur', handleAdvance); 
        } else if (step.advanceTrigger === 'timeout') {
            timeoutId = setTimeout(handleAdvance, step.timeoutDuration || 4000);
        }

        return () => {
            if (el) {
                el.removeEventListener('click', handleAdvance);
                el.removeEventListener('change', handleAdvance);
                el.removeEventListener('blur', handleAdvance);
            }
            if (timeoutId) clearTimeout(timeoutId);
        };
    }, [isActive, currentStepIndex, steps, language, t]);

    const goNext = () => {
        setCurrentStepIndex(prev => {
            const next = prev + 1;
            if (next >= steps.length) {
                finishTutorial();
            }
            return next;
        });
    };

    const finishTutorial = () => {
        setIsActive(false);
        setIsComplete(true);
        localStorage.setItem(`farmily_tutorial_seen_${toolId}`, 'true');
        
        // Show Toast
        setToastVisible(true);
        setTimeout(() => setToastVisible(false), 2500);
    };

    const handleSkip = () => {
        if ('speechSynthesis' in window) window.speechSynthesis.cancel();
        finishTutorial();
    };

    if (!isActive && !toastVisible) return null;

    return (
        <>
            <AnimatePresence>
                {isActive && targetRect && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0, transition: { duration: 0.3 } }}
                        className="fixed inset-0 z-[9500] pointer-events-none"
                    >
                        {/* Backdrop Mask Layer */}
                        <svg className="absolute inset-0 w-full h-full pointer-events-none">
                            <defs>
                                <filter id="glow">
                                    <feGaussianBlur stdDeviation="12" result="coloredBlur"/>
                                    <feMerge>
                                        <feMergeNode in="coloredBlur"/>
                                        <feMergeNode in="SourceGraphic"/>
                                    </feMerge>
                                </filter>
                                <mask id="spotlightMask">
                                    <rect width="100%" height="100%" fill="white" />
                                    {/* The Hole */}
                                    <motion.rect
                                        animate={{
                                            x: targetRect.left - 4,
                                            y: targetRect.top - 4,
                                            width: targetRect.width + 8,
                                            height: targetRect.height + 8,
                                        }}
                                        transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                                        rx={12}
                                        fill="black"
                                        filter="url(#glow)"
                                    />
                                </mask>
                            </defs>
                            <rect width="100%" height="100%" fill="rgba(0,0,0,0.72)" mask="url(#spotlightMask)" style={{ pointerEvents: 'none' }} />
                        </svg>
                        
                        {/* Skip Button */}
                        <div className="absolute top-4 right-4 pointer-events-auto">
                            <button onClick={handleSkip} className="text-white/60 hover:text-white text-sm font-semibold p-2 bg-black/40 rounded-full">
                                {t('tutorial.skip')}
                            </button>
                        </div>

                        {/* Speech Bubble and Pointer */}
                        <motion.div
                            className="absolute z-[9501] pointer-events-none"
                            animate={{
                                top: targetRect.top > window.innerHeight / 2 
                                    ? targetRect.top - 100 // place above
                                    : targetRect.bottom + 16, // place below
                                left: Math.max(16, targetRect.left)
                            }}
                            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                        >
                            <motion.div
                                initial={{ scale: 0.8, opacity: 0 }}
                                animate={{ scale: 1, opacity: 1 }}
                                transition={{ duration: 0.25 }}
                                className="bg-[#fcfbf8] rounded-xl shadow-xl p-3 max-w-[240px] relative pointer-events-none"
                            >
                                <div className={`absolute w-4 h-4 bg-[#fcfbf8] transform rotate-45 ${targetRect.top > window.innerHeight / 2 ? 'bottom-[-6px] left-8' : 'top-[-6px] left-8'}`} />
                                <p className="font-['Plus_Jakarta_Sans'] font-bold text-base text-green-900 leading-tight">
                                    {t(steps[currentStepIndex].instructionKey)}
                                </p>
                                <p className="text-xs text-gray-500 mt-2">
                                    {t('tutorial.orTapToSkip')}
                                </p>
                            </motion.div>
                        </motion.div>

                        {/* Animated Hand Pointer Emoji */}
                        <style dangerouslySetInnerHTML={{__html: `
                            @keyframes point-bounce {
                                0%, 100% { transform: translate(0px, -10px); }
                                50% { transform: translate(0px, 0px); }
                            }
                        `}} />
                        <motion.div
                            className="absolute z-[9502]"
                            style={{ pointerEvents: 'none' }}
                            animate={{
                                top: targetRect.top - 40,
                                left: targetRect.left + (targetRect.width / 2) - 16,
                            }}
                            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                        >
                            <div style={{
                                fontSize: '32px',
                                filter: 'drop-shadow(0px 2px 4px rgba(0,0,0,0.4))',
                                animation: 'point-bounce 0.9s infinite ease-in-out',
                                pointerEvents: 'none'
                            }}>
                                👇
                            </div>
                        </motion.div>

                    </motion.div>
                )}
            </AnimatePresence>

            {/* Completion Toast */}
            <AnimatePresence>
                {toastVisible && (
                    <motion.div
                        initial={{ y: -100, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        exit={{ y: -100, opacity: 0 }}
                        className="fixed top-4 left-1/2 -translate-x-1/2 z-[9600] bg-green-600 text-white font-bold px-4 py-3 rounded-xl shadow-lg flex items-center gap-2"
                    >
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                        {t('tutorial.completionToast')}
                    </motion.div>
                )}
            </AnimatePresence>
        </>
    );
};
