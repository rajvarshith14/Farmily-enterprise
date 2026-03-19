import React from 'react';
import { TrendItem, ConnectGovernmentScheme } from '../../types';

interface TrendingSidebarProps {
  hashtags: TrendItem[];
  schemes: ConnectGovernmentScheme[];
  onTagClick: (tag: string) => void;
  onSchemeClick: (schemeId: string) => void;
}

export const TrendingSidebar: React.FC<TrendingSidebarProps> = ({ hashtags, schemes, onTagClick, onSchemeClick }) => {
  return (
    <div className="w-full bg-[#fdfbf7] p-4 font-['Plus_Jakarta_Sans'] border-b border-[#4A3728]/10 lg:w-80 lg:border-l lg:border-b-0 lg:fixed lg:right-0 lg:top-[72px] lg:h-[calc(100vh-72px)] lg:overflow-y-auto">
      {/* Government Priority Cards */}
      <div className="mb-6">
        <h3 className="font-['Playfair_Display'] font-bold text-[#4A3728] text-lg mb-3 flex items-center">
          <svg className="w-5 h-5 mr-1.5 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"></path></svg>
          Priority Alerts
        </h3>
        <div className="flex overflow-x-auto hide-scrollbar gap-3 pb-2 lg:flex-col lg:overflow-visible">
          {schemes.map((scheme) => (
            <div 
              key={scheme.id} 
              onClick={() => onSchemeClick(scheme.id)}
              className="flex-shrink-0 w-[240px] lg:w-full bg-white rounded-[12px] border border-[#6B4E31]/20 shadow-[0_4px_12px_rgba(107,78,49,0.08)] p-3 cursor-pointer hover:-translate-y-1 transition-transform"
            >
              <div className="flex items-start justify-between mb-1">
                <span className="text-[10px] font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full">{scheme.department}</span>
                <span className="text-[9px] text-[#6B4E31]/70">{scheme.deadline}</span>
              </div>
              <h4 className="font-bold text-sm text-[#4A3728] leading-tight mb-1 font-['Playfair_Display']">{scheme.title}</h4>
              <p className="text-[11px] text-[#6B4E31] line-clamp-2 leading-relaxed mb-2">{scheme.summary}</p>
              <button className="text-[10px] font-bold text-white bg-[#4A5D23] px-3 py-1.5 rounded-full w-full hover:bg-[#3A4A1C] transition-colors">
                Apply / Learn More
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Trending Network */}
      <div>
        <h3 className="font-['Playfair_Display'] font-bold text-[#4A3728] text-lg mb-3 flex items-center">
          <svg className="w-5 h-5 mr-1.5 text-[#6B4E31]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"></path></svg>
          Root Network Trending
        </h3>
        <div className="flex flex-wrap gap-2 lg:flex-col lg:items-start">
          {hashtags.map((item) => (
            <button 
              key={item.hashtag}
              onClick={() => onTagClick(item.hashtag)}
              className="flex items-center justify-between px-3 py-1.5 bg-[#fdfbf7] border border-[#6B4E31]/40 rounded-full hover:bg-[#4A3728] hover:text-white transition-colors group lg:w-full lg:rounded-[8px]"
            >
              <span className="font-bold text-[11px] text-[#4A3728] group-hover:text-white">{item.hashtag}</span>
              <span className="text-[10px] text-[#6B4E31] group-hover:text-amber-200 ml-2">{item.postCount}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
