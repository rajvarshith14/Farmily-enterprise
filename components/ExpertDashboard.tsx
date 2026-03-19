import React, { useState } from 'react';
import { User, ExpertCase } from '../types';
import { ExpertNavbar } from './expert/ExpertNavbar';
import { mockExpertProfile, mockExpertCases } from './expert/expert-mock-data';
import { ActiveTriageBoard } from './expert/ActiveTriageBoard';
import { ConsultationWorkspace } from './expert/ConsultationWorkspace';
import { CaseManagementDashboard } from './expert/CaseManagementDashboard';
import { PrescriptionArchive } from './expert/PrescriptionArchive';
import { FieldIntelligencePanel } from './expert/FieldIntelligencePanel';
import { ExpertKnowledgeBase } from './expert/ExpertKnowledgeBase';
import { ExpertAnalytics } from './expert/ExpertAnalytics';
import { ExpertCommunity } from './expert/ExpertCommunity';
import { ExpertScheduling } from './expert/ExpertScheduling';

// Icons for navigation (Inline SVG)
const TriageIcon = () => <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" /></svg>;
const CasesIcon = () => <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" /></svg>;
const IntelligenceIcon = () => <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>;
const KnowledgeIcon = () => <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" /></svg>;
const PrescriptionsIcon = () => <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>;
const AnalyticsIcon = () => <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" /></svg>;
const CommunityIcon = () => <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" /></svg>;

const tabs = [
    { id: 'triage', label: 'Triage Board', Icon: TriageIcon },
    { id: 'cases', label: 'Case Management', Icon: CasesIcon },
    { id: 'intelligence', label: 'Intelligence', Icon: IntelligenceIcon },
    { id: 'knowledge', label: 'Knowledge Base', Icon: KnowledgeIcon },
    { id: 'prescriptions', label: 'Prescriptions', Icon: PrescriptionsIcon },
    { id: 'analytics', label: 'Analytics', Icon: AnalyticsIcon },
    { id: 'community', label: 'Community', Icon: CommunityIcon }
];

