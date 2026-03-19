import React, { useState, useEffect, useMemo } from 'react';
import { GovScheme, FarmerAIProfile } from '../types';
import { GovtSchemesIcon } from './Icons';
import { useTranslation } from '../contexts/LanguageContext';
import { InlineAIGuidance } from './InlineAIGuidance';
import { TutorialOverlay } from './tutorial/TutorialOverlay';

// --- MOCK DATA (Simulating API Response) ---
// In a real app, this would be fetched from data.gov.in
const allSchemesData: GovScheme[] = [
    { id: '1', name: 'PM-KISAN', description: 'Income support of ₹6,000/year for all eligible farmer families.', eligibility: 'All small and marginal farmers.', link: 'https://pmkisan.gov.in/', state: 'All', category: 'Subsidy', relatedCrops: ['All'] },
    { id: '2', name: 'Pradhan Mantri Fasal Bima Yojana (PMFBY)', description: 'Insurance coverage and financial support to farmers in the event of failure of any of the notified crops.', eligibility: 'All farmers including sharecroppers and tenant farmers growing notified crops in notified areas.', link: 'https://pmfby.gov.in/', state: 'All', category: 'Insurance', relatedCrops: ['All'] },
    { id: '3', name: 'Kisan Credit Card (KCC)', description: 'Provides farmers with timely access to credit for their cultivation and other needs.', eligibility: 'All farmers, animal husbandry and fisheries farmers.', link: 'https://www.sbi.co.in/web/agri-rural/agriculture-banking/crop-finance/kisan-credit-card', state: 'All', category: 'Loan', relatedCrops: ['All'] },
    { id: '4', name: 'Rythu Bandhu', description: 'Financial support of ₹5,000 per acre per season to support farm investment.', eligibility: 'All land-owning farmers in Telangana.', link: 'https://rythubandhu.telangana.gov.in/', state: 'Telangana', category: 'Subsidy', relatedCrops: ['All'] },
    { id: '5', name: 'Mahatma Phule Shetkari Karja Mukti Yojana', description: 'Loan waiver scheme for farmers in Maharashtra.', eligibility: 'Farmers in Maharashtra with loans up to a certain limit.', link: '#', state: 'Maharashtra', category: 'Loan', relatedCrops: ['All'] },
    { id: '6', name: 'Sub-Mission on Agricultural Mechanization (SMAM)', description: 'Promotes farm mechanization by providing subsidies on tractors, power tillers, and other machinery.', eligibility: 'Varies by equipment and state.', link: 'https://farmech.dac.gov.in/', state: 'All', category: 'Equipment', relatedCrops: ['All'] },
    { id: '7', name: 'Paddy Procurement Scheme', description: 'Ensures Minimum Support Price (MSP) for paddy crops.', eligibility: 'Paddy growers in designated procurement regions.', link: '#', state: 'Telangana', category: 'General', relatedCrops: ['Paddy (Rice)'] },
    { id: '8', name: 'National Food Security Mission - Pulses', description: 'To increase production of pulses through area expansion and productivity enhancement.', eligibility: 'Pulse growers in selected districts.', link: 'https://www.nfsm.gov.in/', state: 'All', category: 'Subsidy', relatedCrops: ["Chickpea (Gram)", "Pigeon Pea (Tur)", "Lentil (Masur)", "Mung Bean"] },
];


// --- Helper hooks and constants ---
const useDebounce = (value: string, delay: number) => {
    const [debouncedValue, setDebouncedValue] = useState(value);
    useEffect(() => {
        const handler = setTimeout(() => {
            setDebouncedValue(value);
        }, delay);
        return () => {
            clearTimeout(handler);
        };
    }, [value, delay]);
    return debouncedValue;
};


const filterOptions = {
    states: ["All", "Telangana", "Maharashtra", "Andhra Pradesh", "Karnataka", "Uttar Pradesh"],
    categories: ['Subsidy', 'Insurance', 'Loan', 'Equipment', 'General'],
    crops: ["Paddy (Rice)", "Cotton", "Maize", "Chickpea (Gram)", "Mango", "Tomato"]
}

