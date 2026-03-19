import React, { useState } from 'react';
import { FarmilyConnectPost, FarmilyConnectReply } from '../../types';
import { HeartIcon, ShareIcon, BookmarkIcon } from '../Icons';

export const ReplyCard: React.FC<{ reply: FarmilyConnectReply, isLast: boolean }> = ({ reply, isLast }) => {
  return (
    <div className="relative pl-8 pr-2 py-3 mt-2 bg-transparent">
      {/* The Root Threading Engine SVG */}
      <svg className="absolute left-0 top-0 w-8 h-full pointer-events-none" preserveAspectRatio="none">
        <path
          d={`M 4 0 V 16 Q 4 24 12 24 H 16`}
          fill="none"
          stroke="#6B4E31"
          strokeWidth="1.5"
          className="root-branch-draw"
          strokeDasharray="100"
          strokeDashoffset="0"
        />
        {!isLast && (
           <line x1="4" y1="24" x2="4" y2="100%" stroke="#6B4E31" strokeWidth="1.5" strokeDasharray="4 4" opacity="0.4" />
        )}
      </svg>
      <div className={`bg-[#fdfbf7] p-3 rounded-[12px] border border-[#6B4E31]/20 shadow-sm ${reply.authorRole === 'Bot' ? 'border-teal-500 shadow-[0_2px_8px_rgba(20,184,166,0.15)] bg-teal-50/30' : ''}`}>
        <div className="flex justify-between items-start mb-1">
          <div className="flex items-center gap-1.5">
            <span className="font-bold text-xs text-[#4A3728]">{reply.authorName}</span>
            {reply.authorRole === 'Bot' && (
               <span className="flex items-center gap-1 text-[9px] font-bold text-teal-700 bg-teal-100 px-1.5 py-0.5 rounded border border-teal-200">
                 <svg className="w-2.5 h-2.5 animate-pulse" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path></svg>
                 AI Doctor
               </span>
            )}
            <span className="text-[10px] text-gray-400">· {reply.timestamp}</span>
          </div>
        </div>
        <p className="text-[11px] text-[#4A3728]/90 leading-relaxed font-['Plus_Jakarta_Sans']">{reply.content}</p>
      </div>
    </div>
  );
};
