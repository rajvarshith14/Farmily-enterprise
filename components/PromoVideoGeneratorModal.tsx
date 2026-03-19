import React, { useState, useEffect } from 'react';
import { GoogleGenAI } from '@google/genai';
import { CameraIcon } from './Icons';

interface PromoVideoGeneratorModalProps {
    onClose: () => void;
}

export const PromoVideoGeneratorModal: React.FC<PromoVideoGeneratorModalProps> = ({ onClose }) => {
    const [hasKey, setHasKey] = useState(false);
    const [isCheckingKey, setIsCheckingKey] = useState(true);
    const [prompt, setPrompt] = useState('');
    const [isGenerating, setIsGenerating] = useState(false);
    const [videoUrl, setVideoUrl] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [loadingMessage, setLoadingMessage] = useState('');

    useEffect(() => {
        const checkKey = async () => {
            try {
                if ((window as any).aistudio && (window as any).aistudio.hasSelectedApiKey) {
                    const has = await (window as any).aistudio.hasSelectedApiKey();
                    setHasKey(has);
                } else {
                    // Fallback if not in AI Studio environment
                    setHasKey(true);
                }
            } catch (e) {
                console.error(e);
                setHasKey(true); // Fallback
            } finally {
                setIsCheckingKey(false);
            }
        };
        checkKey();
    }, []);

    const handleSelectKey = async () => {
        try {
            if ((window as any).aistudio && (window as any).aistudio.openSelectKey) {
                await (window as any).aistudio.openSelectKey();
                // Assume success to mitigate race condition
                setHasKey(true);
            }
        } catch (e) {
            console.error(e);
        }
    };

    const handleGenerate = async () => {
        if (!prompt) return;
        setIsGenerating(true);
        setError(null);
        setVideoUrl(null);
        setLoadingMessage('Initializing video generation...');

        try {
            // Create a new instance right before the API call
            const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || process.env.GEMINI_API_KEY || '' });
            
            setLoadingMessage('Submitting request to Veo model...');
            let operation = await ai.models.generateVideos({
                model: 'veo-3.1-fast-generate-preview',
                prompt: prompt,
                config: {
                    numberOfVideos: 1,
                    resolution: '720p',
                    aspectRatio: '16:9'
                }
            });

            setLoadingMessage('Generating video... This can take a few minutes. Please do not close this window.');
            
            while (!operation.done) {
                await new Promise(resolve => setTimeout(resolve, 10000));
                setLoadingMessage('Still generating... Crafting your promotional video...');
                operation = await ai.operations.getVideosOperation({ operation: operation });
            }

            const downloadLink = operation.response?.generatedVideos?.[0]?.video?.uri;
            if (downloadLink) {
                setLoadingMessage('Fetching your video...');
                const response = await fetch(downloadLink, {
                    method: 'GET',
                    headers: {
                        'x-goog-api-key': process.env.API_KEY || process.env.GEMINI_API_KEY || '',
                    },
                });
                
                if (!response.ok) {
                    throw new Error('Failed to fetch the generated video.');
                }
                
                const blob = await response.blob();
                const url = URL.createObjectURL(blob);
                setVideoUrl(url);
            } else {
                throw new Error('No video URL returned from the operation.');
            }
        } catch (err: any) {
            console.error(err);
            if (err.message && err.message.includes('Requested entity was not found.')) {
                setHasKey(false);
                setError('API Key error. Please select your API key again.');
            } else {
                setError(err.message || 'An error occurred during video generation.');
            }
        } finally {
            setIsGenerating(false);
        }
    };

    if (isCheckingKey) {
        return (
            <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
                <div className="bg-white p-6 rounded-2xl">Checking API Key...</div>
            </div>
        );
    }

    if (!hasKey) {
        return (
            <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                <div className="bg-white p-6 rounded-2xl max-w-md w-full shadow-xl">
                    <h2 className="text-xl font-bold text-gray-800 mb-4">API Key Required</h2>
                    <p className="text-gray-600 mb-4">
                        To generate high-quality promotional videos using the Veo model, you need to provide a paid Google Cloud API key.
                    </p>
                    <p className="text-sm text-gray-500 mb-6">
                        Please refer to the <a href="https://ai.google.dev/gemini-api/docs/billing" target="_blank" rel="noreferrer" className="text-green-600 hover:underline">billing documentation</a> for more details.
                    </p>
                    <div className="flex justify-end gap-3">
                        <button onClick={onClose} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg font-medium">Cancel</button>
                        <button onClick={handleSelectKey} className="px-4 py-2 bg-green-600 text-white rounded-lg font-bold hover:bg-green-700">Select API Key</button>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-xl flex flex-col">
                <div className="p-4 border-b border-gray-100 flex justify-between items-center sticky top-0 bg-white z-10">
                    <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                        <CameraIcon className="w-6 h-6 text-green-600" />
                        Promo Video Maker
                    </h2>
                    <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>

                <div className="p-6 space-y-6 flex-1">
                    <div>
                        <label className="block text-sm font-bold text-gray-700 mb-2">Describe your promotional video</label>
                        <textarea
                            value={prompt}
                            onChange={(e) => setPrompt(e.target.value)}
                            placeholder="e.g., A cinematic, high-quality video showing fresh, bright red tomatoes being harvested on a sunny farm, with a happy farmer smiling at the camera."
                            className="w-full p-4 border border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 outline-none resize-none h-32"
                            disabled={isGenerating}
                        />
                    </div>

                    {error && (
                        <div className="p-4 bg-red-50 text-red-700 rounded-xl border border-red-100 text-sm">
                            {error}
                        </div>
                    )}

                    {isGenerating ? (
                        <div className="flex flex-col items-center justify-center p-8 bg-gray-50 rounded-xl border border-gray-100">
                            <div className="w-12 h-12 border-4 border-green-200 border-t-green-600 rounded-full animate-spin mb-4"></div>
                            <p className="text-gray-700 font-medium text-center">{loadingMessage}</p>
                            <p className="text-xs text-gray-500 mt-2 text-center">Video generation takes a few minutes. Please wait.</p>
                        </div>
                    ) : videoUrl ? (
                        <div className="rounded-xl overflow-hidden border border-gray-200 bg-black">
                            <video src={videoUrl} controls autoPlay loop className="w-full h-auto max-h-80" />
                        </div>
                    ) : null}
                </div>

                <div className="p-4 border-t border-gray-100 bg-gray-50 flex justify-end gap-3 sticky bottom-0">
                    <button 
                        onClick={onClose}
                        className="px-6 py-2.5 text-gray-600 font-medium hover:bg-gray-200 rounded-xl transition-colors"
                        disabled={isGenerating}
                    >
                        Close
                    </button>
                    <button 
                        onClick={handleGenerate}
                        disabled={!prompt || isGenerating}
                        className="px-6 py-2.5 bg-green-600 text-white font-bold rounded-xl hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                    >
                        {isGenerating ? 'Generating...' : 'Generate Video'}
                    </button>
                </div>
            </div>
        </div>
    );
};
