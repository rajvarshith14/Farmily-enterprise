

import React, { useState, useEffect } from 'react';
import { MandiData } from '../types';
import { MandiPricesIcon } from './Icons';
import { fetchInitialDataForFilters, getMandiPrices } from '../services/geminiService';

const InfoIcon: React.FC<{className?: string}> = (props) => (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" d="m11.25 11.25.041-.02a.75.75 0 0 1 1.063.852l-.708 2.836a.75.75 0 0 0 1.063.853l.041-.021M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9-3.75h.008v.008H12V8.25Z" />
    </svg>
);


export const MandiPricesModal: React.FC<{ onClose: () => void }> = ({ onClose }) => {
    const [states, setStates] = useState<string[]>([]);
    const [districtsByState, setDistrictsByState] = useState<Record<string, string[]>>({});
    const [selectedState, setSelectedState] = useState('');
    const [selectedDistrict, setSelectedDistrict] = useState('');
    const [selectedCommodity, setSelectedCommodity] = useState('');

    const [mandiData, setMandiData] = useState<MandiData[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [initialLoad, setInitialLoad] = useState(true);

    useEffect(() => {
        const loadFilters = async () => {
            setIsLoading(true);
            setError(null);
            try {
                const { states, districtsByState } = await fetchInitialDataForFilters();
                setStates(states);
                setDistrictsByState(districtsByState);
            } catch (err) {
                setError('Failed to load location data. Please try again.');
            } finally {
                setIsLoading(false);
                setInitialLoad(false);
            }
        };
        loadFilters();
    }, []);

    const handleFetchPrices = async () => {
        if (!selectedState || !selectedDistrict || !selectedCommodity) {
            setError('Please select a state, a district, and enter a commodity.');
            return;
        }
        setIsLoading(true);
        setError(null);
        setMandiData([]);
        try {
            // FIX: Pass the selected commodity to getMandiPrices as the third argument.
            const data = await getMandiPrices(selectedState, selectedDistrict, selectedCommodity);
            setMandiData(data);
        } catch (err) {
            setError('Could not fetch mandi prices. The market might be closed or data is unavailable.');
        } finally {
            setIsLoading(false);
        }
    };
    
    const handleStateChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        setSelectedState(e.target.value);
        setSelectedDistrict(''); // Reset district when state changes
        setMandiData([]); // Clear previous results
    };
    
    const handleDistrictChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        setSelectedDistrict(e.target.value);
        setMandiData([]); // Clear previous results
    };

    const handleCommodityChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setSelectedCommodity(e.target.value);
        setMandiData([]);
    };

    const renderContent = () => {
        if (isLoading && mandiData.length === 0 && !initialLoad) {
            return (
                <div className="flex justify-center items-center h-64">
                    <div className="w-8 h-8 border-4 border-green-500 border-t-transparent rounded-full animate-spin"></div>
                    <p className="ml-4 text-gray-600">Fetching live data...</p>
                </div>
            );
        }
        
        if (error) {
             return <p className="text-center text-red-500 p-4">{error}</p>
        }

        if (mandiData.length > 0) {
            return (
                 <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left text-gray-600">
                        <thead className="text-xs text-gray-700 uppercase bg-gray-100">
                            <tr>
                                <th scope="col" className="px-4 py-3">Commodity</th>
                                <th scope="col" className="px-4 py-3">Market</th>
                                <th scope="col" className="px-4 py-3 text-right">Min Price (₹)</th>
                                <th scope="col" className="px-4 py-3 text-right">Max Price (₹)</th>
                                <th scope="col" className="px-4 py-3 text-right">Modal Price (₹)</th>
                            </tr>
                        </thead>
                        <tbody>
                            {mandiData.map((item, index) => (
                                <tr key={index} className="bg-white border-b hover:bg-gray-50">
                                    <td className="px-4 py-3 font-medium text-gray-900">{item.commodity}</td>
                                    <td className="px-4 py-3">{item.market}</td>
                                    <td className="px-4 py-3 text-right">{item.min_price}</td>
                                    <td className="px-4 py-3 text-right">{item.max_price}</td>
                                    <td className="px-4 py-3 text-right font-bold text-green-700">{item.modal_price}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            );
        }

        if(!isLoading && !initialLoad && selectedState && selectedDistrict && selectedCommodity) {
            return (
                <div className="text-center h-40 flex flex-col justify-center items-center">
                    <p className="text-gray-600 font-medium">No data found for the selected region and commodity.</p>
                    <p className="text-sm text-gray-500">Please try another district/commodity or check back later.</p>
                </div>
            );
        }
        
        return null; // Don't show anything until a selection is made
    };


    return (
        <div className="fixed inset-0 bg-black bg-opacity-60 z-40 flex justify-end">
            <div className="bg-gray-50 w-full max-w-2xl h-full shadow-2xl flex flex-col fade-in-right">
                <header className="flex items-center justify-between p-4 border-b bg-white sticky top-0">
                     <h2 className="font-bold text-xl flex items-center text-gray-800">
                        <MandiPricesIcon className="w-7 h-7 mr-2 text-green-600"/>
                        Real-Time Mandi Prices
                    </h2>
                    <button onClick={onClose} className="text-gray-500 hover:text-gray-800 text-2xl">&times;</button>
                </header>
                
                <div className="p-4 border-b bg-white sticky top-[73px]">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-3">
                        <div className="md:col-span-1">
                            <label className="block text-sm font-medium text-gray-700 mb-1">State</label>
                            <select name="state" value={selectedState} onChange={handleStateChange} className="w-full p-2 border rounded-lg bg-white text-gray-900" disabled={isLoading || states.length === 0}>
                                <option value="">{isLoading ? 'Loading...' : 'Select State'}</option>
                                {states.map(s => <option key={s} value={s}>{s}</option>)}
                            </select>
                        </div>
                        <div className="md:col-span-1">
                             <label className="block text-sm font-medium text-gray-700 mb-1">District</label>
                             <select name="district" value={selectedDistrict} onChange={handleDistrictChange} className="w-full p-2 border rounded-lg bg-white text-gray-900" disabled={!selectedState || isLoading}>
                                <option value="">Select District</option>
                                {(districtsByState[selectedState] || []).map(d => <option key={d} value={d}>{d}</option>)}
                            </select>
                        </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3 items-end">
                        <div className="md:col-span-2">
                            <label className="block text-sm font-medium text-gray-700 mb-1">Commodity</label>
                            <input
                                type="text"
                                placeholder="e.g. Rice, Cotton, Tomato"
                                value={selectedCommodity}
                                onChange={handleCommodityChange}
                                className="w-full p-2 border rounded-lg bg-white text-gray-900"
                            />
                        </div>
                         <button onClick={handleFetchPrices} className="w-full md:w-auto p-2 bg-green-600 text-white rounded-lg font-bold hover:bg-green-700 disabled:bg-gray-400" disabled={isLoading || !selectedState || !selectedDistrict || !selectedCommodity}>
                            Get Prices
                        </button>
                    </div>
                    {error && !initialLoad && <p className="text-sm text-red-500 mt-2">{error}</p>}
                    <div className="relative group mt-3 flex items-center text-xs text-gray-500 cursor-pointer">
                        <InfoIcon className="w-4 h-4 mr-1"/>
                        What is Modal Price?
                        <div className="absolute bottom-full mb-2 w-64 bg-gray-800 text-white text-xs rounded py-2 px-3 opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-10 shadow-lg">
                           The Modal Price is the price at which most of the trading took place for a commodity on a particular day.
                        </div>
                    </div>
                </div>

                <main className="flex-1 overflow-y-auto p-4">
                    {initialLoad && isLoading ? (
                         <div className="flex justify-center items-center h-64">
                            <div className="w-8 h-8 border-4 border-green-500 border-t-transparent rounded-full animate-spin"></div>
                            <p className="ml-4 text-gray-600">Loading states & districts...</p>
                        </div>
                    ) : (
                        renderContent()
                    )}
                </main>
            </div>
            <style>{`
                .fade-in-right { animation: fadeInRight 0.3s ease-out; }
                @keyframes fadeInRight { from { opacity: 0; transform: translateX(100px); } to { opacity: 1; transform: translateX(0); } }
            `}</style>
        </div>
    );
};