
import React, { useState } from 'react';
import { CartItem } from '../types';
import { marketData } from '../data/marketData';
import { ShieldCheckIcon } from './Icons';
import { createOrder } from '../services/apiService';

interface CartModalProps {
    cart: CartItem[];
    onClose: () => void;
    onUpdateQuantity: (productId: number, newQuantity: number) => void;
    onRemove: (productId: number) => void;
}

const PaymentMethodButton: React.FC<{ icon: React.ReactNode; label: string; selected?: boolean; onClick?: () => void }> = ({ icon, label, selected, onClick }) => (
    <button 
        onClick={onClick}
        className={`flex-1 flex flex-col items-center justify-center p-3 border rounded-xl transition-colors ${selected ? 'bg-green-50 border-green-500 text-green-700 shadow-sm' : 'hover:bg-gray-50 text-gray-600 border-gray-200'}`}
    >
        <span className="text-2xl mb-1">{icon}</span>
        <span className="text-[10px] font-bold uppercase tracking-wider">{label}</span>
    </button>
);

export const CartModal: React.FC<CartModalProps> = ({ cart, onClose, onUpdateQuantity, onRemove }) => {
    const [paymentMethod, setPaymentMethod] = useState<'escrow' | 'upi' | 'card' | 'cash'>('escrow');
    const [isProcessing, setIsProcessing] = useState(false);

    const subtotal = cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
    
    // Bulk discount logic
    const totalQuantity = cart.reduce((sum, item) => sum + item.quantity, 0);
    const bulkDiscount = totalQuantity > 100 ? subtotal * 0.05 : 0; // 5% off for > 100 units
    
    const deliveryFee = subtotal > 0 ? 500 : 0; // Base logistics fee
    const platformFee = subtotal * 0.01; // 1% platform fee
    
    const total = subtotal - bulkDiscount + deliveryFee + platformFee;

    const handleCheckout = async () => {
        setIsProcessing(true);
        try {
            await createOrder({
                items: cart,
                paymentMethod,
                subtotal,
                bulkDiscount,
                deliveryFee,
                platformFee,
                total
            });
            setIsProcessing(false);
            if (paymentMethod === 'escrow') {
                alert("Funds secured in Escrow. The seller will be notified to ship the order. Funds will be released upon successful delivery and quality check.");
            } else {
                alert("Order placed successfully! You can track your order in the dashboard.");
            }
            onClose();
        } catch (error) {
            setIsProcessing(false);
            alert(error instanceof Error ? error.message : 'Failed to place order.');
        }
    };

    return (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in">
            <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl max-h-[90vh] flex flex-col overflow-hidden">
                <header className="flex justify-between items-center p-4 border-b border-gray-100 bg-gray-50/50">
                    <h3 className="font-bold text-lg text-gray-800 flex items-center gap-2">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
                        </svg>
                        Checkout ({totalQuantity} items)
                    </h3>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-700 p-1 rounded-full hover:bg-gray-100 transition-colors">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </header>

                <main className="flex-1 overflow-y-auto p-4 space-y-3">
                    {cart.length === 0 ? (
                        <div className="text-center py-16 flex flex-col items-center">
                            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                                </svg>
                            </div>
                            <p className="font-bold text-gray-800 text-lg">Your cart is empty</p>
                            <p className="text-sm text-gray-500 mt-1">Discover fresh produce in the market.</p>
                        </div>
                    ) : (
                        cart.map(({ product, quantity }) => {
                            const farmer = marketData.farmers.find(f => f.id === product.farmerId);
                            return (
                                <div key={product.id} className="bg-white border border-gray-100 p-3 rounded-xl flex gap-3 shadow-sm">
                                    <img src={product.images[0]} alt={product.name} className="w-20 h-20 rounded-lg object-cover border border-gray-100" />
                                    <div className="flex-1 flex flex-col justify-between">
                                        <div>
                                            <div className="flex justify-between items-start">
                                                <h4 className="font-bold text-sm text-gray-800 leading-tight">{product.name}</h4>
                                                <button onClick={() => onRemove(product.id)} className="text-gray-400 hover:text-red-500 p-1 -mt-1 -mr-1">
                                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                                    </svg>
                                                </button>
                                            </div>
                                            <p className="text-[10px] text-gray-500 mt-0.5 flex items-center gap-1">
                                                Sold by: <span className="font-medium text-gray-700">{farmer?.name || 'Unknown'}</span>
                                            </p>
                                        </div>
                                        <div className="flex items-end justify-between mt-2">
                                            <div className="flex items-center bg-gray-50 border border-gray-200 rounded-lg h-8">
                                                <button onClick={() => onUpdateQuantity(product.id, quantity - 1)} className="px-2.5 h-full text-gray-600 hover:bg-gray-100 hover:text-gray-900 rounded-l-lg transition-colors font-medium">-</button>
                                                <span className="px-2 text-xs font-bold text-gray-800 min-w-[2rem] text-center">{quantity}</span>
                                                <button onClick={() => onUpdateQuantity(product.id, quantity + 1)} className="px-2.5 h-full text-gray-600 hover:bg-gray-100 hover:text-gray-900 rounded-r-lg transition-colors font-medium">+</button>
                                            </div>
                                            <div className="text-right">
                                                <p className="text-sm font-black text-green-700">₹{(product.price * quantity).toLocaleString()}</p>
                                                <p className="text-[9px] text-gray-400">₹{product.price}/{product.unit}</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )
                        })
                    )}
                </main>

                {cart.length > 0 && (
                     <footer className="p-4 border-t border-gray-100 bg-gray-50/50 space-y-4">
                         <div className="bg-white p-3 rounded-xl border border-gray-100 shadow-sm space-y-2 text-sm">
                             <div className="flex justify-between text-gray-600">
                                 <span>Subtotal</span> 
                                 <span className="font-medium text-gray-800">₹{subtotal.toLocaleString()}</span>
                             </div>
                             {bulkDiscount > 0 && (
                                 <div className="flex justify-between text-green-600 text-xs font-medium">
                                     <span>Bulk Discount (5%)</span> 
                                     <span>-₹{bulkDiscount.toLocaleString()}</span>
                                 </div>
                             )}
                             <div className="flex justify-between text-gray-600 text-xs">
                                 <span>Logistics & Handling</span> 
                                 <span className="font-medium text-gray-800">₹{deliveryFee.toLocaleString()}</span>
                             </div>
                             <div className="flex justify-between text-gray-600 text-xs">
                                 <span>Platform Fee (1%)</span> 
                                 <span className="font-medium text-gray-800">₹{platformFee.toLocaleString()}</span>
                             </div>
                             <div className="pt-2 mt-2 border-t border-gray-100 flex justify-between items-center">
                                 <span className="font-bold text-gray-800">Total Amount</span> 
                                 <span className="text-lg font-black text-green-700">₹{total.toLocaleString()}</span>
                             </div>
                         </div>

                         <div>
                            <h4 className="font-bold text-xs text-gray-500 uppercase tracking-wider mb-2 ml-1">Payment Method</h4>
                            <div className="flex gap-2">
                                <PaymentMethodButton 
                                    icon={<ShieldCheckIcon className="w-6 h-6" />} 
                                    label="Escrow" 
                                    selected={paymentMethod === 'escrow'}
                                    onClick={() => setPaymentMethod('escrow')}
                                />
                                <PaymentMethodButton 
                                    icon="📱" 
                                    label="UPI" 
                                    selected={paymentMethod === 'upi'}
                                    onClick={() => setPaymentMethod('upi')}
                                />
                                <PaymentMethodButton 
                                    icon="💳" 
                                    label="Card" 
                                    selected={paymentMethod === 'card'}
                                    onClick={() => setPaymentMethod('card')}
                                />
                            </div>
                            {paymentMethod === 'escrow' && (
                                <p className="text-[10px] text-gray-500 mt-2 ml-1 flex items-start gap-1">
                                    <ShieldCheckIcon className="w-3 h-3 text-green-600 flex-shrink-0 mt-0.5" />
                                    Funds are held securely until delivery is confirmed and quality is verified.
                                </p>
                            )}
                         </div>

                         <button 
                            onClick={handleCheckout} 
                            disabled={isProcessing}
                            className="w-full py-3.5 bg-green-600 text-white rounded-xl font-bold hover:bg-green-700 transition-colors shadow-sm flex items-center justify-center gap-2 disabled:opacity-70"
                         >
                           {isProcessing ? (
                               <>
                                   <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                    </svg>
                                   Processing...
                               </>
                           ) : (
                               `Pay ₹${total.toLocaleString()}`
                           )}
                         </button>
                     </footer>
                )}
            </div>
        </div>
    );
};
