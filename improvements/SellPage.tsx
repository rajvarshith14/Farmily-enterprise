
import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { LocationInfo } from '../types';
import { getMandiPrices } from '../services/geminiService';

type User = {
  id: string;
  name: string;
  farmerId: string;
  phone: string;
  location: string;
};

type MandiPrices = {
    min?: number;
    max?: number;
    unit?: string;
}

interface SellPageProps {
    locationInfo: LocationInfo | null;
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

export const SellPage: React.FC<SellPageProps> = ({ locationInfo }) => {
    const [currentUser, setCurrentUser] = useState<User | null>(null);
    const [view, setView] = useState<'login' | 'register' | 'sell'>('login');
    const [currentStep, setCurrentStep] = useState(1);
    const [userListings, setUserListings] = useState<any[]>([]);
    
    // Centralized state for the form
    const [formData, setFormData] = useState(initialFormData);
    
    const [mandiPriceInfo, setMandiPriceInfo] = useState<MandiPrices | null>(null);
    const [isLoading, setIsLoading] = useState(false);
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

        const fallbackPriceData = mockPrices[formData.commodity] || { min: 10, max: 50, unit: 'kg' };

        if (!locationInfo?.state || !locationInfo.city) {
            console.warn("Location not available. Using estimated prices.");
            setMandiPriceInfo(fallbackPriceData);
            setPriceWarning("Using estimated prices as your location is unavailable.");
            return;
        }

        setIsLoading(true);
        setPriceWarning(null);
        
        try {
            const mandiResults = await getMandiPrices(locationInfo.state, locationInfo.city, apiCommodityName);

            const prices = mandiResults
                .map(record => parseFloat(record.modal_price))
                .filter(price => !isNaN(price) && price > 0);

            if (!mandiResults || mandiResults.length === 0 || prices.length === 0) {
                setPriceWarning(`Could not fetch live prices for ${apiCommodityName}. Using an estimated range.`);
                setMandiPriceInfo(fallbackPriceData);
                return;
            }
            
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

        } catch (error) {
            console.error("Error fetching or processing mandi prices:", error);
            setMandiPriceInfo(fallbackPriceData);
            setPriceWarning(`Could not fetch live prices for ${apiCommodityName}. Using an estimated range.`);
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
      const allListings = JSON.parse(localStorage.getItem('farmilyListings') || '[]');
      const filteredListings = allListings.filter((listing: any) => 
        listing.farmerId === currentUser.farmerId && listing.status === 'active'
      );
      setUserListings(filteredListings);
    }, [currentUser]);

    useEffect(() => {
        const savedUser = localStorage.getItem('farmilyUser');
        if (savedUser) {
            const user = JSON.parse(savedUser);
            setCurrentUser(user);
            setView('sell');
        }
    }, []);

    useEffect(() => {
        if(view === 'sell' && currentUser) {
            loadUserListings();
            setFormData(prev => ({...prev, sellerLocation: currentUser.location }));
        }
    }, [view, currentUser, loadUserListings]);


    const login = () => {
      const farmerId = (document.getElementById('farmerId') as HTMLInputElement).value;
      const password = (document.getElementById('password') as HTMLInputElement).value;
      if (!farmerId || !password) { alert('Please enter your Farmer ID and password'); return; }
      setIsLoading(true);
      setTimeout(() => {
        const users = JSON.parse(localStorage.getItem('farmilyUsers') || '[]');
        const user = users.find((u: any) => u.farmerId === farmerId && u.password === password);
        if (user) {
          setCurrentUser(user);
          localStorage.setItem('farmilyUser', JSON.stringify(user));
          setView('sell');
        } else { 
          alert('Invalid Farmer ID or password'); 
        }
        setIsLoading(false);
      }, 1000);
    };

