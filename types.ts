
import React from 'react';

// Main App Types
export type UserRole = 'farmer' | 'buyer' | 'expert' | 'delivery_partner' | 'storage_partner';

export interface User {
  id?: string;
  name: string;
  email?: string;
  phone?: string;
  identifier?: string;
  location: LocationInfo;
  profileImage: string;
  isPro: boolean;
  role?: UserRole;
  farmerId?: string;
  isFarmer?: boolean;
  bio?: string;
  memberSince?: string;
  farmerData?: {
    earnings: { total: number; period: string };
    activeListings: { count: number; crops: string[] };
    analytics: {
      monthlyRevenue: { value: number; change: number };
      productsSold: { value: number; change: number };
      customerRating: { value: number; reviews: number };
      repeatCustomers: { value: number; change: number };
      revenueChartData: number[];
    };
    listings: any[];
    tracking: any[];
  };
  customerData?: {
    spending: { total: number; period: string };
    activeOrders: { count: number; favorites: string[] };
    orderHistory: any[];
  };
  aiProfile?: FarmerAIProfile;
}

export interface FarmerAIProfile {
  name: string;
  languageCode: string; // e.g., 'te', 'hi', 'en'
  mainCrop: string;
  landSize: string;
  experienceLevel: string;
  primaryChallenge: string;
  cropStage: string;
  district: string;
  state: string;
  currentMonth: string;
  season: string;
  recentChats?: Message[];
}

export interface DeliveryRequest {
  id: string;
  orderId: string;
  productName: string;
  cargoVolume: number; // in cubic meters
  cargoWeight: number; // in kg
  specialInstructions?: string; // e.g. "Handle with care, ripe mangoes"
  buyerName: string;
  buyerAddress: string;
  buyerPhone: string;
  sellerName: string;
  sellerAddress: string;
  sellerPhone: string;
  status: 'pending' | 'accepted' | 'in_transit' | 'delivered' | 'cancelled';
  deliveryPartnerId?: string;
  timestamp: string;
  promisedDeliveryWindow: { start: string; end: string }; // ISO strings for timeframe
  isColdChain: boolean;
  temperatureRequirement?: { min: number; max: number }; // Celsius
  earningsBreakdown: {
     baseFee: number;
     distanceFee: number;
     surgePremium: number;
     coldChainPremium: number;
     totalEarnings: number;
  };
  distanceKm: number;
  estimatedTravelTimeMins: number;
}

export interface ColdChainLog {
  orderId: string;
  timestamp: string;
  temperature: number;
  isCompliant: boolean;
}

export interface IncidentReport {
  id: string;
  orderId: string;
  partnerId: string;
  type: 'vehicle_breakdown' | 'road_blocked' | 'address_incorrect' | 'buyer_unavailable' | 'cargo_damaged' | 'equipment_malfunction' | 'safety_hazard';
  description: string;
  evidenceImageUrl?: string;
  timestamp: string;
}

export interface PartnerEarnings {
  partnerId: string;
  todayEarnings: number;
  weekEarnings: number;
  pendingSettlement: number;
  nextSettlementDate: string;
  dailyHistory: { date: string; amount: number }[];
  settlementHistory: { date: string; amount: number; status: 'completed' | 'processing' }[];
  activeIncentives: { id: string; name: string; target: number; current: number; reward: number }[];
}

export interface PartnerPerformance {
  overallRating: number;
  totalRatedDeliveries: number;
  onTimeDeliveryScore: number;
  cargoConditionScore: number;
  communicationScore: number;
  professionalismScore: number;
  coldChainComplianceScore: number;
  percentileRank: number;
  recentComments: { author: string; role: 'Farmer' | 'Buyer'; comment: string; rating: number; date: string }[];
  badges: string[]; // e.g. ["Perfect Week", "Cold Chain Champion"]
}

export interface DeliveryPartnerProfile extends User {
  vehicleType: '2_wheeler' | '3_wheeler' | 'lcv' | 'refrigerated_van' | 'hcv';
  vehicleCapacityKg: number;
  drivingLicenceExpiry: string;
  vehicleRegistrationExpiry: string;
  vehicleInsuranceExpiry: string;
  foodSafetyCertExpiry?: string;
}

export interface ExpertRequest {
  id: string;
  farmerId: string;
  farmerName: string;
  issueType: 'Disease' | 'Price' | 'Storage' | 'General';
  description: string;
  status: 'open' | 'resolved';
  expertResponse?: string;
  timestamp: string;
}

export interface StorageRequest {
  id: string;
  farmerId: string;
  farmerName: string;
  crop: string;
  quantity: number;
  unit: string;
  durationDays: number;
  status: 'pending' | 'accepted' | 'completed';
  storagePartnerId?: string;
  timestamp: string;
}

