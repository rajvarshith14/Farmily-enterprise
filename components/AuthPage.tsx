import React, { useState } from 'react';
import { CartIcon, ProfileIcon, BackArrowIcon, ExpertChatIcon, LocationIcon, HomeIcon } from './Icons';
import { User, UserRole } from '../types';
import { loginUser, persistAuth, registerUser } from '../services/apiService';

interface AuthPageProps {
    onLoginSuccess: (user: User, role: UserRole) => void;
    onBack: () => void;
}

export const AuthPage: React.FC<AuthPageProps> = ({ onLoginSuccess, onBack }) => {
    const [authMode, setAuthMode] = useState<'login' | 'register'>('register');
    const [step, setStep] = useState<'role' | 'form'>('role');
    const [selectedRole, setSelectedRole] = useState<UserRole>('farmer');
    const [hoveredRole, setHoveredRole] = useState<UserRole | null>(null);
    
    const [formData, setFormData] = useState({
        name: '',
        id: '',
        email: '',
        phone: '',
        password: '',
        confirmPassword: ''
    });
    const [error, setError] = useState('');

    const TruckIcon: React.FC<{className?: string}> = (props) => (
      <svg {...props} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 18.75a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m3 0h6m-9 0H3.375a1.125 1.125 0 01-1.125-1.125V14.25m17.25 4.5a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m3 0h1.125c.621 0 1.129-.504 1.09-1.124a17.902 17.902 0 00-3.213-9.193 2.056 2.056 0 00-1.58-.86H14.25M16.5 18.75h-2.25m0-11.177v-.958c0-.568-.422-1.048-.987-1.106a48.554 48.554 0 00-10.026 0 1.106 1.106 0 00-.987 1.106v7.635m12-6.677v6.677m0 4.5v-4.5m0 0h-12" />
      </svg>
    );
    
    const FarmerSproutIcon: React.FC<{className?: string}> = (props) => (
      <svg {...props} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" d="M6.429 9.75L2.25 12l4.179 2.25m0-4.5l5.571 3 5.571-3m-11.142 0L2.25 7.5 12 2.25l9.75 5.25-4.179 2.25m0 0L21.75 12l-4.179 2.25m0 0l4.179 2.25L12 21.75 2.25 16.5l4.179-2.25m11.142 0l-5.571 3-5.571-3" />
      </svg>
    );

    const roles: { id: UserRole, label: string, desc: string, icon: React.FC<any>, bgImage: string, gradient: string, buttonColor: string }[] = [
        { 
            id: 'farmer', label: 'Farmer', desc: 'Grow crops, manage your farm, and sell directly to buyers for better profits.', 
            icon: FarmerSproutIcon, bgImage: 'https://images.unsplash.com/photo-1574943320219-553eb213f72d?auto=format&fit=crop&w=1920&q=80', 
            gradient: 'from-green-900/90', buttonColor: 'bg-green-600 hover:bg-green-500' 
        },
        { 
            id: 'buyer', label: 'Buyer', desc: 'Source fresh, high-quality produce directly from verified local farmers.', 
            icon: CartIcon, bgImage: 'https://images.unsplash.com/photo-1488459716781-31db52582fe9?auto=format&fit=crop&w=1920&q=80', 
            gradient: 'from-blue-900/90', buttonColor: 'bg-blue-600 hover:bg-blue-500' 
        },
        { 
            id: 'expert', label: 'Agri Expert', desc: 'Provide crucial guidance, diagnose crop diseases, and help farmers succeed.', 
            icon: ExpertChatIcon, bgImage: 'https://images.unsplash.com/photo-1595841696677-6489ff3f8cd1?auto=format&fit=crop&w=1920&q=80', 
            gradient: 'from-purple-900/90', buttonColor: 'bg-purple-600 hover:bg-purple-500' 
        },
        { 
            id: 'delivery_partner', label: 'Delivery Partner', desc: 'Manage logistics, transport produce safely, and ensure timely deliveries.', 
            icon: TruckIcon, bgImage: 'https://images.unsplash.com/photo-1586864387789-228f49d97a9f?auto=format&fit=crop&w=1920&q=80', 
            gradient: 'from-orange-900/90', buttonColor: 'bg-orange-600 hover:bg-orange-500' 
        },
        { 
            id: 'storage_partner', label: 'Storage Partner', desc: 'Provide secure warehousing and cold storage facilities to reduce post-harvest losses.', 
            icon: HomeIcon, bgImage: 'https://images.unsplash.com/photo-1585314062340-f1a5a7c9328d?auto=format&fit=crop&w=1920&q=80', 
            gradient: 'from-teal-900/90', buttonColor: 'bg-teal-600 hover:bg-teal-500' 
        }
    ];

    const activeRole = roles.find(r => r.id === (hoveredRole || selectedRole)) || roles[0];

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');

        if (authMode === 'register') {
            if (!formData.name.trim()) {
                setError('Please enter your full name.');
                return;
            }
            if (formData.password !== formData.confirmPassword) {
                setError('Passwords do not match.');
                return;
            }
            if (formData.password.length < 6) {
                setError('Password must be at least 6 characters long.');
                return;
            }
        }

        if (!formData.id.trim()) {
            setError('Please enter your ID/Email.');
            return;
        }

        try {
            const payload = authMode === 'register'
                ? await registerUser({
                    name: formData.name,
                    identifier: formData.id,
                    email: formData.email,
                    phone: formData.phone,
                    password: formData.password,
                    role: selectedRole
                })
                : await loginUser({
                    identifier: formData.id,
                    password: formData.password,
                    role: selectedRole
                });

            persistAuth(payload);
            onLoginSuccess(payload.user as User, selectedRole);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Authentication failed.');
        }
    };

    return (
        <div className="min-h-screen relative flex flex-col bg-black text-white overflow-hidden font-sans">
            {/* Background Images with Crossfade */}
            {roles.map(role => (
                <div 
                    key={role.id}
                    className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${activeRole.id === role.id ? 'opacity-100' : 'opacity-0'}`}
                >
                    <div className="absolute inset-0 bg-black/40 z-10" />
                    <div className={`absolute inset-0 bg-gradient-to-t ${role.gradient} z-10 opacity-80`} />
                    <img src={role.bgImage} alt={role.label} className="w-full h-full object-cover" />
                </div>
            ))}

            {/* Header */}
            <header className="relative z-20 p-6 flex items-center justify-between">
                <button onClick={step === 'form' ? () => setStep('role') : onBack} className="p-3 bg-black/20 hover:bg-black/40 backdrop-blur-md rounded-full transition-all border border-white/10">
                    <BackArrowIcon className="w-6 h-6 text-white" />
                </button>
                <div className="text-3xl font-extrabold tracking-wider drop-shadow-lg" style={{fontFamily: "'Pacifico', cursive"}}>Farmily</div>
                <div className="w-12"></div>
            </header>

            {step === 'role' ? (
                <div className="relative z-20 flex-1 flex flex-col justify-end pb-12 px-6 lg:px-12">
                    <div className="mb-10 max-w-3xl">
                        <h2 className="text-green-400 font-bold tracking-widest uppercase mb-2 drop-shadow-md">Choose Your Path</h2>
                        <h1 className="text-5xl md:text-7xl font-black mb-4 uppercase tracking-tight leading-none drop-shadow-xl">
                            {activeRole.label}
                        </h1>
                        <p className="text-lg md:text-2xl text-gray-200 font-medium max-w-2xl drop-shadow-md">
                            {activeRole.desc}
                        </p>
                    </div>

                    <div className="flex gap-4 overflow-x-auto pb-8 pt-4 no-scrollbar snap-x">
                        {roles.map(role => (
                            <button
                                key={role.id}
                                onMouseEnter={() => setHoveredRole(role.id)}
                                onMouseLeave={() => setHoveredRole(null)}
                                onClick={() => { setSelectedRole(role.id); setStep('form'); }}
                                className={`snap-start shrink-0 w-40 h-52 rounded-3xl border-2 flex flex-col items-center justify-center gap-4 transition-all duration-300 backdrop-blur-md ${selectedRole === role.id ? 'border-white bg-white/20 scale-105 shadow-[0_0_40px_rgba(255,255,255,0.2)]' : 'border-white/10 bg-black/40 hover:bg-white/10 hover:border-white/30'}`}
                            >
                                <role.icon className={`w-12 h-12 ${selectedRole === role.id ? 'text-white drop-shadow-lg' : 'text-gray-400'}`} />
                                <span className={`font-bold tracking-wider uppercase text-sm text-center px-2 ${selectedRole === role.id ? 'text-white' : 'text-gray-300'}`}>{role.label}</span>
                            </button>
                        ))}
                    </div>
                </div>
            ) : (
                <div className="relative z-20 flex-1 flex items-center justify-center p-6">
                    <div className="bg-black/50 backdrop-blur-2xl p-8 rounded-[2rem] border border-white/10 w-full max-w-md shadow-2xl">
                        <div className="mb-8 text-center">
                            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-white/10 mb-4 border border-white/20">
                                <activeRole.icon className="w-8 h-8 text-white" />
                            </div>
                            <h2 className="text-3xl font-bold mb-1">{authMode === 'register' ? 'Create Account' : 'Welcome Back'}</h2>
                            <p className="text-gray-300 font-medium">as {activeRole.label}</p>
                        </div>

                        {error && (
                            <div className="bg-red-500/20 border border-red-500/50 text-red-100 p-4 rounded-2xl mb-6 text-sm font-medium flex items-center gap-2">
                                <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse"></div>
                                {error}
                            </div>
                        )}

                        <form onSubmit={handleSubmit} className="space-y-4">
                            {authMode === 'register' && (
                                <div>
                                    <label className="block text-xs font-bold text-gray-400 mb-1.5 uppercase tracking-wider ml-1">Full Name</label>
                                    <input 
                                        name="name" value={formData.name} onChange={handleInputChange} required
                                        className="w-full p-4 bg-white/5 border border-white/10 rounded-2xl focus:ring-2 focus:ring-white/50 focus:border-transparent outline-none text-white placeholder-gray-500 transition-all font-medium"
                                        placeholder="John Doe"
                                    />
                                </div>
                            )}
                            {authMode === 'register' && (
                                <>
                                    <div>
                                        <label className="block text-xs font-bold text-gray-400 mb-1.5 uppercase tracking-wider ml-1">Email</label>
                                        <input 
                                            type="email" name="email" value={formData.email} onChange={handleInputChange}
                                            className="w-full p-4 bg-white/5 border border-white/10 rounded-2xl focus:ring-2 focus:ring-white/50 focus:border-transparent outline-none text-white placeholder-gray-500 transition-all font-medium"
                                            placeholder="you@example.com"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold text-gray-400 mb-1.5 uppercase tracking-wider ml-1">Phone</label>
                                        <input 
                                            type="tel" name="phone" value={formData.phone} onChange={handleInputChange}
                                            className="w-full p-4 bg-white/5 border border-white/10 rounded-2xl focus:ring-2 focus:ring-white/50 focus:border-transparent outline-none text-white placeholder-gray-500 transition-all font-medium"
                                            placeholder="+91 98765 43210"
                                        />
                                    </div>
                                </>
                            )}
                            <div>
                                <label className="block text-xs font-bold text-gray-400 mb-1.5 uppercase tracking-wider ml-1">
                                    {activeRole.id === 'farmer' ? 'Farmer ID / Phone' : 'Email or Phone'}
                                </label>
                                <input 
                                    name="id" value={formData.id} onChange={handleInputChange} required
                                    className="w-full p-4 bg-white/5 border border-white/10 rounded-2xl focus:ring-2 focus:ring-white/50 focus:border-transparent outline-none text-white placeholder-gray-500 transition-all font-medium"
                                    placeholder={activeRole.id === 'farmer' ? "e.g. FARM123" : "e.g. user@example.com"}
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-gray-400 mb-1.5 uppercase tracking-wider ml-1">Password</label>
                                <input 
                                    type="password" name="password" value={formData.password} onChange={handleInputChange} required
                                    className="w-full p-4 bg-white/5 border border-white/10 rounded-2xl focus:ring-2 focus:ring-white/50 focus:border-transparent outline-none text-white placeholder-gray-500 transition-all font-medium"
                                    placeholder="••••••••"
                                />
                            </div>
                            {authMode === 'register' && (
                                <div>
                                    <label className="block text-xs font-bold text-gray-400 mb-1.5 uppercase tracking-wider ml-1">Confirm Password</label>
                                    <input 
                                        type="password" name="confirmPassword" value={formData.confirmPassword} onChange={handleInputChange} required
                                        className="w-full p-4 bg-white/5 border border-white/10 rounded-2xl focus:ring-2 focus:ring-white/50 focus:border-transparent outline-none text-white placeholder-gray-500 transition-all font-medium"
                                        placeholder="••••••••"
                                    />
                                </div>
                            )}
                            
                            <button type="submit" className={`w-full py-4 rounded-2xl font-bold text-white shadow-lg transition-all transform active:scale-95 mt-6 ${activeRole.buttonColor}`}>
                                {authMode === 'register' ? 'Create Account' : 'Log In'}
                            </button>
                        </form>

                        <div className="mt-8 text-center flex flex-col gap-4">
                            <button 
                                type="button"
                                onClick={(e) => {
                                    e.preventDefault();
                                    console.log("AuthPage: dispatching demo intent");
                                    window.dispatchEvent(new CustomEvent('farmily-demo-start-intent'));
                                }}
                                className="flex items-center justify-center gap-2 w-full py-3 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white font-semibold transition-all group"
                            >
                                <div className="w-6 h-6 rounded-full bg-green-500 flex items-center justify-center group-hover:scale-110 transition-transform">
                                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-3 h-3 text-white ml-0.5">
                                        <path fillRule="evenodd" d="M4.5 5.653c0-1.426 1.529-2.33 2.779-1.643l11.54 6.348c1.295.712 1.295 2.573 0 3.285L7.28 19.991c-1.25.687-2.779-.217-2.779-1.643V5.653z" clipRule="evenodd" />
                                    </svg>
                                </div>
                                Try Demo — See How Farmily Works
                            </button>

                            <button 
                                onClick={() => { setAuthMode(authMode === 'login' ? 'register' : 'login'); setError(''); }}
                                className="text-sm text-gray-400 hover:text-white transition-colors font-medium mt-2"
                            >
                                {authMode === 'login' ? "Don't have an account? Register" : "Already have an account? Log in"}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};
