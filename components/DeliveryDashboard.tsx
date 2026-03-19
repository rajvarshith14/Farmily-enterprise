import React, { useState, useEffect } from 'react';
import { User, DeliveryRequest, PartnerEarnings, PartnerPerformance, DeliveryPartnerProfile } from '../types';
import { 
  ShieldCheckIcon, LocationIcon, CloseIcon, CheckCircleIcon,
  PhoneIcon, UpArrowIcon, CameraIcon, ExclamationTriangleIcon,
  ClockIcon, BanknotesIcon, ChartBarIcon, DocumentTextIcon,
  MapPinIcon, TruckIcon
} from './Icons';
import { mockDeliveryOrders, mockEarnings, mockPerformance, mockDeliveryPartner } from '../data/deliveryMockData';

// Subcomponents to keep it clean
import { ActiveOrdersBoard } from './delivery/ActiveOrdersBoard';
import { OrderAcceptanceModal } from './delivery/OrderAcceptanceModal';
import { VerificationModal } from './delivery/VerificationModal';
import { IncidentReportModal } from './delivery/IncidentReportModal';
import { EarningsDashboard } from './delivery/EarningsDashboard';
import { PerformanceDashboard } from './delivery/PerformanceDashboard';
import { ShiftPlanningView } from './delivery/ShiftPlanningView';

type TabView = 'orders' | 'earnings' | 'performance';

