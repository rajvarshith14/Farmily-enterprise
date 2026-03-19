export type CropPhase = 'planting' | 'growing' | 'harvest';

export interface CropCalendarEntry {
    name: string;
    planting: number[];
    growing: number[];
    harvest: number[];
}

export interface RegionData {
    crops: CropCalendarEntry[];
}

export const cropCalendarData: Record<string, RegionData> = {
    'South India': { // Telangana, AP, Karnataka, Tamil Nadu, Kerala
        crops: [
            { name: 'Rice (Kharif)', planting: [5, 6], growing: [7, 8, 9], harvest: [10, 11] },
            { name: 'Rice (Rabi)', planting: [10, 11], growing: [0, 1], harvest: [2, 3] },
            { name: 'Cotton', planting: [5, 6], growing: [7, 8, 9, 10], harvest: [11, 0, 1] },
            { name: 'Maize', planting: [6, 7], growing: [8, 9], harvest: [10, 11] },
            { name: 'Sugarcane', planting: [0, 1, 2], growing: [3, 4, 5, 6, 7, 8, 9, 10], harvest: [11, 0, 1] },
            { name: 'Tomato', planting: [9, 10], growing: [11, 0], harvest: [1, 2] },
        ],
    },
    'North India': { // Punjab, Haryana, UP, Rajasthan
        crops: [
            { name: 'Wheat (Rabi)', planting: [9, 10], growing: [11, 0, 1, 2], harvest: [3, 4] },
            { name: 'Rice (Kharif)', planting: [5, 6], growing: [7, 8], harvest: [9, 10] },
            { name: 'Mustard', planting: [9, 10], growing: [11, 0, 1], harvest: [2, 3] },
            { name: 'Sugarcane', planting: [1, 2], growing: [3, 4, 5, 6, 7, 8, 9, 10], harvest: [11, 0] },
            { name: 'Potato', planting: [9, 10], growing: [11, 0], harvest: [1, 2] },
        ],
    },
    'West India': { // Maharashtra, Gujarat
        crops: [
            { name: 'Cotton', planting: [5, 6], growing: [7, 8, 9], harvest: [10, 11, 0] },
            { name: 'Soybean', planting: [5, 6], growing: [7, 8], harvest: [9, 10] },
            { name: 'Sugarcane', planting: [9, 10, 11], growing: [0, 1, 2, 3, 4, 5, 6, 7], harvest: [8, 9] },
            { name: 'Onion (Rabi)', planting: [9, 10], growing: [11, 0, 1], harvest: [2, 3, 4] },
            { name: 'Groundnut', planting: [5, 6], growing: [7, 8], harvest: [9, 10] },
        ],
    },
    'East India': { // West Bengal, Bihar, Odisha
        crops: [
            { name: 'Rice (Aman)', planting: [5, 6, 7], growing: [8, 9, 10], harvest: [11, 0] },
            { name: 'Jute', planting: [2, 3, 4], growing: [5, 6], harvest: [7, 8] },
            { name: 'Potato', planting: [10, 11], growing: [0, 1], harvest: [2] },
            { name: 'Maize', planting: [9, 10], growing: [11, 0], harvest: [1, 2] },
        ],
    }
};

export const stateToRegionMap: Record<string, keyof typeof cropCalendarData> = {
    'Telangana': 'South India',
    'Andhra Pradesh': 'South India',
    'Karnataka': 'South India',
    'Tamil Nadu': 'South India',
    'Kerala': 'South India',
    'Maharashtra': 'West India',
    'Gujarat': 'West India',
    'Punjab': 'North India',
    'Haryana': 'North India',
    'Uttar Pradesh': 'North India',
    'Rajasthan': 'North India',
    'West Bengal': 'East India',
    'Bihar': 'East India',
    'Odisha': 'East India'
};
