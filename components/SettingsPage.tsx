import React, { useState, useEffect } from 'react';
import { User, BellIcon, ShieldCheckIcon, LanguageIcon, QuestionMarkCircleIcon, InformationCircleIcon, ArrowLeftOnRectangleIcon, BackArrowIcon } from './Icons';
import { useTranslation, Language } from '../contexts/LanguageContext';
import { updateProfile } from '../services/apiService';
import { applyLanguage, getStoredLanguage } from '../src/utils/language';

const INDIAN_LANGUAGES = [
    { code: 'te', display: 'తెలుగు', name: 'Telugu' },
    { code: 'hi', display: 'हिंदी', name: 'Hindi' },
    { code: 'ta', display: 'தமிழ்', name: 'Tamil' },
    { code: 'kn', display: 'ಕನ್ನಡ', name: 'Kannada' },
    { code: 'mr', display: 'मराठी', name: 'Marathi' },
    { code: 'bn', display: 'বাংলা', name: 'Bengali' },
    { code: 'gu', display: 'ગુજરાતી', name: 'Gujarati' },
    { code: 'ml', display: 'മലയാളം', name: 'Malayalam' },
    { code: 'pa', display: 'ਪੰਜਾਬੀ', name: 'Punjabi' },
    { code: 'or', display: 'ଓଡ଼ିଆ', name: 'Odia' },
    { code: 'as', display: 'অসমীয়া', name: 'Assamese' },
    { code: 'ur', display: 'اردو', name: 'Urdu' },
    { code: 'ne', display: 'नेपाली', name: 'Nepali' },
    { code: 'si', display: 'සිංහල', name: 'Sinhala' },
    { code: 'sd', display: 'سنڌي', name: 'Sindhi' },
    { code: 'kok', display: 'कोंकणी', name: 'Konkani' },
    { code: 'mai', display: 'मैथिली', name: 'Maithili' },
    { code: 'mni', display: 'মৈতৈলোন্', name: 'Manipuri' },
    { code: 'sat', display: 'ᱥᱟᱱᱛᱟᱲᱤ', name: 'Santali' },
    { code: 'doi', display: 'डोगरी', name: 'Dogri' },
    { code: 'ks', display: 'کٲشُر', name: 'Kashmiri' },
    { code: 'bho', display: 'भोजपुरी', name: 'Bhojpuri' },
    { code: 'raj', display: 'राजस्थानी', name: 'Rajasthani' },
    { code: 'en', display: 'English', name: 'English' }
];

interface SettingsPageProps {
    user: any;
    setUser: (user: any) => void;
    onBack: () => void;
    onLogout: () => void;
}

const settingsSections = [
    { id: 'account', label: 'Account', Icon: User },
    { id: 'notifications', label: 'Notifications', Icon: BellIcon },
    { id: 'privacy', label: 'Privacy & Security', Icon: ShieldCheckIcon },
    { id: 'language', label: 'Language', Icon: LanguageIcon },
    { id: 'help', label: 'Help & Support', Icon: QuestionMarkCircleIcon },
    { id: 'about', label: 'About', Icon: InformationCircleIcon },
];

