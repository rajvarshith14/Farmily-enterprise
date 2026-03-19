import { MandiPriceData, BuyerProfile } from '../types';

// Mock data service simulating API responses with artificial delay

const mockMandiPrices: MandiPriceData[] = [
    { id: '1', crop: 'Tomato', price: 42, unit: 'kg', change: 5, history: [38, 39, 40, 41, 40, 43, 42], type: 'Vegetables', region: 'All India' },
    { id: '2', crop: 'Onion', price: 28, unit: 'kg', change: -2, history: [30, 29, 29, 28, 27, 28, 28], type: 'Vegetables', region: 'All India' },
    { id: '3', crop: 'Rice (Paddy)', price: 3200, unit: 'q', change: 1, history: [3150, 3160, 3160, 3180, 3190, 3190, 3200], type: 'Grains', region: 'All India' },
    { id: '4', crop: 'Cotton', price: 7400, unit: 'q', change: 8, history: [6800, 6900, 7100, 7050, 7200, 7350, 7400], type: 'Commercial', region: 'All India' },
    { id: '5', crop: 'Wheat', price: 2800, unit: 'q', change: 2, history: [2700, 2730, 2750, 2740, 2780, 2790, 2800], type: 'Grains', region: 'State-wise' },
    { id: '6', crop: 'Mango', price: 150, unit: 'kg', change: 12, history: [120, 125, 130, 135, 140, 145, 150], type: 'Fruits', region: 'State-wise' },
];

const mockBuyers: BuyerProfile[] = [
    { id: 'b1', name: 'Fresh Mart Ltd', image: 'https://images.pexels.com/photos/5966431/pexels-photo-5966431.jpeg?auto=compress&cs=tinysrgb&w=150', distance: 2.4, needs: ['Tomato', 'Onion'], category: 'Retailer', isVerified: true, rating: 4.8, lastActive: 1, orders: 120 },
    { id: 'b2', name: 'AgriCorp Exporters', distance: 15.2, needs: ['Cotton', 'Paddy'], category: 'Exporter', isVerified: true, rating: 4.9, lastActive: 5, orders: 850 },
    { id: 'b3', name: 'Organic Hub', image: 'https://images.pexels.com/photos/3028500/pexels-photo-3028500.jpeg?auto=compress&cs=tinysrgb&w=150', distance: 5.1, needs: ['Mango'], category: 'Wholesaler', isVerified: true, rating: 4.5, lastActive: 2, orders: 45 },
    { id: 'b4', name: 'Kisan Mandi Co.', distance: 8.0, needs: ['Wheat', 'Paddy'], category: 'Wholesaler', isVerified: false, rating: 4.2, lastActive: 12, orders: 15 },
];

export const fetchLiveMandiPrices = async (region: string = 'All India', type: string = 'All'): Promise<MandiPriceData[]> => {
    return new Promise((resolve) => {
        setTimeout(() => {
            let filtered = mockMandiPrices;
            if (region !== 'All India') {
                filtered = mockMandiPrices.filter(p => p.region === region);
            }
            if (type !== 'All') {
                filtered = filtered.filter(p => p.type === type);
            }
            resolve(filtered);
        }, 600); // Simulate network delay (< 800ms)
    });
};

export const fetchBuyersNearby = async (sortBy: 'Nearest' | 'Highest Demand' | 'Recently Active'): Promise<BuyerProfile[]> => {
    return new Promise((resolve) => {
        setTimeout(() => {
            let sorted = [...mockBuyers];
            switch (sortBy) {
                case 'Nearest':
                    sorted.sort((a, b) => a.distance - b.distance);
                    break;
                case 'Highest Demand':
                    sorted.sort((a, b) => b.orders - a.orders);
                    break;
                case 'Recently Active':
                    sorted.sort((a, b) => a.lastActive - b.lastActive);
                    break;
            }
            resolve(sorted);
        }, 700);
    });
};
