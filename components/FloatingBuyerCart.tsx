import React from 'react';
import { ChevronRightIcon } from './Icons';

interface CartItem {
    id: string;
    image: string;
    price: number;
    quantity: number;
}

interface FloatingBuyerCartProps {
    items: CartItem[];
    onViewCart: () => void;
}

export const FloatingBuyerCart: React.FC<FloatingBuyerCartProps> = ({ items, onViewCart }) => {
    if (!items || items.length === 0) return null;

    const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
    const totalPrice = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const displayItems = items.slice(0, 3);

    return (
        <div className="fixed bottom-[80px] left-0 right-0 px-4 z-50 animate-fade-in pointer-events-none font-['Plus_Jakarta_Sans']">
            <div
                className="max-w-md mx-auto bg-[#ea580c] hover:bg-[#c2410c] text-white rounded-full shadow-[0_8px_30px_rgba(234,88,12,0.4)] flex items-center justify-between p-3 cursor-pointer transition-colors pointer-events-auto backdrop-blur-sm"
                onClick={onViewCart}
            >
                <div className="flex items-center gap-3">
                    {/* Item Image Overlap Stack */}
                    <div className="flex -space-x-2 pl-1">
                        {displayItems.map((item, idx) => (
                            <img
                                key={item.id}
                                src={item.image}
                                alt="cart item"
                                className={`w-10 h-10 rounded-full border-2 border-[#ea580c] object-cover bg-white shadow-sm`}
                                style={{ zIndex: 30 - idx * 10 }}
                            />
                        ))}
                    </div>

                    <div className="flex flex-col ml-1">
                        <span className="text-[10px] font-bold leading-none tracking-wider text-orange-100 uppercase">
                            {totalItems} Item{totalItems > 1 ? 's' : ''}
                        </span>
                        <span className="text-sm font-black mt-1">₹{totalPrice.toLocaleString()}</span>
                    </div>
                </div>

                <div className="flex items-center text-sm font-bold gap-1 pr-2 pl-3 bg-white/20 py-2 rounded-full backdrop-blur-md">
                    View Cart <ChevronRightIcon className="w-4 h-4 ml-1" />
                </div>
            </div>
        </div>
    );
};