export interface LocationInfo {
  city: string;
  state: string;
  lat?: number;
  lon?: number;
}

// --- INDUSTRIAL INTELLIGENCE TYPES ---
export type AIPriceAdvisorResult = {
  priceRange: { min: number; max: number };
  factors: string[];
  strategy: string;
  // New Enterprise Metrics
  confidenceScore: number;
  sentiment: 'Strong Bullish' | 'Bullish' | 'Neutral' | 'Bearish';
  forecastPathway: { day: string; price: number; benchmark: number }[]; // 30 points
  regionalArbitrage: { market: string; modalPrice: number }[]; // Removed distance
};

// Added ProfitArbitrageResult for industrial auditing
export interface ProfitArbitrageResult {
  middlemanProfit: number;
  directProfit: number;
  percentageGain: number;
  leakageBreakdown: { category: string; value: number }[];
}

// Added OpportunityMatrixResult for planting optimization
export interface OpportunityMatrixResult {
  cropOpportunities: {
    name: string;
    demandTrend: number[];
    successScore: number;
  }[];
}

// Added SustainabilityAuditResult for eco-industrial verification
export interface SustainabilityAuditResult {
  carbonScore: number;
  soilRecoveryRate: number;
  waterEfficiency: number;
  ecoLabels: string[];
}

export type CropDiagnosisResult = {
  quick_diagnosis: string;
  severity: 'Low' | 'Medium' | 'High';
  confidence: number;
  action_plan: string[];
  treatment_options: { type: 'Organic' | 'Chemical' | 'Mechanical'; instruction: string }[];
  preventive_tips: string[];
  explain_simple: string;
  explain_technical: string;
};

export interface GovScheme {
  id: string;
  name: string;
  description: string;
  eligibility: string;
  link: string;
  state: string;
  category: 'Subsidy' | 'Insurance' | 'Loan' | 'Equipment' | 'General';
  relatedCrops: string[];
}

export interface MandiData {
  state: string;
  district: string;
  market: string;
  commodity: string;
  variety: string;
  min_price: string;
  max_price: string;
  modal_price: string;
  arrival_date?: string;
}

export interface MandiPriceData {
  id: string;
  crop: string;
  price: number;
  unit: string;
  change: number;
  history: number[];
  type: string;
  region: string;
}

export interface BuyerProfile {
  id: string;
  name: string;
  image?: string;
  distance: number;
  needs: string[];
  category: string;
  isVerified: boolean;
  rating: number;
  lastActive: number;
  orders: number;
}

// Weather Tool Types
export type WeatherCondition = 'Sunny' | 'Partly Cloudy' | 'Cloudy' | 'Rainy' | 'Stormy' | 'Windy' | 'Snowy' | 'Foggy';

export interface CurrentWeather {
  temperature: number;
  humidity: number;
  windSpeed: number;
  condition: WeatherCondition;
  precipitation: number;
}

export interface ForecastDay {
  date: string;
  day: string;
  temp_max: number;
  temp_min: number;
  condition: WeatherCondition;
  chance_of_rain: number;
}

export interface HourlyForecast {
  time: string;
  temp: number;
  condition: WeatherCondition;
  chance_of_rain: number;
}

export interface WeatherData {
  current: CurrentWeather;
  forecast: ForecastDay[];
  hourlyForecast?: HourlyForecast[];
}

export interface FarmingAdvice {
  cropSafetyIndex: {
    level: 'Good' | 'Moderate' | 'Risky';
    reason: string;
  };
  agro_alerts: { type: string; severity: 'High' | 'Medium' | 'Low'; message: string; suggestion: string }[];
  irrigation_advice: { status: 'Skip' | 'Irrigate'; amountEstimate: string; message: string };
  harvest_advice: { status: 'Safe' | 'Delay'; message: string };
  spray_warning: { status: 'Avoid' | 'Safe'; message: string };
  farmer_insights: string;
  localized_flip: string;
}

export interface FertilizerRecommendation {
  nitrogen: { quantity_kg: number; application_details: string };
  phosphorus: { quantity_kg: number; application_details: string };
  potassium: { quantity_kg: number; application_details: string };
  general_advice: string;
}

export interface IrrigationAdvice {
  recommendation: string;
  amount_mm: number;
  next_irrigation_days: string;
  reasoning: string;
}

export interface SeedRateAdvice {
  total_seed_required: number;
  unit: 'kg' | 'g';
  reasoning: string;
  additional_advice: string;
}

export interface HarvestPlan {
  estimated_harvest_date: string;
  days_to_harvest: number;
  harvest_window_days: number;
  key_indicators: string[];
  post_harvest_tips: string;
  market_considerations: string;
}

