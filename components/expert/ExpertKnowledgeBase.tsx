import React, { useState } from 'react';

const BookOpenIcon = () => (
    <svg className="w-5 h-5 mr-2 inline" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
    </svg>
);

const ChartPieIcon = () => (
    <svg className="w-5 h-5 mr-2 inline" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 3.055A9.001 9.001 0 1020.945 13H11V3.055z" />
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.488 9H15V3.512A9.025 9.025 0 0120.488 9z" />
    </svg>
);

const DocumentSearchIcon = () => (
    <svg className="w-5 h-5 mr-2 inline" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 21h7a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v11m0 5l4.879-4.879m0 0a3 3 0 104.243-4.242 3 3 0 00-4.243 4.242z" />
    </svg>
);

export const ExpertKnowledgeBase: React.FC = () => {
    const [searchTerm, setSearchTerm] = useState('');

    const libraryCategories = ['All Entries', 'Fungal Pathogens', 'Bacterial Infections', 'Viral Diseases', 'Pests & Nematodes', 'Soil Deficiencies'];
    const recentArticles = [
        { title: 'Emerging Resistance to Mancozeb in Alternaria solani', source: 'ICAR Journal of Plant Pathology', date: 'Oct 15, 2026' },
        { title: 'Pink Bollworm Management in Bt Cotton: A Review', source: 'Agricultural Research Feed', date: 'Oct 12, 2026' },
        { title: 'Soil Micronutrient Optimization for High-Yield Paddy', source: 'State Agri University Update', date: 'Oct 08, 2026' }
    ];

    const personalPatterns = [
        { disease: 'Early Blight (Tomato)', frequency: '34% of cases', successRate: '92%' },
        { disease: 'Fusarium Wilt (Cotton)', frequency: '22% of cases', successRate: '85%' },
        { disease: 'Nitrogen Deficiency (Wheat)', frequency: '15% of cases', successRate: '98%' }
    ];

    return (
        <div className="p-6 h-full font-['Plus_Jakarta_Sans'] flex flex-col gap-6">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center">
                <div>
                    <h2 className="text-2xl font-bold font-['Playfair_Display'] text-[#113a20]">Expert Knowledge Base</h2>
                    <p className="text-gray-500 text-sm mt-1">Centralised disease library, personal patterns, and research feeds.</p>
                </div>
                <div className="w-full md:w-72 relative mt-4 md:mt-0">
                    <input 
                        type="text" 
                        placeholder="Search clinical library..." 
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-4 pr-10 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-[#1f5c36] outline-none shadow-sm"
                    />
                    <svg className="w-5 h-5 text-gray-400 absolute right-3 top-2.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                    </svg>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 flex-1 h-full min-h-0">
                {/* Left Col: Disease Database */}
                <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-gray-200 p-5 flex flex-col">
                    <h3 className="font-bold text-[#113a20] font-['Playfair_Display'] text-lg mb-4 flex items-center">
                        <BookOpenIcon /> Centralised Disease Database
                    </h3>
                    <div className="flex gap-2 overflow-x-auto pb-4 mb-2">
                        {libraryCategories.map((cat, idx) => (
                            <button key={idx} className={`whitespace-nowrap px-4 py-1.5 rounded-full text-xs font-bold transition-colors ${idx === 0 ? 'bg-[#1f5c36] text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
                                {cat}
                            </button>
                        ))}
                    </div>
                    
                    <div className="flex-1 overflow-y-auto space-y-4 pr-2">
                        {/* Mock Disease Entry */}
                        <div className="border border-gray-200 rounded-lg p-4 hover:border-[#c3d9cc] transition-colors cursor-pointer group">
                            <div className="flex justify-between items-start mb-2">
                                <h4 className="font-bold text-lg text-gray-900 group-hover:text-[#113a20]">Early Blight (Alternaria solani)</h4>
                                <span className="text-[10px] font-bold text-white bg-red-500 px-2 py-1 rounded">FUNGAL</span>
                            </div>
                            <p className="text-sm text-gray-600 mb-3">Concentric rings on older leaves, leading to defoliation. Very common in warm, humid conditions during fruiting.</p>
                            
                            <div className="bg-[#f9faeb] p-3 rounded-lg border border-gray-100">
                                <h5 className="text-[10px] uppercase font-bold text-gray-500 mb-1">Standard Treatment Protocol</h5>
                                <p className="text-xs font-bold text-[#1f5c36]">Mancozeb 75% WP @ 2.5g/L or Chlorothalonil 75% WP @ 2g/L</p>
                            </div>
                            
                            <div className="flex justify-between items-center mt-3 pt-3 border-t border-gray-100 text-xs text-gray-500">
                                <span>32 Reference Images</span>
                                <span className="text-blue-600 hover:underline">View Full Monograph</span>
                            </div>
                        </div>

                        {/* Additional Mock Entry */}
                        <div className="border border-gray-200 rounded-lg p-4 hover:border-[#c3d9cc] transition-colors cursor-pointer group">
                            <div className="flex justify-between items-start mb-2">
                                <h4 className="font-bold text-lg text-gray-900 group-hover:text-[#113a20]">Pink Bollworm (Pectinophora gossypiella)</h4>
                                <span className="text-[10px] font-bold text-white bg-amber-500 px-2 py-1 rounded">PEST</span>
                            </div>
                            <p className="text-sm text-gray-600 mb-3">Larvae feed inside cotton bolls, causing 'rosette' flowers. Increasing resistance to Bt cotton observed in western regions.</p>
                            
                            <div className="bg-[#f9faeb] p-3 rounded-lg border border-gray-100">
                                <h5 className="text-[10px] uppercase font-bold text-gray-500 mb-1">Standard Treatment Protocol</h5>
                                <p className="text-xs font-bold text-[#1f5c36]">Pheromone traps (5/acre), Profenofos 50 EC @ 2ml/L</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Right Col: Personal Patterns & Research */}
                <div className="flex flex-col gap-6">
                    {/* Personal Pattern Library */}
                    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5 h-1/2 flex flex-col">
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="font-bold text-[#113a20] font-['Playfair_Display'] text-lg flex items-center">
                                <ChartPieIcon /> Personal Profile
                            </h3>
                            <button className="text-[10px] font-bold text-[#1f5c36] uppercase">Export</button>
                        </div>
                        <p className="text-xs text-gray-500 mb-4">Derived from your case history</p>
                        
                        <div className="space-y-4 flex-1 overflow-y-auto">
                            {personalPatterns.map((pattern, idx) => (
                                <div key={idx}>
                                    <div className="flex justify-between items-baseline mb-1">
                                        <p className="text-sm font-bold text-gray-800 truncate pr-2">{pattern.disease}</p>
                                        <p className="text-xs font-bold text-[#1f5c36]">{pattern.successRate} Success</p>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <div className="flex-1 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                                            <div className="h-full bg-[#113a20]" style={{ width: pattern.successRate }}></div>
                                        </div>
                                        <span className="text-[10px] text-gray-400">{pattern.frequency}</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Integrated Research Feed */}
                    <div className="bg-[#eaf0ec] rounded-xl shadow-sm border border-[#c3d9cc] p-5 h-1/2 flex flex-col">
                        <h3 className="font-bold text-[#113a20] font-['Playfair_Display'] text-lg mb-4 flex items-center">
                            <DocumentSearchIcon /> Research Feed
                        </h3>
                        
                        <div className="space-y-3 flex-1 overflow-y-auto pr-1">
                            {recentArticles.map((article, idx) => (
                                <div key={idx} className="bg-white p-3 rounded-lg border border-gray-200 cursor-pointer hover:border-[#1f5c36] transition-colors">
                                    <h4 className="font-bold text-sm text-gray-900 leading-tight mb-1">{article.title}</h4>
                                    <div className="flex justify-between items-center text-[10px] text-gray-500">
                                        <span>{article.source}</span>
                                        <span>{article.date}</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};
