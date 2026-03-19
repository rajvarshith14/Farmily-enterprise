import { DeliveryRequest, PartnerEarnings, PartnerPerformance, ColdChainLog, DeliveryPartnerProfile } from '../types';

export const mockDeliveryPartner: DeliveryPartnerProfile = {
  id: 'DP-998',
  name: 'Ramesh Kumawat',
  location: { city: 'Nagpur', state: 'Maharashtra' },
  profileImage: 'https://images.unsplash.com/photo-1599566150163-29194dcaad36?auto=format&fit=crop&w=150&q=80',
  isPro: true,
  role: 'delivery_partner',
  vehicleType: 'refrigerated_van',
  vehicleCapacityKg: 1500, // 1.5 Tons
  drivingLicenceExpiry: new Date(Date.now() + 180 * 24 * 60 * 60 * 1000).toISOString(), // 6 months from now
  vehicleRegistrationExpiry: new Date(Date.now() + 300 * 24 * 60 * 60 * 1000).toISOString(),
  vehicleInsuranceExpiry: new Date(Date.now() + 45 * 24 * 60 * 60 * 1000).toISOString(),
  foodSafetyCertExpiry: new Date(Date.now() + 120 * 24 * 60 * 60 * 1000).toISOString(),
};

const now = new Date();
const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 9, 0, 0); // 9 AM today

export const mockDeliveryOrders: DeliveryRequest[] = [
  {
    id: 'ORD-77A-921',
    orderId: 'ORD100921',
    productName: 'Nagpur Oranges (Export Grade)',
    cargoVolume: 2.5,
    cargoWeight: 450,
    specialInstructions: 'Handle with extreme care, fragile export packaging. Needs ramp for loading.',
    buyerName: 'FreshBasket Supermarkets',
    buyerAddress: 'Warehouse 4, Vashi APMC, Mumbai',
    buyerPhone: '+91 98765 43210',
    sellerName: 'Prakash Orchards',
    sellerAddress: 'Katol Road, Nagpur Rural',
    sellerPhone: '+91 91234 56789',
    status: 'pending',
    timestamp: new Date(now.getTime() - 15 * 60000).toISOString(), // 15 mins ago
    promisedDeliveryWindow: {
      start: new Date(todayStart.getTime() + 10 * 60 * 60000).toISOString(), // 7 PM
      end: new Date(todayStart.getTime() + 14 * 60 * 60000).toISOString() // 11 PM
    },
    isColdChain: true,
    temperatureRequirement: { min: 2, max: 8 },
    earningsBreakdown: {
      baseFee: 500,
      distanceFee: 8500, // Nagpur to Mumbai
      surgePremium: 0,
      coldChainPremium: 1200,
      totalEarnings: 10200
    },
    distanceKm: 815,
    estimatedTravelTimeMins: 840 // 14 hours
  },
  {
    id: 'ORD-88B-112',
    orderId: 'ORD100112',
    productName: 'Bulk Red Chillies',
    cargoVolume: 1.2,
    cargoWeight: 200,
    specialInstructions: 'Dry cargo only, do not expose to moisture.',
    buyerName: 'Spice Route Traders',
    buyerAddress: 'Kalamna Market, Nagpur',
    buyerPhone: '+91 99887 76655',
    sellerName: 'Deshmukh Farms',
    sellerAddress: 'Umred Village',
    sellerPhone: '+91 99112 23344',
    status: 'in_transit',
    deliveryPartnerId: mockDeliveryPartner.id,
    timestamp: new Date(now.getTime() - 120 * 60000).toISOString(), // 2 hours ago
    promisedDeliveryWindow: {
      start: new Date(now.getTime() - 30 * 60000).toISOString(), // Started 30 mins ago
      end: new Date(now.getTime() + 90 * 60000).toISOString() // Ends in 90 mins
    },
    isColdChain: false,
    earningsBreakdown: {
      baseFee: 150,
      distanceFee: 400,
      surgePremium: 50, // High demand today
      coldChainPremium: 0,
      totalEarnings: 600
    },
    distanceKm: 45,
    estimatedTravelTimeMins: 65
  },
  {
    id: 'ORD-99C-334',
    orderId: 'ORD100334',
    productName: 'Green Peas',
    cargoVolume: 0.8,
    cargoWeight: 150,
    buyerName: 'City Restaurants Hub',
    buyerAddress: 'Dharampeth, Nagpur',
    buyerPhone: '+91 88776 65544',
    sellerName: 'Patil Polyhouses',
    sellerAddress: 'Hingna, Nagpur',
    sellerPhone: '+91 88223 34455',
    status: 'delivered',
    deliveryPartnerId: mockDeliveryPartner.id,
    timestamp: new Date(todayStart.getTime() - 60 * 60000).toISOString(),
    promisedDeliveryWindow: {
      start: todayStart.toISOString(),
      end: new Date(todayStart.getTime() + 120 * 60000).toISOString()
    },
    isColdChain: true,
    temperatureRequirement: { min: 0, max: 4 },
    earningsBreakdown: {
      baseFee: 100,
      distanceFee: 150,
      surgePremium: 0,
      coldChainPremium: 100,
      totalEarnings: 350
    },
    distanceKm: 18,
    estimatedTravelTimeMins: 35
  }
];

