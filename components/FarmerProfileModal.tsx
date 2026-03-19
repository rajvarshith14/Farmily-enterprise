
import React from 'react';
import { MarketFarmer, Review } from '../types';
import { LocationIcon } from './Icons';
import { marketData } from '../data/marketData';

interface FarmerProfileModalProps {
    farmer: MarketFarmer;
    onClose: () => void;
}

const StarRatingDisplay: React.FC<{ rating: number }> = ({ rating }) => (
    <div className="flex text-yellow-400">
        {[1, 2, 3, 4, 5].map((star) => (
            <span key={star}>{star <= rating ? '★' : '☆'}</span>
        ))}
    </div>
);

const VerifiedBadge: React.FC<{ isLarge?: boolean }> = ({ isLarge }) => (
    <div className={`flex items-center font-bold text-green-700 ${isLarge ? 'text-base' : 'text-sm'}`}>
        <svg xmlns="http://www.w3.org/2000/svg" className={`mr-1 ${isLarge ? 'h-5 w-5' : 'h-4 w-4'}`} viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
        </svg>
        Govt-Verified Seller
    </div>
);

export const FarmerProfileModal: React.FC<FarmerProfileModalProps> = ({ farmer, onClose }) => {
    
    const farmerProducts = marketData.products.filter(p => p.farmerId === farmer.id);
    
    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4 fade-in" onClick={onClose}>
            <div className="bg-white rounded-2xl w-full max-w-md shadow-xl max-h-[90vh] flex flex-col" onClick={e => e.stopPropagation()}>
                 <div className="flex justify-between items-center p-4 border-b">
                    <h3 className="font-bold text-lg text-gray-800">Farmer Profile</h3>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-700 p-1 rounded-full">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>

                <div className="p-6 overflow-y-auto">
                    <div className="text-center">
                        <img src={farmer.image} alt={farmer.name} className="w-24 h-24 rounded-full mx-auto border-4 border-green-200 object-cover" />
                        <h2 className="text-2xl font-bold mt-3">{farmer.name}</h2>
                        {farmer.isVerified && <div className="flex justify-center mt-1"><VerifiedBadge isLarge /></div>}
                        <div className="flex items-center justify-center text-sm text-gray-500 mt-1">
                            <LocationIcon className="w-4 h-4 mr-1" />
                            {farmer.location.district}, {farmer.location.state}
                        </div>
                    </div>
                    
                     <div className="flex items-center justify-around my-5 bg-green-50 p-3 rounded-lg text-center">
                        <div>
                            <div className="font-bold text-lg">{farmer.rating.toFixed(1)} ★</div>
                            <div className="text-xs text-gray-500">{farmer.reviews} Reviews</div>
                        </div>
                        <div>
                            <div className="font-bold text-lg">{farmer.salesCount}+</div>
                            <div className="text-xs text-gray-500">Successful Sales</div>
                        </div>
                        <div>
                            <div className="font-bold text-lg">{new Date().getFullYear() - farmer.memberSince} years</div>
                            <div className="text-xs text-gray-500">on Farmily</div>
                        </div>
                    </div>

                    <div>
                        <h4 className="font-bold text-gray-800 mb-2">About {farmer.name.split(' ')[0]}</h4>
                        <p className="text-sm text-gray-600">{farmer.bio}</p>
                    </div>

                    <div className="mt-6">
                        <h4 className="font-bold text-gray-800 mb-3">Customer Reviews</h4>
                        <div className="space-y-4">
                            {farmer.reviewsList && farmer.reviewsList.length > 0 ? (
                                farmer.reviewsList.map((review) => (
                                    <div key={review.id} className="border-b border-gray-100 pb-3 last:border-0">
                                        <div className="flex items-center mb-1">
                                            <img src={review.userImage} className="w-6 h-6 rounded-full mr-2" alt={review.userName} />
                                            <span className="text-sm font-bold text-gray-800">{review.userName}</span>
                                            <span className="ml-auto text-[10px] text-gray-400">{review.date}</span>
                                        </div>
                                        <StarRatingDisplay rating={review.rating} />
                                        <p className="text-sm text-gray-600 mt-1">{review.comment}</p>
                                    </div>
                                ))
                            ) : (
                                <p className="text-sm text-gray-500 italic">No reviews yet for this farmer.</p>
                            )}
                        </div>
                    </div>

                    <div className="mt-6">
                        <h4 className="font-bold text-gray-800 mb-2">Available Products</h4>
                        <div className="space-y-3">
                            {farmerProducts.slice(0, 3).map(product => (
                                <div key={product.id} className="flex items-center bg-gray-100 p-2 rounded-lg">
                                    <img src={product.images[0]} alt={product.name} className="w-12 h-12 rounded-md object-cover mr-3"/>
                                    <div className="flex-1">
                                        <p className="font-semibold text-sm">{product.name}</p>
                                        <p className="text-xs text-green-600 font-bold">₹{product.price} / {product.unit}</p>
                                    </div>
                                </div>
                            ))}
                            {farmerProducts.length === 0 && <p className="text-sm text-gray-500">No other products listed currently.</p>}
                        </div>
                    </div>

                    <button className="w-full mt-6 p-4 bg-green-600 text-white rounded-xl font-bold hover:bg-green-700 shadow-lg">
                        Contact Farmer
                    </button>
                </div>
            </div>
        </div>
    );
};
