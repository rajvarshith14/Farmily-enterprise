
import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import Chart from 'chart.js/auto';
import {
  AIPriceAdvisorIcon, CropDoctorIcon, GovtSchemesIcon, WeatherIconTool, MandiPricesIcon, CropCareIcon,
  FertilizerCalcIcon, MoreIcon, LocationIcon, WeatherIcon, UpArrowIcon, EmergencyIcon, CartIcon, HomeIcon,
  MarketIcon, SellIcon, LearnIcon, ProfileIcon, BrainIcon, ToolsIcon, BookOpenIcon, ChartLineIcon,
  UsersIcon, CalendarIcon, MicrophoneIcon, BookmarkIcon, ShareIcon, TractorIcon, QuestionMarkCircleIcon, TagIcon,
  PlusCircleIcon, ClipboardCheckIcon, FlagIcon, DropletIcon, WindIcon, SunIcon, CloudIcon, RainIcon, StormIcon, SunCloudIcon, ExpertChatIcon,
  CameraIcon, ShieldCheckIcon, BackArrowIcon, FarmerToolkitIcon, RootBranchIcon
} from './components/Icons';
import { User, LocationInfo, Tool, AIPriceAdvisorResult, Message, CartItem, MarketProduct, SavedArticle, Task, WeatherData, CropDiagnosisResult, UserRole, FarmilyConnectPost, TrendItem, ConnectGovernmentScheme } from './types';
import { getAIPriceSuggestion, fetchWeatherData, getSmartWeatherAdvice, diagnoseCropWithImages, geocodeCity } from './services/geminiService';
import type { Chat } from '@google/genai';
import { GovtSchemesModal } from './components/GovtSchemesModal';
import { MandiPricesModal } from './components/MandiPricesModal';
import { SmartWeatherModal } from './components/SmartWeatherModal';
import { CropCareModal } from './components/CropCareModal';
import { FertilizerCalculatorModal } from './components/FertilizerCalculatorModal';
import { MoreToolsModal } from './components/MoreToolsModal';
import { FarmersMarket } from './components/FarmersMarket';
import { CartModal } from './components/CartModal';
import { LearningCenter } from './components/LearningCenter';
import { ExpertChatModal } from './components/ExpertChatModal';
import { SellPage } from './components/SellPage';
import { ProfilePage } from './components/ProfilePage';
import { LoanCalculatorModal } from './components/LoanCalculatorModal';
import { IrrigationPlannerModal } from './components/IrrigationPlannerModal';
import { SeedRateCalculatorModal } from './components/SeedRateCalculatorModal';
import { HarvestPlannerModal } from './components/HarvestPlannerModal';
import { SoilHealthTrackerModal } from './components/SoilHealthTrackerModal';
import { CropRotationPlannerModal } from './components/CropRotationPlannerModal';
import { useTranslation, Language } from './contexts/LanguageContext';
import { VoiceAssistantModal } from './components/VoiceAssistantModal';
import { ShareStoryModal } from './components/ShareStoryModal';
import { EmergencyModal } from './components/EmergencyModal';
import { TaskReminderModal } from './components/TaskReminderModal';
import { InteractiveSearchBar } from './components/InteractiveSearchBar';
import { OnboardingModal } from './components/OnboardingModal';
import { MarketNews } from './components/MarketNews';
import { AuthPage } from './components/AuthPage';
import { AIPriceAdvisorModal } from './components/AIPriceAdvisorModal';
import { CropDoctorChatModal } from './components/CropDoctorChatModal';
import { SupportPage } from './components/SupportPage';

import { ProfitArbitrageModal } from './components/ProfitArbitrageModal';
import { OpportunityMatrixModal } from './components/OpportunityMatrixModal';
import { SustainabilityAuditModal } from './components/SustainabilityAuditModal';
import { PromoVideoGeneratorModal } from './components/PromoVideoGeneratorModal';
import { MiddlemanPriceCheckModal } from './components/MiddlemanPriceCheckModal';
import { HeroBanner } from './components/HeroBanner';
import { CropStories } from './components/CropStories';
import { CropCalendar } from './components/CropCalendar';
import { DailyTasks } from './components/DailyTasks';
import { MarketSlideshow } from './components/MarketSlideshow';
import { WeatherWidget } from './components/WeatherWidget';
import { MandiHighlightsWidget } from './components/MandiHighlightsWidget';
import { BuyersNearbyWidget } from './components/BuyersNearbyWidget';
import { FloatingBuyerCart } from './components/FloatingBuyerCart';
import { FarmilyConnectPreviewCard } from './components/community/FarmilyConnectPreviewCard';
import { FarmilyConnectPage } from './components/community/FarmilyConnectPage';
import { FarmilyDemoMode } from './components/FarmilyDemoMode';
import { SOSButton } from './components/SOSButton';
import { FarmerHealthDashboard } from './components/dashboard/FarmerHealthDashboard';

import { DeliveryDashboard } from './components/DeliveryDashboard';
import { ExpertDashboard } from './components/ExpertDashboard';
import { StorageDashboard } from './components/StorageDashboard';
import { BuyerDashboard } from './components/BuyerDashboard';
import { FarmerExpertRequests } from './components/FarmerExpertRequests';
import { CropClinicModal } from './components/CropClinicModal';
import { FarmerAISetup } from './components/FarmerAISetup';
import { FarmilyAICompanion } from './components/FarmilyAICompanion';
import LandingPage from './landing page/src/App';
import './landing page/src/index.css';
import { clearAuth, createCommunityPost, fetchCommunityFeed, fetchCurrentUser, toggleCommunityPostLike, updateProfile } from './services/apiService';
import { clearCurrentAIProfileAlias, syncAIProfileForUser, readAIProfile } from './services/aiProfileStorage';
import { toolsTutorialConfig } from './components/tutorial/TutorialConfig';
import { getStoredLanguage, applyLanguage } from './src/utils/language';

