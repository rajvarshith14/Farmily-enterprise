
import React, { useState, useEffect } from 'react';
import { marketData } from '../data/marketData';
import { ProductCategory, MarketFarmer, MarketProduct, CartItem, LocationInfo } from '../types';
import { ProductCard } from './ProductCard';
import { MarketSlideshow } from './MarketSlideshow';
import { FarmerProfileModal } from './FarmerProfileModal';
import { ProductDetailModal } from './ProductDetailModal';
import { CartIcon, MandiPricesIcon, FruitIcon, VegetableIcon, GrainsIcon, SeedsIcon, PesticidesIcon, TractorIcon, MicrophoneIcon } from './Icons';
import { fetchMarketplace } from '../services/apiService';

interface FarmersMarketProps {
    onBack: () => void;
    cart: CartItem[];
    onAddToCart: (product: MarketProduct, quantity: number) => void;
    onOpenCart: () => void;
    wishlist: MarketProduct[];
    onToggleWishlist: (product: MarketProduct) => void;
    productToShow: MarketProduct | null;
    onProductModalClose: () => void;
    initialFilter: { type: 'category' | 'search', value: string } | null;
    onInitialFilterConsumed: () => void;
    locationInfo: LocationInfo | null;
    onRequestLocation?: () => Promise<void>;
}

