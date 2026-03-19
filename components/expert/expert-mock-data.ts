import { ExpertCase, ExpertPrescription, ExpertAnalytics, ExpertCommunityPost, FarmerKnowledgeProfile, ExpertProfile } from '../../types';

export const mockExpertProfile: ExpertProfile = {
  id: 'E101',
  name: 'Dr. Vikram Sharma',
  avatar: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&q=80&w=200&h=200',
  specialization: 'Crop Pathologist',
  credentials: ['Ph.D. Plant Pathology (IARI)', '12 Yrs Exp'],
  availableHours: [
    { day: 'Monday', hours: '09:00 AM - 05:00 PM', isAvailable: true },
    { day: 'Tuesday', hours: '09:00 AM - 05:00 PM', isAvailable: true },
    { day: 'Wednesday', hours: '09:00 AM - 05:00 PM', isAvailable: true },
    { day: 'Thursday', hours: '09:00 AM - 05:00 PM', isAvailable: true },
    { day: 'Friday', hours: '09:00 AM - 05:00 PM', isAvailable: true },
    { day: 'Saturday', hours: '10:00 AM - 02:00 PM', isAvailable: true },
    { day: 'Sunday', hours: '', isAvailable: false },
  ],
  isOnCall: true,
  totalConsultationsCompleted: 1432,
};

export const mockExpertCases: ExpertCase[] = [
  {
    id: 'C-8921',
    farmerId: 'F1',
    farmerName: 'Suresh Reddy',
    farmerImage: 'https://images.unsplash.com/photo-1595822527718-ccfbba42b874?auto=format&fit=crop&q=80&w=150',
    farmerLocation: { village: 'Palakurthi', district: 'Jangaon', state: 'Telangana' },
    crop: 'Tomato',
    growthStage: 'Fruiting Phase (Day 54)',
    issueCategory: 'Disease',
    urgency: 'Critical',
    status: 'Open',
    photographs: ['https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&w=800'],
    description: 'Rapid spread of irregular curling and yellowing on upper leaves. Fruits showing small concentric rings. Started 3 days ago.',
    timestamp: new Date(Date.now() - 1000 * 60 * 15).toISOString(),
    timeElapsed: '15 mins ago',
    weatherConditions: { temp: 31, humidity: 82, condition: 'Cloudy' },
    diseaseRiskIndex: 88,
    soilMoisture: 45
  },
  {
    id: 'C-8922',
    farmerId: 'F2',
    farmerName: 'Ramesh Patel',
    farmerImage: 'https://images.unsplash.com/photo-1584988291685-610ebac1d02c?auto=format&fit=crop&q=80&w=150',
    farmerLocation: { village: 'Sanand', district: 'Ahmedabad', state: 'Gujarat' },
    crop: 'Cotton',
    growthStage: 'Boll Development (Day 80)',
    issueCategory: 'Pest',
    urgency: 'Moderate',
    status: 'Open',
    photographs: ['https://images.unsplash.com/photo-1549420807-de7a68393e82?auto=format&fit=crop&q=80&w=800'],
    description: 'Noticing pinkish larvae inside the bolls. Rosette flowers observed in about 5% of the field.',
    timestamp: new Date(Date.now() - 1000 * 60 * 45).toISOString(),
    timeElapsed: '45 mins ago',
    weatherConditions: { temp: 34, humidity: 65, condition: 'Clear' },
    diseaseRiskIndex: 60,
    soilMoisture: 38
  },
  {
    id: 'C-8923',
    farmerId: 'F3',
    farmerName: 'Anita Yadav',
    farmerImage: 'https://images.unsplash.com/photo-1589923188900-85dae5233153?auto=format&fit=crop&q=80&w=150',
    farmerLocation: { village: 'Karnal', district: 'Karnal', state: 'Haryana' },
    crop: 'Wheat',
    growthStage: 'Tillering (Day 40)',
    issueCategory: 'Soil',
    urgency: 'Stable',
    status: 'Open',
    photographs: [],
    description: 'Leaves exhibiting pale green fading to yellow starting from older leaves. Stunted growth.',
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(),
    timeElapsed: '2 hours ago',
    weatherConditions: { temp: 22, humidity: 55, condition: 'Sunny' },
    diseaseRiskIndex: 20,
    soilMoisture: 60
  },
  {
    id: 'C-8910',
    farmerId: 'F4',
    farmerName: 'Gopal Krishnan',
    farmerImage: 'https://images.unsplash.com/photo-1507676184212-d0330a1c6a23?auto=format&fit=crop&w=150&q=80',
    farmerLocation: { village: 'Pollachi', district: 'Coimbatore', state: 'Tamil Nadu' },
    crop: 'Coconut',
    growthStage: 'Mature',
    issueCategory: 'Disease',
    urgency: 'Critical',
    status: 'Closed',
    photographs: [],
    description: 'Yellowing of outer whorl of leaves, dropping of nuts. Root decay suspect.',
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24 * 7).toISOString(),
    timeElapsed: '1 week ago',
    outcome: 'Resolved'
  }
];