const applyTutorialPreferences = (experienceLevel: string) => {
  const toolsWithTutorials = Object.keys(toolsTutorialConfig);
  if (experienceLevel === 'First season') {
    toolsWithTutorials.forEach(t => localStorage.removeItem(`farmily_tutorial_seen_${t}`));
  } else if (experienceLevel === '5-15 years' || experienceLevel === '15+ years') {
    toolsWithTutorials.forEach(t => localStorage.setItem(`farmily_tutorial_seen_${t}`, 'true'));
  }
};

const tools = [
  { id: 'price-advisor', name: 'AI Price Advisor', description: 'Get AI-powered market price forecasts for your crops', Icon: AIPriceAdvisorIcon },
  { id: 'crop-doctor', name: 'Crop Doctor', description: 'Diagnose crop diseases from images and descriptions', Icon: CropDoctorIcon },
  { id: 'govt-schemes', name: 'Govt. Schemes', description: 'Find and understand government schemes you are eligible for', Icon: GovtSchemesIcon },
  { id: 'weather', name: 'Weather', description: 'Get detailed and hyperlocal weather forecasts', Icon: WeatherIconTool },
  { id: 'mandi-prices', name: 'Mandi Prices', description: 'Get the latest market (mandi) prices for various crops', Icon: MandiPricesIcon },
  { id: 'crop-clinic', name: 'Crop Clinic', description: 'Upload a disease picture for instant diagnosis', Icon: CameraIcon },
  { id: 'middleman-check', name: 'Middleman Price Check', description: 'Check if trader offers are fair', Icon: ShieldCheckIcon },
  { id: 'more', name: 'More Tools', description: 'Explore more tools and services', Icon: MoreIcon },
];

const toolIconColors: { [key: string]: { bg: string; text: string } } = {
  'promo-video': { bg: 'bg-pink-100', text: 'text-pink-600' },
  'price-advisor': { bg: 'bg-green-100', text: 'text-green-600' },
  'crop-doctor': { bg: 'bg-blue-100', text: 'text-blue-600' },
  'govt-schemes': { bg: 'bg-purple-100', text: 'text-purple-600' },
  'weather': { bg: 'bg-cyan-100', text: 'text-cyan-600' },
  'mandi-prices': { bg: 'bg-amber-100', text: 'text-amber-600' },
  'crop-clinic': { bg: 'bg-emerald-100', text: 'text-emerald-600' },
  'fertilizer-calc': { bg: 'bg-teal-100', text: 'text-teal-600' },
  'middleman-check': { bg: 'bg-blue-100', text: 'text-blue-600' },
  'more': { bg: 'bg-gray-100', text: 'text-gray-600' },
};

// Clean up of remaining TASK_LOOKUP lines
// TASK_LOOKUP moved to DailyTasks.tsx

const ProfileSummaryChip = ({ user, onNavigate }: { user: User, onNavigate: () => void }) => {
  const p = user.aiProfile;
  if (!p) return null;
  return (
    <div onClick={onNavigate} className="mx-4 mt-2 inline-flex flex-wrap items-center gap-2 bg-white/60 backdrop-blur-sm border border-[#4A3728]/10 px-3 py-1.5 rounded-full cursor-pointer hover:bg-white transition-colors">
      <span className="text-xs font-semibold text-[#4A3728]">{p.name}</span>
      <span className="text-[10px] text-gray-400">|</span>
      <span className="text-xs font-semibold text-[#4A3728]">{p.mainCrop}</span>
      <span className="text-[10px] text-gray-400">|</span>
      <span className="text-xs font-semibold text-[#4A3728] truncate max-w-[120px]">{p.district}</span>
    </div>
  );
};

