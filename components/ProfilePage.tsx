
import React, { useEffect, useRef, useState } from 'react';
import { User, MarketProduct, UserRole } from '../types';
import Chart from 'chart.js/auto';
import { TractorIcon, CartIcon, EditIcon, CogIcon, UpArrowIcon, CalendarIcon, HeartIcon, ExpertChatIcon, LocationIcon, HomeIcon } from './Icons';
import { EditProfileModal } from './EditProfileModal';
import { SettingsPage } from './SettingsPage';
import { WishlistPage } from './WishlistPage';
import { ReviewModal } from './ReviewModal';
import { fetchListings, updateProfile } from '../services/apiService';

const ProfileHeader: React.FC<{ title: string, role: string, icon: React.ReactNode }> = ({ title, role, icon }) => (
    <div className="flex justify-between items-center mb-4">
        <h1 className="text-3xl font-bold text-gray-800">{title}</h1>
        <div className="bg-green-100 text-green-800 text-sm font-bold px-4 py-2 rounded-full flex items-center gap-2">
            {icon}
            {role}
        </div>
    </div>
);

const ProfileSidebar: React.FC<{ data: any; onEditClick: () => void; onSettingsClick: () => void; }> = ({ data, onEditClick, onSettingsClick }) => (
    <div className="bg-white rounded-xl shadow-md p-5 h-fit">
        <div className="text-center">
            <img src={data.profileImage} alt="Profile" className="w-28 h-28 rounded-full mx-auto border-4 border-green-200" />
            <h2 className="text-2xl font-bold mt-3 text-gray-800">{data.name}</h2>
            <p className="text-gray-500">{data.location}</p>
            <div className="text-sm text-gray-400 mt-2 flex items-center justify-center">
                <CalendarIcon className="w-4 h-4 mr-1" /> Member since: {data.memberSince}
            </div>
        </div>
        <div className="mt-6 flex gap-2">
            <button onClick={onEditClick} className="flex-1 bg-green-600 text-white px-4 py-2 rounded-lg font-bold flex items-center justify-center gap-2 hover:bg-green-700">
                <EditIcon className="w-5 h-5" /> Edit
            </button>
            <button onClick={onSettingsClick} className="flex-1 bg-gray-200 text-gray-700 px-4 py-2 rounded-lg font-bold flex items-center justify-center gap-2 hover:bg-gray-300">
                <CogIcon className="w-5 h-5" /> Settings
            </button>
        </div>
    </div>
);

const AnalyticsCard: React.FC<{ data: any }> = ({ data }) => {
    const chartRef = useRef<HTMLCanvasElement>(null);
    const chartInstance = useRef<Chart | null>(null);

    useEffect(() => {
        if (chartRef.current) {
            if (chartInstance.current) {
                chartInstance.current.destroy();
            }
            const ctx = chartRef.current.getContext('2d');
            if (ctx) {
                chartInstance.current = new Chart(ctx, {
                    type: 'line',
                    data: {
                        labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
                        datasets: [{
                            label: 'Monthly Revenue (₹)',
                            data: data.revenueChartData,
                            borderColor: '#16a34a', // green-600
                            backgroundColor: 'rgba(22, 163, 74, 0.1)',
                            borderWidth: 2,
                            fill: true,
                            tension: 0.4
                        }]
                    },
                    options: {
                        responsive: true,
                        maintainAspectRatio: false,
                        plugins: { legend: { display: false } },
                        scales: { y: { beginAtZero: false }, x: { grid: { display: false } } }
                    }
                });
            }
        }
        return () => {
            if (chartInstance.current) {
                chartInstance.current.destroy();
            }
        }
    }, [data.revenueChartData]);

    const analyticsItems = [
        { label: "Monthly Revenue", value: `₹${data.monthlyRevenue.value.toLocaleString('en-IN')}`, change: data.monthlyRevenue.change },
        { label: "Products Sold", value: data.productsSold.value, change: data.productsSold.change },
        { label: "Customer Rating", value: `${data.customerRating.value}/5`, sub: `from ${data.customerRating.reviews} reviews` },
        { label: "Repeat Customers", value: `${data.repeatCustomers.value}%`, change: data.repeatCustomers.change },
    ];

    return (
        <div className="bg-white rounded-xl shadow-md p-5">
            <h2 className="text-xl font-bold text-gray-800 mb-4">Performance Analytics</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {analyticsItems.map(item => (
                    <div key={item.label} className="bg-gray-50 rounded-lg p-3 text-center">
                        <p className="text-xs text-gray-500">{item.label}</p>
                        <p className="text-2xl font-bold text-green-600 my-1">{item.value}</p>
                        {item.change ? <p className="text-xs text-gray-500 flex items-center justify-center"><UpArrowIcon className="w-3 h-3 text-green-500 mr-1" />+{item.change}% vs last month</p> : <p className="text-xs text-gray-500">{item.sub}</p>}
                    </div>
                ))}
            </div>
            <div className="h-48 mt-4"><canvas ref={chartRef}></canvas></div>
        </div>
    );
};


