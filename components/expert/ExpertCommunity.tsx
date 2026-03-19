import React, { useState } from 'react';
import { ExpertCommunityPost } from '../../types';
import { mockCommunityPosts } from './expert-mock-data';

const ChatBubbleLeftIcon = () => (
  <svg className="w-5 h-5 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
  </svg>
);

const VideoCameraIcon = () => (
  <svg className="w-4 h-4 mr-2 inline" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
  </svg>
);

const CalendarIcon = () => (
  <svg className="w-5 h-5 text-[#113a20]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
  </svg>
);

export const ExpertCommunity: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'discussions' | 'roundtables' | 'messages'>('discussions');

  const upcomingRoundtables = [
    { title: 'Managing Fall Armyworm Resurgence', date: 'Tomorrow, 2:00 PM', attendees: 14, host: 'Dr. R. Sharma' },
    { title: 'Soil Microbiome Restoration after Heavy Fungicide Use', date: 'Oct 24, 4:00 PM', attendees: 32, host: 'Dr. K. Patel' }
  ];

  return (
    <div className="p-6 h-full font-['Plus_Jakarta_Sans'] flex flex-col gap-6">
      
      {/* Header & Tabs */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center">
        <div>
          <h2 className="text-2xl font-bold font-['Playfair_Display'] text-[#113a20]">Peer Consultation Network</h2>
          <p className="text-gray-500 text-sm mt-1">Private community for verified Farmily agricultural experts.</p>
        </div>
        <div className="flex bg-white rounded-lg border border-gray-200 mt-4 md:mt-0 shadow-sm overflow-hidden text-sm font-bold">
            <button 
                onClick={() => setActiveTab('discussions')}
                className={`px-4 py-2 transition-colors ${activeTab === 'discussions' ? 'bg-[#1f5c36] text-white' : 'text-gray-600 hover:bg-gray-50'}`}
            >
                Discussions
            </button>
            <button 
                onClick={() => setActiveTab('roundtables')}
                className={`px-4 py-2 border-l border-r border-gray-200 transition-colors ${activeTab === 'roundtables' ? 'bg-[#1f5c36] text-white border-transparent' : 'text-gray-600 hover:bg-gray-50'}`}
            >
                Live Roundtables
            </button>
            <button 
                onClick={() => setActiveTab('messages')}
                className={`px-4 py-2 transition-colors flex items-center gap-2 ${activeTab === 'messages' ? 'bg-[#1f5c36] text-white' : 'text-gray-600 hover:bg-gray-50'}`}
            >
                Direct Messages
                <span className="bg-red-500 text-white text-[10px] px-1.5 py-0.5 rounded-full flex items-center justify-center">2</span>
            </button>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-6 flex-1 min-h-0">
        
        {/* Main Content Area */}
        <div className="flex-1 flex flex-col min-h-0">
            {activeTab === 'discussions' && (
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 flex flex-col h-full">
                    <div className="p-4 border-b border-gray-100 flex justify-between items-center bg-[#f9faeb] rounded-t-xl">
                        <input 
                            type="text" 
                            placeholder="Start a new peer discussion (Anonymize patient details)..." 
                            className="flex-1 bg-white border border-gray-300 rounded-lg px-4 py-2 text-sm focus:ring-2 focus:ring-[#1f5c36] outline-none"
                        />
                        <button className="ml-3 bg-[#113a20] hover:bg-[#0a2313] text-white font-bold py-2 px-4 rounded-lg text-sm transition-colors shadow-sm">
                            Post
                        </button>
                    </div>

                    <div className="flex-1 overflow-y-auto p-4 space-y-4">
                        {mockCommunityPosts.map((thread: ExpertCommunityPost) => (
                            <div key={thread.id} className="border border-gray-200 rounded-xl p-4 hover:shadow-sm transition-shadow">
                                <div className="flex justify-between items-start mb-2">
                                    <div className="flex items-center gap-2">
                                        <div className="w-8 h-8 rounded-full bg-[#113a20] text-white flex items-center justify-center font-bold text-xs overflow-hidden">
                                            {thread.expertImage ? <img src={thread.expertImage} alt={thread.expertName} className="w-full h-full object-cover" /> : thread.expertName.charAt(0)}
                                        </div>
                                        <div>
                                            <p className="font-bold text-sm text-gray-900">{thread.expertName}</p>
                                            <p className="text-[10px] text-gray-500">{new Date(thread.timestamp).toLocaleString()} • {thread.expertTitle}</p>
                                        </div>
                                    </div>
                                    <div className="flex gap-1">
                                        <span className="bg-[#eaf0ec] text-[#1f5c36] text-[10px] px-2 py-0.5 rounded font-bold">{thread.crop}</span>
                                    </div>
                                </div>
                                <h4 className="font-bold text-lg text-[#113a20] mb-2">Case Discussion</h4>
                                <p className="text-sm text-gray-700 mb-4">{thread.symptoms}</p>
                                
                                <div className="flex justify-between items-center pt-3 border-t border-gray-100">
                                    <div className="flex items-center text-gray-500 text-sm font-bold">
                                        <ChatBubbleLeftIcon />
                                        {thread.responses?.length || 0} Replies
                                    </div>
                                    <button className="text-[#1f5c36] text-xs font-bold hover:underline">Read Thread</button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {activeTab === 'roundtables' && (
                <div className="text-center py-20 bg-white rounded-xl shadow-sm border border-gray-200">
                    <VideoCameraIcon />
                    <h3 className="text-xl font-bold font-['Playfair_Display'] text-[#113a20] mt-4">Live Roundtables</h3>
                    <p className="text-gray-500 text-sm mt-2 max-w-md mx-auto">Join scheduled multi-disciplinary video calls to discuss complex endemic outbreaks with fellow experts.</p>
                </div>
            )}

            {activeTab === 'messages' && (
                <div className="flex h-full bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                    <div className="w-1/3 border-r border-gray-200 flex flex-col">
                        <div className="p-3 border-b border-gray-100">
                            <input type="text" placeholder="Search experts..." className="w-full bg-gray-100 border-none rounded-md px-3 py-1.5 text-sm outline-none focus:ring-2 focus:ring-[#1f5c36]" />
                        </div>
                        <div className="flex-1 overflow-y-auto">
                            <div className="p-3 border-b border-gray-50 hover:bg-gray-50 cursor-pointer bg-[#eaf0ec]">
                                <p className="font-bold text-sm text-[#113a20]">Dr. Anil Kumar</p>
                                <p className="text-xs text-gray-600 truncate">Regarding that case from Khammam...</p>
                            </div>
                            <div className="p-3 border-b border-gray-50 hover:bg-gray-50 cursor-pointer">
                                <p className="font-bold text-sm text-gray-800">Sr. Agronomist Priya</p>
                                <p className="text-xs text-gray-400 truncate">Thanks for the prescription template.</p>
                            </div>
                        </div>
                    </div>
                    <div className="w-2/3 flex flex-col bg-gray-50">
                        <div className="p-4 bg-white border-b border-gray-200 flex justify-between items-center shadow-sm">
                            <h4 className="font-bold text-[#113a20]">Dr. Anil Kumar</h4>
                            <VideoCameraIcon />
                        </div>
                        <div className="flex-1 p-4 overflow-y-auto flex flex-col gap-3">
                            <div className="bg-white p-3 rounded-lg border border-gray-200 max-w-[80%] self-start text-sm shadow-sm relative">
                                <p>Hi Dr. Rao, I saw your post on the unusual wilt pattern in Cotton. I've encountered something similar. Shall we schedule a quick call to compare field photos?</p>
                                <span className="absolute -bottom-4 right-0 text-[10px] text-gray-400">10:42 AM</span>
                            </div>
                        </div>
                        <div className="p-3 bg-white border-t border-gray-200">
                            <input type="text" placeholder="Type message..." className="w-full bg-gray-100 rounded-lg px-4 py-2 text-sm outline-none focus:ring-2 focus:ring-[#1f5c36]" />
                        </div>
                    </div>
                </div>
            )}
        </div>

        {/* Right Sidebar: Upcoming Events */}
        <div className="w-full lg:w-80 flex flex-col gap-6 shrink-0 text-sm">
            <div className="bg-[#113a20] rounded-xl shadow-sm text-white p-5">
                <div className="flex justify-between items-center mb-4">
                    <h3 className="font-bold font-['Playfair_Display'] text-lg">Upcoming Events</h3>
                </div>
                <div className="space-y-4">
                    {upcomingRoundtables.map((evt, idx) => (
                        <div key={idx} className="bg-[#0b2212] p-3 rounded border border-[#1f5c36]">
                            <p className="font-bold mb-1 line-clamp-2 leading-tight">{evt.title}</p>
                            <p className="text-xs text-teal-200 mb-2">{evt.date}</p>
                            <div className="flex justify-between items-center text-[10px] font-bold text-gray-400">
                                <span>Host: {evt.host}</span>
                                <span>{evt.attendees} attending</span>
                            </div>
                            <button className="w-full mt-3 bg-white text-[#113a20] py-1.5 rounded text-xs font-bold hover:bg-gray-100 transition-colors">RSVP</button>
                        </div>
                    ))}
                </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5 hidden lg:block">
                <h3 className="font-bold text-[#113a20] font-['Playfair_Display'] text-lg mb-2">Network Guidelines</h3>
                <ul className="text-xs text-gray-500 space-y-2 list-disc pl-4">
                    <li>Always anonymize farmer PII before sharing case photos.</li>
                    <li>Respect all varying clinical opinions.</li>
                    <li>Verified peers only. Do not share screenshots outside this portal.</li>
                </ul>
            </div>
        </div>

      </div>
    </div>
  );
};
