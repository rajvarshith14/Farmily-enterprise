import React, { useState } from 'react';
import { Fundraiser, activeFundraisers } from '../data/fundraiserData';
import { BackArrowIcon, ChevronDownIcon, CheckCircleIcon, ExternalLinkIcon, InformationCircleIcon } from './Icons';

interface SupportPageProps {
    onBack: () => void;
}

const CircularProgress: React.FC<{ percentage: number; size?: number; strokeWidth?: number }> = ({ percentage, size = 60, strokeWidth = 6 }) => {
    const radius = (size - strokeWidth) / 2;
    const circumference = radius * 2 * Math.PI;
    const offset = circumference - (percentage / 100) * circumference;

    return (
        <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
            <svg width={size} height={size} className="transform -rotate-90">
                <circle
                    cx={size / 2}
                    cy={size / 2}
                    r={radius}
                    stroke="currentColor"
                    strokeWidth={strokeWidth}
                    fill="transparent"
                    className="text-gray-200"
                />
                <circle
                    cx={size / 2}
                    cy={size / 2}
                    r={radius}
                    stroke="currentColor"
                    strokeWidth={strokeWidth}
                    fill="transparent"
                    strokeDasharray={circumference}
                    strokeDashoffset={offset}
                    strokeLinecap="round"
                    className="text-blue-500 transition-all duration-1000 ease-in-out"
                />
            </svg>
            <span className="absolute text-xs font-bold text-gray-700">{Math.round(percentage)}%</span>
        </div>
    );
};

