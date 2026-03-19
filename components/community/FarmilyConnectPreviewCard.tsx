import React from 'react';
import { FarmilyConnectPost } from '../../types';

interface PreviewProps {
  posts: FarmilyConnectPost[];
  onOpenConnect: () => void;
}

export const FarmilyConnectPreviewCard: React.FC<PreviewProps> = ({ posts, onOpenConnect }) => {
  return (
    <div className="relative bg-[#fcfbf9] rounded-2xl shadow-md border border-[#e8dfd5] p-5 font-['Plus_Jakarta_Sans'] overflow-hidden mb-6">
      
      {/* CSS Noise Texture for Soil Vibe */}
      <div className="absolute inset-0 opacity-[0.03] pointer-events-none mix-blend-multiply" style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg viewBox=%220 0 200 200%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cfilter id=%22noiseFilter%22%3E%3CfeTurbulence type=%22fractalNoise%22 baseFrequency=%220.85%22 numOctaves=%223%22 stitchTiles=%22stitch%22/%3E%3C/filter%3E%3Crect width=%22100%25%22 height=%22100%25%22 filter=%22url(%23noiseFilter)%22/%3E%3C/svg%3E")' }}></div>

      {/* Sinuous Left Root Border SVG */}
      <div className="absolute left-0 top-0 bottom-0 w-6 pointer-events-none">
          <svg preserveAspectRatio="none" viewBox="0 0 24 400" className="h-full w-full text-[#6B4E31] opacity-40">
              <path d="M4,0 C8,50 0,100 4,150 C8,200 2,250 5,300 C8,350 0,380 4,400" fill="none" stroke="currentColor" strokeWidth="1.5" />
              {/* Branching */}
              <path d="M5,300 C15,320 20,340 24,360" fill="none" stroke="currentColor" strokeWidth="1" />
          </svg>
      </div>

      <div className="pl-4 relative z-10">
          {/* Header Row */}
          <div className="flex items-center gap-3 mb-5">
              {/* Breathing Root Icon */}
              <div className="w-8 h-8 rounded-full bg-[#f4ece1] flex items-center justify-center">
                  <svg className="w-5 h-5 text-[#6B4E31] animate-breathing-root" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M12 21V10m0 0C8 10 5 14 5 14m7-4c4 0 7 4 7 4m-7-4V3" />
                  </svg>
              </div>
              <h2 className="font-['Playfair_Display'] text-2xl font-bold text-[#4A3728]">Farmily Connect</h2>
          </div>

          {/* Post Previews */}
          <div className="space-y-4 mb-5">
              {posts.slice(0, 3).map(post => (
                  <div key={post.id} className="bg-white/80 backdrop-blur rounded-xl p-4 border border-[#f0e8e0] shadow-sm transform transition-all duration-300 hover:shadow-md hover:-translate-y-0.5 relative">
                      
                      <div className="flex items-start gap-3 mb-2">
                          <img src={post.authorAvatar} alt={post.authorName} className="w-10 h-10 rounded-full object-cover border border-[#e8dfd5]" />
                          <div className="flex-1">
                              <h3 className="font-bold text-gray-900 text-sm">{post.authorName}</h3>
                              <div className="flex items-center gap-2 mt-0.5">
                                 <span className="text-[10px] font-bold text-[#4A5D23] uppercase tracking-wide bg-[#eef4ec] px-1.5 py-0.5 rounded-sm">
                                    {post.authorRole}
                                 </span>
                                 <span className="text-xs text-gray-500">{post.location}</span>
                              </div>
                          </div>
                      </div>

                      <p className="text-sm text-gray-700 line-clamp-2 leading-relaxed mb-3">
                          {post.content}
                      </p>

                      {/* Interaction Row (Read Only Preview) */}
                      <div className="flex items-center gap-5 pt-3 border-t border-gray-100">
                          <div className="flex items-center gap-1.5 text-gray-500">
                              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                              </svg>
                              <span className="text-xs font-bold">{post.likes}</span>
                          </div>
                          
                          {/* Threading SVG Icon */}
                          <div className="flex items-center gap-1.5 text-gray-500">
                             <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M3 10h10a8 8 0 018 8v2M3 10l6 6m-6-6l6-6" />
                             </svg>
                             <span className="text-xs font-bold">{post.replyCount}</span>
                          </div>

                          <div className="flex items-center gap-1.5 text-gray-500 ml-auto">
                              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
                              </svg>
                              <span className="text-xs font-bold">{post.shareCount}</span>
                          </div>
                      </div>
                  </div>
              ))}
          </div>

          <button 
            onClick={onOpenConnect}
            className="w-full bg-[#4A3728] hover:bg-[#3A2A1E] text-white font-bold py-3.5 rounded-xl shadow-md transition-colors flex justify-center items-center gap-2"
          >
             Open Farmily Connect
             <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3" />
             </svg>
          </button>
      </div>

    </div>
  );
};
