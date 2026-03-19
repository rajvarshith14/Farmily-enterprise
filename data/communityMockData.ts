import { FarmilyConnectPost, TrendItem, ConnectGovernmentScheme } from '../types';

export const mockCommunityPosts: FarmilyConnectPost[] = [
  {
    id: 'post_101',
    authorId: 'farm_442',
    authorName: 'Suresh Reddy',
    authorRole: 'Farmer',
    authorAvatar: 'https://i.pravatar.cc/150?u=suresh',
    location: 'Medak, Telangana',
    category: 'Crop Stories',
    content: 'This season I used neem oil instead of chemical pesticides. My yield of #Organic tomatoes was slightly lower, but I got a 40% higher price from health-conscious buyers. Anyone else tried switching entirely to bio-pesticides this #KharifSeason?',
    timestamp: '2 hours ago',
    likes: 124,
    replyCount: 15,
    shareCount: 12,
    mediaAssets: [
      { type: 'image', url: 'https://images.unsplash.com/photo-1592841200221-a6898f307baa?auto=format&fit=crop&q=80&w=800' }
    ],
    replies: [
      {
        id: 'reply_101_1',
        authorId: 'expert_001',
        authorName: 'Dr. Ramesh Kumar',
        authorRole: 'Expert',
        authorAvatar: 'https://i.pravatar.cc/150?u=ramesh_expert',
        content: 'Excellent result, Suresh! To manage the slight yield dip, consider intercropping with marigolds next season. They act as a natural trap crop for nematodes and will support your neem oil strategy.',
        timestamp: '1 hour ago',
        likes: 45,
        replies: [
          {
            id: 'reply_101_1_1',
            authorId: 'farm_442',
            authorName: 'Suresh Reddy',
            authorRole: 'Farmer',
            authorAvatar: 'https://i.pravatar.cc/150?u=suresh',
            content: 'Thank you Doctor. I will try planting marigolds along the borders next month.',
            timestamp: '45 mins ago',
            likes: 12
          }
        ]
      },
      {
        id: 'reply_101_2',
        authorId: 'buyer_882',
        authorName: 'FreshBasket Retail',
        authorRole: 'Buyer',
        authorAvatar: 'https://i.pravatar.cc/150?u=freshbasket',
        content: 'We are actively looking for verified residue-free tomatoes for our Hyderabad hub. Have sent you a direct query on the market page!',
        timestamp: '30 mins ago',
        likes: 8
      }
    ]
  },
  {
    id: 'post_102',
    authorId: 'farm_118',
    authorName: 'Priya Patel',
    authorRole: 'Farmer',
    authorAvatar: 'https://i.pravatar.cc/150?u=priya',
    location: 'Adilabad, Telangana',
    category: 'Pest and Disease Reports',
    content: 'Noticing white powdery spots on my cotton leaves. It spread quickly after the light rain two days ago. @CropDoctorAI, can you help me identify this and suggest an immediate spray?',
    timestamp: '4 hours ago',
    likes: 38,
    replyCount: 4,
    shareCount: 2,
    mediaAssets: [
      { type: 'image', url: 'https://images.unsplash.com/photo-1560493676-04071c5f467b?auto=format&fit=crop&q=80&w=800' },
      { type: 'image', url: 'https://images.unsplash.com/photo-1592841200221-a6898f307baa?auto=format&fit=crop&q=80&w=800' } // reusing image as placeholder
    ],
    replies: [
      {
        id: 'reply_102_1',
        authorId: 'bot_001',
        authorName: 'Crop Doctor AI',
        authorRole: 'Bot',
        authorAvatar: 'https://i.pravatar.cc/150?u=bot',
        content: 'Based on your description and the image provided, this appears to be **Powdery Mildew**, a common fungal issue that thrives when humidity rises after rain. \n\n**Immediate Action Action:**\nUse a wettable sulfur spray (2g per litre of water) during early morning or late evening. Avoid spraying in direct hot sunlight. Ensure the undersides of the leaves are well covered.\n\n*Note: This is an AI assessment. If the spread continues after 3 days, please consult a verified Expert on Farmily.*',
        timestamp: '3 hours ago',
        likes: 52,
        replies: []
      }
    ]
  },
  {
    id: 'post_103',
    authorId: 'farm_881',
    authorName: 'Amit Singh',
    authorRole: 'Farmer',
    authorAvatar: 'https://i.pravatar.cc/150?u=amit',
    location: 'Pune, Maharashtra',
    category: 'Farming Tips',
    content: 'Switched to drip irrigation and saved 30% water while increasing yield by 10%. The initial investment paid off in two seasons. #WaterManagement #ModernFarming',
    timestamp: '5 hours ago',
    likes: 210,
    replyCount: 8,
    shareCount: 45,
    replies: []
  },
  {
    id: 'post_104',
    authorId: 'gov_001',
    authorName: 'Agri Dept AP',
    authorRole: 'Expert',
    authorAvatar: 'https://i.pravatar.cc/150?u=gov_ap',
    location: 'Amaravati, AP',
    category: 'Government Schemes',
    content: '🚨 **New Subsidy Alert**: The state government has announced a 50% subsidy on solar pump sets for farmers holding less than 5 acres. Applications open next week. #SolarFarming #GovSchemes',
    timestamp: '6 hours ago',
    likes: 504,
    replyCount: 88,
    shareCount: 210,
    replies: []
  }
];

export const mockTrendingTags: TrendItem[] = [
  { hashtag: '#KharifSeason', postCount: 1240, isRising: true },
  { hashtag: '#OrganicFarming', postCount: 890, isRising: true },
  { hashtag: '#TomatoPrices', postCount: 560, isRising: false },
  { hashtag: '#DripIrrigation', postCount: 340, isRising: true },
  { hashtag: '#TelanganaFarmers', postCount: 290, isRising: true },
];

export const mockGovSchemes: ConnectGovernmentScheme[] = [
  {
    id: 'scheme_001',
    title: 'PM-KUSUM Solar Pump Subsidy',
    department: 'Ministry of New and Renewable Energy',
    summary: 'Up to 60% subsidy for setting up standalone solar pumps for irrigation.',
    deadline: '15 April 2026',
    link: '#',
    isPriority: true
  },
  {
    id: 'scheme_002',
    title: 'Soil Health Card Scheme',
    department: 'Department of Agriculture',
    summary: 'Free soil testing and customized crop recommendations for maintaining soil health.',
    link: '#',
    isPriority: false
  }
];
