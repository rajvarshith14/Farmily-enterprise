import React, { useState } from 'react';
import {
    LocationIcon, TractorIcon, CartIcon, AIPriceAdvisorIcon, CropDoctorIcon, SellIcon, MarketIcon, ShieldCheckIcon, UsersIcon, ProfileIcon
} from './Icons';
import { UserRole } from '../types';

interface OnboardingModalProps {
    onComplete: (role: UserRole) => void;
    onGrantLocation: () => Promise<void>;
}

const StepIndicator: React.FC<{ count: number, current: number }> = ({ count, current }) => (
    <div className="flex justify-center space-x-2">
        {Array.from({ length: count }).map((_, index) => (
            <div
                key={index}
                className={`h-2 rounded-full transition-all duration-300 ${index + 1 === current ? 'w-6 bg-green-600' : 'w-2 bg-gray-300'}`}
            />
        ))}
    </div>
);

export const OnboardingModal: React.FC<OnboardingModalProps> = ({ onComplete, onGrantLocation }) => {
    const [step, setStep] = useState(1);
    const [role, setRole] = useState<UserRole | null>(null);
    const [isLocationLoading, setIsLocationLoading] = useState(false);

    const handleGrantLocation = async () => {
        setIsLocationLoading(true);
        try {
            await onGrantLocation();
        } catch (error) {
            console.error("User denied location or an error occurred.", error);
        } finally {
            setIsLocationLoading(false);
            setStep(3);
        }
    };
    
    const handleRoleSelect = (selectedRole: UserRole) => {
        setRole(selectedRole);
        setStep(4);
    }
    
    const handleComplete = () => {
        if (role) {
            onComplete(role);
        }
    }

    const renderStepContent = () => {
        switch (step) {
            case 1: // Welcome
                return (
                    <div className="text-center fade-in">
                        <div className="text-5xl mb-4" style={{fontFamily: "'Pacifico', cursive", color: '#166534'}}>Farmily</div>
                        <h1 className="text-2xl font-bold text-gray-800">Welcome to Your Digital Farming Companion!</h1>
                        <p className="text-gray-600 mt-2">Connecting farmers directly to buyers, powered by AI to help you grow smarter and sell better.</p>
                        <button onClick={() => setStep(2)} className="w-full mt-8 bg-green-600 text-white p-3 rounded-lg font-bold text-lg">
                            Get Started
                        </button>
                    </div>
                );
            case 2: // Location
                return (
                    <div className="text-center fade-in">
                        <LocationIcon className="w-16 h-16 text-green-500 mx-auto mb-4" />
                        <h1 className="text-2xl font-bold text-gray-800">Enable Location Services</h1>
                        <p className="text-gray-600 mt-2">To provide you with hyperlocal weather, nearby buyers, and accurate market prices, we need access to your location.</p>
                        <button onClick={handleGrantLocation} disabled={isLocationLoading} className="w-full mt-8 bg-green-600 text-white p-3 rounded-lg font-bold text-lg flex items-center justify-center h-14">
                            {isLocationLoading ? <div className="spinner"></div> : 'Grant Location Access'}
                        </button>
                        <button onClick={() => setStep(3)} className="w-full mt-2 text-gray-500 text-sm font-semibold">
                            Skip for now
                        </button>
                    </div>
                );
            case 3: // Role Selection
                 return (
                    <div className="text-center fade-in">
                        <h1 className="text-2xl font-bold text-gray-800">How will you be using Farmily?</h1>
                        <p className="text-gray-600 mt-2 mb-6">Select your primary role to personalize your experience.</p>
                        <div className="space-y-3 max-h-[400px] overflow-y-auto pr-2">
                            <div onClick={() => handleRoleSelect('farmer')} className="p-4 border-2 border-gray-200 rounded-xl text-left flex items-center cursor-pointer hover:border-green-500 hover:bg-green-50 transition-colors">
                                <TractorIcon className="w-10 h-10 text-green-600 mr-4 flex-shrink-0" />
                                <div>
                                    <h2 className="font-bold text-md text-gray-900">I am a Farmer</h2>
                                    <p className="text-xs text-gray-600">Sell produce, get crop advice, use farming tools.</p>
                                </div>
                            </div>
                            <div onClick={() => handleRoleSelect('buyer')} className="p-4 border-2 border-gray-200 rounded-xl text-left flex items-center cursor-pointer hover:border-blue-500 hover:bg-blue-50 transition-colors">
                                <CartIcon className="w-10 h-10 text-blue-600 mr-4 flex-shrink-0" />
                                <div>
                                    <h2 className="font-bold text-md text-gray-900">I am a Buyer</h2>
                                    <p className="text-xs text-gray-600">Buy fresh produce directly from local farms.</p>
                                </div>
                            </div>
                            <div onClick={() => handleRoleSelect('expert')} className="p-4 border-2 border-gray-200 rounded-xl text-left flex items-center cursor-pointer hover:border-purple-500 hover:bg-purple-50 transition-colors">
                                <UsersIcon className="w-10 h-10 text-purple-600 mr-4 flex-shrink-0" />
                                <div>
                                    <h2 className="font-bold text-md text-gray-900">I am an Expert</h2>
                                    <p className="text-xs text-gray-600">Provide guidance and resolve farmer queries.</p>
                                </div>
                            </div>
                            <div onClick={() => handleRoleSelect('delivery_partner')} className="p-4 border-2 border-gray-200 rounded-xl text-left flex items-center cursor-pointer hover:border-orange-500 hover:bg-orange-50 transition-colors">
                                <ShieldCheckIcon className="w-10 h-10 text-orange-600 mr-4 flex-shrink-0" />
                                <div>
                                    <h2 className="font-bold text-md text-gray-900">Delivery Partner</h2>
                                    <p className="text-xs text-gray-600">Manage and fulfill delivery requests.</p>
                                </div>
                            </div>
                            <div onClick={() => handleRoleSelect('storage_partner')} className="p-4 border-2 border-gray-200 rounded-xl text-left flex items-center cursor-pointer hover:border-teal-500 hover:bg-teal-50 transition-colors">
                                <ProfileIcon className="w-10 h-10 text-teal-600 mr-4 flex-shrink-0" />
                                <div>
                                    <h2 className="font-bold text-md text-gray-900">Storage Partner</h2>
                                    <p className="text-xs text-gray-600">Offer storage solutions for farmers.</p>
                                </div>
                            </div>
                        </div>
                    </div>
                );
            case 4: // Feature Showcase
                let features: any[] = [];
                if (role === 'farmer') {
                    features = [
                        { Icon: AIPriceAdvisorIcon, title: 'AI Price Advisor', description: 'Get fair market price suggestions for your crops.' },
                        { Icon: CropDoctorIcon, title: 'Crop Doctor', description: 'Diagnose diseases and get instant solutions from AI.' },
                        { Icon: SellIcon, title: 'Sell Directly', description: 'List your produce and connect with buyers, no middlemen.' }
                    ];
                } else if (role === 'buyer') {
                    features = [
                        { Icon: MarketIcon, title: 'Farmers Market', description: 'Browse and buy the freshest produce available.' },
                        { Icon: ShieldCheckIcon, title: 'Verified Farmers', description: 'Shop with confidence from government-verified sellers.' },
                        { Icon: TractorIcon, title: 'Direct from Farm', description: 'Know the story behind your food and support local farmers.' }
                    ];
                } else if (role === 'expert') {
                    features = [
                        { Icon: UsersIcon, title: 'Expert Console', description: 'Review and respond to farmer queries.' },
                        { Icon: CropDoctorIcon, title: 'Provide Guidance', description: 'Help farmers diagnose and treat crop issues.' }
                    ];
                } else if (role === 'delivery_partner') {
                    features = [
                        { Icon: ShieldCheckIcon, title: 'Delivery Dashboard', description: 'Manage your delivery requests and routes.' },
                        { Icon: LocationIcon, title: 'Track Deliveries', description: 'Update status from pickup to delivery.' }
                    ];
                } else if (role === 'storage_partner') {
                    features = [
                        { Icon: ProfileIcon, title: 'Storage Dashboard', description: 'Manage your storage facilities and bookings.' },
                        { Icon: TractorIcon, title: 'Connect with Farmers', description: 'Offer safe storage for harvested crops.' }
                    ];
                }

                return (
                    <div className="text-center fade-in">
                        <h1 className="text-2xl font-bold text-gray-800">Key Features for You</h1>
                        <div className="space-y-4 mt-6">
                            {features.map(({ Icon, title, description }) => (
                                <div key={title} className="p-4 bg-gray-50 rounded-lg text-left flex items-center">
                                    <Icon className="w-10 h-10 text-green-600 mr-4 flex-shrink-0" />
                                    <div>
                                        <h3 className="font-bold text-gray-800">{title}</h3>
                                        <p className="text-sm text-gray-600">{description}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                         <button onClick={() => setStep(5)} className="w-full mt-8 bg-green-600 text-white p-3 rounded-lg font-bold text-lg">
                            Next
                        </button>
                    </div>
                );
             case 5: // Finish
                return (
                    <div className="text-center fade-in">
                         <div className="w-20 h-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-4">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                            </svg>
                        </div>
                        <h1 className="text-2xl font-bold text-gray-800">You're All Set!</h1>
                        <p className="text-gray-600 mt-2">Welcome to the Farmily community. We're excited to have you.</p>
                        <button onClick={handleComplete} className="w-full mt-8 bg-green-600 text-white p-3 rounded-lg font-bold text-lg">
                            Explore the App
                        </button>
                    </div>
                );
            default: return null;
        }
    }
    
    return (
        <div className="fixed inset-0 bg-black bg-opacity-70 z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl w-full max-w-md shadow-xl p-8">
                <div className="min-h-[350px]">
                    {renderStepContent()}
                </div>
                <div className="mt-8">
                    <StepIndicator count={5} current={step} />
                </div>
            </div>
        </div>
    );
};