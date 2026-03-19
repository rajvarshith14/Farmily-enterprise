import React from 'react';
import { MarketProduct } from '../types';
import { ProductCard } from './ProductCard';
import { BackArrowIcon, HeartIcon } from './Icons';

interface WishlistPageProps {
    wishlist: MarketProduct[];
    onToggleWishlist: (product: MarketProduct) => void;
    onViewProduct: (product: MarketProduct) => void;
    onAddToCart: (product: MarketProduct, quantity: number) => void;
    onBack: () => void;
}

export const WishlistPage: React.FC<WishlistPageProps> = ({ wishlist, onToggleWishlist, onViewProduct, onAddToCart, onBack }) => {
    return (
        <div className="p-4 md:p-6 pb-24 bg-gray-50 min-h-screen">
            <header className="flex items-center mb-6">
                 <button onClick={onBack} className="p-2 rounded-full hover:bg-gray-200 mr-4">
                    <BackArrowIcon className="w-6 h-6 text-gray-700" />
                </button>
                <h1 className="text-3xl font-bold text-gray-800 flex items-center">
                    <HeartIcon className="w-8 h-8 text-red-500 mr-3" filled />
                    My Wishlist
                </h1>
            </header>
            
            {wishlist.length === 0 ? (
                <div className="text-center py-20">
                    <HeartIcon className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                    <h2 className="text-xl font-bold text-gray-700">Your Wishlist is Empty</h2>
                    <p className="text-gray-500 mt-2">Tap the heart icon on products to save them for later.</p>
                </div>
            ) : (
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                    {wishlist.map(product => (
                        <ProductCard 
                            key={product.id}
                            product={product}
                            onClick={onViewProduct}
                            isWishlisted={true} // Always true on this page
                            onToggleWishlist={onToggleWishlist}
                            onAddToCart={onAddToCart}
                        />
                    ))}
                </div>
            )}
        </div>
    );
};
