
import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { LocationInfo, User } from '../types';
import { getMandiPrices, getRealisticMandiPriceRange, suggestListingDetails, getPincodeForCity } from '../services/geminiService';
import { createListing, deleteListingById, fetchListings } from '../services/apiService';

type MandiPrices = {
    min?: number;
    max?: number;
    unit?: string;
}

interface SellPageProps {
    locationInfo: LocationInfo | null;
    user: User;
    onNavigate: (tab: string) => void;
}

const initialFormData = {
    productTitle: '',
    productCategory: '',
    productDescription: '',
    commodity: '',
    productQuality: '',
    harvestDate: new Date().toISOString().split('T')[0],
    expiryDate: new Date(new Date().setDate(new Date().getDate() + 7)).toISOString().split('T')[0],
    quantity: '10',
    quantityUnit: 'kg',
    minOrder: '1',
    price: '',
    negotiable: 'yes',
    sellerLocation: '',
    sellerPincode: '',
    canDeliver: false,
    buyerPickup: true,
    useDeliveryPartner: false,
    deliveryCharge: '',
    deliveryRadius: '',
    deliveryTime: '2',
    deliveryNotes: '',
    agreeTerms: false,
};

const commodityCategories = {
    'Grains': { rice: 'Rice', wheat: 'Wheat', maize: 'Maize' },
    'Vegetables': { tomato: 'Tomato', potato: 'Potato', onion: 'Onion', brinjal: 'Brinjal', cabbage: 'Cabbage', cauliflower: 'Cauliflower', chilli: 'Chilli' },
    'Fruits': { mango: 'Mango', banana: 'Banana', grapes: 'Grapes', apple: 'Apple', orange: 'Orange' },
    'Commercial Crops': { sugarcane: 'Sugarcane', cotton: 'Cotton', mustard: 'Mustard', soybean: 'Soybean' },
    'Nuts': { cashew: 'Cashewnuts' }
};