const HomePage: React.FC<{
  user: User | null,
  userRole: UserRole,
  locationInfo: LocationInfo | null,
  tasks: Task[],
  setTasks: React.Dispatch<React.SetStateAction<Task[]>>,
  onToolClick: (id: string) => void,
  language: Language,
  setLanguage: (lang: Language) => void,
  onVoiceAssistantClick: () => void,
  onShareStoryClick: () => void,
  onLoginClick: () => void,
  onRequestLocation: () => Promise<void>,
  onNavigate: (tab: 'home' | 'market' | 'sell' | 'learn' | 'profile' | 'support' | 'connect', categoryId?: string) => void,
  communityPosts: FarmilyConnectPost[]
}> = ({ user, userRole, locationInfo, tasks, setTasks, onToolClick, language, setLanguage, onVoiceAssistantClick, onShareStoryClick, onLoginClick, onRequestLocation, onNavigate, communityPosts }) => {
  const { t } = useTranslation();
  const [showTooltips, setShowTooltips] = useState(false);
  const mandiHighlights = [
    { crop: 'Tomato', price: 42, unit: 'kg', change: 5 },
    { crop: 'Onion', price: 28, unit: 'kg', change: -2 },
    { crop: 'Rice', price: 3200, unit: 'q', change: 1 },
    { crop: 'Cotton', price: 7400, unit: 'q', change: 8 }
  ];

  const getRoleBasedTools = () => {
    switch (userRole) {
      case 'buyer':
        return tools.filter(t => ['mandi-prices', 'profit-audit', 'eco-audit'].includes(t.id));
      case 'expert':
        return tools.filter(t => ['crop-doctor', 'opportunity', 'eco-audit', 'profit-audit'].includes(t.id));
      case 'delivery_partner':
        return tools.filter(t => ['weather', 'mandi-prices'].includes(t.id));
      case 'storage_partner':
        return tools.filter(t => ['weather', 'mandi-prices', 'profit-audit'].includes(t.id));
      case 'farmer':
      default:
        let farmerTools = [...tools];
        if (user?.aiProfile?.primaryChallenge) {
          const ch = user.aiProfile.primaryChallenge;
          let prioritized: string[] = [];
          if (ch === 'Fair Price' || ch === 'chal_1') {
            prioritized = ['price-advisor', 'mandi-prices'];
          } else if (ch === 'Disease/Pest' || ch === 'chal_2') {
            prioritized = ['crop-doctor', 'crop-clinic'];
          } else if (ch === 'Input Costs' || ch === 'chal_3') {
            prioritized = ['fertilizer-calc', 'irrigation-planner'];
          } else if (ch === 'Finding Buyers' || ch === 'chal_4') {
            prioritized = ['mandi-prices', 'middleman-check'];
          }
          if (prioritized.length > 0) {
            farmerTools = farmerTools.sort((a, b) => {
              const aIndex = prioritized.indexOf(a.id);
              const bIndex = prioritized.indexOf(b.id);
              if (aIndex !== -1 && bIndex !== -1) return aIndex - bIndex;
              if (aIndex !== -1) return -1;
              if (bIndex !== -1) return 1;
              return 0;
            });
          }
        }
        return farmerTools;
    }
  };

  const roleTools = getRoleBasedTools();

  return (
    <>
      <header id="demo-step-1" className="bg-gradient-to-r from-green-700 to-green-600 p-4 flex items-center justify-between shadow-md sticky top-0 z-40">
        <div className="flex items-center space-x-3 flex-1">
          {user ? (
            <div className="relative flex-shrink-0 min-w-[40px]">
              <img src={user.profileImage} alt="Profile" className="w-[40px] h-[40px] md:w-12 md:h-12 min-w-[40px] md:min-w-[48px] flex-shrink-0 rounded-full border-2 border-white object-cover" />
            </div>
          ) : (
            <button onClick={onLoginClick} className="bg-white/20 hover:bg-white/30 text-white px-4 py-2 rounded-lg font-bold text-sm transition-colors flex items-center gap-2">
              <ProfileIcon className="w-4 h-4" />
              Login
            </button>
          )}
          {user && (
            <div className="text-white">
              <div className="font-bold">{user.name}</div>
              <div className="text-xs flex items-center">
                <LocationIcon className="w-3 h-3 mr-1" />
                {locationInfo && locationInfo.city !== 'Location Not Found' ? (
                  `${locationInfo.city}, ${locationInfo.state}`
                ) : (
                  <button
                    onClick={async () => {
                      console.log('Enable Location button clicked');
                      try {
                        await onRequestLocation();
                      } catch (error) {
                        console.error('Location request failed:', error);
                      }
                    }}
                    className="bg-white/20 hover:bg-white/30 px-2 py-1 rounded text-xs font-semibold transition-colors"
                  >
                    Enable Location
                  </button>
                )}
              </div>
            </div>
          )}
        </div>

        <div className="flex justify-center flex-1">
          <img src="/logos/Farmily.png" alt={t('header.appName')} className="h-10 object-contain drop-shadow-md" />
        </div>

        <div className="flex items-center space-x-3 flex-1 justify-end">
          <button
            onClick={() => onToolClick('support')}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-full font-bold text-sm shadow-md transition-colors flex items-center justify-center border-2 border-blue-400"
            title="Why Support? Learn about the challenges farmers face and discover vetted fundraisers."
          >
            Support
          </button>
        </div>
      </header>

      <main className="pb-24">
        <InteractiveSearchBar
          onSearchAction={a => {
            if (a.type === 'navigate') {
              onNavigate(a.payload as any);
            } else if (a.type === 'tool') {
              onToolClick(a.payload);
            } else if (a.type === 'market_category' || a.type === 'market_search') {
              onNavigate('market' as any);
            }
          }}
          user={user}
          locationInfo={locationInfo}
          language={language}
          onNavigate={(page) => {
            const tabs = ['home', 'sell', 'market', 'marketplace', 'learn', 'profile', 'farmily-connect', 'connect'];
            if (tabs.includes(page)) {
              let tab = page;
              if (page === 'marketplace') tab = 'market';
              if (page === 'farmily-connect') tab = 'connect';
              onNavigate(tab as any);
            } else {
              onNavigate('home' as any);
              setTimeout(() => onToolClick(page), 100);
            }
          }}
        />

        {/* YourTaskForToday was here, removed per phase 5 */}
        {userRole === 'farmer' && user && <ProfileSummaryChip user={user} onNavigate={() => onNavigate('profile')} />}
        {userRole === 'farmer' && <HeroBanner onToolClick={onToolClick} />}

        {/* Horizontal Navigation Strip injected just beneath the search/hero */}
        {userRole === 'farmer' && (
          <div className="w-full bg-[#fdfbf7] border-y border-[#4A3728]/10 py-3 overflow-x-auto hide-scrollbar">
            <div className="flex px-4 gap-3">
              <button
                onClick={() => onNavigate('connect')}
                className="flex items-center gap-2 px-4 py-2 rounded-full bg-[#4A3728] text-white shadow-sm hover:bg-[#3A2A1E] transition-colors whitespace-nowrap"
              >
                <RootBranchIcon className="w-4 h-4" />
                <span className="font-bold text-xs font-['Plus_Jakarta_Sans']">Farmily Connect</span>
              </button>
              {/* Add other generic chips to make it a strip */}
              <button
                onClick={() => onNavigate('sell')}
                className="flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-gray-200 text-gray-700 shadow-sm hover:bg-gray-50 transition-colors whitespace-nowrap"
              >
                <span>My Harvests</span>
              </button>
              <button
                onClick={() => onToolClick('mandi-prices')}
                className="flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-gray-200 text-gray-700 shadow-sm hover:bg-gray-50 transition-colors whitespace-nowrap"
              >
                <span>Market Prices</span>
              </button>
            </div>
          </div>
        )}

        <div id="demo-step-3" className="p-4">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-xl font-bold text-gray-800 flex items-center">
              <FarmerToolkitIcon className="w-5 h-5 text-green-600 mr-2" />
              {userRole === 'farmer' ? "Farmer's Toolkit" :
                userRole === 'buyer' ? "Buyer Dashboard" :
                  userRole === 'expert' ? "Expert Dashboard" :
                    userRole === 'delivery_partner' ? "Delivery Dashboard" :
                      "Storage Dashboard"}
            </h2>
            <button onClick={() => setShowTooltips(!showTooltips)} className={`transition-colors text-sm ${showTooltips ? 'text-green-600' : 'text-gray-400 hover:text-green-600'}`}>
              <QuestionMarkCircleIcon className="w-5 h-5" />
            </button>
          </div>
          <div className="grid grid-cols-4 gap-3">
            {roleTools.map((tool) => {
              const colors = toolIconColors[tool.id] || { bg: 'bg-gray-100', text: 'text-gray-600' };

              if (showTooltips) {
                return (
                  <div key={tool.id} onClick={() => onToolClick(tool.id)} className="relative flex flex-col items-center justify-center p-3 cursor-pointer bg-[#333333] text-white rounded-xl min-h-[90px] text-center shadow-md overflow-hidden">
                    <tool.Icon className={`absolute m-auto opacity-10 w-12 h-12 ${colors.text.replace('600', '400')}`} />
                    <p className="text-[9px] leading-tight mb-auto font-medium z-10">{tool.description}</p>
                    <span className="text-[10px] font-bold text-gray-400 z-10 pt-2">{tool.name}</span>
                  </div>
                );
              }

              let demoId = '';
              if (tool.id === 'crop-doctor') demoId = 'demo-step-4';
              if (tool.id === 'price-advisor') demoId = 'demo-step-5';
              if (tool.id === 'govt-schemes') demoId = 'demo-step-7';
              if (tool.id === 'crop-clinic') demoId = 'demo-step-8';

              return (
                <div id={demoId || undefined} key={tool.id} onClick={() => onToolClick(tool.id)} className="relative farmer-card flex flex-col items-center p-3 cursor-pointer">
                  <div className={`${colors.bg} p-3 rounded-full mb-2`}>
                    <tool.Icon className={`w-6 h-6 ${colors.text}`} />
                  </div>
                  <span className="text-xs font-semibold text-center text-gray-800">{tool.name}</span>
                </div>
              );
            })}
          </div>
        </div>

        {userRole === 'farmer' && (
          <div className="px-4 mt-2">
            <FarmerHealthDashboard user={user} language={language} onNavigate={onNavigate} onToolClick={onToolClick} />
          </div>
        )}

        {userRole === 'farmer' && (
          <>
            <div className="mt-8">
              <DailyTasks tasks={tasks} setTasks={setTasks} user={user} onToolClick={onToolClick} />
            </div>
            <div className="px-4">
              <MarketSlideshow onDealClick={(categoryId) => onNavigate('market', categoryId)} />
            </div>
            <WeatherWidget onToolClick={onToolClick} locationInfo={locationInfo} onRequestLocation={onRequestLocation} />
            <CropCalendar locationInfo={locationInfo} />
            <div id="demo-step-11" className="px-4">
              <FarmilyConnectPreviewCard posts={communityPosts} onOpenConnect={() => onNavigate('connect')} />
            </div>
            <MandiHighlightsWidget />
            <BuyersNearbyWidget />
          </>
        )}
        <MarketNews />
        {userRole === 'farmer' && (
          <FarmerExpertRequests user={user} onOpenChat={() => onToolClick('expert-chat')} />
        )}
      </main>
    </>
  )
};