export interface SoilHealthAnalysis {
  health_status: 'Good' | 'Fair' | 'Poor';
  issues: string[];
  recommendations: string[];
  overall_assessment: string;
}

export interface CropRotationPlan {
  plan: { season: string; crop: string; reason: string }[];
  benefits: string;
  additional_tips: string;
}

export interface CropScheduleData {
  crop: string;
  blocks: {
    phase: 'Planting/Sowing' | 'Growing' | 'Harvesting';
    startMonth: number;
    endMonth: number;
  }[];
}

export interface CropCareGuide {
  planting_guide: string;
  watering_requirements: string;
  fertilizing_schedule: string;
  common_pests: string;
  disease_management: string;
}

export interface SavedArticle {
  id: string;
  type: 'internal' | 'external';
  title: string;
  internalId?: string;
  snippet?: string;
  readTime?: string;
  date?: string;
  summary?: string;
  sources?: { uri: string; title: string }[];
}

export interface LearningArticleSummary {
  id: string;
  title: string;
  snippet: string;
  readTime: string;
  date: string;
}

export interface LearningArticleDetail {
  id?: string;
  title: string;
  snippet?: string;
  readTime?: string;
  date: string;
  author: string;
  content: string;
  related?: { id: string; title: string }[];
}

export interface CropGuideSection {
  title: string;
  items: string[];
}

export interface CropGuide {
  id: string;
  categoryId: string;
  name: string;
  subtitle: string;
  iconSvg: string;
  growingDuration: string;
  bestSeason: string;
  intro: string;
  sections: CropGuideSection[];
}

export interface CropCategory {
  id: string;
  title: string;
}

export interface LearningVideo {
  id: string;
  youtubeId: string;
  title: string;
  description?: string;
  duration?: string;
}

export interface LearningContent {
  articleList: LearningArticleSummary[];
  articlesById: Record<string, LearningArticleDetail>;
  cropCategories: CropCategory[];
  cropGuides: CropGuide[];
  featuredVideos: LearningVideo[];
  extraVideos: LearningVideo[];
}

export interface MarketNewsArticle {
  id: string;
  title: string;
  source: string;
  date: string;
  snippet: string;
  link: string;
}

export type CalendarPhase = 'Planting' | 'Growing' | 'Harvesting';

export interface CalendarPhaseBlock {
  phase: CalendarPhase;
  startMonth: number;
  endMonth: number;
}

export interface RegionalCropSchedule {
  crop: string;
  blocks: CalendarPhaseBlock[];
}

export type CropCalendarContent = Record<string, RegionalCropSchedule[]>;

export interface Task {
  id: string;
  title: string;
  dueDate: string;
  crop: string;
  priority: 'High' | 'Medium' | 'Low';
  completed: boolean;
}

// --- ADDED MISSING TYPES FOR MARKET & UI ---

// Tool interface for UI collections
export interface Tool {
  id: string;
  name: string;
  description: string;
  Icon: React.FC<{ className?: string }>;
}

// Chat message interface
export interface Message {
  id: string;
  role: 'user' | 'model';
  text: string;
}

// Product categories used in market filters
export type ProductCategory = 'All' | 'Fruits' | 'Vegetables' | 'Grains' | 'Spices' | 'Seeds' | 'Pesticides' | 'Fertilizers' | 'Machinery' | 'Organic Produce' | 'Storage & Packaging' | 'Farm Tools & Parts' | 'Marketplace Offers';

// Detailed Market Product
export interface MarketProduct {
  id: number;
  name: string;
  images: string[];
  category: string;
  quantity: number;
  unit: string;
  price: number;
  originalPrice?: number;
  farmerId: number;
  dateListed: string;
  mandiPriceRange: { min: number; max: number; modal: number };
  description: string;
  benefits: string[];
  qualityInfo: string;
  grade?: string;
  assay?: { assayed: boolean; grade: string; reportId: string };
  location?: { lat: number; lng: number; city?: string; state?: string };
  deliveryOptions?: string[];
  eta?: string;
  isOrganic?: boolean;
}

// Shopping cart item
export interface CartItem {
  product: MarketProduct;
  quantity: number;
}

// Customer review for farmers
export interface Review {
  id: string;
  userName: string;
  userImage: string;
  rating: number;
  comment: string;
  date: string;
}

// Market seller/farmer profile
export interface MarketFarmer {
  id: number;
  name: string;
  image: string;
  isVerified: boolean;
  kycId?: string;
  isFpo?: boolean;
  rating: number;
  reviews: number;
  location: { district: string; state: string };
  bio: string;
  salesCount: number;
  memberSince: number;
  reviewsList?: Review[];
}