export const SellPage: React.FC<SellPageProps> = ({ locationInfo, user: currentUser, onNavigate }) => {
    const [view, setView] = useState<'sell'>('sell');
    const [currentStep, setCurrentStep] = useState(1);
    const [userListings, setUserListings] = useState<any[]>([]);

    // Centralized state for the form
    const [formData, setFormData] = useState(initialFormData);

    const [mandiPriceInfo, setMandiPriceInfo] = useState<MandiPrices | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [isSuggestingDetails, setIsSuggestingDetails] = useState(false);
    const [suggestionAdded, setSuggestionAdded] = useState(false);
    const [isFetchingPincode, setIsFetchingPincode] = useState(false);

    useEffect(() => {
        const fetchSuggestions = async () => {
            if (formData.productCategory && formData.commodity && !formData.productTitle && !suggestionAdded && !isSuggestingDetails) {
                setIsSuggestingDetails(true);
                const { title, description } = await suggestListingDetails(formData.productCategory, formData.commodity);
                if (title || description) {
                    setFormData(prev => ({ ...prev, productTitle: title || prev.productTitle, productDescription: description || prev.productDescription }));
                    setSuggestionAdded(true);
                }
                setIsSuggestingDetails(false);
            }
        };
        fetchSuggestions();
    }, [formData.productCategory, formData.commodity, formData.productTitle, suggestionAdded]);

    useEffect(() => {
        const autoFillPincode = async () => {
            if (formData.sellerLocation && !formData.sellerPincode && locationInfo?.city && locationInfo?.state) {
                setIsFetchingPincode(true);
                const pincode = await getPincodeForCity(locationInfo.city, locationInfo.state);
                if (pincode) {
                    setFormData(prev => ({ ...prev, sellerPincode: pincode }));
                }
                setIsFetchingPincode(false);
            }
        };
        autoFillPincode();
    }, [formData.sellerLocation, formData.sellerPincode, locationInfo]);
    const [priceWarning, setPriceWarning] = useState<string | null>(null);
    const productImages = useRef<Record<string, string>>({});

    const totalValue = useMemo(() => {
        const q = parseFloat(formData.quantity) || 0;
        const p = parseFloat(formData.price) || 0;
        return (q * p).toFixed(2);
    }, [formData.quantity, formData.price]);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const { id, value, type } = e.target;
        const isCheckbox = type === 'checkbox';

        // Special handling for the price slider which has a different ID
        const key = id === 'priceSlider' ? 'price' : id;

        setFormData(prev => ({
            ...prev,
            [key]: isCheckbox ? (e.target as HTMLInputElement).checked : value,
        }));
    };

    const fetchMandiPrices = useCallback(async () => {
        if (!formData.commodity) {
            setMandiPriceInfo(null);
            setPriceWarning(null);
            return;
        }

        const commodityApiMap: { [key: string]: string } = {
            'rice': 'Rice', 'wheat': 'Wheat', 'maize': 'Maize',
            'tomato': 'Tomato', 'potato': 'Potato', 'onion': 'Onion', 'brinjal': 'Brinjal', 'cabbage': 'Cabbage', 'cauliflower': 'Cauliflower', 'chilli': 'Chilli',
            'mango': 'Mango', 'banana': 'Banana', 'grapes': 'Grapes', 'apple': 'Apple', 'orange': 'Orange',
            'sugarcane': 'Sugarcane', 'cotton': 'Cotton', 'mustard': 'Mustard', 'soybean': 'Soybean',
            'cashew': 'Cashewnuts'
        };

        const apiCommodityName = commodityApiMap[formData.commodity] || formData.commodity;

        const mockPrices: Record<string, { min: number, max: number, unit: string }> = {
            'rice': { min: 18, max: 22, unit: 'kg' },
            'wheat': { min: 16, max: 20, unit: 'kg' },
            'tomato': { min: 8, max: 15, unit: 'kg' },
            'potato': { min: 6, max: 9, unit: 'kg' },
            'onion': { min: 9, max: 14, unit: 'kg' },
            'cashew': { min: 500, max: 800, unit: 'kg' },
            'cotton': { min: 55, max: 70, unit: 'kg' },
            'mango': { min: 15, max: 40, unit: 'kg' },
            'banana': { min: 8, max: 12, unit: 'kg' },
            'grapes': { min: 20, max: 35, unit: 'kg' }
        };

        const staticFallbackPriceData = mockPrices[formData.commodity] || { min: 10, max: 50, unit: 'kg' };

        if (!locationInfo?.state || !locationInfo.city) {
            console.warn("Location not available. Using estimated prices.");
            setMandiPriceInfo(staticFallbackPriceData);
            return;
        }

        setIsLoading(true);
        setPriceWarning(null);

        try {
            const prefillStr = localStorage.getItem('farmilyPrefillSellMandi');
            if (prefillStr) {
                const prefill = JSON.parse(prefillStr);
                if (prefill.commodity === formData.commodity && (Date.now() - prefill.timestamp < 3600000)) {
                    setIsLoading(false);
                    return;
                }
            }

            const { data: mandiResults } = await getMandiPrices(locationInfo.state, locationInfo.city, apiCommodityName);
            const prices = mandiResults
                .map(record => parseFloat(record.modal_price))
                .filter(price => !isNaN(price) && price > 0);

            if (mandiResults && mandiResults.length > 0 && prices.length > 0) {
                let minPrice = Math.min(...prices);
                let maxPrice = Math.max(...prices);

                const isQuintalCommodity = ["rice", "cotton", "wheat", "maize", "sugarcane", "mustard", "soybean"].includes(formData.commodity);
                if (isQuintalCommodity && maxPrice > 300) {
                    minPrice /= 100;
                    maxPrice /= 100;
                }

                setMandiPriceInfo({
                    min: Math.floor(minPrice),
                    max: Math.ceil(maxPrice),
                    unit: 'kg'
                });
            } else {
                // If govt API fails, use Gemini to fetch realistic ranges
                const geminiPriceRange = await getRealisticMandiPriceRange(apiCommodityName, locationInfo.state, locationInfo.city);
                setMandiPriceInfo(geminiPriceRange);
            }
        } catch (error) {
            console.error("Error fetching or processing mandi prices:", error);
            const geminiPriceRange = await getRealisticMandiPriceRange(apiCommodityName, locationInfo.state, locationInfo.city);
            setMandiPriceInfo(geminiPriceRange);
        } finally {
            setIsLoading(false);
        }
    }, [formData.commodity, locationInfo]);


    useEffect(() => {
        fetchMandiPrices();
    }, [fetchMandiPrices]);

    useEffect(() => {
        setFormData(prev => ({
            ...prev,
            price: mandiPriceInfo?.min ? String(mandiPriceInfo.min) : '',
        }));
    }, [mandiPriceInfo]);

    const loadUserListings = useCallback(() => {
        if (!currentUser) return;
        fetchListings(currentUser.id || currentUser.farmerId || '')
            .then(({ listings }) => setUserListings(listings))
            .catch((error) => {
                console.error('Failed to load listings from backend.', error);
                setUserListings([]);
            });
    }, [currentUser]);

    useEffect(() => {

        // Check for Mandi Tool prefill
        const prefillStr = localStorage.getItem('farmilyPrefillSellMandi');
        if (prefillStr) {
            try {
                const prefill = JSON.parse(prefillStr);
                // check if it's less than 1 hour old
                if (Date.now() - prefill.timestamp < 3600000) {
                    setFormData(prev => ({
                        ...prev,
                        commodity: prefill.commodity,
                        price: Math.floor((prefill.min + prefill.max) / 2).toString(),
                        quantityUnit: prefill.unit,
                        productCategory: Object.keys(commodityCategories).find(cat =>
                            Object.keys(commodityCategories[cat as keyof typeof commodityCategories]).includes(prefill.commodity)
                        ) || ''
                    }));
                    setMandiPriceInfo({
                        min: prefill.min,
                        max: prefill.max,
                        unit: prefill.unit
                    });
                }
            } catch (e) { }
        }
    }, []);

    useEffect(() => {
        if (view === 'sell' && currentUser) {
            loadUserListings();
            const locationStr = (locationInfo?.city && locationInfo?.state)
                ? `${locationInfo.city}, ${locationInfo.state}`
                : (currentUser.location
                    ? (typeof currentUser.location === 'string' ? currentUser.location : `${currentUser.location.city}, ${currentUser.location.state}`)
                    : '');
            setFormData(prev => ({ ...prev, sellerLocation: locationStr }));
        }
    }, [view, currentUser, loadUserListings, locationInfo]);


    // (Login, Register, Logout functionality removed as we now use global authentication)

    const previewPhoto = (event: React.ChangeEvent<HTMLInputElement>, targetId: string) => {
        const file = event.target.files?.[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = (e) => {
            const target = document.getElementById(targetId) as HTMLElement;
            target.innerHTML = `<img src="${e.target?.result}" class="w-full h-full object-cover image-preview">`;
            target.classList.remove('border-dashed', 'border-gray-300');
            target.classList.add('border-solid', 'border-green-200');
            if (e.target?.result) productImages.current[targetId] = e.target.result as string;
        };
        reader.readAsDataURL(file);
    };

    const validateStep1 = () => {
        const { productTitle, productCategory, commodity, productQuality, productDescription } = formData;
        if (!productTitle || !productCategory || !commodity || !productQuality || !productDescription) {
            alert('Please fill in all required fields in the Product Information section');
            return false;
        }
        return true;
    };

    const validateStep2 = () => {
        if (!formData.quantity || Number(formData.quantity) < 1) {
            alert('Please enter a valid quantity');
            return false;
        }
        if (!formData.price || !mandiPriceInfo?.min || !mandiPriceInfo?.max || Number(formData.price) < mandiPriceInfo.min) {
            alert(`Please set a price of at least ₹${mandiPriceInfo?.min}`);
            return false;
        }
        return true;
    };

    const validateStep3 = () => {
        const { sellerLocation, sellerPincode, canDeliver, buyerPickup, useDeliveryPartner, deliveryCharge, deliveryRadius } = formData;
        if (!sellerLocation || !sellerPincode) { alert('Please enter your location and pincode'); return false; }
        if (!canDeliver && !buyerPickup && !useDeliveryPartner) { alert('Please select at least one delivery option'); return false; }
        if (canDeliver && (!deliveryCharge || !deliveryRadius)) { alert('Please fill in all delivery options'); return false; }
        return true;
    };

    const nextStep = (step: number) => {
        if (step === 2 && !validateStep1()) return;
        if (step === 3 && !validateStep2()) return;
        if (step === 4 && !validateStep3()) return;
        setCurrentStep(step);
    };

    const handlePriceInputBlur = (e: React.FocusEvent<HTMLInputElement>) => {
        let newPrice = parseFloat(e.target.value);
        const min = mandiPriceInfo?.min ?? 0;
        const max = mandiPriceInfo?.max ? mandiPriceInfo.max * 3 : Infinity; // Allow up to 300% for premium organic markup
        if (isNaN(newPrice) || newPrice < min) newPrice = min;
        else if (newPrice > max) newPrice = max;
        setFormData(prev => ({ ...prev, price: String(newPrice) }));
    };

    const resetForm = useCallback(() => {
        if (!currentUser) return;
        productImages.current = {};
        const locationStr = (locationInfo?.city && locationInfo?.state)
            ? `${locationInfo.city}, ${locationInfo.state}`
            : (currentUser.location
                ? (typeof currentUser.location === 'string' ? currentUser.location : `${currentUser.location.city}, ${currentUser.location.state}`)
                : '');
        setFormData({ ...initialFormData, sellerLocation: locationStr });

        const imageContainers = ['mainPhoto', 'photo1', 'photo2', 'photo3', 'photo4'];
        imageContainers.forEach(containerId => {
            const container = document.getElementById(containerId) as HTMLElement;
            if (container) {
                const isMain = containerId === 'mainPhoto';
                container.innerHTML = `
                    <i class="fas ${isMain ? 'fa-camera text-3xl mb-2' : 'fa-plus'} text-gray-400"></i>
                    ${isMain ? `<div class="text-gray-500 text-center px-2">Tap to add main photo<br><span class="text-xs">(Recommended: 1200x800px)</span></div>` : ''}
                    <input type="file" onchange="(e) => previewPhoto(e, '${containerId}')" accept="image/*" class="absolute inset-0 opacity-0 w-full h-full cursor-pointer">
                `;
                container.classList.remove('border-solid', 'border-green-200');
                container.classList.add('border-dashed', 'border-gray-300');
            }
        });
        setCurrentStep(1);
    }, [currentUser, locationInfo]);

    const submitListing = async () => {
        if (!currentUser || !formData.agreeTerms) {
            alert('Please agree to the Terms of Service before publishing your listing'); return;
        }
        const { commodity, quantity, price } = formData;
        if (!commodity || !quantity || !price) { alert('Please fill in all required fields'); return; }
        if (!mandiPriceInfo || Number(price) < (mandiPriceInfo.min ?? 0)) {
            alert(`Price must be at least ₹${mandiPriceInfo?.min}`); return;
        }
        setIsLoading(true);
        try {
            const newListing = {
                ...formData,
                sellerName: currentUser.name,
                totalValue: parseFloat(totalValue),
                images: productImages.current,
            };
            await createListing(newListing);
            loadUserListings();
            resetForm();
            alert('Your produce has been listed successfully!');
        } catch (error) {
            console.error('Failed to publish listing.', error);
            alert(error instanceof Error ? error.message : 'Failed to publish listing.');
        } finally {
            setIsLoading(false);
        }
    };

    const deleteListing = async (listingId: string, confirm = true) => {
        if (confirm && !window.confirm('Are you sure you want to delete this listing?')) return;
        try {
            await deleteListingById(listingId);
            loadUserListings();
        } catch (error) {
            console.error('Failed to delete listing.', error);
            alert(error instanceof Error ? error.message : 'Failed to delete listing.');
        }
    };

    const editListing = (listingId: string) => {
        const listing = userListings.find(l => l.id === listingId);
        if (!listing) return;

        if (listing.images) productImages.current = listing.images;

        setFormData({ ...initialFormData, ...listing });

        if (listing.images) {
            for (const [containerId, imageData] of Object.entries(listing.images)) {
                const container = document.getElementById(containerId);
                if (container) {
                    container.innerHTML = `<img src="${imageData as string}" class="w-full h-full object-cover image-preview">`;
                    container.classList.add('border-solid', 'border-green-200');
                }
            }
        }

        setTimeout(() => {
            document.getElementById('productTitle')?.scrollIntoView({ behavior: 'smooth' });
            void deleteListing(listingId, false);
        }, 1000);
    };

    const inputStyle = "w-full p-3 rounded-lg bg-green-50 border border-green-200 text-gray-800 placeholder-gray-500 focus:ring-2 focus:ring-green-500 focus:border-transparent";




    // Helper to get text from selects for review page
    const getSelectText = (id: string) => {
        const el = document.getElementById(id) as HTMLSelectElement;
        return el ? el.options[el.selectedIndex]?.text : '';
    };

    return (
        <div className="bg-gray-50">
            <header className="bg-gradient-to-r from-green-700 to-green-600 p-4 flex items-center justify-between shadow-md sticky top-0 z-20">
                <div className="flex items-center space-x-3 flex-1">
                    <div className="relative flex-shrink-0 min-w-[40px]">
                        <img src={currentUser?.profileImage || "https://cdn-icons-png.flaticon.com/512/3135/3135715.png"} alt="Farmer" className="w-[40px] h-[40px] md:w-12 md:h-12 min-w-[40px] md:min-w-[48px] flex-shrink-0 rounded-full border-2 border-white object-cover" />
                        <span className="absolute bottom-0 right-[-4px] md:right-0 bg-yellow-400 text-[10px] md:text-xs font-bold px-1 rounded-full z-10">PRO</span>
                    </div>
                    <div className="text-white">
                        <div className="font-bold">{currentUser?.name}</div>
                        <div className="text-xs flex items-center"><i className="fas fa-location-dot mr-1"></i> <span>{locationInfo?.city ? `${locationInfo.city}, ${locationInfo.state}` : (typeof currentUser?.location === 'string' ? currentUser.location : (currentUser?.location ? `${currentUser.location.city}, ${currentUser.location.state}` : 'Location Not Set'))}</span></div>
                    </div>
                </div>
                <div className="flex justify-center flex-1">
                    <img src="/logos/Farmily.png" alt="Farmily" className="h-10 object-contain drop-shadow-md" />
                </div>
                <div className="flex items-center space-x-3 flex-1 justify-end">
                    <button onClick={() => onNavigate('home')} className="bg-white/20 hover:bg-white/30 text-white px-3 py-1.5 rounded-lg text-sm font-bold transition-colors">Close</button>
                </div>
            </header>

            <div className="p-4 max-w-4xl mx-auto pb-24">
                <h1 className="text-2xl font-bold mb-6 text-center text-gray-800">Sell Your Produce</h1>

                <div className="farmer-card p-5 mb-6">
                    <div className="flex justify-around mb-8 relative items-start">
                        <div className="absolute top-3.5 left-0 right-0 h-1 bg-gray-200 -z-10"></div>
                        <div className="absolute top-3.5 left-0 h-1 bg-green-500 -z-10 transition-all duration-500" style={{ width: `${((currentStep - 1) / 3) * 100}%` }}></div>
                        {[1, 2, 3, 4].map(step => (
                            <div key={step} className="flex flex-col items-center w-20">
                                <div className={`step-indicator ${currentStep > step ? 'completed' : currentStep === step ? 'active' : 'pending'}`}>{step}</div>
                                <span className="text-xs mt-1 text-center font-semibold text-gray-700">{['Product Info', 'Pricing', 'Delivery', 'Review'][step - 1]}</span>
                            </div>
                        ))}
                    </div>

                    <div className={currentStep !== 1 ? 'hidden' : ''}>
                        <h2 className="text-xl font-bold mb-4 text-gray-800">Product Information</h2>
                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">Product Images</label>
                                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-2">
                                    <div id="mainPhoto" className="relative col-span-2 row-span-2 h-48 bg-gray-100 rounded-lg overflow-hidden border-2 border-dashed border-gray-300 flex flex-col items-center justify-center cursor-pointer"><i className="fas fa-camera text-3xl text-gray-400 mb-2"></i><div className="text-gray-500 text-center px-2">Tap to add main photo<br /><span className="text-xs">(Recommended: 1200x800px)</span></div><input type="file" id="photoUpload" accept="image/*" className="absolute inset-0 opacity-0 w-full h-full cursor-pointer" onChange={e => previewPhoto(e, 'mainPhoto')} /></div>
                                    <div id="photo1" className="relative h-24 bg-gray-100 rounded-lg overflow-hidden border-2 border-dashed border-gray-300 flex items-center justify-center cursor-pointer"><i className="fas fa-plus text-gray-400"></i><input type="file" accept="image/*" className="absolute inset-0 opacity-0 w-full h-full cursor-pointer" onChange={e => previewPhoto(e, 'photo1')} /></div>
                                    <div id="photo2" className="relative h-24 bg-gray-100 rounded-lg overflow-hidden border-2 border-dashed border-gray-300 flex items-center justify-center cursor-pointer"><i className="fas fa-plus text-gray-400"></i><input type="file" accept="image/*" className="absolute inset-0 opacity-0 w-full h-full cursor-pointer" onChange={e => previewPhoto(e, 'photo2')} /></div>
                                    <div id="photo3" className="relative h-24 bg-gray-100 rounded-lg overflow-hidden border-2 border-dashed border-gray-300 flex items-center justify-center cursor-pointer"><i className="fas fa-plus text-gray-400"></i><input type="file" accept="image/*" className="absolute inset-0 opacity-0 w-full h-full cursor-pointer" onChange={e => previewPhoto(e, 'photo3')} /></div>
                                    <div id="photo4" className="relative h-24 bg-gray-100 rounded-lg overflow-hidden border-2 border-dashed border-gray-300 flex items-center justify-center cursor-pointer"><i className="fas fa-plus text-gray-400"></i><input type="file" accept="image/*" className="absolute inset-0 opacity-0 w-full h-full cursor-pointer" onChange={e => previewPhoto(e, 'photo4')} /></div>
                                </div>
                                <div className="text-xs text-gray-500">Add clear photos from different angles (max 5)</div>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div><label className="block text-sm font-medium text-gray-700 mb-1">Category*</label><select id="productCategory" value={formData.productCategory} onChange={handleInputChange} className={inputStyle}><option value="">Select category</option><option value="fruits">Fruits</option><option value="vegetables">Vegetables</option><option value="grains">Grains & Cereals</option><option value="spices">Spices</option><option value="nuts">Nuts</option><option value="dairy">Dairy Products</option><option value="other">Other</option></select></div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Commodity Type*</label>
                                    <select id="commodity" value={formData.commodity} onChange={handleInputChange} className={inputStyle}>
                                        <option value="">Select commodity</option>
                                        {Object.entries(commodityCategories).map(([category, commodities]) => (
                                            <optgroup label={category} key={category}>
                                                {Object.entries(commodities).map(([value, name]) => (
                                                    <option key={value} value={value}>{name}</option>
                                                ))}
                                            </optgroup>
                                        ))}
                                    </select>
                                </div>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Product Title* {isSuggestingDetails && <span className="text-xs text-green-600 font-normal"><i className="fas fa-magic ml-2 mr-1"></i>Crop Doctor analyzing...</span>}
                                        {suggestionAdded && <span className="text-xs text-green-600 font-normal"><i className="fas fa-sparkles ml-2 mr-1"></i>AI Suggested (Edit if needed)</span>}
                                    </label>
                                    <input type="text" id="productTitle" value={formData.productTitle} onChange={handleInputChange} className={inputStyle} placeholder="e.g., Organic Alphonso Mangoes" />
                                </div>
                                <div><label className="block text-sm font-medium text-gray-700 mb-1">Quality Grade*</label><select id="productQuality" value={formData.productQuality} onChange={handleInputChange} className={inputStyle}><option value="">Select quality</option><option value="premium">Grade A (Premium)</option><option value="good">Grade B (Good)</option><option value="standard">Grade C (Standard)</option><option value="organic">Organic Certified</option></select></div>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Product Description* {suggestionAdded && <span className="text-xs text-green-600 font-normal ml-2"><i className="fas fa-sparkles mr-1"></i>AI Suggested</span>}
                                </label>
                                <textarea id="productDescription" value={formData.productDescription} onChange={handleInputChange} rows={3} className={inputStyle} placeholder="Describe your product..."></textarea>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div><label className="block text-sm font-medium text-gray-700 mb-1">Harvest Date</label><input type="date" id="harvestDate" value={formData.harvestDate} onChange={handleInputChange} className={inputStyle} /></div>
                                <div><label className="block text-sm font-medium text-gray-700 mb-1">Expiry Date (if applicable)</label><input type="date" id="expiryDate" value={formData.expiryDate} onChange={handleInputChange} className={inputStyle} /></div>
                            </div>
                        </div>
                        <div className="flex justify-end mt-6"><button onClick={() => nextStep(2)} className="bg-green-600 text-white px-6 py-2 rounded-lg font-bold">Next: Pricing <i className="fas fa-arrow-right ml-1"></i></button></div>
                    </div>

                    <div className={currentStep !== 2 ? 'hidden' : ''}>
                        <h2 className="text-xl font-bold mb-4 text-gray-800">Pricing & Quantity</h2>
                        <div className="space-y-4">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div><label className="block text-sm font-medium text-gray-700 mb-1">Quantity Available*</label><div className="flex"><input type="number" id="quantity" min="1" value={formData.quantity} onChange={handleInputChange} className="flex-1 p-3 rounded-l-lg bg-green-50 border border-r-0 border-green-200 text-gray-800 placeholder-gray-500 focus:ring-2 focus:ring-green-500 focus:border-transparent" /><select id="quantityUnit" value={formData.quantityUnit} onChange={handleInputChange} className="w-24 p-3 rounded-r-lg bg-green-50 border border-l-0 border-green-200 text-gray-800 focus:ring-2 focus:ring-green-500 focus:border-transparent"><option value="kg">kg</option><option value="quintal">Quintal</option><option value="ton">Ton</option><option value="piece">Piece</option></select></div></div>
                                <div><label className="block text-sm font-medium text-gray-700 mb-1">Minimum Order Quantity</label><input type="number" id="minOrder" min="1" value={formData.minOrder} onChange={handleInputChange} className={inputStyle} /></div>
                            </div>

                            {priceWarning && (
                                <div className="bg-yellow-100 border-l-4 border-yellow-500 text-yellow-700 p-4" role="alert">
                                    <p className="font-bold">Please Note</p>
                                    <p>{priceWarning}</p>
                                </div>
                            )}

                            {isLoading ? (
                                <div className="text-center p-4 bg-gray-100 rounded-lg flex items-center justify-center h-24">
                                    <div className="spinner w-6 h-6 mr-3 border-green-500 border-t-transparent"></div>
                                    <span className="text-gray-600">Fetching live mandi prices for {formData.commodity}...</span>
                                </div>
                            ) : mandiPriceInfo ? (
                                <div>
                                    <div className="bg-blue-50/50 border border-blue-100 p-4 rounded-lg mb-4">
                                        <div className="flex justify-between items-start">
                                            <div>
                                                <div className="font-bold text-gray-800 flex items-center"><i className="fas fa-chart-line text-blue-600 mr-2"></i> Mandi Benchmark Range</div>
                                                <div className="text-gray-900 text-xl font-bold mt-1 shadow-sm">
                                                    ₹{mandiPriceInfo.min} - ₹{mandiPriceInfo.max} <span className="text-sm font-normal text-gray-500">per {mandiPriceInfo.unit}</span>
                                                </div>
                                            </div>
                                            <div className="bg-green-100 text-green-800 px-3 py-1 rounded-full text-xs font-bold border border-green-200">
                                                <i className="fas fa-seedling mr-1"></i> Maximize Profit
                                            </div>
                                        </div>

                                        <div className="mt-3 text-sm text-gray-600">
                                            {Number(formData.price) > (mandiPriceInfo.max ?? Infinity) ? (
                                                <div className="flex items-start text-green-700 p-2 bg-green-50 rounded border border-green-100">
                                                    <i className="fas fa-check-circle mt-0.5 mr-2"></i>
                                                    <p><b>Premium Producer!</b> Pricing above Mandi average is great for organic or properly graded produce.</p>
                                                </div>
                                            ) : (
                                                <div className="p-2 bg-white rounded border border-gray-100 flex items-start">
                                                    <i className="fas fa-info-circle text-blue-500 mt-0.5 mr-2"></i>
                                                    <p>Most farmers list within this range. <b>Tip:</b> High quality (Grade A / Organic) can command 15-30% higher prices.</p>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                    <div className="space-y-4">
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">Your Price (₹ per {mandiPriceInfo.unit})*</label>
                                            <input type="number" id="price" value={formData.price} onChange={handleInputChange} onBlur={handlePriceInputBlur} className={inputStyle} />
                                            <input type="range" id="priceSlider" min={mandiPriceInfo.min} max={mandiPriceInfo.max ? mandiPriceInfo.max * 1.5 : 100} value={formData.price} onChange={handleInputChange} className="price-slider mt-4" />
                                        </div>
                                        <div className="flex justify-between text-sm text-gray-600"><span>Min: ₹{mandiPriceInfo.min}</span><span>Max: ₹{mandiPriceInfo.max}</span></div>
                                        <div className="mt-2"><div className="font-bold text-lg text-gray-800">Total Value: ₹{totalValue}</div></div>
                                    </div>
                                </div>
                            ) : (
                                <div className="text-center p-4 bg-gray-100 rounded-lg">Please select a commodity to see pricing information.</div>
                            )}

                            <div className="mt-4"><label className="block text-sm font-medium text-gray-700 mb-1">Negotiable?</label><div className="flex space-x-4 mt-2"><label className="flex items-center"><input type="radio" name="negotiable" value="yes" checked={formData.negotiable === 'yes'} onChange={e => setFormData(p => ({ ...p, negotiable: e.target.value }))} className="mr-2" /><span className="text-gray-700">Yes, buyers can negotiate</span></label><label className="flex items-center"><input type="radio" name="negotiable" value="no" checked={formData.negotiable === 'no'} onChange={e => setFormData(p => ({ ...p, negotiable: e.target.value }))} className="mr-2" /><span className="text-gray-700">Fixed Price</span></label></div></div>
                        </div>
                        <div className="flex justify-between mt-6"><button onClick={() => setCurrentStep(1)} className="border border-gray-400 text-gray-700 px-6 py-2 rounded-lg font-bold"><i className="fas fa-arrow-left mr-1"></i> Back</button><button onClick={() => nextStep(3)} className="bg-green-600 text-white px-6 py-2 rounded-lg font-bold">Next: Delivery <i className="fas fa-arrow-right ml-1"></i></button></div>
                    </div>

                    <div className={currentStep !== 3 ? 'hidden' : ''}>
                        <h2 className="text-xl font-bold mb-4 text-gray-800">Delivery Options</h2>
                        <div className="space-y-4">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div><label className="block text-sm font-medium text-gray-700 mb-1">Your Location*</label><input type="text" id="sellerLocation" value={formData.sellerLocation} onChange={handleInputChange} className={inputStyle} placeholder="Enter your city/village" /></div>
                                <div><label className="block text-sm font-medium text-gray-700 mb-1">Pincode* {isFetchingPincode && <span className="text-xs text-gray-500 font-normal ml-2"><i className="fas fa-spinner fa-spin mr-1"></i>Auto-filling...</span>}</label><input type="text" id="sellerPincode" value={formData.sellerPincode} onChange={handleInputChange} className={inputStyle} placeholder="Enter pincode" /></div>
                            </div>
                            <div className="space-y-3">
                                <label className="flex items-start p-4 border rounded-lg cursor-pointer hover:bg-gray-50"><input type="checkbox" id="canDeliver" checked={formData.canDeliver} onChange={handleInputChange} className="mt-1 mr-3 text-green-600 focus:ring-green-500 rounded" /><div className="flex-1"><div className="font-medium text-gray-800">I can deliver</div><div className="text-sm text-gray-600 mt-1">You'll arrange transportation</div><div className={`${!formData.canDeliver ? 'hidden' : ''} mt-3 space-y-3`}><div><label className="block text-sm font-medium text-gray-700 mb-1">Delivery Charges (₹)</label><input type="number" id="deliveryCharge" value={formData.deliveryCharge} onChange={handleInputChange} min="0" className={inputStyle} /></div><div><label className="block text-sm font-medium text-gray-700 mb-1">Delivery Radius (km)</label><input type="number" id="deliveryRadius" value={formData.deliveryRadius} onChange={handleInputChange} min="1" className={inputStyle} /></div><div><label className="block text-sm font-medium text-gray-700 mb-1">Estimated Delivery Time</label><select id="deliveryTime" value={formData.deliveryTime} onChange={handleInputChange} className={inputStyle}><option value="1">Within 1 day</option><option value="2">Within 2 days</option><option value="3">Within 3 days</option><option value="7">Within 1 week</option></select></div></div></div></label>
                                <label className="flex items-start p-4 border rounded-lg cursor-pointer hover:bg-gray-50"><input type="checkbox" id="buyerPickup" checked={formData.buyerPickup} onChange={handleInputChange} className="mt-1 mr-3 text-green-600 focus:ring-green-500 rounded" /><div><div className="font-medium text-gray-800">Buyer pickup</div><div className="text-sm text-gray-600 mt-1">Buyer will collect from your location</div></div></label>
                                <label className="flex items-start p-4 border rounded-lg cursor-pointer hover:bg-gray-50"><input type="checkbox" id="useDeliveryPartner" checked={formData.useDeliveryPartner} onChange={handleInputChange} className="mt-1 mr-3 text-green-600 focus:ring-green-500 rounded" /><div><div className="font-medium text-gray-800">Delivery Partner</div><div className="text-sm text-gray-600 mt-1">Partner with local delivery agents to handle bulk produce and NGO deliveries</div></div></label>
                            </div>
                            <div><label className="block text-sm font-medium text-gray-700 mb-1">Additional Delivery Notes</label><textarea id="deliveryNotes" value={formData.deliveryNotes} onChange={handleInputChange} rows={2} className={inputStyle} placeholder="Any special instructions..."></textarea></div>
                        </div>
                        <div className="flex justify-between mt-6"><button onClick={() => setCurrentStep(2)} className="border border-gray-400 text-gray-700 px-6 py-2 rounded-lg font-bold"><i className="fas fa-arrow-left mr-1"></i> Back</button><button onClick={() => nextStep(4)} className="bg-green-600 text-white px-6 py-2 rounded-lg font-bold">Next: Review <i className="fas fa-arrow-right ml-1"></i></button></div>
                    </div>

                    <div className={currentStep !== 4 ? 'hidden' : ''}>
                        <h2 className="text-2xl font-bold mb-6 text-gray-800">Review Your Listing</h2>
                        <div className="space-y-6">
                            <div className="border bg-white rounded-lg p-4">
                                <h3 className="font-bold text-lg mb-3 text-gray-800">Product Summary</h3>
                                {productImages.current.mainPhoto && <img src={productImages.current.mainPhoto} alt="Product" className="w-full h-48 object-cover rounded-lg mb-4" />}
                                <div className="space-y-2 text-sm grid grid-cols-2 gap-x-4 gap-y-2">
                                    <span className="text-gray-500">Title:</span><span className="font-semibold text-gray-800 text-right">{formData.productTitle}</span>
                                    <span className="text-gray-500">Category:</span><span className="font-semibold text-gray-800 text-right">{getSelectText('productCategory')}</span>
                                    <span className="text-gray-500">Commodity:</span><span className="font-semibold text-gray-800 text-right">{formData.commodity && formData.commodity.charAt(0).toUpperCase() + formData.commodity.slice(1)}</span>
                                    <span className="text-gray-500">Quality:</span><span className="font-semibold text-gray-800 text-right">{getSelectText('productQuality')}</span>
                                    <div className="col-span-2 pt-2"><p className="text-gray-500 text-xs mb-1">Description:</p><p className="text-gray-800">{formData.productDescription}</p></div>
                                </div>
                            </div>

                            <div className="border bg-white rounded-lg p-4">
                                <h3 className="font-bold text-lg mb-3 text-gray-800">Pricing & Quantity</h3>
                                <div className="space-y-2 text-sm grid grid-cols-2 gap-x-4 gap-y-2">
                                    <span className="text-gray-500">Quantity:</span><span className="font-semibold text-gray-800 text-right">{formData.quantity} {getSelectText('quantityUnit')}</span>
                                    <span className="text-gray-500">Min Order:</span><span className="font-semibold text-gray-800 text-right">{formData.minOrder} {getSelectText('quantityUnit')}</span>
                                    <span className="text-gray-500">Price:</span><span className="font-semibold text-gray-800 text-right">₹{formData.price} per {mandiPriceInfo?.unit}</span>
                                    <span className="text-gray-500 font-semibold">Total Value:</span><span className="font-bold text-green-700 text-right text-base">₹{totalValue}</span>
                                    <span className="text-gray-500">Negotiable:</span><span className="font-semibold text-gray-800 text-right">{formData.negotiable === 'yes' ? 'Yes' : 'No'}</span>
                                </div>
                            </div>

                            <div className="border bg-white rounded-lg p-4">
                                <h3 className="font-bold text-lg mb-3 text-gray-800">Delivery Information</h3>
                                <div className="space-y-2 text-sm grid grid-cols-2 gap-x-4 gap-y-2">
                                    <span className="text-gray-500">Location:</span><span className="font-semibold text-gray-800 text-right">{formData.sellerLocation}</span>
                                    <span className="text-gray-500">Pincode:</span><span className="font-semibold text-gray-800 text-right">{formData.sellerPincode}</span>
                                    <span className="text-gray-500 col-span-2">Options: <span className="font-semibold text-gray-800">{[formData.canDeliver && 'Seller Delivery', formData.buyerPickup && 'Buyer Pickup', formData.useDeliveryPartner && 'Delivery Partner'].filter(Boolean).join(', ')}</span></span>
                                    {formData.canDeliver && <>
                                        <span className="text-gray-500">Delivery Charges:</span><span className="font-semibold text-gray-800 text-right">₹{formData.deliveryCharge}</span>
                                        <span className="text-gray-500">Delivery Radius:</span><span className="font-semibold text-gray-800 text-right">{formData.deliveryRadius} km</span>
                                        <span className="text-gray-500">Delivery Time:</span><span className="font-semibold text-gray-800 text-right">{getSelectText('deliveryTime')}</span>
                                    </>}
                                    {formData.deliveryNotes && <div className="col-span-2 pt-2"><p className="text-gray-500 text-xs mb-1">Notes:</p><p className="text-gray-800">{formData.deliveryNotes}</p></div>}
                                </div>
                            </div>
                        </div>

                        <div className="bg-yellow-50/70 p-4 rounded-lg mt-6"><label className="flex items-start"><input type="checkbox" id="agreeTerms" checked={formData.agreeTerms} onChange={handleInputChange} className="mt-1 mr-3 h-5 w-5 rounded text-green-600 focus:ring-green-500" /><div><div className="font-medium text-gray-800">I agree to the <a href="#" className="text-green-600 underline">Terms of Service</a></div><div className="text-sm text-gray-600 mt-1">By checking this, you confirm all information is accurate and agree to sell through Farmily.</div></div></label></div>
                        <div className="flex justify-between mt-6">
                            <button onClick={() => setCurrentStep(3)} className="border border-gray-400 text-gray-700 px-6 py-2 rounded-lg font-bold"><i className="fas fa-arrow-left mr-1"></i> Back</button>
                            <button id="submitListingBtn" onClick={submitListing} className="bg-green-600 text-white px-6 py-2 rounded-lg font-bold disabled:bg-gray-400 flex items-center justify-center h-11 w-44" disabled={!formData.agreeTerms || isLoading}>
                                {isLoading ? <div className="spinner"></div> : 'Publish Listing'}
                            </button>
                        </div>
                    </div>

                </div>

                <div>
                    <h2 className="text-xl font-bold mb-4 text-gray-800">Your Active Listings</h2>
                    <div className="space-y-4">
                        {userListings.length === 0 ? (
                            <div className="text-center py-5 text-gray-500">You don't have any active listings yet.</div>
                        ) : (
                            userListings.map(listing => (
                                <div key={listing.id} className="farmer-card p-4">
                                    <div className="flex flex-col md:flex-row gap-4">
                                        <div className="md:w-1/4"><img src={listing.images?.mainPhoto || 'https://placehold.co/600x400/e2e8f0/e2e8f0'} className="w-full h-32 object-cover rounded-lg" alt={listing.title} /></div>
                                        <div className="md:w-2/4">
                                            <h3 className="font-bold text-lg capitalize">{listing.title}</h3>
                                            <p className="text-gray-600">{listing.quantity} {listing.unit} at ₹{listing.price}/{listing.unit}</p>
                                            <p className="text-green-600 font-bold">Total: ₹{listing.totalValue.toFixed(2)}</p>
                                            <div className="flex flex-wrap gap-1 mt-1"><span className="bg-green-100 text-green-800 text-xs px-2 py-1 rounded">{listing.category}</span><span className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded">{listing.quality}</span>{listing.negotiable && <span className="bg-yellow-100 text-yellow-800 text-xs px-2 py-1 rounded">Negotiable</span>}</div>
                                            <p className="text-xs text-gray-500 mt-1">Listed on: {new Date(listing.date).toLocaleDateString()}</p>
                                        </div>
                                        <div className="md:w-1/4 flex md:flex-col justify-end gap-2">
                                            <button onClick={() => editListing(listing.id)} className="bg-blue-100 text-blue-600 p-2 rounded-lg flex-1 md:flex-none"><i className="fas fa-edit mr-1"></i> Edit</button>
                                            <button onClick={() => deleteListing(listing.id)} className="bg-red-100 text-red-600 p-2 rounded-lg flex-1 md:flex-none"><i className="fas fa-trash mr-1"></i> Delete</button>
                                        </div>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};
