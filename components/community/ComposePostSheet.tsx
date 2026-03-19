import React, { useState, useRef } from 'react';
import { CameraIcon, LocationIcon, CloseIcon } from '../Icons';
import { User } from '../../types';

interface ComposePostSheetProps {
  user: User | null;
  isSubmitting?: boolean;
  onClose: () => void;
  onSubmit: (post: {
    category: string;
    content: string;
    mediaAssets?: { type: 'image' | 'video'; url: string; thumbnail?: string }[];
  }) => void;
}

export const ComposePostSheet: React.FC<ComposePostSheetProps> = ({ user, isSubmitting = false, onClose, onSubmit }) => {
  const [content, setContent] = useState('');
  const [category, setCategory] = useState<string | null>(null);
  const [media, setMedia] = useState<{ type: 'image' | 'video'; url: string; thumbnail?: string }[]>([]);
  const [showMentions, setShowMentions] = useState(false);
  const [mentionQuery, setMentionQuery] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const categories = ['Crop Stories', 'Farming Tips', 'Buyer Queries', 'Pest and Disease Reports', 'Government Schemes'];
  const mentions = ['@CropDoctorAI', '@MandiBoard', '@FarmerNilesh', '@AgriExpert_Rao'];

  // Handle textarea change to detect '@' for mentions overlay
  const handleContentChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const val = e.target.value;
    setContent(val);

    const cursorPosition = e.target.selectionStart;
    const textBeforeCursor = val.slice(0, cursorPosition);
    const mentionMatch = textBeforeCursor.match(/@(\w*)$/);

    if (mentionMatch) {
      setShowMentions(true);
      setMentionQuery(mentionMatch[1]);
    } else {
      setShowMentions(false);
    }
  };

  const insertMention = (mention: string) => {
    const cursorPosition = textareaRef.current?.selectionStart || 0;
    const textBeforeCursor = content.slice(0, cursorPosition);
    const textAfterCursor = content.slice(cursorPosition);
    
    // Replace the incomplete @ mention
    const newTextBefore = textBeforeCursor.replace(/@\w*$/, mention + ' ');
    setContent(newTextBefore + textAfterCursor);
    setShowMentions(false);
    
    // Refocus and set cursor
    setTimeout(() => {
      if (textareaRef.current) {
        textareaRef.current.focus();
        textareaRef.current.selectionStart = newTextBefore.length;
        textareaRef.current.selectionEnd = newTextBefore.length;
      }
    }, 0);
  };

  const handlePost = () => {
    if (!content.trim() || !category) return;
    onSubmit({
      content,
      category,
      mediaAssets: media
    });
  };

  const handleMediaSelected = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    files.forEach((file) => {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          setMedia((prev) => [...prev, { type: 'image', url: reader.result as string }]);
        }
      };
      reader.readAsDataURL(file);
    });
    event.target.value = '';
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-sm sm:items-center">
      <div 
        className="w-full sm:w-[600px] bg-[#fdfbf7] rounded-t-[24px] sm:rounded-[24px] shadow-2xl flex flex-col font-['Plus_Jakarta_Sans'] border-t-2 border-[#6B4E31]/20 overflow-hidden"
        style={{ maxHeight: '90vh' }}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#6B4E31]/10 bg-white">
          <div className="flex items-center gap-3">
            <button onClick={onClose} className="p-1.5 hover:bg-gray-100 rounded-full transition-colors text-gray-500">
              <CloseIcon className="w-5 h-5" />
            </button>
            <h2 className="font-['Playfair_Display'] font-bold text-lg text-[#4A3728]">New Post</h2>
          </div>
          <button 
            onClick={handlePost}
            disabled={!content.trim() || !category || isSubmitting}
            className={`px-5 py-1.5 rounded-full font-bold text-sm transition-all shadow-sm ${
              content.trim() && category && !isSubmitting
                ? 'bg-[#4A3728] text-[#fdfbf7] hover:bg-[#3A2A1E]' 
                : 'bg-gray-200 text-gray-400 cursor-not-allowed'
            }`}
          >
            {isSubmitting ? 'Posting...' : 'Post'}
          </button>
        </div>

        <div className="p-5 overflow-y-auto flex-1 relative">
          {/* Identity Row */}
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <img src={user?.profileImage || 'https://cdn-icons-png.flaticon.com/512/3135/3135715.png'} alt="User" className="w-10 h-10 rounded-full border border-gray-200 object-cover" />
              <div>
                <span className="block font-bold text-sm text-[#4A3728]">{user?.name || 'You'}</span>
                <span className="flex items-center gap-1 text-[10px] text-[#6B4E31]/70 font-medium">
                  <LocationIcon className="w-3 h-3" />
                  {user?.location ? `${user.location.city}, ${user.location.state}` : 'Location not set'}
                </span>
              </div>
            </div>
          </div>

          {/* Category Selector */}
          <div className="mb-4">
            <label className="text-[10px] font-bold text-[#6B4E31] uppercase tracking-wider mb-2 block">Select Category *</label>
            <div className="flex flex-wrap gap-2">
              {categories.map(cat => (
                <button
                  key={cat}
                  onClick={() => setCategory(cat)}
                  className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all border ${
                    category === cat 
                      ? 'bg-[#4A5D23] text-white border-[#4A5D23] shadow-inner' 
                      : 'bg-white text-[#6B4E31]/70 border-[#6B4E31]/20 hover:border-[#6B4E31]/50 hover:text-[#4A3728]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Text Area */}
          <div className="relative mb-4">
            <textarea
              ref={textareaRef}
              value={content}
              onChange={handleContentChange}
              placeholder="What's happening on the farm? Type @ to summon Crop Doctor AI..."
              className="w-full bg-transparent text-[#4A3728] text-lg font-medium resize-none outline-none min-h-[120px] placeholder-[#6B4E31]/40"
              autoFocus
            />
            
            {/* Mentions Dropdown */}
            {showMentions && (
               <div className="absolute top-full left-0 mt-1 w-64 bg-white rounded-[12px] shadow-xl border border-[#6B4E31]/20 z-10 overflow-hidden">
                 <div className="px-3 py-2 bg-teal-50 border-b border-teal-100 flex items-center gap-2">
                   <svg className="w-4 h-4 text-teal-600 animate-pulse" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path></svg>
                   <span className="text-[10px] font-bold text-teal-800 uppercase tracking-widest">AI & Experts</span>
                 </div>
                 {mentions.filter(m => m.toLowerCase().includes(mentionQuery.toLowerCase())).map((mention, idx) => (
                   <button
                     key={idx}
                     onClick={() => insertMention(mention)}
                     className="w-full text-left px-4 py-2 text-sm font-bold text-[#4A3728] hover:bg-teal-50 transition-colors flex items-center gap-2 border-b border-gray-50 last:border-0"
                   >
                     {mention === '@CropDoctorAI' && <span className="w-2 h-2 rounded-full bg-teal-500"></span>}
                     {mention}
                   </button>
                 ))}
               </div>
            )}
          </div>

          {/* Media Previews Mock */}
          {media.length > 0 && (
             <div className="flex gap-2 mb-4 overflow-x-auto hide-scrollbar pb-2">
               {media.map((asset, i) => (
                 <div key={i} className="relative w-24 h-24 flex-shrink-0 rounded-[12px] overflow-hidden border border-[#6B4E31]/20 shadow-sm group">
                   <img src={asset.url} alt="Preview" className="w-full h-full object-cover" />
                   <button 
                     onClick={() => setMedia(prev => prev.filter((_, idx) => idx !== i))}
                     className="absolute top-1 right-1 p-1 bg-black/50 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                   >
                     <CloseIcon className="w-3 h-3" />
                   </button>
                 </div>
               ))}
             </div>
          )}
        </div>

        {/* Action Bar */}
        <div className="p-3 border-t border-[#6B4E31]/10 bg-white flex items-center justify-between">
          <input ref={fileInputRef} type="file" accept="image/*" multiple className="hidden" onChange={handleMediaSelected} />
          <div className="flex items-center gap-1">
            <button 
              onClick={() => fileInputRef.current?.click()}
              className="p-2.5 text-[#4A5D23] hover:bg-[#4A5D23]/10 rounded-full transition-colors flex items-center gap-1.5 focus:ring-2 focus:ring-[#4A5D23]/30 outline-none"
              title="Add Photo/Video"
            >
              <CameraIcon className="w-5 h-5" />
            </button>
            <button 
               className="p-2.5 text-[#4A3728] hover:bg-[#4A3728]/10 rounded-full transition-colors flex items-center gap-1.5"
               title="Add Location"
            >
              <LocationIcon className="w-5 h-5" />
            </button>
            <button 
               className="p-2.5 text-[#4A3728] hover:bg-[#4A3728]/10 rounded-full transition-colors font-bold text-lg"
               title="Add Hashtag"
               onClick={() => {
                 const cursorPosition = textareaRef.current?.selectionStart || content.length;
                 const textBefore = content.slice(0, cursorPosition);
                 const textAfter = content.slice(cursorPosition);
                 setContent(textBefore + '#' + textAfter);
                 textareaRef.current?.focus();
               }}
            >
              #
            </button>
            <button 
               className="p-2.5 text-[#4A3728] hover:bg-[#4A3728]/10 rounded-full transition-colors font-bold text-lg"
               title="Mention Someone"
               onClick={() => {
                 const cursorPosition = textareaRef.current?.selectionStart || content.length;
                 const textBefore = content.slice(0, cursorPosition);
                 const textAfter = content.slice(cursorPosition);
                 setContent(textBefore + '@' + textAfter);
                 setShowMentions(true);
                 setMentionQuery('');
                 textareaRef.current?.focus();
               }}
            >
              @
            </button>
          </div>
          <span className={`text-[10px] font-bold ${content.length > 250 ? 'text-red-500' : 'text-gray-400'}`}>
            {content.length}/300
          </span>
        </div>
      </div>
    </div>
  );
};