export const SettingsPage: React.FC<SettingsPageProps> = ({ user, setUser, onBack, onLogout }) => {
    const { language, setLanguage, t } = useTranslation();
    const [activeSection, setActiveSection] = useState('account');
    const [searchLang, setSearchLang] = useState('');
    const [activeLang, setActiveLang] = useState<string>('');

    useEffect(() => {
        setActiveLang(getStoredLanguage() || 'en');
        const handleLangFocus = () => {
            setActiveSection('language');
            setTimeout(() => {
                const el = document.getElementById('search-lang-input');
                if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }, 300);
        };
        window.addEventListener('farmily-focus-language', handleLangFocus);
        return () => window.removeEventListener('farmily-focus-language', handleLangFocus);
    }, []);

    const handleLanguageSelect = (code: string) => {
        setActiveLang(code);
        applyLanguage(code);
    };

    const resolveSafeUser = user || {
        name: '',
        email: '',
        phone: '',
        location: { city: '', state: '' },
    };

    const [accountForm, setAccountForm] = useState({
        fullName: resolveSafeUser.name || '',
        email: resolveSafeUser.email || '',
        phone: resolveSafeUser.phone || '',
        location: `${resolveSafeUser.location?.city || ''}${resolveSafeUser.location?.city ? ', ' : ''}${resolveSafeUser.location?.state || ''}`,
    });

    useEffect(() => {
        const runtimeUser = user || { name: '', email: '', phone: '', location: { city: '', state: '' } };
        setAccountForm({
            fullName: runtimeUser.name || '',
            email: runtimeUser.email || '',
            phone: runtimeUser.phone || '',
            location: `${runtimeUser.location?.city || ''}${runtimeUser.location?.city ? ', ' : ''}${runtimeUser.location?.state || ''}`,
        });
    }, [user]);

    const handleAccountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setAccountForm({ ...accountForm, [e.target.id]: e.target.value });
    };

    const handleAccountSave = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const { user: savedUser } = await updateProfile({
                name: accountForm.fullName,
                email: accountForm.email,
                phone: accountForm.phone,
                location: {
                    city: accountForm.location.split(',')[0]?.trim() || '',
                    state: accountForm.location.split(',')[1]?.trim() || '',
                },
            });
            setUser(savedUser);
            localStorage.setItem('farmily_user', JSON.stringify(savedUser));
            alert('Account settings saved successfully!');
        } catch (error) {
            alert(error instanceof Error ? error.message : 'Failed to save account settings.');
        }
    };

    const renderSection = () => {
        switch (activeSection) {
            case 'account':
                return (
                    <div className="settings-section" id="account">
                        <h2 className="text-2xl font-bold text-green-800 mb-5 pb-2 border-b">Account Settings</h2>
                        <form onSubmit={handleAccountSave}>
                            <div className="mb-5"><label htmlFor="fullName" className="block mb-2 font-medium text-gray-700">Full Name</label><input type="text" id="fullName" value={accountForm.fullName} onChange={handleAccountChange} className="w-full p-3 border rounded-lg bg-gray-50 text-gray-800" /></div>
                            <div className="mb-5"><label htmlFor="email" className="block mb-2 font-medium text-gray-700">Email Address</label><input type="email" id="email" value={accountForm.email} onChange={handleAccountChange} className="w-full p-3 border rounded-lg bg-gray-50 text-gray-800" /></div>
                            <div className="mb-5"><label htmlFor="phone" className="block mb-2 font-medium text-gray-700">Phone Number</label><input type="tel" id="phone" value={accountForm.phone} onChange={handleAccountChange} className="w-full p-3 border rounded-lg bg-gray-50 text-gray-800" /></div>
                            <div className="mb-5"><label htmlFor="location" className="block mb-2 font-medium text-gray-700">Location</label><input type="text" id="location" value={accountForm.location} onChange={handleAccountChange} className="w-full p-3 border rounded-lg bg-gray-50 text-gray-800" /></div>
                            <button type="submit" className="bg-green-600 text-white px-5 py-3 rounded-lg font-bold hover:bg-green-700">Save Changes</button>
                        </form>
                    </div>
                );
            case 'notifications':
                return (
                    <div className="settings-section" id="notifications">
                        <h2 className="text-2xl font-bold text-green-800 mb-5 pb-2 border-b">Notification Preferences</h2>
                        {['Price alerts for my crops', 'Order updates and tracking', 'Weather alerts and forecasts', 'Market insights and trends'].map(label => (
                            <div key={label} className="flex items-center mb-3 text-gray-700"><input type="checkbox" id={label} defaultChecked className="mr-3 h-4 w-4" /><label htmlFor={label}>{label}</label></div>
                        ))}
                        <button onClick={() => alert('Preferences updated!')} className="mt-4 bg-green-600 text-white px-5 py-3 rounded-lg font-bold hover:bg-green-700">Update Preferences</button>
                    </div>
                );
            case 'privacy':
                const securityItems = [
                    { title: 'Change Password', desc: 'Update your password regularly.' },
                    { title: 'Two-Factor Authentication', desc: 'Add an extra layer of security.' },
                    { title: 'Login Activity', desc: 'Review your recent login activity.' },
                ];
                return (
                    <div className="settings-section" id="privacy">
                        <h2 className="text-2xl font-bold text-green-800 mb-5 pb-2 border-b">Privacy & Security</h2>
                        {securityItems.map(item => (
                            <div key={item.title} className="flex justify-between items-center py-4 border-b">
                                <div><h3 className="font-semibold text-gray-800">{item.title}</h3><p className="text-sm text-gray-500">{item.desc}</p></div>
                                <button className="border border-green-600 text-green-600 px-4 py-2 rounded-lg font-semibold hover:bg-green-600 hover:text-white">Manage</button>
                            </div>
                        ))}
                        <div className="flex justify-between items-center py-4">
                            <div><h3 className="font-semibold text-gray-800">Account Deactivation</h3><p className="text-sm text-gray-500">Deactivate or delete your account</p></div>
                            <button className="border border-red-500 text-red-500 px-4 py-2 rounded-lg font-semibold hover:bg-red-500 hover:text-white">Deactivate</button>
                        </div>
                    </div>
                );
            case 'language':
                const filteredLangs = INDIAN_LANGUAGES.filter(l => 
                    l.name.toLowerCase().includes(searchLang.toLowerCase()) || 
                    l.display.includes(searchLang)
                );

                return (
                    <div className="settings-section" id="language">
                        <h2 className="text-2xl font-bold text-green-800 mb-2">App Language</h2>
                        <p className="text-gray-500 mb-5 pb-2 border-b">Choose the language for the entire app.</p>
                        
                        <div className="mb-4">
                            <input 
                                id="search-lang-input"
                                type="text" 
                                placeholder="Search language or type language name..." 
                                value={searchLang}
                                onChange={(e) => setSearchLang(e.target.value)}
                                className="w-full p-4 border border-gray-300 rounded-xl bg-gray-50 text-gray-800 focus:outline-none focus:ring-2 focus:ring-green-500 transition shadow-sm font-['Plus_Jakarta_Sans']"
                            />
                        </div>

                        {filteredLangs.length === 0 && (
                             <div className="p-4 bg-orange-50 text-orange-800 rounded-xl mb-4 font-medium border border-orange-200">
                                {t('Language not available. Showing closest match.')}
                             </div>
                        )}

                        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 max-h-[60vh] overflow-y-auto pr-2 pb-10 hide-scrollbar">
                            {(filteredLangs.length > 0 ? filteredLangs : INDIAN_LANGUAGES).map(l => (
                                <button
                                    key={l.code}
                                    onClick={() => handleLanguageSelect(l.code)}
                                    className={`flex flex-col items-center justify-center p-4 rounded-2xl border-2 transition-all cursor-pointer h-24 shadow-sm ${
                                        activeLang === l.code 
                                        ? 'bg-green-600 border-green-600 text-white transform scale-[1.02]' 
                                        : 'bg-white border-gray-100 text-gray-800 hover:border-green-300 hover:shadow-md'
                                    }`}
                                >
                                    <span className="text-2xl font-bold font-['Plus_Jakarta_Sans'] mb-1 tracking-wide">{l.display}</span>
                                    <span className={`text-xs font-semibold uppercase tracking-wider ${activeLang === l.code ? 'text-green-100' : 'text-gray-500'}`}>{l.name}</span>
                                </button>
                            ))}
                        </div>
                    </div>
                );
            case 'help':
                return (
                    <div className="settings-section" id="help">
                        <h2 className="text-2xl font-bold text-green-800 mb-5 pb-2 border-b">Help & Support</h2>
                        <div className="space-y-4">
                            <div className="flex justify-between items-center py-4 border-b">
                                <div>
                                    <h3 className="font-semibold text-gray-800">Rewatch App Demo</h3>
                                    <p className="text-sm text-gray-500">Take a guided tour of the application's features.</p>
                                </div>
                                <button 
                                    type="button"
                                    onClick={(e) => {
                                        e.preventDefault();
                                        console.log("SettingsPage: dispatching demo intent");
                                        localStorage.removeItem('farmily-demo-seen');
                                        window.dispatchEvent(new CustomEvent('farmily-demo-start-intent'));
                                    }}
                                    className="bg-green-100 text-green-700 px-4 py-2 rounded-lg font-semibold hover:bg-green-200 transition-colors"
                                >
                                    Rewatch
                                </button>
                            </div>
                            <div className="flex justify-between items-center py-4 border-b">
                                <div><h3 className="font-semibold text-gray-800">Contact Support</h3><p className="text-sm text-gray-500">Get help from our support team.</p></div>
                                <button className="border border-green-600 text-green-600 px-4 py-2 rounded-lg font-semibold hover:bg-green-600 hover:text-white transition-colors">Contact</button>
                            </div>
                            <div className="flex justify-between items-center py-4">
                                <div><h3 className="font-semibold text-gray-800">FAQs</h3><p className="text-sm text-gray-500">Common questions and answers.</p></div>
                                <button className="border border-gray-300 text-gray-700 px-4 py-2 rounded-lg font-semibold hover:bg-gray-100 transition-colors">View FAQs</button>
                            </div>
                        </div>
                    </div>
                );
            default:
                return (
                    <div className="text-center p-10 bg-gray-50 rounded-lg">
                        <h2 className="text-xl font-bold text-gray-700">{settingsSections.find(s => s.id === activeSection)?.label}</h2>
                        <p className="text-gray-500 mt-2">This section is under construction.</p>
                    </div>
                );
        }
    };

    return (
        <div className="p-4 md:p-6 pb-24 bg-gray-50 min-h-screen">
            <header className="flex items-center mb-6">
                <button onClick={onBack} className="p-2 rounded-full hover:bg-gray-200 mr-4">
                    <BackArrowIcon className="w-6 h-6 text-gray-700" />
                </button>
                <h1 className="text-3xl font-bold text-gray-800">Settings</h1>
            </header>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <aside className="md:col-span-1 bg-white rounded-xl shadow-md p-4 h-fit">
                    <nav>
                        <ul>
                            {settingsSections.map(({ id, label, Icon }) => (
                                <li key={id}>
                                    <button
                                        onClick={() => setActiveSection(id)}
                                        className={`w-full flex items-center gap-3 p-3 my-1 rounded-lg text-left font-semibold transition-colors ${activeSection === id ? 'bg-green-600 text-white' : 'text-gray-700 hover:bg-gray-100'}`}
                                    >
                                        <Icon className="w-5 h-5" /> {label}
                                    </button>
                                </li>
                            ))}
                            <li>
                                <button
                                    onClick={onLogout}
                                    className="w-full flex items-center gap-3 p-3 my-1 rounded-lg text-left font-semibold text-red-600 hover:bg-red-50"
                                >
                                    <ArrowLeftOnRectangleIcon className="w-5 h-5" /> Log Out
                                </button>
                            </li>
                        </ul>
                    </nav>
                </aside>
                <main className="md:col-span-3 bg-white rounded-xl shadow-md p-6">
                    {renderSection()}
                </main>
            </div>
        </div>
    );
};