export const mockExpertPrescriptions: ExpertPrescription[] = [
  {
    id: 'PR-1024',
    caseId: 'C-8910',
    farmerId: 'F4',
    farmerName: 'Gopal Krishnan',
    crop: 'Coconut',
    diagnosedIssue: 'Basal Stem Rot (Ganoderma wilt)',
    treatment: 'Soil application of Trichoderma viride enriched neem cake. Aureofungin-sol root feeding.',
    dosage: '5kg Neem cake + 50g T. viride per palm/year. 2g Aureofungin per 100ml water root fed.',
    applicationMethod: 'Root feeding and basial soil incorporation',
    followUpTimeline: '3 months',
    dateIssued: new Date(Date.now() - 1000 * 60 * 60 * 24 * 7).toISOString(),
    outcome: 'Resolved'
  }
];

export const mockExpertAnalytics: ExpertAnalytics = {
  totalConsultations: 1432,
  averageRating: 4.8,
  totalFarmersHelped: 980,
  averageResolutionTimeDays: 1.5,
  consultationsByMonth: [
    { month: 'Jan', count: 120 },
    { month: 'Feb', count: 145 },
    { month: 'Mar', count: 180 },
    { month: 'Apr', count: 130 },
    { month: 'May', count: 110 },
    { month: 'Jun', count: 190 },
  ],
  outcomes: { resolved: 1250, ongoing: 140, escalated: 42 },
  issuesByCategory: [
    { category: 'Disease', count: 650 },
    { category: 'Pest', count: 420 },
    { category: 'Soil', count: 210 },
    { category: 'Irrigation', count: 90 },
    { category: 'General', count: 62 },
  ],
  cropPerformance: [
    { crop: 'Tomato', successRate: 92, recurrenceRate: 8 },
    { crop: 'Cotton', successRate: 85, recurrenceRate: 15 },
    { crop: 'Wheat', successRate: 95, recurrenceRate: 5 },
  ]
};

export const mockCommunityPosts: ExpertCommunityPost[] = [
  {
    id: 'POST-1',
    expertName: 'Dr. Sameer Patil',
    expertTitle: 'Agronomist',
    expertImage: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=150',
    crop: 'Chilli',
    symptoms: 'Sudden wilting of entire plant within 48 hours. No yellowing beforehand. Vascular browning visible upon stem cross-section.',
    photographs: ['https://images.unsplash.com/photo-1629851720875-c0df61eb7ff8?auto=format&fit=crop&w=600'],
    timestamp: '2 hours ago',
    responses: [
      {
        id: 'R1',
        expertName: 'Dr. Vikram Sharma',
        recommendation: 'Looks like classic Bacterial Wilt (Ralstonia solanacearum). Check for bacterial ooze in clear water. Crop rotation is the only long-term fix.',
        accepted: true,
        timestamp: '1 hour ago'
      }
    ]
  }
];