    const register = () => {
        const name = (document.getElementById('regName') as HTMLInputElement).value;
        const farmerId = (document.getElementById('regFarmerId') as HTMLInputElement).value;
        const phone = (document.getElementById('regPhone') as HTMLInputElement).value;
        const password = (document.getElementById('regPassword') as HTMLInputElement).value;
        const confirmPassword = (document.getElementById('regConfirmPassword') as HTMLInputElement).value;
        if (!name || !farmerId || !phone || !password) { alert('Please fill in all fields'); return; }
        if (password !== confirmPassword) { alert('Passwords do not match'); return; }
        setIsLoading(true);
        setTimeout(() => {
          const users = JSON.parse(localStorage.getItem('farmilyUsers') || '[]');
          if (users.some((u: any) => u.farmerId === farmerId)) {
            setIsLoading(false);
            alert('A user with this Farmer ID already exists');
            return;
          }
          const newUser = { id: Date.now().toString(), name, farmerId, phone, password, location: 'Nalgonda, Telangana' };
          users.push(newUser);
          localStorage.setItem('farmilyUsers', JSON.stringify(users));
          setCurrentUser(newUser);
          localStorage.setItem('farmilyUser', JSON.stringify(newUser));
          setView('sell');
          setIsLoading(false);
          alert('Registration successful! You are now logged in.');
        }, 1000);
    };

    const logout = () => {
        setCurrentUser(null);
        localStorage.removeItem('farmilyUser');
        setView('login');
    };
    