const CampaignModal: React.FC<{ campaign: Fundraiser; onClose: () => void }> = ({ campaign, onClose }) => {
    const percentage = Math.min((campaign.raised_amount / campaign.goal_amount) * 100, 100);

    return (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-end md:items-center justify-center p-4">
            <div className="bg-white rounded-t-2xl md:rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto flex flex-col shadow-2xl animate-in slide-in-from-bottom-8 md:slide-in-from-bottom-0 md:zoom-in-95">
                <div className="sticky top-0 bg-white/95 backdrop-blur z-10 border-b border-gray-100 p-4 flex justify-between items-center">
                    <h2 className="text-xl font-bold text-gray-800 line-clamp-1 flex-1">{campaign.title}</h2>
                    <button onClick={onClose} className="p-2 bg-gray-100 hover:bg-gray-200 rounded-full text-gray-600 transition-colors ml-4">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                            <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                        </svg>
                    </button>
                </div>

                <div className="p-6">
                    <img src={campaign.image_url} alt={campaign.title} className="w-full h-64 object-cover rounded-xl mb-6 shadow-sm" />

                    <div className="flex flex-wrap gap-2 mb-4">
                        {campaign.verified_platform && (
                            <span className="bg-blue-50 text-blue-700 px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1 border border-blue-100">
                                <CheckCircleIcon className="w-4 h-4" /> Verified Platform
                            </span>
                        )}
                        <span className="bg-gray-100 text-gray-700 px-3 py-1 rounded-full text-xs font-semibold">
                            📍 {campaign.location_state}
                        </span>
                        <span className="bg-gray-100 text-gray-700 px-3 py-1 rounded-full text-xs font-semibold">
                            Ends: {new Date(campaign.end_date).toLocaleDateString()}
                        </span>
                    </div>

                    <div className="prose prose-blue max-w-none text-gray-700 mb-8">
                        <p className="whitespace-pre-wrap leading-relaxed">{campaign.description}</p>
                    </div>

                    <div className="bg-blue-50 p-6 rounded-xl border border-blue-100 mb-8">
                        <h3 className="font-bold text-gray-800 mb-4 flex items-center gap-2">
                            <span className="text-xl">💰</span> Funding Goal
                        </h3>
                        <div className="flex justify-between text-sm mb-2 font-semibold">
                            <span className="text-blue-700">₹{campaign.raised_amount.toLocaleString('en-IN')} raised</span>
                            <span className="text-gray-500">of ₹{campaign.goal_amount.toLocaleString('en-IN')}</span>
                        </div>
                        <div className="w-full bg-blue-200/50 rounded-full h-3 mb-3 overflow-hidden">
                            <div className="bg-blue-600 h-3 rounded-full transition-all duration-1000" style={{ width: `${percentage}%` }}></div>
                        </div>
                        <div className="text-sm text-gray-600 font-medium">
                            Supported by <span className="text-gray-900 font-bold">{campaign.donor_count.toLocaleString('en-IN')}</span> donors
                        </div>
                    </div>

                    {campaign.use_of_funds.length > 0 && (
                        <div className="mb-8">
                            <h3 className="font-bold text-gray-800 mb-4 border-b pb-2">Use of Funds Breakdown</h3>
                            <div className="space-y-3">
                                {campaign.use_of_funds.map((fund, idx) => (
                                    <div key={idx} className="flex justify-between items-center bg-gray-50 p-3 rounded-lg border border-gray-100">
                                        <span className="text-gray-700 font-medium">{fund.item}</span>
                                        <span className="font-bold text-gray-900">₹{fund.amount.toLocaleString('en-IN')}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {campaign.transparency_docs && campaign.transparency_docs.length > 0 && (
                        <div className="mb-8">
                            <h3 className="font-bold text-gray-800 mb-3 text-sm uppercase tracking-wider text-gray-500">Transparency & Audits</h3>
                            <div className="flex flex-wrap gap-3">
                                {campaign.transparency_docs.map((doc, idx) => (
                                    <a key={idx} href={doc} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-sm text-blue-600 bg-blue-50 px-4 py-2 rounded-lg font-medium hover:bg-blue-100 transition-colors">
                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
                                        View Document {idx + 1}
                                    </a>
                                ))}
                            </div>
                        </div>
                    )}
                </div>

                <div className="sticky bottom-0 bg-white p-4 border-t border-gray-100 flex gap-3 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)]">
                    <a
                        href={campaign.platform_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex-1 bg-blue-600 text-white py-4 rounded-xl font-bold text-lg text-center hover:bg-blue-700 transition-colors flex items-center justify-center gap-2 shadow-md shadow-blue-500/20"
                    >
                        Donate on Platform <ExternalLinkIcon className="w-5 h-5" />
                    </a>
                </div>
            </div>
        </div>
    );
};

export const SupportPage: React.FC<SupportPageProps> = ({ onBack }) => {
    const [selectedCampaign, setSelectedCampaign] = useState<Fundraiser | null>(null);
    const [expandedInfo, setExpandedInfo] = useState<string | null>(null);

    const toggleInfo = (id: string) => {
        setExpandedInfo(expandedInfo === id ? null : id);
    };

    return (
        <div className="bg-[#f0f4f8] min-h-screen font-['Inter',_sans-serif]">
            {/* Header */}
            <header className="bg-white p-4 flex items-center shadow-sm sticky top-0 z-30">
                <button onClick={onBack} className="p-2 -ml-2 rounded-full text-gray-600 hover:bg-gray-100 transition-colors">
                    <BackArrowIcon className="w-6 h-6" />
                </button>
                <h1 className="text-xl font-bold text-[#1a56db] ml-4">Support — Farmers in Need</h1>
            </header>

            {/* Hero Section */}
            <section className="bg-gradient-to-br from-[#1a56db] to-[#1e40af] text-white px-6 py-16 text-center shadow-inner relative overflow-hidden">
                <div className="absolute inset-0 opacity-10 bg-[url('https://images.unsplash.com/photo-1598254826135-2aa084c8a221?q=80&w=1200')] bg-cover bg-center mix-blend-overlay"></div>
                <div className="relative z-10 max-w-3xl mx-auto">
                    <h2 className="text-4xl md:text-5xl font-black mb-4 tracking-tight leading-tight">Support India's Farmers</h2>
                    <p className="text-lg md:text-xl text-blue-100 font-medium mb-10 max-w-2xl mx-auto leading-relaxed">
                        Learn about the challenges local farmers face and support verified campaigns helping farming communities.
                    </p>
                    <button
                        onClick={() => document.getElementById('fundraisers')?.scrollIntoView({ behavior: 'smooth' })}
                        className="bg-white text-[#1a56db] px-8 py-4 rounded-full font-bold text-lg shadow-xl hover:shadow-2xl hover:scale-105 transition-all duration-300"
                    >
                        Explore Fundraisers
                    </button>
                </div>
            </section>

            {/* Global Challenges Block */}
            <section className="max-w-4xl mx-auto px-4 py-12">
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 md:p-8">
                    <h3 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-3">
                        <span className="bg-blue-100 text-[#1a56db] p-2 rounded-lg"><InformationCircleIcon className="w-6 h-6" /></span>
                        Global Challenges in Agriculture
                    </h3>

                    <div className="space-y-3 mb-8">
                        {[
                            { id: 'q1', q: "Why are many farmers underpaid?", a: "Complex supply chains with multiple middlemen significantly reduce the final profit reaching the farmer. Additionally, lack of storage forces distress selling during harvest gluts." },
                            { id: 'q2', q: "How is climate change affecting yields?", a: "Erratic monsoons, unexpectedly extreme heatwaves, and unseasonal rainfall are disrupting traditional crop cycles, leading to widespread harvest failures." },
                            { id: 'q3', q: "What causes seasonal distress and mass crop loss?", a: "Beyond weather, an over-reliance on chemical inputs degrading soil health, new pesticide-resistant pests, and lack of affordable credit push farmers into devastating debt cycles when a single crop fails." }
                        ].map(({ id, q, a }) => (
                            <div key={id} className="bg-gray-50 rounded-xl overflow-hidden border border-gray-100 transition-all">
                                <button
                                    onClick={() => toggleInfo(id)}
                                    className="w-full text-left p-4 flex justify-between items-center hover:bg-gray-100 transition-colors"
                                >
                                    <span className="font-semibold text-gray-800 text-lg flex items-center gap-2">
                                        <span className="text-[#1a56db] bg-blue-100 w-6 h-6 flex items-center justify-center rounded-full text-sm font-bold">?</span>
                                        {q}
                                    </span>
                                    <ChevronDownIcon className={`w-5 h-5 text-gray-400 transition-transform ${expandedInfo === id ? 'rotate-180' : ''}`} />
                                </button>
                                {expandedInfo === id && (
                                    <div className="p-4 pt-0 text-gray-600 leading-relaxed bg-gray-50 border-t border-gray-100 animate-in slide-in-from-top-2">
                                        {a}
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>

                    <p className="text-gray-600 leading-relaxed font-medium">
                        India's agricultural sector employs roughly half its workforce but faces systemic pressures from climate volatility, fragmented landholdings, and debt cycles. Coordinated support and direct funding are essential to provide immediate relief and long-term sustainable tools for these communities.
                    </p>
                </div>
            </section>

            {/* Fundraisers Dashboard */}
            <section id="fundraisers" className="max-w-6xl mx-auto px-4 py-8 pb-24">
                <h3 className="text-3xl font-extrabold text-gray-900 mb-8 border-l-4 border-[#1a56db] pl-4">Active Fundraisers for Farmers</h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {activeFundraisers.map(campaign => (
                        <div
                            key={campaign.id}
                            onClick={() => setSelectedCampaign(campaign)}
                            className="bg-white rounded-2xl shadow-sm hover:shadow-xl transition-all duration-300 border border-gray-100 overflow-hidden cursor-pointer flex flex-col group h-full"
                        >
                            <div className="relative h-48 overflow-hidden">
                                <img
                                    src={campaign.image_url}
                                    alt={campaign.title}
                                    loading="lazy"
                                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
                                {campaign.verified_platform && (
                                    <div className="absolute top-3 left-3 bg-white/90 backdrop-blur-sm px-2.5 py-1 rounded-md shadow flex items-center gap-1">
                                        <CheckCircleIcon className="w-4 h-4 text-blue-600" />
                                        <span className="text-xs font-bold text-gray-800 tracking-wide uppercase">Verified</span>
                                    </div>
                                )}
                                <div className="absolute bottom-3 left-4 right-4 text-white">
                                    <h4 className="font-bold text-xl line-clamp-2 leading-tight drop-shadow-md">{campaign.title}</h4>
                                    <p className="text-xs font-medium opacity-90 mt-1 flex items-center gap-1 drop-shadow-md">
                                        By {campaign.organizer}
                                    </p>
                                </div>
                            </div>

                            <div className="p-5 flex-1 flex flex-col">
                                <p className="text-gray-600 text-sm mb-6 flex-1 line-clamp-2">{campaign.short_blurb}</p>

                                <div className="flex items-center justify-between mt-auto">
                                    <div>
                                        <div className="text-sm font-bold text-gray-900">₹{campaign.raised_amount.toLocaleString('en-IN')}</div>
                                        <div className="text-xs text-gray-500 font-medium tracking-wide border-b border-dashed border-gray-300 pb-0.5 inline-block">raised of ₹{campaign.goal_amount.toLocaleString('en-IN')}</div>
                                    </div>
                                    <CircularProgress percentage={(campaign.raised_amount / campaign.goal_amount) * 100} size={50} strokeWidth={4} />
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

                <div className="mt-12 text-center">
                    <a href="#" className="inline-block bg-white text-gray-600 font-medium px-6 py-3 rounded-full shadow-sm border border-gray-200 hover:bg-gray-50 hover:text-[#1a56db] transition-colors text-sm">
                        Want to nominate a fundraiser? Submit here.
                    </a>
                </div>
            </section>

            {/* Footer */}
            <footer className="bg-gray-900 text-gray-400 py-12 px-6 text-center text-sm border-t-4 border-[#1a56db]">
                <div className="max-w-3xl mx-auto space-y-4">
                    <p className="text-gray-300 font-medium">Farmily only lists campaigns; please review platform terms. Farmily is not responsible for external transactions.</p>
                    <div className="flex flex-wrap justify-center gap-4 pt-4">
                        <a href="#" className="hover:text-white transition-colors">Contact Support</a>
                        <span className="hidden md:inline">•</span>
                        <a href="#" className="hover:text-white transition-colors">Privacy Policy</a>
                        <span className="hidden md:inline">•</span>
                        <a href="#" className="hover:text-white transition-colors">Donation Safety Tips</a>
                    </div>
                    <p className="pt-4 opacity-50">&copy; {new Date().getFullYear()} Farmily Support Initiative</p>
                </div>
            </footer>

            {selectedCampaign && (
                <CampaignModal campaign={selectedCampaign} onClose={() => setSelectedCampaign(null)} />
            )}
        </div>
    );
};