export const mockEarnings: PartnerEarnings = {
  partnerId: mockDeliveryPartner.id!,
  todayEarnings: 950,
  weekEarnings: 8450,
  pendingSettlement: 3400,
  nextSettlementDate: new Date(now.getTime() + 2 * 24 * 60 * 60 * 1000).toISOString(), // In 2 days
  dailyHistory: [
    { date: 'Mon', amount: 1200 },
    { date: 'Tue', amount: 1500 },
    { date: 'Wed', amount: 900 },
    { date: 'Thu', amount: 1800 },
    { date: 'Fri', amount: 1450 },
    { date: 'Sat', amount: 650 },
    { date: 'Sun', amount: 950 }, // Today
  ],
  settlementHistory: [
    { date: '2026-03-01', amount: 12400, status: 'completed' },
    { date: '2026-02-22', amount: 11250, status: 'completed' }
  ],
  activeIncentives: [
    { id: 'INC-1', name: 'Weekend Warrior', target: 15, current: 12, reward: 500 },
    { id: 'INC-2', name: 'Cold Chain Champion', target: 100, current: 85, reward: 2000 } // Volume target
  ]
};

export const mockPerformance: PartnerPerformance = {
  overallRating: 4.8,
  totalRatedDeliveries: 342,
  onTimeDeliveryScore: 96, // %
  cargoConditionScore: 98, // %
  communicationScore: 92, // %
  professionalismScore: 99, // %
  coldChainComplianceScore: 100, // %
  percentileRank: 94, // Top 6%
  recentComments: [
    { author: 'Deshmukh Farms', role: 'Farmer', comment: 'Very professional. Brought his own crates to help loading, and vehicle was perfectly pre-chilled.', rating: 5, date: '2 days ago' },
    { author: 'FreshBasket Supermarkets', role: 'Buyer', comment: 'Delivery was exactly inside the promised window. Cargo temp was logged at 4C on arrival. Perfect.', rating: 5, date: '1 week ago' },
    { author: 'Anita Rao', role: 'Buyer', comment: 'Polite, but was 15 minutes late due to traffic. Called ahead to inform though.', rating: 4, date: '2 weeks ago' }
  ],
  badges: ['Cold Chain Champion', 'Farmer Favourite', '100+ Deliveries']
};

export const generateMockColdChainLogs = (orderId: string, durationMins: number, minTemp: number, maxTemp: number): ColdChainLog[] => {
  const logs: ColdChainLog[] = [];
  const startTime = new Date(Date.now() - durationMins * 60000);
  
  for (let i = 0; i <= durationMins; i += 15) {
    // Generate a temp mostly inside the bound, occasionally drifting but safe
    const variance = (Math.random() - 0.5) * 2; // -1 to 1
    const targetTemp = ((minTemp + maxTemp) / 2) + variance;
    
    logs.push({
      orderId,
      timestamp: new Date(startTime.getTime() + i * 60000).toISOString(),
      temperature: parseFloat(targetTemp.toFixed(1)),
      isCompliant: targetTemp >= minTemp && targetTemp <= maxTemp
    });
  }
  
  return logs;
};