export const DeliveryDashboard: React.FC<{ user: User, onLogout?: () => void }> = ({ user, onLogout }) => {
  // We upcast the user to our enhanced profile temporarily if it lacks properties
  const profile = (user.role === 'delivery_partner' && (user as DeliveryPartnerProfile).vehicleType) 
    ? (user as DeliveryPartnerProfile) 
    : mockDeliveryPartner; // Fallback to full mock if logging in generically

  const [isOnline, setIsOnline] = useState(false);
  const [activeTab, setActiveTab] = useState<TabView>('orders');
  
  // Data States
  const [activeOrders, setActiveOrders] = useState<DeliveryRequest[]>(mockDeliveryOrders);
  
  // Modal States
  const [newOrderAlert, setNewOrderAlert] = useState<DeliveryRequest | null>(null);
  const [activeVerification, setActiveVerification] = useState<{orderId: string, type: 'pickup'|'delivery'} | null>(null);
  const [incidentReportData, setIncidentReportData] = useState<{orderId: string, partnerId: string} | null>(null);
  
  // Live Clock for accurate window tracking
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 60000); // Update every minute
    return () => clearInterval(timer);
  }, []);

  // Simulator: If online, occasionally drop a new order in (10s after testing online for demo)
  useEffect(() => {
    let timeout: NodeJS.Timeout;
    if (isOnline && activeOrders.length < 5) {
      timeout = setTimeout(() => {
        // Just trigger the alert for the 2nd mock order if it's not active
        const demoNewOrder: DeliveryRequest = {
            ...mockDeliveryOrders[1], 
            id: `ORD-NEW-${Date.now()}`,
            orderId: `ORD-${Date.now()}`,
            status: 'pending',
            timestamp: new Date().toISOString()
        };
        setNewOrderAlert(demoNewOrder);
      }, 15000); // 15 seconds after going online to show off prompt
    }
    return () => clearTimeout(timeout);
  }, [isOnline]);


  const handleToggleOnline = () => {
    setIsOnline(prev => !prev);
    if (!isOnline) {
      setActiveTab('orders'); // Force back to orders when starting shift
    }
  };

  const handleAcceptOrder = (order: DeliveryRequest) => {
    const updated = { ...order, status: 'accepted' as const, deliveryPartnerId: profile.id };
    setActiveOrders(prev => [updated, ...prev]);
    setNewOrderAlert(null);
  };

  const handleDeclineOrder = (reason: string) => {
    console.log(`Order declined: ${reason}`);
    setNewOrderAlert(null);
  };

  // Status progression
  const updateOrderStatus = (id: string, newStatus: DeliveryRequest['status']) => {
    setActiveOrders(prev => prev.map(o => o.id === id ? { ...o, status: newStatus } : o));
    setActiveVerification(null);
  };


  return (
    <div className="bg-[#fcfdfa] min-h-screen pb-24 font-['Plus_Jakarta_Sans'] text-gray-800 flex flex-col">
      
      {/* 1. Charcoal Delivery Navbar */}
      <header className="bg-gradient-to-r from-gray-900 to-slate-800 text-white px-4 py-3 flex items-center justify-between shadow-md sticky top-0 z-30">
        <div className="flex items-center gap-3">
            <div className="relative">
                <img src={profile.profileImage} alt={profile.name} className="w-12 h-12 rounded-full border-2 border-amber-500 object-cover bg-gray-600" />
                <div className={`absolute bottom-0 right-0 w-3.5 h-3.5 rounded-full border-2 border-gray-900 ${isOnline ? 'bg-green-500' : 'bg-gray-400'}`}></div>
            </div>
            <div>
                <h1 className="font-bold text-sm leading-tight font-['Playfair_Display']">{profile.name}</h1>
                <div className="bg-white/10 text-amber-400 text-[10px] font-bold px-2 py-0.5 mt-1 rounded-full border border-white/5 inline-block uppercase tracking-wider">
                    {profile.vehicleType.replace('_', ' ')}
                </div>
            </div>
        </div>

        <div className="flex items-center gap-4">
            <button className="relative p-2">
                <ShieldCheckIcon className="w-6 h-6 text-gray-300 hover:text-white transition-colors" />
                <span className="absolute top-1 right-1 w-2 h-2 bg-amber-500 rounded-full animate-pulse"></span>
            </button>
            <div className="h-6 w-px bg-white/10"></div>
            
            <button onClick={onLogout} className="p-2 text-gray-300 hover:text-white transition-colors flex items-center gap-1" title="Logout">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15M12 9l-3 3m0 0l3 3m-3-3h12.75" />
                </svg>
            </button>
            
            <div className="h-6 w-px bg-white/10"></div>
            
            {/* Online / Offline Toggle */}
            <label className="flex items-center cursor-pointer">
              <div className="relative">
                <input type="checkbox" className="sr-only" checked={isOnline} onChange={handleToggleOnline} />
                <div className={`block w-14 h-8 rounded-full transition-colors font-bold text-[10px] flex items-center justify-between px-2 text-white ${isOnline ? 'bg-amber-500' : 'bg-gray-600'}`}>
                </div>
                <div className={`dot absolute left-1 top-1 bg-white w-6 h-6 rounded-full transition-transform duration-300 flex items-center justify-center ${isOnline ? 'transform translate-x-6' : ''}`}>
                    <TruckIcon className={`w-3.5 h-3.5 ${isOnline ? 'text-amber-500' : 'text-gray-400'}`} />
                </div>
              </div>
            </label>
        </div>
      </header>

      {/* 2. Main Content Area */}
      <main className="flex-1 overflow-x-hidden relative">
          
          {/* Offline Guard -> Shift Planning */}
          {!isOnline ? (
              <ShiftPlanningView profile={profile} onGoOnline={() => setIsOnline(true)} />
          ) : (
              <div className="fade-in">
                  
                  {/* Delivery Specific Local Tabs */}
                  <div className="bg-white px-4 pt-4 border-b border-gray-100 flex gap-6 overflow-x-auto no-scrollbar font-bold text-sm">
                      <button onClick={() => setActiveTab('orders')} className={`pb-3 whitespace-nowrap border-b-2 transition-colors ${activeTab === 'orders' ? 'border-amber-500 text-gray-900' : 'border-transparent text-gray-400'}`}>
                          Active Dashboard
                      </button>
                      <button onClick={() => setActiveTab('earnings')} className={`pb-3 whitespace-nowrap border-b-2 transition-colors ${activeTab === 'earnings' ? 'border-amber-500 text-gray-900' : 'border-transparent text-gray-400'}`}>
                          Earnings & Payouts
                      </button>
                      <button onClick={() => setActiveTab('performance')} className={`pb-3 whitespace-nowrap border-b-2 transition-colors ${activeTab === 'performance' ? 'border-amber-500 text-gray-900' : 'border-transparent text-gray-400'}`}>
                          Performance Review
                      </button>
                  </div>

                  {/* Tab Rendering */}
                  <div className="p-4">
                      {activeTab === 'orders' && (
                          <ActiveOrdersBoard 
                            orders={activeOrders} 
                            currentTime={currentTime}
                            onTriggerVerification={(orderId, type) => setActiveVerification({orderId, type})}
                            onReportIncident={(orderId) => setIncidentReportData({orderId, partnerId: profile.id!})}
                          />
                      )}
                      
                      {activeTab === 'earnings' && (
                          <EarningsDashboard earnings={mockEarnings} />
                      )}

                      {activeTab === 'performance' && (
                          <PerformanceDashboard performance={mockPerformance} />
                      )}
                  </div>

              </div>
          )}

      </main>

      {/* 3. Global Overlays & Modals */}
      
      {/* 60s Acceptance Order Popup Overlay */}
      {newOrderAlert && (
          <OrderAcceptanceModal 
            order={newOrderAlert} 
            onAccept={() => handleAcceptOrder(newOrderAlert)} 
            onDecline={handleDeclineOrder} 
          />
      )}

      {/* Verification Wizard (Pictures + Weights + OTP) */}
      {activeVerification && (
          <VerificationModal 
            type={activeVerification.type}
            order={activeOrders.find(o => o.id === activeVerification.orderId)!}
            onComplete={() => updateOrderStatus(activeVerification.orderId, activeVerification.type === 'pickup' ? 'in_transit' : 'delivered')}
            onCancel={() => setActiveVerification(null)}
          />
      )}

      {/* Incident Reporting Tool */}
      {incidentReportData && (
          <IncidentReportModal 
            orderId={incidentReportData.orderId}
            partnerId={incidentReportData.partnerId}
            onClose={() => setIncidentReportData(null)}
            onSubmit={(payload) => {
                console.log('Incident Logged:', payload);
                alert('Incident logged heavily onto the blockchain (mocked). Operations notified.');
                setIncidentReportData(null);
            }}
          />
      )}

    </div>
  );
};
