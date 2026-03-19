import React from 'react';
import { ExpertProfile } from '../../types';
import { BackArrowIcon } from '../Icons';

interface ExpertNavbarProps {
  expert: ExpertProfile;
  activeTab: string;
  onNavigate: (tab: string) => void;
  onLogout?: () => void;
}

// Inline SVGs for the specific expert icons
const BellIcon = () => (
  <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
  </svg>
);

const CalendarIcon = () => (
  <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
  </svg>
);

const CogIcon = () => (
  <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
  </svg>
);

const CheckBadgeIcon = () => (
  <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
  </svg>
);

export const ExpertNavbar: React.FC<ExpertNavbarProps> = ({ expert, activeTab, onNavigate, onLogout }) => {
  const [showNotifications, setShowNotifications] = React.useState(false);

  return (
    <header className="bg-gradient-to-r from-[#113a20] to-[#1f5c36] text-white p-4 flex items-center justify-between shadow-md sticky top-0 z-30 font-['Plus_Jakarta_Sans']">
      
      {/* Left: Avatar, Name, Credential */}
      <div className="flex items-center space-x-3 flex-1">
        <div className="relative">
          <img 
            src={expert.avatar} 
            alt="Expert Profile" 
            className="w-12 h-12 rounded-full border-2 border-teal-400 object-cover" 
          />
          <div className="absolute bottom-0 right-0 bg-[#0d2a17] rounded-full p-0.5">
            <CheckBadgeIcon />
          </div>
        </div>
        <div>
          <div className="font-bold font-['Playfair_Display'] text-lg leading-tight">{expert.name}</div>
          <div className="text-xs bg-teal-800/50 text-teal-100 px-2 py-0.5 rounded-full inline-block mt-1 font-medium border border-teal-700/50">
            {expert.specialization}
          </div>
        </div>
      </div>

      {/* Center: Wordmark */}
      <div className="flex justify-center flex-1">
        <img src="/logos/Farmily.png" alt="Farmily" className="h-9 object-contain drop-shadow-md brightness-0 invert" />
      </div>

      {/* Right: Notifications, Calendar, Settings */}
      <div className="flex items-center space-x-4 flex-1 justify-end relative">
        <button 
            onClick={() => setShowNotifications(!showNotifications)}
            className="relative text-teal-100 hover:text-white transition-colors" 
            title="Notifications"
        >
          <BellIcon />
          <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full border border-[#113a20]">
            3
          </span>
        </button>

        {showNotifications && (
            <div className="absolute top-10 right-20 bg-white text-gray-800 rounded-lg shadow-xl border border-gray-200 w-80 overflow-hidden z-50">
                <div className="bg-gray-50 border-b border-gray-100 p-3 flex justify-between items-center">
                    <h4 className="font-bold text-sm text-[#113a20]">Notifications</h4>
                    <span className="text-xs text-teal-600 cursor-pointer hover:underline">Mark all read</span>
                </div>
                <div className="max-h-64 overflow-y-auto">
                    <div className="p-3 border-b border-gray-100 hover:bg-gray-50 cursor-pointer">
                        <p className="text-xs font-bold text-gray-800">New Case Assigned</p>
                        <p className="text-xs text-gray-600 mt-1">Ramesh V. submitted a Critical Fall Armyworm case.</p>
                        <p className="text-[10px] text-gray-400 mt-1">10 mins ago</p>
                    </div>
                    <div className="p-3 border-b border-gray-100 hover:bg-gray-50 cursor-pointer">
                        <p className="text-xs font-bold text-gray-800">Roundtable Reminder</p>
                        <p className="text-xs text-gray-600 mt-1">Your session on Soil Microbiomes starts in 30 mins.</p>
                        <p className="text-[10px] text-gray-400 mt-1">1 hr ago</p>
                    </div>
                    <div className="p-3 hover:bg-gray-50 cursor-pointer">
                        <p className="text-xs font-bold text-gray-800">Peer Message</p>
                        <p className="text-xs text-gray-600 mt-1">Dr. Anil replied to your discussion thread.</p>
                        <p className="text-[10px] text-gray-400 mt-1">2 hrs ago</p>
                    </div>
                </div>
            </div>
        )}
        <button 
          onClick={() => onNavigate('scheduling')}
          className={`transition-colors ${activeTab === 'scheduling' ? 'text-white' : 'text-teal-100 hover:text-white'}`} 
          title="Availability & Scheduling"
        >
          <CalendarIcon />
        </button>
        <button 
          onClick={() => onNavigate('settings')}
          className={`transition-colors ${activeTab === 'settings' ? 'text-white' : 'text-teal-100 hover:text-white'}`}
          title="Profile & Settings"
        >
          <CogIcon />
        </button>
        {onLogout && (
            <button onClick={onLogout} className="text-xs font-bold text-teal-200 hover:text-white uppercase ml-2">
                Logout
            </button>
        )}
      </div>
    </header>
  );
};