export const FarmersMarket: React.FC<FarmersMarketProps> = ({
    onBack, cart, onAddToCart, onOpenCart, wishlist, onToggleWishlist,
    productToShow, onProductModalClose, initialFilter, onInitialFilterConsumed, locationInfo, onRequestLocation
}) => {
    const mergeById = <T extends { id: string | number; name?: string }>(primary: T[], secondary: T[]) => {
        const items = new Map<string | number, T>();
        const names = new Set<string>();
        primary.forEach((item) => {
            items.set(item.id, item);
            if (item.name) names.add(item.name.toLowerCase());
        });
        secondary.forEach((item) => {
            const normalizedName = item.name?.toLowerCase();
            if (!items.has(item.id) && (!normalizedName || !names.has(normalizedName))) {
                items.set(item.id, item);
                if (normalizedName) names.add(normalizedName);
            }
        });
        return Array.from(items.values());
    };

    const [selectedCategory, setSelectedCategory] = useState<ProductCategory | 'All'>('All');
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedProduct, setSelectedProduct] = useState<MarketProduct | null>(null);
    const [selectedFarmer, setSelectedFarmer] = useState<MarketFarmer | null>(null);
    const [sortBy, setSortBy] = useState<'price_asc' | 'price_desc' | 'freshness' | 'distance'>('freshness');
    const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
    const [showFilters, setShowFilters] = useState(false);
    const [isListening, setIsListening] = useState(false);

    // Advanced Filter States
    const [filterVerification, setFilterVerification] = useState('All Sellers');
    const [filterQuality, setFilterQuality] = useState('Any Grade');
    const [filterCertification, setFilterCertification] = useState('All');
    const [filterRadius, setFilterRadius] = useState('Anywhere');

    const [allProducts, setAllProducts] = useState<MarketProduct[]>(marketData.products);
    const [allFarmers, setAllFarmers] = useState<MarketFarmer[]>(marketData.farmers);

    useEffect(() => {
        const loadMarketplace = async () => {
            try {
                const data = await fetchMarketplace();
                setAllProducts(mergeById(marketData.products, data.products));
                setAllFarmers(mergeById(marketData.farmers, data.farmers));
            } catch (error) {
                console.error('Failed to load marketplace from backend, falling back to local data.', error);
                setAllProducts(marketData.products);
                setAllFarmers(marketData.farmers);
            }
        };

        loadMarketplace();
    }, []);

    const categoriesWithIcons = [
        { name: 'All', icon: '🛒', category: 'All' as const },
        { name: 'Fruits', icon: '🍎', category: 'Fruits' as const },
        { name: 'Vegetables', icon: '🥬', category: 'Vegetables' as const },
        { name: 'Grains', icon: '🌾', category: 'Grains' as const },
        { name: 'Spices', icon: '🌶️', category: 'Spices' as const },
        { name: 'Seeds', icon: '🌱', category: 'Seeds' as const },
        { name: 'Pesticides', icon: '🧪', category: 'Pesticides' as const },
        { name: 'Fertilizers', icon: '🪴', category: 'Fertilizers' as const },
        { name: 'Machinery', icon: '🚜', category: 'Machinery' as const },
        { name: 'Organic Produce', icon: '🌿', category: 'Organic Produce' as const },
        { name: 'Storage & Packaging', icon: '📦', category: 'Storage & Packaging' as const },
        { name: 'Farm Tools & Parts', icon: '🛠️', category: 'Farm Tools & Parts' as const },
        { name: 'Marketplace Offers', icon: '🏷️', category: 'Marketplace Offers' as const },
    ];

    useEffect(() => {
        if (productToShow) {
            setSelectedProduct(productToShow);
        }
    }, [productToShow]);

    useEffect(() => {
        if (initialFilter) {
            if (initialFilter.type === 'category') {
                setSelectedCategory(initialFilter.value as ProductCategory | 'All');
                setSearchTerm('');
            } else {
                setSearchTerm(initialFilter.value);
                setSelectedCategory('All');
            }
            onInitialFilterConsumed();
        }
    }, [initialFilter, onInitialFilterConsumed]);

    const handleVoiceSearch = () => {
        setIsListening(true);
        // Simulate Bhashini STT
        setTimeout(() => {
            setSearchTerm('Tomato');
            setIsListening(false);
        }, 2000);
    };

    const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number) => {
        const R = 6371; // Radius of the earth in km
        const dLat = (lat2 - lat1) * (Math.PI / 180);
        const dLon = (lon2 - lon1) * (Math.PI / 180);
        const a =
            Math.sin(dLat / 2) * Math.sin(dLat / 2) +
            Math.cos(lat1 * (Math.PI / 180)) * Math.cos(lat2 * (Math.PI / 180)) *
            Math.sin(dLon / 2) * Math.sin(dLon / 2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        return R * c; // Distance in km
    };

    let filteredProducts = allProducts.filter(product => {
        const categoryMatch = selectedCategory === 'All' || product.category === selectedCategory;
        const searchMatch = product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            product.category.toLowerCase().includes(searchTerm.toLowerCase());

        const farmer = allFarmers.find(f => f.id === product.farmerId);

        // Advanced Filters
        let verificationMatch = true;
        if (filterVerification === 'Verified Farmers Only') verificationMatch = !!farmer?.isVerified;
        if (filterVerification === 'FPOs / Aggregators') verificationMatch = !!farmer?.isFpo;

        let qualityMatch = true;
        if (filterQuality === 'Grade A / Premium') qualityMatch = product.grade === 'A' || product.grade === 'Premium';
        if (filterQuality === 'Assayed Lots Only') qualityMatch = !!product.assay?.assayed;

        let certificationMatch = true;
        if (filterCertification === 'Organic Certified') certificationMatch = !!product.isOrganic;

        // Radius is mocked for now, assuming all match if 'Anywhere'
        let radiusMatch = true;
        if (filterRadius !== 'Anywhere') {
            // Mock logic: randomly filter out some if radius is selected just to show it works
            radiusMatch = product.id % 2 === 0;
        }

        return categoryMatch && searchMatch && verificationMatch && qualityMatch && certificationMatch && radiusMatch;
    });

    // Sorting logic
    filteredProducts.sort((a, b) => {
        if (sortBy === 'price_asc') return a.price - b.price;
        if (sortBy === 'price_desc') return b.price - a.price;
        if (sortBy === 'freshness') return new Date(b.dateListed).getTime() - new Date(a.dateListed).getTime();
        if (sortBy === 'distance') {
            if (!locationInfo?.lat || !locationInfo?.lon) return 0;
            const distA = a.location?.lat && a.location?.lng ? calculateDistance(locationInfo.lat, locationInfo.lon, a.location.lat, a.location.lng) : Infinity;
            const distB = b.location?.lat && b.location?.lng ? calculateDistance(locationInfo.lat, locationInfo.lon, b.location.lat, b.location.lng) : Infinity;
            return distA - distB;
        }
        return 0; // Default
    });

    const handleViewFarmer = (farmer: MarketFarmer) => {
        setSelectedFarmer(farmer);
    };

    const cartItemCount = cart.reduce((sum, item) => sum + item.quantity, 0);

    return (
        <div className="flex flex-col h-full bg-gray-50">
            {/* Header */}
            <header className="bg-white p-4 flex items-center justify-between shadow-sm sticky top-0 z-20">
                <button onClick={onBack} className="p-2 -ml-2 rounded-full hover:bg-gray-100">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-gray-700" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                    </svg>
                </button>
                <h1 className="text-xl font-bold text-gray-800">Farmers Market</h1>
                <button onClick={onOpenCart} className="relative p-2 rounded-full hover:bg-gray-100">
                    <CartIcon className="w-6 h-6 text-gray-700" />
                    {cartItemCount > 0 && (
                        <span className="absolute top-0 right-0 bg-red-500 text-white rounded-full w-4 h-4 text-xs flex items-center justify-center">{cartItemCount}</span>
                    )}
                </button>
            </header>

            {/* Main Content with Sidebar */}
            <div className="flex flex-1 overflow-hidden">
                {/* Category Sidebar */}
                <aside className="w-24 bg-white flex-shrink-0 overflow-y-auto border-r hidden md:flex flex-col items-center pt-4 pb-24">
                    <nav className="flex flex-col w-full px-2 gap-2 pb-6">
                        {categoriesWithIcons.map((cat) => (
                            <button
                                key={cat.name}
                                onClick={() => setSelectedCategory(cat.category)}
                                className={`flex flex-col items-center justify-center p-3 rounded-2xl w-full transition-all ${selectedCategory === cat.category
                                    ? 'bg-green-50 border border-green-200 shadow-sm'
                                    : 'text-gray-500 hover:bg-gray-50 border border-transparent'
                                    }`}
                            >
                                <span className="text-2xl mb-1">{cat.icon}</span>
                                <span className={`text-[10px] font-semibold text-center leading-tight ${selectedCategory === cat.category ? 'text-green-700' : 'text-gray-600'}`}>{cat.name}</span>
                            </button>
                        ))}
                    </nav>
                </aside>

                {/* Scrollable Main Content */}
                <main className="flex-1 overflow-y-auto p-4 space-y-4 pb-40 md:pb-24">
                    {/* Slideshow */}
                    <MarketSlideshow onDealClick={(category) => {
                        if (category && category !== 'All') {
                            setSelectedCategory(category as any);
                            setSearchTerm('');
                        } else {
                            setSelectedCategory('All');
                        }
                    }} />

                    {/* Search & Filter Bar */}
                    <div className="flex flex-col gap-3">
                        <div className="flex gap-2">
                            <div className="relative flex-1">
                                <input
                                    type="text"
                                    placeholder="Search crops, inputs..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="w-full p-3 pl-10 pr-12 border border-gray-300 rounded-xl bg-white focus:ring-2 focus:ring-green-500 outline-none"
                                />
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                                </svg>
                                <button
                                    onClick={handleVoiceSearch}
                                    className={`absolute right-2 top-1/2 -translate-y-1/2 p-1.5 rounded-lg transition-colors ${isListening ? 'bg-red-100 text-red-500 animate-pulse' : 'bg-gray-100 text-gray-500 hover:bg-gray-200'}`}
                                >
                                    <MicrophoneIcon className="w-5 h-5" />
                                </button>
                            </div>
                            <button
                                onClick={() => setShowFilters(!showFilters)}
                                className={`p-3 rounded-xl border flex items-center justify-center transition-colors ${showFilters ? 'bg-green-50 border-green-500 text-green-700' : 'bg-white border-gray-300 text-gray-600 hover:bg-gray-50'}`}
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
                                </svg>
                            </button>
                        </div>

                        {/* Mobile Categories (Horizontal Scroll) */}
                        <div className="md:hidden flex gap-3 overflow-x-auto pb-2 no-scrollbar -mx-4 px-4">
                            {categoriesWithIcons.map((cat) => (
                                <button
                                    key={cat.name}
                                    onClick={() => setSelectedCategory(cat.category)}
                                    className={`flex flex-col items-center flex-shrink-0 w-20 p-2 rounded-2xl transition-all ${selectedCategory === cat.category
                                        ? 'bg-green-50 border border-green-200 shadow-sm'
                                        : 'bg-white border border-gray-100 hover:bg-gray-50 shadow-sm'
                                        }`}
                                >
                                    <span className="text-2xl mb-1">{cat.icon}</span>
                                    <span className={`text-[10px] font-semibold ${selectedCategory === cat.category ? 'text-green-700' : 'text-gray-600'}`}>{cat.name}</span>
                                </button>
                            ))}
                        </div>

                        {/* Advanced Filters & Sort */}
                        <div className="flex justify-between items-center bg-white p-2 rounded-xl border border-gray-200 shadow-sm">
                            <div className="flex items-center gap-2">
                                <span className="text-xs text-gray-500 font-medium ml-2">Sort by:</span>
                                <select
                                    value={sortBy}
                                    onChange={(e) => setSortBy(e.target.value as any)}
                                    className="text-sm border-none bg-transparent font-semibold text-gray-800 focus:ring-0 cursor-pointer outline-none"
                                >
                                    <option value="freshness">Freshness (Newest)</option>
                                    <option value="price_asc">Price (Low to High)</option>
                                    <option value="price_desc">Price (High to Low)</option>
                                    <option value="distance" disabled={!locationInfo?.lat || !locationInfo?.lon}>
                                        Distance (Nearest)
                                    </option>
                                </select>
                                {(!locationInfo?.lat || !locationInfo?.lon) && onRequestLocation && (
                                    <button
                                        onClick={onRequestLocation}
                                        className="text-[10px] text-blue-600 hover:text-blue-800 underline ml-1"
                                    >
                                        Enable Location
                                    </button>
                                )}
                            </div>
                            <div className="flex bg-gray-100 rounded-lg p-1">
                                <button
                                    onClick={() => setViewMode('grid')}
                                    className={`p-1.5 rounded-md transition-colors ${viewMode === 'grid' ? 'bg-white shadow-sm text-green-600' : 'text-gray-400 hover:text-gray-600'}`}
                                >
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
                                    </svg>
                                </button>
                                <button
                                    onClick={() => setViewMode('list')}
                                    className={`p-1.5 rounded-md transition-colors ${viewMode === 'list' ? 'bg-white shadow-sm text-green-600' : 'text-gray-400 hover:text-gray-600'}`}
                                >
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                                    </svg>
                                </button>
                            </div>
                        </div>

                        {/* Expandable Filter Panel */}
                        {showFilters && (
                            <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm grid grid-cols-2 gap-4 animate-fade-in">
                                <div>
                                    <label className="block text-xs font-bold text-gray-500 mb-1">Verification</label>
                                    <select
                                        value={filterVerification}
                                        onChange={(e) => setFilterVerification(e.target.value)}
                                        className="w-full p-2 border rounded-lg text-sm bg-gray-50"
                                    >
                                        <option>All Sellers</option>
                                        <option>Verified Farmers Only</option>
                                        <option>FPOs / Aggregators</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-gray-500 mb-1">Quality</label>
                                    <select
                                        value={filterQuality}
                                        onChange={(e) => setFilterQuality(e.target.value)}
                                        className="w-full p-2 border rounded-lg text-sm bg-gray-50"
                                    >
                                        <option>Any Grade</option>
                                        <option>Grade A / Premium</option>
                                        <option>Assayed Lots Only</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-gray-500 mb-1">Certification</label>
                                    <select
                                        value={filterCertification}
                                        onChange={(e) => setFilterCertification(e.target.value)}
                                        className="w-full p-2 border rounded-lg text-sm bg-gray-50"
                                    >
                                        <option>All</option>
                                        <option>Organic Certified</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-gray-500 mb-1">Radius</label>
                                    <select
                                        value={filterRadius}
                                        onChange={(e) => setFilterRadius(e.target.value)}
                                        className="w-full p-2 border rounded-lg text-sm bg-gray-50"
                                    >
                                        <option>Anywhere</option>
                                        <option>Within 50 km</option>
                                        <option>Within 100 km</option>
                                    </select>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Product Grid/List */}
                    {filteredProducts.length > 0 ? (
                        <div className={viewMode === 'grid' ? "grid grid-cols-2 lg:grid-cols-3 gap-3" : "flex flex-col gap-3"}>
                            {filteredProducts.map(product => {
                                const distance = locationInfo?.lat && locationInfo?.lon && product.location?.lat && product.location?.lng
                                    ? calculateDistance(locationInfo.lat, locationInfo.lon, product.location.lat, product.location.lng)
                                    : undefined;
                                return (
                                    <div key={product.id} className={viewMode === 'list' ? "w-full" : ""}>
                                        <ProductCard
                                            product={product}
                                            onClick={setSelectedProduct}
                                            isWishlisted={wishlist.some(item => item.id === product.id)}
                                            onToggleWishlist={onToggleWishlist}
                                            onAddToCart={onAddToCart}
                                            distance={distance}
                                        />
                                    </div>
                                );
                            })}
                        </div>
                    ) : (
                        <div className="flex flex-col items-center justify-center py-16 bg-white rounded-2xl border border-gray-100 shadow-sm">
                            <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mb-4">
                                <span className="text-4xl">🔍</span>
                            </div>
                            <h3 className="font-bold text-gray-800 text-lg mb-1">No products found</h3>
                            <p className="text-sm text-gray-500 mb-6 text-center max-w-xs">We couldn't find any products matching your current search or filters.</p>
                            <button
                                onClick={() => {
                                    setSearchTerm('');
                                    setSelectedCategory('All');
                                    setShowFilters(false);
                                    setFilterVerification('All Sellers');
                                    setFilterQuality('Any Grade');
                                    setFilterCertification('All');
                                    setFilterRadius('Anywhere');
                                }}
                                className="bg-green-100 text-green-700 font-semibold px-6 py-2.5 rounded-full hover:bg-green-200 transition-colors"
                            >
                                Clear all filters
                            </button>
                        </div>
                    )}
                </main>
            </div>

            {selectedProduct && (
                <ProductDetailModal
                    product={selectedProduct}
                    onClose={() => {
                        setSelectedProduct(null);
                        onProductModalClose();
                    }}
                    onAddToCart={onAddToCart}
                    onViewFarmer={handleViewFarmer}
                    isWishlisted={wishlist.some(item => item.id === selectedProduct.id)}
                    onToggleWishlist={onToggleWishlist}
                />
            )}

            {selectedFarmer && (
                <FarmerProfileModal farmer={selectedFarmer} onClose={() => setSelectedFarmer(null)} />
            )}
        </div>
    );
};