export const GovtSchemesModal: React.FC<{ onClose: () => void }> = ({ onClose }) => {
    const { t } = useTranslation();
    const [allSchemes, setAllSchemes] = useState<GovScheme[]>([]);
    const [filteredSchemes, setFilteredSchemes] = useState<GovScheme[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [focusedInput, setFocusedInput] = useState<string | null>(null);
    const [forceReplayTutorial, setForceReplayTutorial] = useState(false);

    const [userProfile, setUserProfile] = useState<FarmerAIProfile | null>(() => {
        const stored = localStorage.getItem('farmily_ai_profile');
        return stored ? JSON.parse(stored) : null;
    });
    
    const [filters, setFilters] = useState({
        state: 'All',
        category: 'All',
        crop: 'All',
    });

    useEffect(() => {
        if (userProfile && userProfile.mainCrop && filterOptions.crops.includes(userProfile.mainCrop)) {
            setFilters(prev => ({ ...prev, crop: userProfile.mainCrop }));
        }
    }, [userProfile]);

    // Simulate API fetch on component mount
    useEffect(() => {
        fetchSchemes();
    }, []);

    const fetchSchemes = () => {
        setIsLoading(true);
        setError(null);
        // Simulating a network request
        setTimeout(() => {
            try {
                // In a real app: await fetch('https://api.data.gov.in/...')
                setAllSchemes(allSchemesData);
                setFilteredSchemes(allSchemesData);
                setIsLoading(false);
            } catch (err) {
                setError('Failed to fetch government schemes. Please try again.');
                setIsLoading(false);
            }
        }, 1000); // 1 second delay to simulate loading
    };

    // Apply filters whenever filters or the master list change
    useEffect(() => {
        let schemes = allSchemes;
        
        if (filters.state !== 'All') {
            schemes = schemes.filter(s => s.state === filters.state || s.state === 'All');
        }
        if (filters.category !== 'All') {
            schemes = schemes.filter(s => s.category === filters.category);
        }
        if (filters.crop !== 'All') {
            schemes = schemes.filter(s => s.relatedCrops.includes('All') || s.relatedCrops.includes(filters.crop));
        }
        
        setFilteredSchemes(schemes);
    }, [filters, allSchemes]);


    const handleFilterChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFilters(prev => ({ ...prev, [name]: value }));
    };

    const renderContent = () => {
        if (isLoading) {
            return (
                <div className="flex justify-center items-center h-64">
                    <div className="w-8 h-8 border-4 border-green-500 border-t-transparent rounded-full animate-spin"></div>
                </div>
            );
        }

        if (error) {
            return (
                <div className="text-center h-64 flex flex-col justify-center items-center">
                    <p className="text-red-500">{error}</p>
                    <button onClick={fetchSchemes} className="mt-4 px-4 py-2 bg-green-600 text-white rounded-lg">Refresh</button>
                </div>
            );
        }

        if (filteredSchemes.length === 0) {
            return (
                <div className="text-center h-64 flex flex-col justify-center items-center">
                    <p className="text-gray-600 font-medium">No schemes found for your selection.</p>
                    <p className="text-sm text-gray-500">Please try another crop or state.</p>
                </div>
            );
        }

        return (
            <div className="space-y-4">
                {filteredSchemes.map((scheme, index) => (
                    <div key={scheme.id} id={index === 0 ? 'tutorial-govt-card1' : undefined} className="farmer-card p-4 relative">
                        <h3 className="font-bold text-lg text-green-800">{scheme.name}</h3>
                        <div className="flex items-center space-x-2 my-2 text-xs">
                           <span className="bg-green-100 text-green-800 px-2 py-1 rounded-full">{scheme.category}</span>
                           <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded-full">{scheme.state}</span>
                        </div>
                        <p id={index === 0 ? 'tutorial-govt-detail' : undefined} className="text-sm text-gray-700 mb-3">{scheme.description}</p>
                        <p className="text-sm text-gray-600"><span className="font-semibold">Eligibility:</span> {scheme.eligibility}</p>
                        <div className="mt-4 flex items-center justify-between">
                            <a href={scheme.link} target="_blank" rel="noopener noreferrer" className="text-xs text-gray-500 hover:underline">Official Source</a>
                            <a href={scheme.link} target="_blank" rel="noopener noreferrer" className="px-4 py-2 bg-green-600 text-white rounded-lg font-bold text-sm hover:bg-green-700">
                                Apply Now
                            </a>
                        </div>
                    </div>
                ))}
            </div>
        );
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-60 z-40 flex justify-end">
            <div className="bg-gray-50 w-full max-w-lg h-full shadow-2xl flex flex-col fade-in-right">
                {/* Header */}
                <header className="flex items-center justify-between p-4 border-b bg-white sticky top-0">
                     <h2 className="font-bold text-xl flex items-center text-gray-800">
                        <GovtSchemesIcon className="w-7 h-7 mr-2 text-green-600"/>
                        Government Schemes
                    </h2>
                    <div className="flex items-center gap-3">
                        <button onClick={() => setForceReplayTutorial(prev => !prev)} className="text-[10px] underline text-gray-500 hover:text-gray-800">
                            {t('tutorial.showMeAgain')}
                        </button>
                        <button onClick={onClose} className="text-gray-500 hover:text-gray-800 text-2xl">&times;</button>
                    </div>
                </header>
                
                <TutorialOverlay toolId="govt-schemes" forceReplay={forceReplayTutorial} />

                {/* Filters */}
                <div className="p-4 border-b bg-white sticky top-[73px] z-10">
                    <div className="mb-4">
                        <InlineAIGuidance 
                            toolName="Govt Schemes" 
                            userProfile={userProfile} 
                            validationError={error} 
                            toolResult={filteredSchemes.length > 0 ? `Found ${filteredSchemes.length} schemes` : null} 
                            inputValues={filters} 
                        />
                    </div>
                     <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                        <select id="tutorial-govt-filter" name="state" value={filters.state} onChange={handleFilterChange} className="w-full p-2 border rounded-lg bg-white text-gray-900">
                            <option value="All">All States</option>
                            {filterOptions.states.map(s => <option key={s} value={s}>{s}</option>)}
                        </select>
                         <select name="category" value={filters.category} onChange={handleFilterChange} className="w-full p-2 border rounded-lg bg-white text-gray-900">
                            <option value="All">All Categories</option>
                             {filterOptions.categories.map(c => <option key={c} value={c}>{c}</option>)}
                        </select>
                         <select name="crop" value={filters.crop} onChange={handleFilterChange} className="w-full p-2 border rounded-lg bg-white text-gray-900">
                            <option value="All">All Crops</option>
                             {filterOptions.crops.map(c => <option key={c} value={c}>{c}</option>)}
                        </select>
                    </div>
                    <button onClick={fetchSchemes} className="text-sm text-green-600 hover:underline mt-3">Refresh Schemes</button>
                </div>
                
                {/* Content */}
                <main className="flex-1 overflow-y-auto p-4">
                    {renderContent()}
                </main>
            </div>
            <style>{`
                .fade-in-right {
                    animation: fadeInRight 0.3s ease-out;
                }
                @keyframes fadeInRight {
                    from {
                        opacity: 0;
                        transform: translateX(100px);
                    }
                    to {
                        opacity: 1;
                        transform: translateX(0);
                    }
                }
            `}</style>
        </div>
    );
};