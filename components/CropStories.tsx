import React, { useState } from 'react';
import { CameraIcon, HeartIcon, ChatBubbleIcon, ShareIcon } from './Icons';

interface Story {
  id: string;
  user: string;
  avatar: string;
  crop: string;
  content: string;
  image?: string;
  likes: number;
  comments: number;
  time: string;
}

const mockStories: Story[] = [
  {
    id: '1',
    user: 'Ramesh Patel',
    avatar: 'https://i.pravatar.cc/150?u=ramesh',
    crop: 'Wheat',
    content: 'Just harvested my wheat crop using the new organic fertilizer method suggested by Farmily! The yield is 15% higher than last year. #OrganicFarming #Success',
    image: 'https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?auto=format&fit=crop&q=80&w=800',
    likes: 124,
    comments: 18,
    time: '2 hours ago',
  },
  {
    id: '2',
    user: 'Sunita Devi',
    avatar: 'https://i.pravatar.cc/150?u=sunita',
    crop: 'Tomatoes',
    content: 'The early blight warning from Crop Doctor saved my entire tomato field. Sprayed neem oil just in time! Thank you Farmily community.',
    likes: 89,
    comments: 5,
    time: '5 hours ago',
  },
];

export const CropStories: React.FC = () => {
  const [stories, setStories] = useState<Story[]>(mockStories);
  const [newPost, setNewPost] = useState('');

  const handlePost = () => {
    if (!newPost.trim()) return;
    const story: Story = {
      id: Date.now().toString(),
      user: 'You',
      avatar: 'https://i.pravatar.cc/150?u=you',
      crop: 'General',
      content: newPost,
      likes: 0,
      comments: 0,
      time: 'Just now',
    };
    setStories([story, ...stories]);
    setNewPost('');
  };

  return (
    <div className="px-4 mb-8">
      <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-gray-800 flex items-center">
              <CameraIcon className="w-5 h-5 text-blue-600 mr-2" />
              Crop Stories
          </h2>
      </div>

      {/* Post Input */}
      <div className="bg-white p-5 rounded-[2rem] shadow-sm border border-gray-100 mb-6">
        <div className="flex space-x-3">
          <img src="https://i.pravatar.cc/150?u=you" alt="You" className="w-10 h-10 rounded-full" />
          <div className="flex-1">
            <textarea
              value={newPost}
              onChange={(e) => setNewPost(e.target.value)}
              placeholder="Share your farming experience or ask a question..."
              className="w-full bg-gray-50 rounded-xl p-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none h-20"
            />
            <div className="flex justify-between items-center mt-2">
              <button className="text-gray-500 hover:text-blue-600 p-2 rounded-full hover:bg-blue-50 transition-colors">
                <CameraIcon className="w-5 h-5" />
              </button>
              <button
                onClick={handlePost}
                disabled={!newPost.trim()}
                className="bg-blue-600 text-white px-4 py-1.5 rounded-full font-bold text-sm disabled:opacity-50 hover:bg-blue-700 transition-colors"
              >
                Post
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Feed */}
      <div className="space-y-6">
        {stories.map((story) => (
          <div key={story.id} className="bg-white p-5 rounded-[2rem] shadow-sm border border-gray-100 hover:shadow-md transition-shadow duration-200">
            <div className="flex items-center space-x-3 mb-4">
              <img src={story.avatar} alt={story.user} className="w-12 h-12 rounded-full border-2 border-blue-100 p-0.5" />
              <div>
                <h3 className="font-black text-gray-800 text-sm tracking-tight">{story.user}</h3>
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{story.time} • <span className="text-blue-600">{story.crop}</span></p>
              </div>
            </div>
            <p className="text-gray-700 text-sm mb-4 leading-relaxed font-medium">{story.content}</p>
            {story.image && (
              <img src={story.image} alt="Crop" className="w-full h-56 object-cover rounded-2xl mb-4 shadow-sm" />
            )}
            <div className="flex items-center space-x-6 text-gray-400 border-t border-gray-50 pt-4">
              <button className="flex items-center space-x-1 hover:text-red-500 transition-colors">
                <HeartIcon className="w-5 h-5" />
                <span className="text-xs font-medium">{story.likes}</span>
              </button>
              <button className="flex items-center space-x-1 hover:text-blue-500 transition-colors">
                <ChatBubbleIcon className="w-5 h-5" />
                <span className="text-xs font-medium">{story.comments}</span>
              </button>
              <button className="flex items-center space-x-1 hover:text-green-500 transition-colors">
                <ShareIcon className="w-5 h-5" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
