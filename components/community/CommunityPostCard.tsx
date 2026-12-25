import React, { useState } from 'react';
import { FarmilyConnectPost } from '../../types';
import { HeartIcon, ShareIcon, BookmarkIcon, LeafIcon, RootBranchIcon } from '../Icons';
import { ReplyCard } from './ReplyCard';

// Utility to render rich text with highlighted hashtags and mentions
const renderRichText = (text: string) => {
  const parts = text.split(/((?:#|@)\w+)/g);
  return parts.map((part, i) => {
    if (part.startsWith('#')) {
      return <span key={i} className="text-[#6B4E31] font-bold cursor-pointer hover:underline">{part}</span>;
    }
    if (part.startsWith('@')) {
      return <span key={i} className="text-teal-600 font-bold bg-teal-50 px-1 rounded cursor-pointer hover:bg-teal-100">{part}</span>;
    }
    return <span key={i}>{part}</span>;
  });
};

export const CommunityPostCard: React.FC<{ 
  post: FarmilyConnectPost; 
  onToggleLike?: (postId: string) => Promise<void> | void;
  isGuest?: boolean;
  onRequireAuth?: () => void;
}> = ({ post, onToggleLike, isGuest, onRequireAuth }) => {
  const [isLiked, setIsLiked] = useState(!!post.likedByCurrentUser);
  const [likeCount, setLikeCount] = useState(post.likes);
  const [showReplies, setShowReplies] = useState(false);
  const [isAnimatingLike, setIsAnimatingLike] = useState(false);
  const [isSavingLike, setIsSavingLike] = useState(false);

  React.useEffect(() => {
    setIsLiked(!!post.likedByCurrentUser);
    setLikeCount(post.likes);
  }, [post.likedByCurrentUser, post.likes]);

  const handleLike = async () => {
    if (!onToggleLike || isSavingLike) {
      return;
    }
    const nextLiked = !isLiked;
    setIsSavingLike(true);
    setIsLiked(nextLiked);
    setLikeCount(prev => prev + (nextLiked ? 1 : -1));
    if (nextLiked) {
      setIsAnimatingLike(true);
      setTimeout(() => setIsAnimatingLike(false), 400);
    }
    try {
      await onToggleLike(post.id);
    } catch (error) {
      setIsLiked(!nextLiked);
      setLikeCount(prev => prev - (nextLiked ? 1 : -1));
      alert(error instanceof Error ? error.message : 'Failed to update like.');
    } finally {
      setIsSavingLike(false);
    }
  };

  const roleColors: Record<string, string> = {
    farmer: 'bg-green-100 text-green-700 border-green-200',
    expert: 'bg-blue-100 text-blue-700 border-blue-200',
    buyer: 'bg-orange-100 text-orange-700 border-orange-200',
  };

  return (
    <div className="bg-[#fdfbf7] rounded-[16px] shadow-[0_4px_16px_rgba(107,78,49,0.08)] border border-[#6B4E31]/20 p-4 font-['Plus_Jakarta_Sans'] mb-4">
      {/* Header: Identity */}
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-3">
          <div className="relative">
            <img src={post.authorAvatar} alt={post.authorName} className="w-10 h-10 rounded-full border-2 border-[#fdfbf7] shadow-sm object-cover" />
            <div className={`absolute -bottom-1 -right-1 w-3.5 h-3.5 border border-white rounded-full ${post.authorRole === 'Expert' ? 'bg-blue-500' : 'bg-[#4A5D23]'}`}></div>
          </div>
          <div>
            <div className="flex items-center gap-1.5 flex-wrap">
              <h3 className="font-bold text-[#4A3728] text-sm font-['Playfair_Display']">{post.authorName}</h3>
              <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded border ${roleColors[post.authorRole.toLowerCase()] || 'bg-gray-100 text-gray-700'}`}>
                {post.authorRole.toUpperCase()}
              </span>
            </div>
            <div className="text-[10px] text-[#6B4E31]/70 flex items-center gap-1">
              <span>{post.timestamp}</span>
              <span>•</span>
              <span className="truncate max-w-[120px]">{post.location}</span>
            </div>
          </div>
        </div>
        <button className="text-[#6B4E31]/40 hover:text-[#6B4E31]">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 12h.01M12 12h.01M19 12h.01M6 12a1 1 0 11-2 0 1 1 0 012 0zm7 0a1 1 0 11-2 0 1 1 0 012 0zm7 0a1 1 0 11-2 0 1 1 0 012 0z"></path></svg>
        </button>
      </div>

      {/* Body: Content */}
      <div className="mb-3 pl-1">
        {post.category && (
          <span className="inline-block text-[10px] font-bold text-[#4A5D23] bg-[#fdfbf7] border border-[#4A5D23]/30 px-2 py-0.5 rounded-sm mb-2 uppercase tracking-wide">
            {post.category}
          </span>
        )}
        <p className="text-sm text-[#4A3728] leading-relaxed whitespace-pre-wrap">
          {renderRichText(post.content)}
        </p>
      </div>

      {/* Media Attachments */}
      {post.mediaAssets && post.mediaAssets.length > 0 && (
        <div className={`grid gap-2 mb-4 rounded-xl overflow-hidden border border-[#6B4E31]/10 ${post.mediaAssets.length === 1 ? 'grid-cols-1' : post.mediaAssets.length === 2 ? 'grid-cols-2 h-40' : 'grid-cols-2 h-48'}`}>
          {post.mediaAssets.map((asset, idx) => (
             <div key={idx} className={`relative bg-[#fdfbf7] ${post.mediaAssets!.length === 3 && idx === 0 ? 'row-span-2 h-full' : 'h-full'}`}>
                {asset.type === 'video' ? (
                  <div className="relative w-full h-full bg-black/5 flex items-center justify-center cursor-pointer group">
                    <img src={asset.thumbnail || asset.url} alt="Video thumbnail" className="w-full h-full object-cover group-hover:opacity-90 transition-opacity" />
                    <div className="absolute w-10 h-10 bg-white/80 rounded-full flex items-center justify-center backdrop-blur-sm shadow-md">
                      <svg className="w-5 h-5 text-[#4A3728] ml-0.5" fill="currentColor" viewBox="0 0 20 20"><path d="M4 4l12 6-12 6z" /></svg>
                    </div>
                  </div>
                ) : (
                  <img src={asset.url} alt={`Attachment ${idx}`} className="w-full h-full object-cover cursor-pointer hover:opacity-95 transition-opacity" />
                )}
             </div>
          ))}
        </div>
      )}

      {/* Interaction Row */}
      <div className="flex items-center justify-between text-[#6B4E31]/70 border-t border-[#6B4E31]/10 pt-3">
        <button 
          onClick={isGuest ? onRequireAuth : handleLike}
          className={`flex items-center gap-1.5 transition-colors ${isLiked ? 'text-[#4A5D23]' : 'hover:text-[#4A3728]'}`}
        >
          <div className="relative w-5 h-5 flex items-center justify-center">
            {isAnimatingLike && (
               <LeafIcon className="absolute inset-0 text-[#4A5D23] animate-ping opacity-75" />
            )}
            <LeafIcon className={`w-5 h-5 transition-transform ${isAnimatingLike ? 'scale-125' : 'scale-100'} ${isLiked ? 'text-[#4A5D23] fill-[#4A5D23]' : ''}`} />
          </div>
          <span className="text-xs font-bold">{likeCount}</span>
        </button>

        <button 
          onClick={isGuest ? onRequireAuth : () => setShowReplies(!showReplies)}
          className={`flex items-center gap-1.5 transition-colors hover:text-[#4A3728] ${showReplies ? 'text-[#4A3728]' : ''}`}
        >
          <RootBranchIcon className="w-5 h-5" />
          <span className="text-xs font-bold">{post.replies.length} Threads</span>
        </button>

        <button onClick={isGuest ? onRequireAuth : undefined} className="flex items-center gap-1.5 transition-colors hover:text-[#4A3728]">
          <ShareIcon className="w-4 h-4" />
          <span className="text-[10px] font-bold uppercase hidden sm:inline">Share</span>
        </button>

        <button onClick={isGuest ? onRequireAuth : undefined} className="flex items-center gap-1.5 transition-colors hover:text-[#4A3728]">
          <BookmarkIcon className="w-4 h-4" />
        </button>
      </div>

      {/* Root Threading Engine (Replies) */}
      {showReplies && post.replies.length > 0 && (
        <div className="mt-4 pt-2 border-t border-[#6B4E31]/10 relative">
          {post.replies.map((reply, idx) => (
             <ReplyCard 
               key={reply.id} 
               reply={reply} 
               isLast={idx === post.replies.length - 1} 
             />
          ))}
          <button onClick={isGuest ? onRequireAuth : undefined} className="w-full mt-3 py-2 bg-[#fdfbf7] border border-[#6B4E31]/20 rounded-[8px] text-[11px] font-bold text-[#4A3728] hover:bg-[#6B4E31]/5 transition-colors">
            Add to thread...
          </button>
        </div>
      )}
    </div>
  );
};
