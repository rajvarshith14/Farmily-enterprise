import React, { useState, useMemo } from 'react';
import { ExpertCase } from '../../types';

interface ActiveTriageBoardProps {
  cases: ExpertCase[];
  onStartVideoCall: (c: ExpertCase) => void;
  onOpenChat: (c: ExpertCase) => void;
}

const MagnifyingGlassIcon = () => (
  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
  </svg>
);

const VideoCameraIcon = () => (
  <svg className="w-4 h-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
  </svg>
);

const ChatBubbleIcon = () => (
  <svg className="w-4 h-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
  </svg>
);

const MapPinIcon = () => (
  <svg className="w-4 h-4 mr-1 inline" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
  </svg>
);

export const ActiveTriageBoard: React.FC<ActiveTriageBoardProps> = ({ cases, onStartVideoCall, onOpenChat }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [urgencyFilter, setUrgencyFilter] = useState('All');
  const [categoryFilter, setCategoryFilter] = useState('All');

  // Urgency weights for sorting
  const urgencyWeight: Record<string, number> = {
    'Critical': 3,
    'Moderate': 2,
    'Stable': 1,
  };

  const filteredAndSortedCases = useMemo(() => {
    return cases
      .filter(c => c.status === 'Open')
      .filter(c => 
        (urgencyFilter === 'All' || c.urgency === urgencyFilter) &&
        (categoryFilter === 'All' || c.issueCategory === categoryFilter)
      )
      .filter(c => 
        c.farmerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        c.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
        c.crop.toLowerCase().includes(searchTerm.toLowerCase())
      )
      .sort((a, b) => {
        // Sort by urgency first
        const weightDiff = (urgencyWeight[b.urgency] || 0) - (urgencyWeight[a.urgency] || 0);
        if (weightDiff !== 0) return weightDiff;
        // Then by timestamp (newest first)
        return new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime();
      });
  }, [cases, searchTerm, urgencyFilter, categoryFilter]);

  const getBorderColor = (urgency: string) => {
    switch (urgency) {
      case 'Critical': return 'border-l-red-600';
      case 'Moderate': return 'border-l-amber-500';
      case 'Stable': return 'border-l-teal-500';
      default: return 'border-l-gray-300';
    }
  };

  const getBadgeColor = (urgency: string) => {
    switch (urgency) {
      case 'Critical': return 'bg-red-100 text-red-800 border-red-200';
      case 'Moderate': return 'bg-amber-100 text-amber-800 border-amber-200';
      case 'Stable': return 'bg-teal-100 text-teal-800 border-teal-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  return (
    <div className="flex flex-col h-full font-['Plus_Jakarta_Sans']">
      <div className="mb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold font-['Playfair_Display'] text-[#113a20]">Active Consultation Requests</h2>
          <p className="text-gray-500 text-sm mt-1">Live triage board. Prioritize cases marked as Critical.</p>
        </div>
        
        {/* Filters */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <MagnifyingGlassIcon />
            </div>
            <input 
              type="text" 
              placeholder="Search farmer, crop, case ID..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-[#1f5c36] focus:border-transparent outline-none w-full md:w-64"
            />
          </div>
          <select 
            value={urgencyFilter}
            onChange={(e) => setUrgencyFilter(e.target.value)}
            className="border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white focus:ring-2 focus:ring-[#1f5c36] outline-none"
          >
            <option value="All">All Urgency</option>
            <option value="Critical">Critical Only</option>
            <option value="Moderate">Moderate</option>
            <option value="Stable">Stable</option>
          </select>
          <select 
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white focus:ring-2 focus:ring-[#1f5c36] outline-none"
          >
            <option value="All">All Issues</option>
            <option value="Disease">Disease</option>
            <option value="Pest">Pest</option>
            <option value="Soil">Soil</option>
            <option value="Irrigation">Irrigation</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 pb-20">
        {filteredAndSortedCases.length === 0 ? (
          <div className="col-span-full py-12 text-center text-gray-500 bg-white rounded-xl shadow-sm border border-gray-100">
            No active consultation requests match your criteria.
          </div>
        ) : (
          filteredAndSortedCases.map((c) => (
            <div 
              key={c.id} 
              className={`bg-white rounded-xl shadow-[0_4px_14px_rgba(245,158,11,0.06)] border border-gray-100 border-l-4 ${getBorderColor(c.urgency)} flex flex-col p-5 hover:shadow-md transition-shadow relative overflow-hidden group`}
            >
              {c.urgency === 'Critical' && (
                <div className="absolute top-0 right-0 w-16 h-16 bg-red-500/10 rounded-bl-full -z-0"></div>
              )}
              
              <div className="flex justify-between items-start mb-4 z-10">
                <div className="flex items-center space-x-3">
                  <img src={c.farmerImage} alt={c.farmerName} className="w-10 h-10 rounded-full object-cover border border-gray-200" />
                  <div>
                    <h3 className="font-bold text-gray-900 leading-tight flex items-center gap-1">
                      {c.farmerName}
                      <svg className="w-3.5 h-3.5 text-blue-500" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" /></svg>
                    </h3>
                    <p className="text-xs text-gray-500 mt-0.5"><MapPinIcon />{c.farmerLocation.village}, {c.farmerLocation.district}</p>
                  </div>
                </div>
                <div className="flex flex-col items-end">
                  <span className={`text-[10px] font-bold px-2 py-1 rounded-md border ${getBadgeColor(c.urgency)}`}>
                    {c.urgency.toUpperCase()}
                  </span>
                  <span className="text-[10px] text-gray-400 mt-1">{c.timeElapsed}</span>
                </div>
              </div>

              <div className="flex bg-[#f9faeb] rounded-lg p-3 mb-4 space-x-3 z-10">
                {c.photographs.length > 0 ? (
                  <img src={c.photographs[0]} alt="Crop issue" className="w-16 h-16 rounded-md object-cover border border-gray-200 flex-shrink-0" />
                ) : (
                  <div className="w-16 h-16 rounded-md bg-gray-200 flex items-center justify-center flex-shrink-0">
                    <span className="text-[10px] text-gray-400">No Image</span>
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <div className="flex items-baseline justify-between">
                    <span className="font-bold text-[#113a20] text-sm truncate">{c.crop} • {c.issueCategory}</span>
                    <span className="text-[10px] text-gray-500 bg-gray-200 px-1.5 py-0.5 rounded">{c.id}</span>
                  </div>
                  <p className="text-xs text-gray-600 mt-1 line-clamp-2" title={c.description}>{c.description}</p>
                  <p className="text-[10px] font-medium text-gray-500 mt-1.5">{c.growthStage}</p>
                </div>
              </div>

              <div className="flex items-center space-x-2 mt-auto z-10">
                <button 
                  onClick={() => onStartVideoCall(c)}
                  className="flex-1 bg-[#1f5c36] hover:bg-[#113a20] text-white py-2 rounded-lg text-sm font-bold flex items-center justify-center transition-colors shadow-sm"
                >
                  <VideoCameraIcon />
                  Start Video Call
                </button>
                <button 
                  onClick={() => onOpenChat(c)}
                  className="flex-1 bg-white hover:bg-gray-50 text-[#1f5c36] py-2 rounded-lg text-sm font-bold border border-[#1f5c36] flex items-center justify-center transition-colors shadow-sm"
                >
                  <ChatBubbleIcon />
                  Open Chat
                </button>
              </div>

            </div>
          ))
        )}
      </div>
    </div>
  );
};