// Promotional deals
export interface Deal {
  id: number;
  title: string;
  description: string;
  image: string;
  gradientFrom?: string;
  gradientTo?: string;
  badgeText?: string;
  buttonText?: string;
  actionCategory?: string;
}

// --- EXPERT PORTAL TYPES ---
export interface ExpertCase {
  id: string;
  farmerId: string;
  farmerName: string;
  farmerImage: string;
  farmerLocation: { village: string; district: string; state: string };
  crop: string;
  growthStage: string;
  issueCategory: 'Disease' | 'Pest' | 'Soil' | 'Irrigation' | 'General';
  urgency: 'Critical' | 'Moderate' | 'Stable';
  status: 'Open' | 'Awaiting Follow-up' | 'Closed';
  photographs: string[];
  description: string;
  timestamp: string;
  timeElapsed: string;
  weatherConditions?: { temp: number; humidity: number; condition: string };
  diseaseRiskIndex?: number; // %
  soilMoisture?: number; // %
  outcome?: string;
}

export interface ExpertPrescription {
  id: string;
  caseId: string;
  farmerId: string;
  farmerName: string;
  crop: string;
  diagnosedIssue: string;
  treatment: string;
  dosage: string;
  applicationMethod: string;
  followUpTimeline: string;
  dateIssued: string;
  outcome?: 'Resolved' | 'Unresolved' | 'Pending';
}

export interface ExpertAnalytics {
  totalConsultations: number;
  averageRating: number;
  totalFarmersHelped: number;
  averageResolutionTimeDays: number;
  consultationsByMonth: { month: string; count: number }[];
  outcomes: { resolved: number; ongoing: number; escalated: number };
  issuesByCategory: { category: string; count: number }[];
  cropPerformance: { crop: string; successRate: number; recurrenceRate: number }[];
}

export interface ExpertCommunityPost {
  id: string;
  expertName: string;
  expertTitle: string;
  expertImage: string;
  crop: string;
  symptoms: string;
  photographs: string[];
  timestamp: string;
  responses: { id: string; expertName: string; recommendation: string; accepted: boolean; timestamp: string }[];
}

export interface FarmerKnowledgeProfile {
  farmerId: string;
  name: string;
  location: string;
  landSize: string;
  cropsBySeason: { season: string; crops: string[] }[];
  soilType: string;
  irrigationMethod: string;
  certifications: string[];
  consultationHistory: ExpertCase[];
  clinicalNotes: { expertId: string; expertName: string; note: string; timestamp: string }[];
}

export interface ExpertProfile {
  id: string;
  name: string;
  avatar: string;
  specialization: string;
  credentials: string[];
  availableHours: { day: string; hours: string; isAvailable: boolean }[];
  isOnCall: boolean;
  totalConsultationsCompleted: number;
}

// --- FARMILY CONNECT / COMMUNITY TYPES ---
export type ConnectRole = 'Farmer' | 'Buyer' | 'Expert' | 'Bot' | 'DeliveryPartner' | 'StoragePartner';
export type ConnectCategory = 'Crop Stories' | 'Farming Tips' | 'Market Alerts' | 'Government Schemes' | 'Pest and Disease Reports' | 'Buyer Queries' | 'Success Stories' | 'Weather Alerts' | 'General';

export interface FarmilyConnectReply {
  id: string;
  authorId: string;
  authorName: string;
  authorRole: ConnectRole;
  authorAvatar: string;
  content: string;
  timestamp: string;
  likes: number;
  likedByCurrentUser?: boolean;
  replies?: FarmilyConnectReply[]; // Nested for root threading
}

export interface FarmilyConnectPost {
  id: string;
  authorId: string;
  authorName: string;
  authorRole: ConnectRole;
  authorAvatar: string;
  location: string;
  category: ConnectCategory;
  content: string;
  mediaAssets?: { type: 'image' | 'video'; url: string; thumbnail?: string }[];
  timestamp: string;
  likes: number;
  replyCount: number;
  shareCount: number;
  isSaved?: boolean;
  likedByCurrentUser?: boolean;
  replies: FarmilyConnectReply[];
  isReshare?: boolean;
  originalPostId?: string;
}

export interface TrendItem {
  hashtag: string;
  postCount: number;
  isRising: boolean;
}

export interface ConnectGovernmentScheme {
  id: string;
  title: string;
  department: string;
  summary: string;
  deadline?: string;
  link: string;
  isPriority: boolean;
}

export interface CommunityFeed {
  posts: FarmilyConnectPost[];
  trendingTags: TrendItem[];
  schemes: ConnectGovernmentScheme[];
}
