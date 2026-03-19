import React, { useState } from 'react';
import { ExpertChatIcon } from './Icons';
import { User } from '../types';

interface ExpertChatModalProps {
    onClose: () => void;
    user: User | null;
}

const BackArrowIcon: React.FC<{className?: string}> = (props) => (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
    </svg>
);

export const ExpertChatModal: React.FC<ExpertChatModalProps> = ({ onClose, user }) => {
    return (
        <div className="fixed inset-0 bg-white z-50 flex flex-col font-sans fade-in">
            {/* Header */}
            <header className="bg-[#1f9f4b] text-white p-4 flex items-center shadow-md flex-shrink-0">
                <button onClick={onClose} className="mr-4 p-1 rounded-full"><BackArrowIcon className="w-6 h-6" /></button>
                <h2 className="text-xl font-bold">Chat with Expert</h2>
            </header>

            {/* Main Content */}
            <main className="flex-1 overflow-y-auto p-6 flex flex-col items-center pt-12">
                <ExpertChatIcon className="w-16 h-16 text-[#1f9f4b] mb-4" />
                <h1 className="text-xl sm:text-2xl font-black text-gray-900 text-center">Connect with Agricultural Experts</h1>
                <p className="text-gray-500 text-center mt-2 mb-8 text-[15px]">Get personalized advice for your specific farming challenges</p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full max-w-lg mb-6">
                    <div className="bg-[#f0f4f2] rounded-2xl p-8 flex flex-col items-center justify-center cursor-pointer hover:bg-[#e5ebe7] transition-colors shadow-sm">
                        <div className="bg-blue-100/80 p-3.5 rounded-full mb-3">
                            <svg className="w-6 h-6 text-blue-500" fill="currentColor" viewBox="0 0 24 24">
                                 <path d="M17 10.5V7c0-.55-.45-1-1-1H4c-.55 0-1 .45-1 1v10c0 .55.45 1 1 1h12c.55 0 1-.45 1-1v-3.5l4 4v-11l-4 4z"/>
                            </svg>
                        </div>
                        <h3 className="font-bold text-gray-900 text-base">Video Call</h3>
                        <p className="text-[13px] text-gray-500 mt-1">Face-to-face consultation</p>
                    </div>
                    <div className="bg-[#f0f4f2] rounded-2xl p-8 flex flex-col items-center justify-center cursor-pointer hover:bg-[#e5ebe7] transition-colors shadow-sm">
                        <div className="bg-green-100 p-3.5 rounded-full mb-3">
                            <svg className="w-6 h-6 text-[#1f9f4b]" fill="currentColor" viewBox="0 0 24 24">
                                <path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm-2 12H6v-2h12v2zm0-3H6V9h12v2zm0-3H6V6h12v2z"/>
                            </svg>
                        </div>
                        <h3 className="font-bold text-gray-900 text-base">Chat</h3>
                        <p className="text-[13px] text-gray-500 mt-1">Text-based questions</p>
                    </div>
                </div>

                <div className="w-full max-w-lg">
                    <button 
                        className="w-full bg-[#1f9f4b] text-white p-4 rounded-xl font-bold text-lg hover:bg-green-700 transition-colors shadow-sm"
                    >
                        Start Consultation (₹99 for 15 min)
                    </button>
                    <p className="text-center text-gray-500 text-[13px] mt-4">
                        Free for registered farmers on first 2 queries
                    </p>
                </div>
            </main>
        </div>
    );
};