export const ExpertDashboard: React.FC<{ user: User, onLogout?: () => void }> = ({ user, onLogout }) => {
    const [activeTab, setActiveTab] = useState('triage');
    const [activeCallCase, setActiveCallCase] = useState<ExpertCase | null>(null);
    const [activeChatCase, setActiveChatCase] = useState<ExpertCase | null>(null);

    // Content renderer based on active tab
    const renderContent = () => {
        if (activeCallCase) {
            return (
                <ConsultationWorkspace 
                    caseInfo={activeCallCase} 
                    onEndCall={() => setActiveCallCase(null)} 
                />
            );
        }

        switch (activeTab) {
            case 'triage':
                return (
                    <div className="p-6 h-full">
                        <ActiveTriageBoard 
                            cases={mockExpertCases} 
                            onStartVideoCall={(c) => setActiveCallCase(c)}
                            onOpenChat={(c) => setActiveChatCase(c)}
                        />
                    </div>
                );
            case 'cases':
                return <CaseManagementDashboard />;
            case 'intelligence':
                return <FieldIntelligencePanel />;
            case 'knowledge':
                return <ExpertKnowledgeBase />;
            case 'prescriptions':
                return <PrescriptionArchive />;
            case 'analytics':
                return <ExpertAnalytics />;
            case 'community':
                return <ExpertCommunity />;
            case 'settings':
                return <div className="p-6"><h2 className="text-2xl font-bold font-['Playfair_Display'] text-[#113a20] mb-4">Profile & Settings</h2></div>;
            case 'scheduling':
                return <ExpertScheduling />;
            default:
                return null;
        }
    };

    return (
        <div className="min-h-screen bg-[#f9faeb] font-['Plus_Jakarta_Sans'] flex flex-col">
            {/* Top Navigation */}
            <ExpertNavbar 
                expert={mockExpertProfile} 
                activeTab={activeTab} 
                onNavigate={setActiveTab} 
                onLogout={onLogout || (() => { window.location.reload(); })}
            />

            <div className="flex flex-1 overflow-hidden">
                {/* Side Navigation for Desktop */}
                <aside className="w-64 bg-white border-r border-gray-200 hidden md:flex flex-col shadow-sm z-10">
                    <div className="p-4 border-b border-gray-100">
                        <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">Clinical Workspace</p>
                    </div>
                    <nav className="flex-1 overflow-y-auto py-4">
                        <ul className="space-y-1 px-3">
                            {tabs.map((tab) => (
                                <li key={tab.id}>
                                    <button
                                        onClick={() => setActiveTab(tab.id)}
                                        className={`w-full flex items-center space-x-3 px-3 py-2.5 rounded-xl transition-all duration-200 ${
                                            activeTab === tab.id 
                                                ? 'bg-[#113a20] text-white shadow-md shadow-[#113a20]/20' 
                                                : 'text-gray-600 hover:bg-[#eaf0ec] hover:text-[#113a20]'
                                        }`}
                                    >
                                        <tab.Icon />
                                        <span className={`font-semibold text-sm ${activeTab === tab.id ? 'font-bold' : ''}`}>
                                            {tab.label}
                                        </span>
                                    </button>
                                </li>
                            ))}
                        </ul>
                    </nav>
                    <div className="p-4 border-t border-gray-100 bg-[#f9faeb]">
                        <div className="flex items-center space-x-2">
                            <div className={`w-2 h-2 rounded-full ${mockExpertProfile.isOnCall ? 'bg-red-500 animate-pulse' : 'bg-gray-400'}`}></div>
                            <span className="text-xs font-bold text-gray-700">
                                {mockExpertProfile.isOnCall ? 'On-Call: Urgent' : 'Offline'}
                            </span>
                        </div>
                        <p className="text-[10px] text-gray-500 mt-1 leading-tight">
                            {mockExpertProfile.isOnCall ? 'You are receiving urgent field requests' : 'Toggle in scheduling to receive requests'}
                        </p>
                    </div>
                </aside>

                {/* Main Content Area */}
                <main className="flex-1 overflow-y-auto relative h-[calc(100vh-76px)]">
                    {renderContent()}

                    {/* Chat Slide-in Overlay */}
                    {activeChatCase && (
                        <div className="absolute inset-y-0 right-0 w-full md:w-96 bg-white shadow-2xl border-l border-gray-200 z-50 flex flex-col font-['Plus_Jakarta_Sans'] transition-transform transform translate-x-0">
                            <div className="bg-[#113a20] text-white p-4 flex justify-between items-center shadow-md">
                                <div>
                                    <h3 className="font-bold text-lg">{activeChatCase.farmerName}</h3>
                                    <p className="text-xs text-teal-100">Case {activeChatCase.id} • {activeChatCase.issueCategory}</p>
                                </div>
                                <button onClick={() => setActiveChatCase(null)} className="p-1 hover:bg-[#1f5c36] rounded-full transition-colors">
                                    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                                </button>
                            </div>
                            <div className="flex-1 p-4 overflow-y-auto bg-gray-50 flex flex-col space-y-4">
                                {/* Auto-generated context message from the system */}
                                <div className="bg-[#eaf0ec] p-3 rounded-lg border border-[#c3d9cc] self-start max-w-[85%]">
                                    <p className="text-xs text-[#113a20] font-bold mb-1">System Context</p>
                                    <p className="text-sm text-gray-800">{activeChatCase.description}</p>
                                    {activeChatCase.photographs.length > 0 && <img src={activeChatCase.photographs[0]} className="w-full h-32 object-cover rounded mt-2 border border-gray-300" alt="Context" />}
                                    <p className="text-[10px] text-gray-500 mt-2 text-right">{activeChatCase.timeElapsed}</p>
                                </div>

                                {/* Placeholder for empty chat history */}
                                <div className="text-center text-xs text-gray-400 mt-4">Start messaging the farmer...</div>
                            </div>
                            <div className="p-4 bg-white border-t border-gray-200 flex space-x-2">
                                <button className="p-2 text-gray-400 hover:text-[#113a20] transition-colors"><svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" /></svg></button>
                                <input type="text" placeholder="Type a message..." className="flex-1 bg-gray-100 border-none rounded-full px-4 py-2 text-sm focus:ring-2 focus:ring-[#1f5c36] outline-none" />
                                <button className="p-2 bg-[#1f5c36] hover:bg-[#113a20] text-white rounded-full transition-colors flex items-center justify-center shadow-sm">
                                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z" /></svg>
                                </button>
                            </div>
                        </div>
                    )}
                </main>

                {/* Mobile Bottom Navigation (Visible only on small screens) */}
                <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 shadow-[0_-4px_20px_rgba(0,0,0,0.05)] z-20 flex justify-around p-2">
                    {tabs.slice(0, 5).map((tab) => ( // Show only top 5 tabs on mobile bottom bar to prevent cramping
                        <button 
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={`flex flex-col items-center flex-1 py-1 transition-colors ${
                                activeTab === tab.id ? 'text-[#113a20]' : 'text-gray-400'
                            }`}
                        >
                            <tab.Icon />
                            <span className="text-[9px] font-bold mt-1">{tab.label.split(' ')[0]}</span>
                        </button>
                    ))}
                </nav>
            </div>
        </div>
    );
};