const reverseGeocode = async (lat: number, lon: number) => {
  try {
    const res = await fetch(`https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lon}&localityLanguage=en`);
    const data = await res.json();
    return {
      city: data.city || data.locality || 'Unknown City',
      state: data.principalSubdivision || data.adminName1 || 'Unknown State'
    };
  } catch (error) {
    console.error("Reverse geocoding failed:", error);
    return { city: 'Unknown City', state: 'Unknown State' };
  }
};

// Fallback IP-based geolocation
const getLocationFromIP = async () => {
  try {
    console.log('Trying IP-based geolocation...');
    const res = await fetch('https://ipapi.co/json/');
    const data = await res.json();
    console.log('IP geolocation result:', data);
    return {
      lat: data.latitude,
      lon: data.longitude,
      city: data.city || 'Unknown City',
      state: data.region || 'Unknown State'
    };
  } catch (error) {
    console.error('IP geolocation failed:', error);
    return null;
  }
};

const App: React.FC = () => {
  const { t, language, setLanguage } = useTranslation();
  const [user, setUser] = useState<User | null>(() => {
    const savedUser = localStorage.getItem('farmily_user');
    return savedUser ? JSON.parse(savedUser) : null;
  });
  const [activeModal, setActiveModal] = useState<string | null>(null);
  const [locationInfo, setLocationInfo] = useState<LocationInfo | null>(null);
  const [activeTab, setActiveTab] = useState<'landing' | 'home' | 'market' | 'sell' | 'learn' | 'profile' | 'auth' | 'support' | 'connect'>(() => {
    const savedUser = localStorage.getItem('farmily_user');
    return savedUser ? 'home' : 'landing';
  });
  const [initialFilter, setInitialFilter] = useState<{ type: 'category' | 'search', value: string } | null>(null); // Mock Data States
  const [isAppLoading, setIsAppLoading] = useState(false);
  const [diagnosisResult, setDiagnosisResult] = useState<CropDiagnosisResult | null>(null);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<MarketProduct[]>([]);
  const [savedArticles, setSavedArticles] = useState<SavedArticle[]>([]);
  const [userRole, setUserRole] = useState<UserRole>('farmer');
  const [tasks, setTasks] = useState<Task[]>([]);
  const [showDemo, setShowDemo] = useState(false);
  const [hasAIProfile, setHasAIProfile] = useState<boolean>(false);
  const [communityPosts, setCommunityPosts] = useState<FarmilyConnectPost[]>([]);
  const [communityTrendingTags, setCommunityTrendingTags] = useState<TrendItem[]>([]);
  const [communitySchemes, setCommunitySchemes] = useState<ConnectGovernmentScheme[]>([]);

  useEffect(() => {
    if (!user && !showDemo && (activeTab === 'profile' || activeTab === 'sell' || activeTab === 'home')) {
      setActiveTab('landing');
    }
  }, [user, activeTab, showDemo]);

  useEffect(() => {
    if (userRole === 'farmer') {
      const today = new Date();
      const month = today.getMonth();
      const year = today.getFullYear();
      const dateStr = today.toDateString();
      const key = `farmily_active_dates_${month}_${year}`;
      const existing = JSON.parse(localStorage.getItem(key) || '[]');
      if (!existing.includes(dateStr)) {
        existing.push(dateStr);
        localStorage.setItem(key, JSON.stringify(existing));
      }
    }
  }, [userRole]);

  useEffect(() => {
    const onboarded = localStorage.getItem('farmily_onboarded');
    if (!onboarded) {
      setActiveModal('onboarding');
    }

    const handleDemoStart = () => {
      console.log('App: caught demo intent, starting demo mode');
      setActiveTab('home');
      setActiveModal(null);
      setShowDemo(true);
    };

    const handleLanguageSettingsIntent = () => {
      setActiveTab('profile');
      setTimeout(() => {
        window.dispatchEvent(new CustomEvent('farmily-open-settings-language'));
      }, 100);
    };

    window.addEventListener('farmily-demo-start-intent', handleDemoStart);
    window.addEventListener('farmily-navigate-language-settings', handleLanguageSettingsIntent);

    return () => {
      window.removeEventListener('farmily-demo-start-intent', handleDemoStart);
      window.removeEventListener('farmily-navigate-language-settings', handleLanguageSettingsIntent);
    };
  }, []);

  useEffect(() => {
    const lang = getStoredLanguage();
    if (lang) {
      setTimeout(() => applyLanguage(lang), 600);
    }
  }, []);

  useEffect(() => {
    if (user?.role) {
      setUserRole(user.role);
    }

    // Auto-trigger demo if returning user completed setup but missed demo
    if (user?.role === 'farmer' && user) {
      if (localStorage.getItem('farmily-setup-complete') === 'true' && localStorage.getItem('farmily-demo-seen') !== 'true') {
        setShowDemo(true);
      }
    }
  }, [user?.id, user?.role]);

  useEffect(() => {
    if (user?.role === 'farmer') {
      const hasProf = syncAIProfileForUser(user);
      setHasAIProfile(hasProf);
      if (hasProf && !user.aiProfile) {
        const profile = readAIProfile(user);
        if (profile) {
          setUser(prev => prev ? { ...prev, aiProfile: profile } : prev);
          if (profile.experienceLevel) {
            applyTutorialPreferences(profile.experienceLevel);
          }
        }
      }
      return;
    }

    setHasAIProfile(false);
  }, [user?.id, user?.role]); // Avoid deep dependency loop on user object by checking id/role

  useEffect(() => {
    const token = localStorage.getItem('farmily_token');
    if (!token) {
      if (localStorage.getItem('farmily_user')) {
        clearAuth();
        setUser(null);
      }
      return;
    }

    fetchCurrentUser()
      .then(({ user }) => {
        setUser(user);
        localStorage.setItem('farmily_user', JSON.stringify(user));
      })
      .catch((error) => {
        console.error('Failed to restore backend session.', error);
        clearAuth();
      });
  }, []);

  useEffect(() => {
    fetchCommunityFeed()
      .then((feed) => {
        setCommunityPosts(feed.posts);
        setCommunityTrendingTags(feed.trendingTags);
        setCommunitySchemes(feed.schemes);
      })
      .catch((error) => {
        console.error('Failed to load community feed.', error);
      });
  }, [user?.id]);

  const handleGrantLocation = async () => {
    console.log('handleGrantLocation called');

    // First try IP-based geolocation as it's more reliable
    console.log('Trying IP-based geolocation first...');
    const ipLocation = await getLocationFromIP();
    if (ipLocation) {
      console.log('IP-based location successful:', ipLocation);
      setLocationInfo(ipLocation);
      setUser(prev => {
        if (!prev) return prev;
        const updated = { ...prev, location: { city: ipLocation.city, state: ipLocation.state } };
        localStorage.setItem('farmily_user', JSON.stringify(updated));
        return updated;
      });
      updateProfile({ location: { city: ipLocation.city, state: ipLocation.state } }).catch(() => { });
      return;
    }

    console.log('IP-based location failed, trying GPS...');
    return new Promise<void>((resolve, reject) => {
      if (!navigator.geolocation) {
        console.log('Geolocation not supported');
        alert('Geolocation is not supported by your browser');
        setLocationInfo({
          city: 'Location Not Found',
          state: 'Unknown'
        });
        reject(new Error('Geolocation not supported'));
        return;
      }

      // Check if we're on HTTPS (required for geolocation in modern browsers)
      if (location.protocol !== 'https:' && location.hostname !== 'localhost' && !location.hostname.startsWith('192.')) {
        console.log('Not on HTTPS, geolocation may not work');
        alert('Location services require HTTPS. Please access the app via HTTPS or localhost.');
        setLocationInfo({
          city: 'Location Not Found',
          state: 'Unknown'
        });
        reject(new Error('HTTPS required'));
        return;
      }

      // Check if we have permission API available
      if (navigator.permissions) {
        navigator.permissions.query({ name: 'geolocation' }).then((result) => {
          console.log('Geolocation permission status:', result.state);
          if (result.state === 'denied') {
            console.log('Permission denied');
            alert('Location permission was previously denied. Please enable location access in your browser settings and refresh the page.');
            setLocationInfo({
              city: 'Location Not Found',
              state: 'Unknown'
            });
            reject(new Error('Permission denied'));
            return;
          }
          // If permission is granted or prompt, proceed with geolocation
          requestGeolocation(resolve, reject);
        }).catch(() => {
          // Permission API not supported, proceed with geolocation
          console.log('Permission API not supported, proceeding with geolocation');
          requestGeolocation(resolve, reject);
        });
      } else {
        // Permission API not available, proceed with geolocation
        console.log('Permission API not available, proceeding with geolocation');
        requestGeolocation(resolve, reject);
      }
    });
  };

  const requestGeolocation = (resolve: () => void, reject: (error: any) => void) => {
    console.log('Requesting geolocation...');
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        console.log('Geolocation success:', position);
        const { latitude, longitude } = position.coords;
        console.log('Coordinates:', latitude, longitude);
        const { city, state } = await reverseGeocode(latitude, longitude);
        console.log('Reverse geocoded:', city, state);
        setLocationInfo({
          lat: latitude,
          lon: longitude,
          city,
          state
        });
        setUser(prev => {
          if (!prev) return prev;
          const updated = { ...prev, location: { city, state } };
          localStorage.setItem('farmily_user', JSON.stringify(updated));
          return updated;
        });
        updateProfile({ location: { city, state } }).catch(() => { });
        resolve();
      },
      (error) => {
        console.error('Geolocation error:', error);
        let errorMessage = 'Location access denied or failed.';
        if (error.code === 1) {
          errorMessage = 'Location permission denied. Please enable location access in your browser settings.';
        } else if (error.code === 2) {
          errorMessage = 'Location unavailable. Please check your GPS settings.';
        } else if (error.code === 3) {
          errorMessage = 'Location request timed out. Please try again.';
        }
        alert(errorMessage);
        setLocationInfo({
          city: 'Location Not Found',
          state: 'Unknown'
        });
        reject(error);
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 300000 // 5 minutes
      }
    );
  };

  const handleToolClick = (id: string) => {
    // Analytics tracking for Farmer Health Dashboard
    if (userRole === 'farmer') {
      const key = 'farmily_tools_used_history';
      const existing = JSON.parse(localStorage.getItem(key) || '[]');
      if (!existing.includes(id)) {
        existing.push(id);
        localStorage.setItem(key, JSON.stringify(existing));
      }
    }

    if (id === 'support') {
      setActiveTab('support');
    } else {
      setActiveModal(id);
    }
  };

  const handleLoginSuccess = (userData: User, role: UserRole) => {
    setUser(userData);
    setUserRole(role);
    localStorage.setItem('farmily_user', JSON.stringify(userData));
    setActiveTab('home');
  };

  const handleLogout = () => {
    setUser(null);
    setHasAIProfile(false);
    clearCurrentAIProfileAlias();
    clearAuth();
    setActiveTab('landing');
  };

  const handleAddToCart = (product: MarketProduct, quantity: number) => {
    setCart(prev => {
      const existing = prev.find(item => item.product.id === product.id);
      if (existing) {
        return prev.map(item => item.product.id === product.id ? { ...item, quantity: item.quantity + quantity } : item);
      }
      return [...prev, { product, quantity }];
    });
  };

  const handleToggleWishlist = (product: MarketProduct) => {
    setWishlist(prev => {
      const isWishlisted = prev.some(item => item.id === product.id);
      if (isWishlisted) {
        return prev.filter(item => item.id !== product.id);
      }
      return [...prev, product];
    });
  };

  const handleToggleSaveArticle = (article: SavedArticle) => {
    setSavedArticles(prev => {
      const isSaved = prev.some(item => item.id === article.id);
      if (isSaved) {
        return prev.filter(item => item.id !== article.id);
      }
      return [...prev, article];
    });
  };

  const handleCommunityPostCreate = async (postData: { category: string; content: string; mediaAssets?: { type: 'image' | 'video'; url: string; thumbnail?: string }[] }) => {
    if (!localStorage.getItem('farmily_token')) {
      setActiveTab('landing');
      throw new Error('Please log in with a real account before posting on Farmily Connect.');
    }
    const { post } = await createCommunityPost(postData);
    setCommunityPosts(prev => [post, ...prev]);
    const feed = await fetchCommunityFeed();
    setCommunityTrendingTags(feed.trendingTags);
    setCommunitySchemes(feed.schemes);
  };

  const handleCommunityLikeToggle = async (postId: string) => {
    if (!localStorage.getItem('farmily_token')) {
      throw new Error('Please log in with a real account before liking posts.');
    }
    const { post } = await toggleCommunityPostLike(postId);
    setCommunityPosts(prev => prev.map(existing => existing.id === postId ? post : existing));
  };

  const hideBottomNav = activeTab === 'landing' || activeTab === 'auth' || activeTab === 'connect' || (activeTab === 'profile' && !user) || userRole === 'expert' || userRole === 'delivery_partner';

  return (
    <div className="bg-gray-50 font-['Poppins'] min-h-screen">
      {activeTab === 'landing' && <LandingPage 
        onNavigate={(tab) => setActiveTab(tab as any)}
        onLoginClick={(role) => {
          if (role) window.history.pushState({}, '', `?role=${role}`);
          else window.history.pushState({}, '', window.location.pathname);
          setActiveTab('auth');
        }} 
      />}
      {activeTab === 'home' && userRole === 'delivery_partner' && user && <DeliveryDashboard user={user} onLogout={handleLogout} />}
      {activeTab === 'home' && userRole === 'expert' && user && <ExpertDashboard user={user} onLogout={handleLogout} />}
      {activeTab === 'home' && userRole === 'storage_partner' && user && <StorageDashboard user={user} />}
      {activeTab === 'home' && userRole === 'buyer' && user && <BuyerDashboard user={user} onNavigate={setActiveTab} onOpenCart={() => setActiveModal('cart')} cartCount={cart.reduce((sum, item) => sum + item.quantity, 0)} locationInfo={locationInfo} onVoiceClick={() => setActiveModal('voice-assistant')} onSupportClick={() => setActiveTab('support')} wishlistCount={wishlist.length} onClickWishlist={() => setActiveTab('profile')} />}
      {activeTab === 'home' && userRole === 'farmer' && (
        <>
          <HomePage user={user} userRole={userRole} locationInfo={locationInfo} tasks={tasks} setTasks={setTasks} onToolClick={handleToolClick} language={language} setLanguage={setLanguage} onVoiceAssistantClick={() => setActiveModal('voice-assistant')} onShareStoryClick={() => setActiveModal('share-story')} onLoginClick={() => setActiveTab('auth')} onRequestLocation={handleGrantLocation} communityPosts={communityPosts} onNavigate={(page, categoryId) => {
            if (page === 'market' && categoryId && categoryId !== 'All') {
              setInitialFilter({ type: 'category', value: categoryId });
            }
            setActiveTab(page as any);
          }} />
          <SOSButton user={user} locationInfo={locationInfo} onToolClick={handleToolClick} />
          {!user && localStorage.getItem('farmily-demo-seen') !== 'true' && (
            <button
              onClick={() => setShowDemo(true)}
              className="fixed bottom-24 right-4 z-40 bg-green-600 hover:bg-green-700 text-white px-5 py-3 rounded-full font-bold shadow-xl flex items-center gap-2"
            >
              <div className="relative flex h-3 w-3 mr-1">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-white"></span>
              </div>
              Try Demo
            </button>
          )}
        </>
      )}
      {activeTab === 'market' && <FarmersMarket onBack={() => setActiveTab('home')} cart={cart} onAddToCart={handleAddToCart} onOpenCart={() => setActiveModal('cart')} wishlist={wishlist} onToggleWishlist={handleToggleWishlist} productToShow={null} onProductModalClose={() => { }} initialFilter={initialFilter} onInitialFilterConsumed={() => setInitialFilter(null)} locationInfo={locationInfo} onRequestLocation={handleGrantLocation} />}
      {activeTab === 'learn' && <LearningCenter onBack={() => setActiveTab('home')} onToolClick={handleToolClick} savedArticles={savedArticles} onToggleSave={handleToggleSaveArticle} onNavigateToSupport={() => setActiveTab('support')} />}
      {activeTab === 'support' && <SupportPage onBack={() => setActiveTab('home')} />}
      {activeTab === 'profile' && user ? (
        <ProfilePage user={user} setUser={setUser} userRole={userRole} onSwitchRole={setUserRole} onLogout={handleLogout} wishlist={wishlist} onToggleWishlist={handleToggleWishlist} onViewProduct={(p) => setActiveTab('market')} onAddToCart={handleAddToCart} />
      ) : null}
      {activeTab === 'connect' && (
        <FarmilyConnectPage
          posts={communityPosts}
          trendingTags={communityTrendingTags}
          schemes={communitySchemes}
          user={user}
          onCreatePost={handleCommunityPostCreate}
          onToggleLike={handleCommunityLikeToggle}
          onBack={() => {
            if (user) setActiveTab('home');
            else setActiveTab('landing');
          }}
          onNavigate={(tab) => setActiveTab(tab as any)}
        />
      )}
      {activeTab === 'sell' && user ? (
        <SellPage locationInfo={locationInfo} user={user} onNavigate={(tab) => setActiveTab(tab as any)} />
      ) : null}
      {activeTab === 'auth' && <AuthPage onLoginSuccess={handleLoginSuccess} onBack={() => {
        window.history.pushState({}, '', window.location.pathname);
        setActiveTab('landing');
      }} />}

      {!hideBottomNav && (
        <nav className={`fixed bottom-0 left-0 right-0 border-t flex justify-around p-2 z-50 transition-colors ${userRole === 'buyer' ? 'bg-[#fcfbf8] border-amber-100 shadow-[0_-4px_20px_rgba(245,158,11,0.06)] font-["Plus_Jakarta_Sans"]' : 'bg-white border-gray-200 shadow-[0_-2px_10px_rgba(0,0,0,0.05)] font-["Poppins"]'}`}>
          <button onClick={() => setActiveTab('home')} className={`flex flex-col items-center w-16 transition-colors ${activeTab === 'home' ? (userRole === 'buyer' ? 'text-[#ea580c]' : 'text-green-600') : (userRole === 'buyer' ? 'text-stone-400 hover:text-orange-400' : 'text-gray-400')}`}>
            <HomeIcon className="w-6 h-6" /><span className="text-[10px] mt-1 font-bold">Home</span>
          </button>
          {['farmer', 'buyer'].includes(userRole) && (
            <button onClick={() => setActiveTab('market')} className={`flex flex-col items-center w-16 transition-colors ${activeTab === 'market' ? (userRole === 'buyer' ? 'text-[#ea580c]' : 'text-green-600') : (userRole === 'buyer' ? 'text-stone-400 hover:text-orange-400' : 'text-gray-400')}`}>
              <MarketIcon className="w-6 h-6" /><span className="text-[10px] mt-1 font-bold">Market</span>
            </button>
          )}
          {userRole === 'farmer' && (
            <button id="demo-step-10" onClick={() => setActiveTab('sell')} className={`flex flex-col items-center w-16 transition-colors ${activeTab === 'sell' ? 'text-green-600' : 'text-gray-400'}`}>
              <SellIcon className="w-6 h-6" /><span className="text-[10px] mt-1 font-bold">Sell</span>
            </button>
          )}
          {userRole === 'buyer' && (
            <button onClick={() => setActiveTab('connect')} className="flex flex-col items-center w-16 transition-colors text-[#4A3728]/60 hover:text-[#4A3728]">
              <RootBranchIcon className="w-6 h-6 flex-shrink-0 opacity-70" />
              <span className="text-[10px] mt-1 font-bold">Connect</span>
            </button>
          )}
          <button onClick={() => setActiveTab('learn')} className={`flex flex-col items-center w-16 transition-colors ${activeTab === 'learn' ? (userRole === 'buyer' ? 'text-[#ea580c]' : 'text-green-600') : (userRole === 'buyer' ? 'text-stone-400 hover:text-orange-400' : 'text-gray-400')}`}>
            <LearnIcon className="w-6 h-6" /><span className="text-[10px] mt-1 font-bold">Learn</span>
          </button>
          <button onClick={() => setActiveTab('profile')} className={`flex flex-col items-center w-16 transition-colors ${activeTab === 'profile' ? (userRole === 'buyer' ? 'text-[#ea580c]' : 'text-green-600') : (userRole === 'buyer' ? 'text-stone-400 hover:text-orange-400' : 'text-gray-400')}`}>
            <ProfileIcon className="w-6 h-6" /><span className="text-[10px] mt-1 font-bold">Profile</span>
          </button>
        </nav>
      )}

      {activeModal === 'cart' && <CartModal cart={cart} onClose={() => setActiveModal(null)} onUpdateQuantity={(id, q) => setCart(prev => prev.map(item => item.product.id === id ? { ...item, quantity: q } : item).filter(item => item.quantity > 0))} onRemove={(id) => setCart(prev => prev.filter(item => item.product.id !== id))} />}
      {activeModal === 'promo-video' && <PromoVideoGeneratorModal onClose={() => setActiveModal(null)} />}
      {activeModal === 'voice-assistant' && <VoiceAssistantModal onClose={() => setActiveModal(null)} onNavigate={(tab) => { setActiveTab(tab as any); setActiveModal(null); }} />}
      {activeModal === 'share-story' && <ShareStoryModal onClose={() => setActiveModal(null)} allCrops={{ Vegetables: ['Tomato', 'Onion'], Grains: ['Wheat', 'Paddy'] }} />}
      {activeModal === 'price-advisor' && <AIPriceAdvisorModal onClose={() => setActiveModal(null)} city={locationInfo?.city && locationInfo.city !== 'Location Not Found' ? locationInfo.city : 'Pune'} user={user} />}
      {activeModal === 'crop-doctor' && <CropDoctorChatModal onClose={() => setActiveModal(null)} />}
      {activeModal === 'crop-clinic' && <CropClinicModal onClose={() => setActiveModal(null)} />}
      {activeModal === 'profit-audit' && <ProfitArbitrageModal onClose={() => setActiveModal(null)} city={locationInfo?.city && locationInfo.city !== 'Location Not Found' ? locationInfo.city : 'Unknown City'} />}
      {activeModal === 'opportunity' && <OpportunityMatrixModal onClose={() => setActiveModal(null)} city={locationInfo?.city && locationInfo.city !== 'Location Not Found' ? locationInfo.city : 'Unknown City'} />}
      {activeModal === 'eco-audit' && <SustainabilityAuditModal onClose={() => setActiveModal(null)} />}
      {activeModal === 'govt-schemes' && <GovtSchemesModal onClose={() => setActiveModal(null)} />}
      {activeModal === 'mandi-prices' && <MandiPricesModal onClose={() => setActiveModal(null)} onNavigate={(tab) => { setActiveTab(tab as any); setActiveModal(null); }} onOpenTool={(tool) => { setActiveModal(tool as any); }} locationInfo={locationInfo} user={user} />}
      {activeModal === 'seed-rate-calculator' && <SeedRateCalculatorModal onClose={() => setActiveModal(null)} userCrops={['Tomato', 'Paddy']} user={user} />}
      {activeModal === 'middleman-check' && <MiddlemanPriceCheckModal onClose={() => setActiveModal(null)} locationInfo={locationInfo} />}
      {activeModal === 'weather' && <SmartWeatherModal onClose={() => setActiveModal(null)} locationInfo={locationInfo} onToolClick={handleToolClick} onLocationUpdate={setLocationInfo} user={user} />}
      {activeModal === 'more' && <MoreToolsModal onClose={() => setActiveModal(null)} onSelectTool={handleToolClick} />}
      {activeModal === 'loan-calculator' && <LoanCalculatorModal onClose={() => setActiveModal(null)} />}
      {activeModal === 'irrigation-planner' && <IrrigationPlannerModal onClose={() => setActiveModal(null)} userCrops={['Tomato', 'Wheat', 'Paddy']} user={user} />}
      {activeModal === 'harvest-planner' && <HarvestPlannerModal onClose={() => setActiveModal(null)} userCrops={['Tomato', 'Wheat', 'Paddy']} locationInfo={locationInfo} user={user} />}
      {activeModal === 'soil-health-tracker' && <SoilHealthTrackerModal onClose={() => setActiveModal(null)} userLocation={locationInfo?.city || 'Unknown'} userCrops={['Tomato', 'Wheat', 'Paddy']} />}
      {activeModal === 'crop-rotation-planner' && <CropRotationPlannerModal onClose={() => setActiveModal(null)} userCrops={['Tomato', 'Wheat', 'Paddy']} user={user} />}
      {activeModal === 'fertilizer-calc' && <FertilizerCalculatorModal onClose={() => setActiveModal(null)} user={user} />}
      {activeModal === 'emergency' && <EmergencyModal onClose={() => setActiveModal(null)} onOpenExpertChat={() => setActiveModal('expert-chat')} />}
      {activeModal === 'task-reminder' && <TaskReminderModal onClose={() => setActiveModal(null)} tasks={tasks} setTasks={setTasks} userCrops={['Tomato', 'Wheat', 'Paddy']} />}
      {activeModal === 'onboarding' && <OnboardingModal onComplete={(role) => { setUserRole(role); localStorage.setItem('farmily_onboarded', 'true'); setActiveModal(null); }} onGrantLocation={handleGrantLocation} />}
      {activeModal === 'expert-chat' && <ExpertChatModal onClose={() => setActiveModal(null)} user={user} />}

      {userRole === 'buyer' && cart.length > 0 && activeTab !== 'auth' && activeTab !== 'profile' && activeModal !== 'cart' && (
        <FloatingBuyerCart
          items={cart.map(c => ({
            id: String(c.product.id),
            image: c.product.images?.[0] || 'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&w=100&q=80',
            price: c.product.price,
            quantity: c.quantity
          }))}
          onViewCart={() => setActiveModal('cart')}
        />
      )}

      {/* Floating global chatbot button */}
      {user && activeTab !== 'auth' && userRole === 'farmer' && hasAIProfile && (
        <FarmilyAICompanion user={user} pageContext={activeModal || activeTab} onToolClick={handleToolClick} />
      )}

      {user && userRole === 'farmer' && localStorage.getItem('farmily-setup-complete') !== 'true' && (
        <FarmerAISetup user={user} onComplete={(profile) => {
          setHasAIProfile(true);
          setUser(prev => prev ? { ...prev, aiProfile: profile } : prev);
          localStorage.setItem('farmily_user', JSON.stringify({ ...user, aiProfile: profile }));
          if (profile.experienceLevel) {
            applyTutorialPreferences(profile.experienceLevel);
          }
          localStorage.setItem('farmily-setup-complete', 'true');
          setShowDemo(true);
        }} />
      )}

      {showDemo && (
        <FarmilyDemoMode
          onComplete={() => {
            setShowDemo(false);
          }}
        />
      )}
    </div>
  );
};

export default App;