export const ProfilePage: React.FC<{
    user: any;
    setUser: (user: any) => void;
    userRole: UserRole;
    onSwitchRole: React.Dispatch<React.SetStateAction<UserRole>>;
    onLogout: () => void;
    wishlist: MarketProduct[];
    onToggleWishlist: (product: MarketProduct) => void;
    onViewProduct: (product: MarketProduct) => void;
    onAddToCart: (product: MarketProduct, quantity: number) => void;
}> = ({ user, setUser, userRole, onSwitchRole, onLogout, wishlist, onToggleWishlist, onViewProduct, onAddToCart }) => {
    const [view, setView] = useState<'profile' | 'settings'>('profile');
    const [profileView, setProfileView] = useState<'main' | 'wishlist'>('main');
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [activeListings, setActiveListings] = useState<any[]>([]);
    const [selectedOrderForReview, setSelectedOrderForReview] = useState<any | null>(null);

    useEffect(() => {
        if (userRole === 'farmer' && (user.farmerId || user.id)) {
            fetchListings(user.id || user.farmerId)
                .then(({ listings }) => setActiveListings(listings))
                .catch((error) => {
                    console.error('Failed to load active listings.', error);
                    setActiveListings([]);
                });
        }
    }, [user, userRole]);

    useEffect(() => {
        const handleSettingsLang = () => {
            setView('settings');
            setTimeout(() => {
                window.dispatchEvent(new CustomEvent('farmily-focus-language'));
            }, 100);
        };
        window.addEventListener('farmily-open-settings-language', handleSettingsLang);
        return () => window.removeEventListener('farmily-open-settings-language', handleSettingsLang);
    }, []);

    const handleSaveProfile = async (updatedProfile: any) => {
        try {
            const { user: savedUser } = await updateProfile({
                name: updatedProfile.name,
                bio: updatedProfile.bio,
                profileImage: updatedProfile.profileImage,
                location: {
                    city: updatedProfile.location.split(',')[0]?.trim() || '',
                    state: updatedProfile.location.split(',')[1]?.trim() || '',
                },
            });
            setUser(savedUser);
            localStorage.setItem('farmily_user', JSON.stringify(savedUser));
            alert('Profile updated successfully!');
            setIsEditModalOpen(false);
        } catch (error) {
            alert(error instanceof Error ? error.message : 'Failed to update profile.');
        }
    };

    const handleReviewSubmit = (rating: number, comment: string) => {
        console.log('Submitted review:', { farmer: selectedOrderForReview.farm, rating, comment });
        alert(`Thank you for rating ${selectedOrderForReview.farm}! Your review has been submitted.`);
        setSelectedOrderForReview(null);
    };

    const profileDataForDisplay = {
        name: user?.name || 'User',
        location: user?.location && typeof user.location === 'object'
            ? `${user.location.city || ''}, ${user.location.state || ''}`
            : (typeof user?.location === 'string' ? user.location : 'Location not set'),
        memberSince: user?.memberSince || 'Recently joined',
        profileImage: user?.profileImage || 'https://cdn-icons-png.flaticon.com/512/3135/3135715.png',
        bio: user?.bio || 'No bio provided.',
    };

    if (view === 'settings') {
        return <SettingsPage user={user} setUser={setUser} onBack={() => setView('profile')} onLogout={onLogout} />;
    }

    if (profileView === 'wishlist') {
        return <WishlistPage
            wishlist={wishlist}
            onToggleWishlist={onToggleWishlist}
            onViewProduct={onViewProduct}
            onAddToCart={onAddToCart}
            onBack={() => setProfileView('main')}
        />;
    }

    if (userRole === 'farmer') {
        return (
            <>
                <div className="p-4 md:p-6 pb-24">
                    <div className="flex justify-center mb-4">
                        <button
                            onClick={() => onSwitchRole('buyer' as UserRole)}
                            className="bg-orange-500 text-white px-4 py-2 rounded-full shadow-lg text-sm font-semibold hover:bg-orange-600 transition-colors"
                        >
                            Switch to Customer View
                        </button>
                    </div>
                    <ProfileHeader title="Your Profile" role="Farmer" icon={<TractorIcon className="w-5 h-5" />} />
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        <div className="lg:col-span-1 space-y-6">
                            <ProfileSidebar
                                data={profileDataForDisplay}
                                onEditClick={() => setIsEditModalOpen(true)}
                                onSettingsClick={() => setView('settings')}
                            />
                            <div className="bg-green-700 text-white rounded-xl shadow-md p-5 text-center">
                                <h3 className="font-semibold">Total Earnings</h3>
                                <div className="text-4xl font-bold my-2">₹{(user?.farmerData?.earnings?.total || 0).toLocaleString('en-IN')}</div>
                                <div className="text-sm opacity-80">({user?.farmerData?.earnings?.period || 'This month'})</div>
                            </div>
                            <div className="bg-white rounded-xl shadow-md p-5 cursor-pointer hover:bg-gray-50" onClick={() => setProfileView('wishlist')}>
                                <div className="flex justify-between items-center">
                                    <h3 className="text-lg font-bold text-gray-800 flex items-center"><HeartIcon className="w-5 h-5 mr-2 text-red-500" /> My Wishlist</h3>
                                    <span className="bg-red-100 text-red-700 font-bold text-sm px-2 py-1 rounded-full">{wishlist.length}</span>
                                </div>
                                <p className="text-sm text-gray-500 mt-2">View products you've saved for later.</p>
                            </div>
                        </div>
                        <div className="lg:col-span-2 space-y-6">
                            {user?.farmerData?.analytics && <AnalyticsCard data={user.farmerData.analytics} />}
                            <div className="bg-white rounded-xl shadow-md p-5">
                                <h2 className="text-xl font-bold text-gray-800 mb-4">Active Listings</h2>
                                {activeListings.length > 0 ? (
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        {activeListings.map((item: any) => (
                                            <div key={item.id} className="border rounded-lg overflow-hidden group">
                                                <img src={item.images?.mainPhoto || 'https://placehold.co/600x400/e2e8f0/e2e8f0'} alt={item.productTitle} className="h-32 w-full object-cover" />
                                                <div className="p-3">
                                                    <h3 className="font-bold">{item.productTitle}</h3>
                                                    <p className="text-sm text-gray-500 line-clamp-2">{item.productDescription}</p>
                                                    <div className="flex justify-between items-center mt-2">
                                                        <p className="font-bold text-green-600">₹{item.price}/{item.quantityUnit}</p>
                                                        <span className={`text-xs font-bold px-2 py-1 rounded-full ${item.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}>
                                                            {item.status}
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <p className="text-center text-gray-500 py-4">You have no active listings. Go to the 'Sell' tab to add your produce!</p>
                                )}
                            </div>
                            <div className="bg-white rounded-xl shadow-md p-5">
                                <h2 className="text-xl font-bold text-gray-800 mb-4">Track My Products</h2>
                                <div className="space-y-3">
                                    {(user?.farmerData?.tracking || []).map((item: any) => (
                                        <div key={item.id} className="flex items-center p-2 rounded-lg hover:bg-gray-50">
                                            <div className="flex-1">
                                                <h3 className="font-semibold">{item.name}</h3>
                                                <p className="text-sm text-gray-500">Order {item.order} to {item.destination}</p>
                                            </div>
                                            <div className={`font-bold text-sm ${item.status === 'Delivered' ? 'text-green-600' : 'text-orange-500'}`}>{item.status}</div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {isEditModalOpen && (
                    <EditProfileModal
                        user={profileDataForDisplay}
                        onClose={() => setIsEditModalOpen(false)}
                        onSave={handleSaveProfile}
                    />
                )}
            </>
        )
    }

    // Other Roles View
    const roleConfig: Record<UserRole, { title: string, icon: React.ReactNode, color: string }> = {
        farmer: { title: 'Farmer Profile', icon: <TractorIcon className="w-5 h-5" />, color: 'bg-green-600' },
        buyer: { title: 'Buyer Profile', icon: <CartIcon className="w-5 h-5" />, color: 'bg-blue-600' },
        expert: { title: 'Expert Profile', icon: <ExpertChatIcon className="w-5 h-5" />, color: 'bg-purple-600' },
        delivery_partner: { title: 'Delivery Profile', icon: <LocationIcon className="w-5 h-5" />, color: 'bg-orange-600' },
        storage_partner: { title: 'Storage Profile', icon: <HomeIcon className="w-5 h-5" />, color: 'bg-teal-600' }
    };

    const currentRoleConfig = roleConfig[userRole] || roleConfig.buyer;

    return (
        <>
            <div className="p-4 md:p-6 pb-24">
                <div className="flex justify-center mb-4">
                    <button
                        onClick={() => onSwitchRole('farmer')}
                        className="bg-orange-500 text-white px-4 py-2 rounded-full shadow-lg text-sm font-semibold hover:bg-orange-600 transition-colors"
                    >
                        Switch to Farmer View
                    </button>
                </div>
                <ProfileHeader title={currentRoleConfig.title} role={currentRoleConfig.title.split(' ')[0]} icon={currentRoleConfig.icon} />
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    <div className="lg:col-span-1 space-y-6">
                        <ProfileSidebar
                            data={profileDataForDisplay}
                            onEditClick={() => setIsEditModalOpen(true)}
                            onSettingsClick={() => setView('settings')}
                        />
                        {userRole === 'buyer' && user?.customerData && (
                            <>
                                <div className={`${currentRoleConfig.color} text-white rounded-xl shadow-md p-5 text-center`}>
                                    <h3 className="font-semibold">Total Spending</h3>
                                    <div className="text-4xl font-bold my-2">₹{(user.customerData.spending?.total || 0).toLocaleString('en-IN')}</div>
                                    <div className="text-sm opacity-80">({user.customerData.spending?.period || 'This month'})</div>
                                </div>
                                <div className="bg-white rounded-xl shadow-md p-5">
                                    <h3 className="font-bold text-gray-800 mb-2">My Favorites</h3>
                                    <div className="flex flex-wrap gap-2">
                                        {(user.customerData.activeOrders?.favorites || []).map((tag: string) => <span key={tag} className="bg-blue-100 text-blue-800 text-sm px-3 py-1 rounded-full">{tag}</span>)}
                                    </div>
                                </div>
                                <div className="bg-white rounded-xl shadow-md p-5 cursor-pointer hover:bg-gray-50" onClick={() => setProfileView('wishlist')}>
                                    <div className="flex justify-between items-center">
                                        <h3 className="text-lg font-bold text-gray-800 flex items-center"><HeartIcon className="w-5 h-5 mr-2 text-red-500" /> My Wishlist</h3>
                                        <span className="bg-red-100 text-red-700 font-bold text-sm px-2 py-1 rounded-full">{wishlist.length}</span>
                                    </div>
                                    <p className="text-sm text-gray-500 mt-2">View products you've saved for later.</p>
                                </div>
                            </>
                        )}
                        {userRole !== 'buyer' && (
                            <div className={`${currentRoleConfig.color} text-white rounded-xl shadow-md p-5 text-center`}>
                                <h3 className="font-semibold">Status</h3>
                                <div className="text-2xl font-bold my-2">Active</div>
                                <div className="text-sm opacity-80">Ready for requests</div>
                            </div>
                        )}
                    </div>
                    <div className="lg:col-span-2 space-y-6">
                        {userRole === 'buyer' && user?.customerData && (
                            <div className="bg-white rounded-xl shadow-md p-5">
                                <h2 className="text-xl font-bold text-gray-800 mb-4">Order History</h2>
                                <div className="space-y-4">
                                    {(user.customerData.orderHistory || []).map((order: any) => (
                                        <div key={order.id} className="flex flex-col border-b border-gray-100 pb-4 last:border-0 last:pb-0">
                                            <div className="flex items-center gap-4 p-2 rounded-lg hover:bg-gray-50">
                                                <img src={order.image} alt={order.name} className="w-16 h-16 rounded-lg object-cover" />
                                                <div className="flex-1">
                                                    <h3 className="font-bold">{order.name}</h3>
                                                    <p className="text-sm text-gray-500">From: {order.farm}</p>
                                                    <p className="text-xs text-gray-400">{new Date(order.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
                                                </div>
                                                <div className="text-right">
                                                    <p className="font-bold text-lg text-gray-800">₹{order.price.toLocaleString('en-IN')}</p>
                                                    <span className={`text-xs font-bold px-2 py-1 rounded-full ${order.status === 'Delivered' ? 'bg-green-100 text-green-800' : 'bg-orange-100 text-orange-800'}`}>{order.status}</span>
                                                </div>
                                            </div>
                                            {order.status === 'Delivered' && (
                                                <button
                                                    onClick={() => setSelectedOrderForReview(order)}
                                                    className="mt-2 self-end text-xs font-bold text-green-600 bg-green-50 px-3 py-1 rounded-full border border-green-200 hover:bg-green-100 transition-colors"
                                                >
                                                    Rate Farmer
                                                </button>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                        {userRole !== 'buyer' && (
                            <div className="bg-white rounded-xl shadow-md p-5">
                                <h2 className="text-xl font-bold text-gray-800 mb-4">Recent Activity</h2>
                                <p className="text-gray-500">No recent activity to show.</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {isEditModalOpen && (
                <EditProfileModal
                    user={profileDataForDisplay}
                    onClose={() => setIsEditModalOpen(false)}
                    onSave={handleSaveProfile}
                />
            )}

            {selectedOrderForReview && (
                <ReviewModal
                    farmerName={selectedOrderForReview.farm}
                    onClose={() => setSelectedOrderForReview(null)}
                    onSubmit={handleReviewSubmit}
                />
            )}
        </>
    );
};