    const previewPhoto = (event: React.ChangeEvent<HTMLInputElement>, targetId: string) => {
        const file = event.target.files?.[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = (e) => {
            const target = document.getElementById(targetId) as HTMLElement;
            target.innerHTML = `<img src="${e.target?.result}" class="w-full h-full object-cover image-preview">`;
            target.classList.remove('border-dashed', 'border-gray-300');
            target.classList.add('border-solid', 'border-green-200');
            if(e.target?.result) productImages.current[targetId] = e.target.result as string;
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
        if (!formData.price || !mandiPriceInfo?.min || !mandiPriceInfo?.max || Number(formData.price) < mandiPriceInfo.min || Number(formData.price) > mandiPriceInfo.max) {
          alert(`Please set a price between ₹${mandiPriceInfo?.min} and ₹${mandiPriceInfo?.max}`);
          return false;
        }
        return true;
    };

    const validateStep3 = () => {
        const { sellerLocation, sellerPincode, canDeliver, buyerPickup, deliveryCharge, deliveryRadius } = formData;
        if (!sellerLocation || !sellerPincode) { alert('Please enter your location and pincode'); return false; }
        if (!canDeliver && !buyerPickup) { alert('Please select at least one delivery option'); return false; }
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
        const max = mandiPriceInfo?.max ?? Infinity;
        if (isNaN(newPrice) || newPrice < min) newPrice = min;
        else if (newPrice > max) newPrice = max;
        setFormData(prev => ({ ...prev, price: String(newPrice) }));
    };

    const resetForm = useCallback(() => {
        if (!currentUser) return;
        productImages.current = {};
        setFormData({...initialFormData, sellerLocation: currentUser.location});
        
        const imageContainers = ['mainPhoto', 'photo1', 'photo2', 'photo3', 'photo4'];
        imageContainers.forEach(containerId => {
            const container = document.getElementById(containerId) as HTMLElement;
            if(container) {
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
    }, [currentUser]);

    const submitListing = () => {
        if (!currentUser || !formData.agreeTerms) {
          alert('Please agree to the Terms of Service before publishing your listing'); return;
        }
        const { commodity, quantity, price } = formData;
        if (!commodity || !quantity || !price) { alert('Please fill in all required fields'); return; }
        if (!mandiPriceInfo || Number(price) < (mandiPriceInfo.min ?? 0) || Number(price) > (mandiPriceInfo.max ?? Infinity)) {
          alert(`Price must be between ₹${mandiPriceInfo?.min} and ₹${mandiPriceInfo?.max}`); return;
        }
        setIsLoading(true);
        setTimeout(() => {
          const newListing = { ...formData, id: Date.now().toString(), farmerId: currentUser.farmerId, totalValue: parseFloat(totalValue), images: productImages.current, date: new Date().toISOString(), status: 'active' };
          const listings = JSON.parse(localStorage.getItem('farmilyListings') || '[]');
          listings.push(newListing);
          localStorage.setItem('farmilyListings', JSON.stringify(listings));
          loadUserListings();
          resetForm();
          setIsLoading(false);
          alert('Your produce has been listed successfully!');
        }, 800);
    };

    const deleteListing = (listingId: string, confirm = true) => {
        if (confirm && !window.confirm('Are you sure you want to delete this listing?')) return;
        const allListings = JSON.parse(localStorage.getItem('farmilyListings') || '[]');
        const updatedListings = allListings.map((listing: any) => listing.id === listingId ? { ...listing, status: 'deleted' } : listing);
        localStorage.setItem('farmilyListings', JSON.stringify(updatedListings));
        loadUserListings();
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
            deleteListing(listingId, false);
        }, 1000);
    };
    
    const inputStyle = "w-full p-3 rounded-lg bg-green-50 border border-green-200 text-gray-800 placeholder-gray-500 focus:ring-2 focus:ring-green-500 focus:border-transparent";


    if (view === 'login' || view === 'register') {
        return (
            <div className="login-container flex items-center justify-center p-4">
            <div className="bg-white rounded-xl shadow-lg p-6 w-full max-w-md">
              <div className="text-center mb-6">
                <h1 className="text-3xl font-bold text-green-600">Farmily</h1>
                <p className="text-gray-600">Farmer Verification Portal</p>
              </div>
              {view === 'login' ? (
                <div>
                    <h2 className="text-xl font-bold mb-4 text-center text-gray-800">Farmer Login</h2>
                    <div className="space-y-4">
                    <div><label className="block text-sm font-medium text-gray-700 mb-1">Farmer ID</label><input type="text" id="farmerId" className={inputStyle} placeholder="e.g., FARM123456" /></div>
                    <div><label className="block text-sm font-medium text-gray-700 mb-1">Password</label><input type="password" id="password" className={inputStyle} placeholder="Enter password" /></div>
                    <button onClick={login} disabled={isLoading} className="w-full bg-green-600 text-white p-3 rounded-lg font-bold flex items-center justify-center h-12">
                        {isLoading ? <div className="spinner"></div> : 'Login'}
                    </button>
                    <p className="text-center text-sm text-gray-600">Don't have an account? <a href="#" onClick={(e) => { e.preventDefault(); setView('register')}} className="text-green-600 font-medium">Register here</a></p>
                    </div>
                </div>
              ) : (
                <div>
                    <h2 className="text-xl font-bold mb-4 text-center text-gray-800">Farmer Registration</h2>
                    <div className="space-y-4">
                    <div><label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label><input type="text" id="regName" className={inputStyle} placeholder="Enter full name" /></div>
                    <div><label className="block text-sm font-medium text-gray-700 mb-1">Government Farmer ID</label><input type="text" id="regFarmerId" className={inputStyle} placeholder="e.g., FARM123456" /></div>
                    <div><label className="block text-sm font-medium text-gray-700 mb-1">Phone Number</label><input type="tel" id="regPhone" className={inputStyle} placeholder="Enter phone number" /></div>
                    <div><label className="block text-sm font-medium text-gray-700 mb-1">Password</label><input type="password" id="regPassword" className={inputStyle} placeholder="Create a password" /></div>
                    <div><label className="block text-sm font-medium text-gray-700 mb-1">Confirm Password</label><input type="password" id="regConfirmPassword" className={inputStyle} placeholder="Confirm password" /></div>
                    <button onClick={register} disabled={isLoading} className="w-full bg-green-600 text-white p-3 rounded-lg font-bold flex items-center justify-center h-12">
                        {isLoading ? <div className="spinner"></div> : 'Register'}
                    </button>
                    <p className="text-center text-sm text-gray-600">Already have an account? <a href="#" onClick={(e) => { e.preventDefault(); setView('login')}} className="text-green-600 font-medium">Login here</a></p>
                    </div>
                </div>
              )}
            </div>
          </div>
        )
    }

    // Helper to get text from selects for review page
    const getSelectText = (id: string) => {
        const el = document.getElementById(id) as HTMLSelectElement;
        return el ? el.options[el.selectedIndex]?.text : '';
    };

    return (
        <div className="bg-gray-50">
            <header className="bg-gradient-to-r from-green-700 to-green-600 p-4 flex items-center justify-between shadow-md">
                <div className="flex items-center space-x-3">
                    <div className="relative"><img src="https://cdn-icons-png.flaticon.com/512/3135/3135715.png" alt="Farmer" className="w-12 h-12 rounded-full border-2 border-white" /><span className="absolute bottom-0 right-0 bg-yellow-400 text-xs font-bold px-1 rounded-full">PRO</span></div>
                    <div className="text-white">
                    <div className="font-bold">{currentUser?.name}</div>
                    <div className="text-xs flex items-center"><i className="fas fa-location-dot mr-1"></i> <span>{currentUser?.location}</span></div>
                    </div>
                </div>
                <div className="text-white text-3xl font-extrabold" style={{fontFamily: "'Pacifico', cursive"}}>Farmily</div>
                <button onClick={logout} className="bg-white text-green-700 px-3 py-1 rounded-lg text-sm font-bold">Logout</button>
            </header>

            <div className="p-4 max-w-4xl mx-auto pb-24">
                <h1 className="text-2xl font-bold mb-6 text-center text-gray-800">Sell Your Produce</h1>
                
                <div className="farmer-card p-5 mb-6">
                    <div className="flex justify-around mb-8 relative items-start">
                        <div className="absolute top-3.5 left-0 right-0 h-1 bg-gray-200 -z-10"></div>
                        <div className="absolute top-3.5 left-0 h-1 bg-green-500 -z-10 transition-all duration-500" style={{width: `${((currentStep - 1) / 3) * 100}%`}}></div>
                        {[1,2,3,4].map(step => (
                            <div key={step} className="flex flex-col items-center w-20">
                                <div className={`step-indicator ${currentStep > step ? 'completed' : currentStep === step ? 'active' : 'pending'}`}>{step}</div>
                                <span className="text-xs mt-1 text-center font-semibold text-gray-700">{['Product Info', 'Pricing', 'Delivery', 'Review'][step-1]}</span>
                            </div>
                        ))}
                    </div>
                    
                    <div className={currentStep !== 1 ? 'hidden': ''}>
                        <h2 className="text-xl font-bold mb-4 text-gray-800">Product Information</h2>
                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">Product Images</label>
                                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-2">
                                    <div id="mainPhoto" className="relative col-span-2 row-span-2 h-48 bg-gray-100 rounded-lg overflow-hidden border-2 border-dashed border-gray-300 flex flex-col items-center justify-center cursor-pointer"><i className="fas fa-camera text-3xl text-gray-400 mb-2"></i><div className="text-gray-500 text-center px-2">Tap to add main photo<br/><span className="text-xs">(Recommended: 1200x800px)</span></div><input type="file" id="photoUpload" accept="image/*" className="absolute inset-0 opacity-0 w-full h-full cursor-pointer" onChange={e => previewPhoto(e, 'mainPhoto')} /></div>
                                    <div id="photo1" className="relative h-24 bg-gray-100 rounded-lg overflow-hidden border-2 border-dashed border-gray-300 flex items-center justify-center cursor-pointer"><i className="fas fa-plus text-gray-400"></i><input type="file" accept="image/*" className="absolute inset-0 opacity-0 w-full h-full cursor-pointer" onChange={e => previewPhoto(e, 'photo1')} /></div>
                                    <div id="photo2" className="relative h-24 bg-gray-100 rounded-lg overflow-hidden border-2 border-dashed border-gray-300 flex items-center justify-center cursor-pointer"><i className="fas fa-plus text-gray-400"></i><input type="file" accept="image/*" className="absolute inset-0 opacity-0 w-full h-full cursor-pointer" onChange={e => previewPhoto(e, 'photo2')} /></div>
                                    <div id="photo3" className="relative h-24 bg-gray-100 rounded-lg overflow-hidden border-2 border-dashed border-gray-300 flex items-center justify-center cursor-pointer"><i className="fas fa-plus text-gray-400"></i><input type="file" accept="image/*" className="absolute inset-0 opacity-0 w-full h-full cursor-pointer" onChange={e => previewPhoto(e, 'photo3')} /></div>
                                    <div id="photo4" className="relative h-24 bg-gray-100 rounded-lg overflow-hidden border-2 border-dashed border-gray-300 flex items-center justify-center cursor-pointer"><i className="fas fa-plus text-gray-400"></i><input type="file" accept="image/*" className="absolute inset-0 opacity-0 w-full h-full cursor-pointer" onChange={e => previewPhoto(e, 'photo4')} /></div>
                                </div>
                                <div className="text-xs text-gray-500">Add clear photos from different angles (max 5)</div>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div><label className="block text-sm font-medium text-gray-700 mb-1">Product Title*</label><input type="text" id="productTitle" value={formData.productTitle} onChange={handleInputChange} className={inputStyle} placeholder="e.g., Organic Alphonso Mangoes" /></div>
                                <div><label className="block text-sm font-medium text-gray-700 mb-1">Category*</label><select id="productCategory" value={formData.productCategory} onChange={handleInputChange} className={inputStyle}><option value="">Select category</option><option value="fruits">Fruits</option><option value="vegetables">Vegetables</option><option value="grains">Grains & Cereals</option><option value="spices">Spices</option><option value="nuts">Nuts</option><option value="dairy">Dairy Products</option><option value="other">Other</option></select></div>
                            </div>
                            <div><label className="block text-sm font-medium text-gray-700 mb-1">Product Description*</label><textarea id="productDescription" value={formData.productDescription} onChange={handleInputChange} rows={3} className={inputStyle} placeholder="Describe your product..."></textarea></div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
                                <div><label className="block text-sm font-medium text-gray-700 mb-1">Quality Grade*</label><select id="productQuality" value={formData.productQuality} onChange={handleInputChange} className={inputStyle}><option value="">Select quality</option><option value="premium">Grade A (Premium)</option><option value="good">Grade B (Good)</option><option value="standard">Grade C (Standard)</option><option value="organic">Organic Certified</option></select></div>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div><label className="block text-sm font-medium text-gray-700 mb-1">Harvest Date</label><input type="date" id="harvestDate" value={formData.harvestDate} onChange={handleInputChange} className={inputStyle} /></div>
                                <div><label className="block text-sm font-medium text-gray-700 mb-1">Expiry Date (if applicable)</label><input type="date" id="expiryDate" value={formData.expiryDate} onChange={handleInputChange} className={inputStyle} /></div>
                            </div>
                        </div>
                        <div className="flex justify-end mt-6"><button onClick={() => nextStep(2)} className="bg-green-600 text-white px-6 py-2 rounded-lg font-bold">Next: Pricing <i className="fas fa-arrow-right ml-1"></i></button></div>
                    </div>
                    
                    <div className={currentStep !== 2 ? 'hidden': ''}>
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
                                    <div className="bg-blue-50 p-4 rounded-lg mb-4">
                                        <div className="font-bold text-blue-800">Current Mandi Price Range</div>
                                        <div className="text-blue-700 text-lg font-semibold">
                                            ₹{mandiPriceInfo.min} - ₹{mandiPriceInfo.max} per {mandiPriceInfo.unit}
                                        </div>
                                        <div className="text-sm text-blue-600 mt-1">
                                            You must set your price within this range for a fair deal.
                                        </div>
                                    </div>
                                    <div className="space-y-4">
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">Your Price (₹ per {mandiPriceInfo.unit})*</label>
                                            <input type="number" id="price" value={formData.price} onChange={handleInputChange} onBlur={handlePriceInputBlur} className={inputStyle} />
                                            <input type="range" id="priceSlider" min={mandiPriceInfo.min} max={mandiPriceInfo.max} value={formData.price} onChange={handleInputChange} className="price-slider mt-4" />
                                        </div>
                                        <div className="flex justify-between text-sm text-gray-600"><span>Min: ₹{mandiPriceInfo.min}</span><span>Max: ₹{mandiPriceInfo.max}</span></div>
                                        <div className="mt-2"><div className="font-bold text-lg text-gray-800">Total Value: ₹{totalValue}</div></div>
                                    </div>
                                </div>
                            ) : (
                                <div className="text-center p-4 bg-gray-100 rounded-lg">Please select a commodity to see pricing information.</div>
                            )}

                            <div className="mt-4"><label className="block text-sm font-medium text-gray-700 mb-1">Negotiable?</label><div className="flex space-x-4 mt-2"><label className="flex items-center"><input type="radio" name="negotiable" value="yes" checked={formData.negotiable === 'yes'} onChange={e => setFormData(p => ({...p, negotiable: e.target.value}))} className="mr-2" /><span className="text-gray-700">Yes, buyers can negotiate</span></label><label className="flex items-center"><input type="radio" name="negotiable" value="no" checked={formData.negotiable === 'no'} onChange={e => setFormData(p => ({...p, negotiable: e.target.value}))} className="mr-2" /><span className="text-gray-700">Fixed Price</span></label></div></div>
                        </div>
                        <div className="flex justify-between mt-6"><button onClick={() => setCurrentStep(1)} className="border border-gray-400 text-gray-700 px-6 py-2 rounded-lg font-bold"><i className="fas fa-arrow-left mr-1"></i> Back</button><button onClick={() => nextStep(3)} className="bg-green-600 text-white px-6 py-2 rounded-lg font-bold">Next: Delivery <i className="fas fa-arrow-right ml-1"></i></button></div>
                    </div>
                    
                    <div className={currentStep !== 3 ? 'hidden': ''}>
                        <h2 className="text-xl font-bold mb-4 text-gray-800">Delivery Options</h2>
                        <div className="space-y-4">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div><label className="block text-sm font-medium text-gray-700 mb-1">Your Location*</label><input type="text" id="sellerLocation" value={formData.sellerLocation} onChange={handleInputChange} className={inputStyle} placeholder="Enter your city/village" /></div>
                                <div><label className="block text-sm font-medium text-gray-700 mb-1">Pincode*</label><input type="text" id="sellerPincode" value={formData.sellerPincode} onChange={handleInputChange} className={inputStyle} placeholder="Enter pincode" /></div>
                            </div>
                            <div className="space-y-3">
                                <label className="flex items-start p-4 border rounded-lg cursor-pointer hover:bg-gray-50"><input type="checkbox" id="canDeliver" checked={formData.canDeliver} onChange={handleInputChange} className="mt-1 mr-3" /><div className="flex-1"><div className="font-medium text-gray-800">I can deliver</div><div className="text-sm text-gray-600 mt-1">You'll arrange transportation</div><div className={`${!formData.canDeliver ? 'hidden' : ''} mt-3 space-y-3`}><div><label className="block text-sm font-medium text-gray-700 mb-1">Delivery Charges (₹)</label><input type="number" id="deliveryCharge" value={formData.deliveryCharge} onChange={handleInputChange} min="0" className={inputStyle} /></div><div><label className="block text-sm font-medium text-gray-700 mb-1">Delivery Radius (km)</label><input type="number" id="deliveryRadius" value={formData.deliveryRadius} onChange={handleInputChange} min="1" className={inputStyle} /></div><div><label className="block text-sm font-medium text-gray-700 mb-1">Estimated Delivery Time</label><select id="deliveryTime" value={formData.deliveryTime} onChange={handleInputChange} className={inputStyle}><option value="1">Within 1 day</option><option value="2">Within 2 days</option><option value="3">Within 3 days</option><option value="7">Within 1 week</option></select></div></div></div></label>
                                <label className="flex items-start p-4 border rounded-lg cursor-pointer hover:bg-gray-50"><input type="checkbox" id="buyerPickup" checked={formData.buyerPickup} onChange={handleInputChange} className="mt-1 mr-3" /><div><div className="font-medium text-gray-800">Buyer pickup</div><div className="text-sm text-gray-600 mt-1">Buyer will collect from your location</div></div></label>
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
                                    <span className="text-gray-500 col-span-2">Options: <span className="font-semibold text-gray-800">{[formData.canDeliver && 'Seller Delivery', formData.buyerPickup && 'Buyer Pickup'].filter(Boolean).join(', ')}</span></span>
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
