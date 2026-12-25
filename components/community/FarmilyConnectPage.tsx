import React, { useMemo, useState } from 'react';
import { FarmilyConnectPost, TrendItem, ConnectGovernmentScheme, User } from '../../types';
import { CommunityPostCard } from './CommunityPostCard';
import { TrendingSidebar } from './TrendingSidebar';
import { ComposePostSheet } from './ComposePostSheet';
import { BackArrowIcon } from '../Icons';

interface FarmilyConnectPageProps {
  posts: FarmilyConnectPost[];
  trendingTags: TrendItem[];
  schemes: ConnectGovernmentScheme[];
  user: User | null;
  onCreatePost: (post: { category: string; content: string; mediaAssets?: { type: 'image' | 'video'; url: string; thumbnail?: string }[] }) => Promise<void>;
  onToggleLike: (postId: string) => Promise<void>;
  onBack: () => void;
  onNavigate?: (tab: string) => void;
}

export const FarmilyConnectPage: React.FC<FarmilyConnectPageProps> = ({ posts, trendingTags, schemes, user, onCreatePost, onToggleLike, onBack, onNavigate }) => {
  const [activeCategory, setActiveCategory] = useState<string>('All');
  const [isComposeOpen, setIsComposeOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [activeTag, setActiveTag] = useState<string | null>(null);
  const [showAuthModal, setShowAuthModal] = useState(false);

  const handleInteraction = (action: () => void) => {
    if (!user) setShowAuthModal(true);
    else action();
  };

  const categories = ['All', 'Crop Stories', 'Farming Tips', 'Buyer Queries', 'Pest and Disease Reports', 'Government Schemes'];
  const filteredPosts = useMemo(() => {
    return posts.filter(post => {
      const matchesCategory = activeCategory === 'All' || post.category === activeCategory;
      const matchesTag = !activeTag || post.content.includes(activeTag);
      return matchesCategory && matchesTag;
    });
  }, [posts, activeCategory, activeTag]);

  // Root metaphor background pattern SVG data URI
  const rootBgPattern = `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M30 0 v15 q0 10 10 15 t10 15 v15 M30 15 q0 10 -10 15 t-10 15 v15' fill='none' stroke='%236B4E31' stroke-width='0.5' stroke-opacity='0.04'/%3E%3C/svg%3E")`;

  return (
    <div 
      className="min-h-screen bg-[#fdfbf7] flex justify-center font-['Plus_Jakarta_Sans'] relative pb-28 lg:pb-0"
      style={{ backgroundImage: rootBgPattern, backgroundSize: '60px 60px', backgroundRepeat: 'repeat' }}
    >
      {/* Header Panel */}
      <div className="fixed top-0 left-0 right-0 z-40 bg-[#4A3728] text-[#fdfbf7] shadow-md border-b border-[#3A2A1E]">
        <div className="flex items-center justify-between px-4 py-3 max-w-7xl mx-auto">
          <div className="flex items-center gap-3">
            <button onClick={onBack} className="p-1 hover:bg-[#6B4E31] rounded-full transition-colors">
              <BackArrowIcon className="w-6 h-6" />
            </button>
            <h1 className="font-['Playfair_Display'] font-bold text-xl tracking-wide flex items-center gap-2">
              <span className="text-amber-500">Farmily</span> Connect
            </h1>
          </div>
          <div className="flex items-center gap-4">
             <button className="text-[#fdfbf7] hover:text-amber-400 transition-colors">
               <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path></svg>
             </button>
             <button className="relative text-[#fdfbf7] hover:text-amber-400 transition-colors">
               <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"></path></svg>
               <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-red-500 rounded-full border border-[#4A3728]"></span>
             </button>
          </div>
        </div>
        
        {/* Category Pills Strip */}
        <div className="flex overflow-x-auto hide-scrollbar px-4 py-2 gap-2 max-w-7xl mx-auto">
          {categories.map(cat => (
             <button
               key={cat}
               onClick={() => setActiveCategory(cat)}
               className={`whitespace-nowrap px-4 py-1.5 rounded-full text-xs font-bold transition-all ${activeCategory === cat ? 'bg-[#fdfbf7] text-[#4A3728] shadow-sm' : 'bg-[#6B4E31]/40 text-[#fdfbf7] hover:bg-[#6B4E31]/80'}`}
             >
               {cat}
             </button>
          ))}
        </div>
      </div>

      <div className="flex w-full max-w-7xl mx-auto pt-28 lg:pr-[22rem]">
        {/* Main Feed */}
        <div className="flex-1 px-4 lg:pr-8 lg:max-w-[700px] mb-8">
          {activeTag && (
            <div className="mb-4 flex items-center justify-between rounded-xl border border-[#6B4E31]/15 bg-white px-4 py-3 text-sm text-[#4A3728]">
              <span>Filtered by <strong>{activeTag}</strong></span>
              <button onClick={() => setActiveTag(null)} className="font-bold text-[#4A5D23]">Clear</button>
            </div>
          )}
          {filteredPosts.map(post => (
            <CommunityPostCard key={post.id} post={post} onToggleLike={onToggleLike} isGuest={!user} onRequireAuth={() => setShowAuthModal(true)} />
          ))}

          <div className="py-8 flex justify-center text-center">
            <p className="text-[#6B4E31]/60 text-sm font-medium flex items-center gap-2">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 14l-7 7m0 0l-7-7m7 7V3"></path></svg>
              Keep digging, more roots below...
            </p>
          </div>
        </div>

        {/* Desktop Sidebar (Trending) */}
        <div className="hidden lg:block">
          <TrendingSidebar 
            hashtags={trendingTags} 
            schemes={schemes} 
            onTagClick={(tag) => setActiveTag(tag)}
            onSchemeClick={(schemeId) => {
              const scheme = schemes.find(item => item.id === schemeId);
              if (scheme?.link) {
                window.open(scheme.link, '_blank', 'noopener,noreferrer');
              }
            }}
          />
        </div>
      </div>

      {/* Floating Action Button */}
      <button 
        onClick={() => handleInteraction(() => setIsComposeOpen(true))}
        className="fixed bottom-6 right-4 lg:bottom-10 lg:right-10 z-50 w-14 h-14 bg-[#4A5D23] hover:bg-[#3A4A1C] text-white rounded-full shadow-[0_8px_20px_rgba(74,93,35,0.4)] flex items-center justify-center transition-transform hover:scale-105 active:scale-95"
      >
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4"></path></svg>
      </button>

      {/* Compose Bottom Sheet */}
      {isComposeOpen && (
        <ComposePostSheet 
          user={user}
          isSubmitting={isSubmitting}
          onClose={() => setIsComposeOpen(false)}
          onSubmit={(postData) => {
            setIsSubmitting(true);
            onCreatePost(postData)
              .then(() => setIsComposeOpen(false))
              .catch((error) => alert(error instanceof Error ? error.message : 'Failed to publish post.'))
              .finally(() => setIsSubmitting(false));
          }}
        />
      )}

      {/* Auth Required Modal */}
      {showAuthModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm px-4">
          <div className="bg-[#fdfbf7] p-8 rounded-3xl max-w-sm w-full shadow-2xl relative border border-[#6B4E31]/20">
            <button onClick={() => setShowAuthModal(false)} className="absolute top-4 right-4 text-[#4A3728]/50 hover:text-[#4A3728] transition-colors p-1">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
            </button>
            <div className="text-center mb-6 mt-3">
               <div className="w-16 h-16 bg-[#4A5D23]/10 rounded-full flex items-center justify-center mx-auto mb-5 border border-[#4A5D23]/20">
                  <span className="font-playfair text-2xl font-bold text-[#4A5D23]">F</span>
               </div>
               <h3 className="text-2xl font-black font-['Playfair_Display'] text-[#4A3728] tracking-tight">Join Farmily to interact</h3>
               <p className="text-sm font-['Plus_Jakarta_Sans'] text-[#6B4E31]/70 mt-3 leading-relaxed">
                 Reply to posts, share your farming journey, and connect directly with other verified growers.
               </p>
            </div>
            <div className="flex flex-col gap-3">
              <button 
                onClick={() => onNavigate?.('auth')} 
                className="w-full py-3.5 bg-[#4A5D23] hover:bg-[#3A4A1C] text-white rounded-xl font-bold font-['Plus_Jakarta_Sans'] transition-colors shadow-lg shadow-[#4A5D23]/20"
              >
                Log In
              </button>
              <button 
                onClick={() => onNavigate?.('auth')} 
                className="w-full py-3.5 bg-transparent border-2 border-[#6B4E31]/20 hover:border-[#6B4E31]/40 text-[#4A3728] rounded-xl font-bold font-['Plus_Jakarta_Sans'] transition-colors"
              >
                Sign Up
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
