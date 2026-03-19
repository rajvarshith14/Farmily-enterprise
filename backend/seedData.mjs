import { referenceContent } from "./referenceContent.mjs";

export const seedData = {
  users: [
    {
      id: "buyer-demo",
      name: "Demo Buyer",
      email: "buyer@farmily.demo",
      phone: "+91 90000 00001",
      identifier: "buyer@farmily.demo",
      passwordHash: "8e6d8d58df23bc16dbddaf53fcb0f453c4c1f29d7fc461ea15730c72fef4ef0f",
      role: "buyer",
      location: { city: "Hyderabad", state: "Telangana" },
      profileImage: "https://cdn-icons-png.flaticon.com/512/3135/3135715.png",
      isPro: false,
      bio: "A dedicated buyer on the Farmily platform.",
      memberSince: "Mar 2026",
      customerData: {
        spending: { total: 14500, period: "This month" },
        activeOrders: { count: 2, favorites: ["Organic", "Verified Farmers"] },
        orderHistory: []
      }
    },
    {
      id: "farmer-demo",
      name: "Raj Varshith",
      email: "raj@farmily.demo",
      phone: "+91 90000 00002",
      identifier: "FARM123",
      passwordHash: "8e6d8d58df23bc16dbddaf53fcb0f453c4c1f29d7fc461ea15730c72fef4ef0f",
      role: "farmer",
      farmerId: "FARM123",
      location: { city: "Nalgonda", state: "Telangana" },
      profileImage: "https://cdn-icons-png.flaticon.com/512/3135/3135715.png",
      isPro: true,
      bio: "A dedicated farmer on the Farmily platform.",
      memberSince: "Mar 2026",
      farmerData: {
        earnings: { total: 32500, period: "This month" },
        activeListings: { count: 2, crops: ["Tomato", "Potato"] },
        analytics: {
          monthlyRevenue: { value: 32500, change: 14 },
          productsSold: { value: 182, change: 11 },
          customerRating: { value: 4.8, reviews: 37 },
          repeatCustomers: { value: 61, change: 7 },
          revenueChartData: [22000, 24500, 23000, 28000, 30100, 32500]
        },
        listings: [],
        tracking: []
      }
    }
  ],
  farmers: [
    {
      id: 1,
      name: "Suresh Kumar",
      image: "https://images.pexels.com/photos/5413303/pexels-photo-5413303.jpeg?auto=compress&cs=tinysrgb&w=300",
      isVerified: true,
      kycId: "KYC-FARM-001",
      isFpo: false,
      rating: 4.8,
      reviews: 124,
      location: { district: "Nalgonda", state: "Telangana" },
      bio: "Specializing in organic vegetables for over 15 years.",
      salesCount: 350,
      memberSince: 2018,
      reviewsList: []
    },
    {
      id: 2,
      name: "Anjali Desai",
      image: "https://images.pexels.com/photos/4032595/pexels-photo-4032595.jpeg?auto=compress&cs=tinysrgb&w=300",
      isVerified: true,
      kycId: "KYC-FPO-002",
      isFpo: true,
      rating: 4.9,
      reviews: 210,
      location: { district: "Guntur", state: "Andhra Pradesh" },
      bio: "We are famous for our Guntur chillies and fresh fruits.",
      salesCount: 500,
      memberSince: 2019,
      reviewsList: []
    },
    {
      id: 3,
      name: "Vikram Singh",
      image: "https://images.pexels.com/photos/5473379/pexels-photo-5473379.jpeg?auto=compress&cs=tinysrgb&w=300",
      isVerified: false,
      kycId: "",
      isFpo: false,
      rating: 4.5,
      reviews: 88,
      location: { district: "Kurnool", state: "Andhra Pradesh" },
      bio: "Third-generation grain farmer.",
      salesCount: 180,
      memberSince: 2020,
      reviewsList: []
    }
  ],
  products: [
    {
      id: 101,
      name: "Organic Tomatoes",
      images: [
        "https://images.pexels.com/photos/1327838/pexels-photo-1327838.jpeg?auto=compress&cs=tinysrgb&w=800"
      ],
      category: "Vegetables",
      quantity: 50,
      unit: "kg",
      price: 45,
      originalPrice: 50,
      farmerId: 1,
      dateListed: "2026-03-10T10:00:00Z",
      mandiPriceRange: { min: 38, max: 42, modal: 40 },
      description: "Fresh, juicy organic tomatoes grown using natural farming methods.",
      benefits: ["Rich in Vitamin C", "No chemical pesticides", "Fresh harvest"],
      qualityInfo: "Grade A, sorted and cleaned.",
      grade: "A",
      assay: { assayed: true, grade: "A", reportId: "QA-101-TOM" },
      location: { lat: 17.0, lng: 79.2, city: "Nalgonda", state: "Telangana" },
      deliveryOptions: ["Pickup", "Standard Delivery", "Cold Chain"],
      eta: "24 hours",
      isOrganic: true
    },
    {
      id: 102,
      name: "Guntur Red Chilli",
      images: [
        "https://images.pexels.com/photos/161470/red-chili-peppers-hot-spicy-161470.jpeg?auto=compress&cs=tinysrgb&w=800"
      ],
      category: "Vegetables",
      quantity: 200,
      unit: "kg",
      price: 250,
      farmerId: 2,
      dateListed: "2026-03-09T14:30:00Z",
      mandiPriceRange: { min: 220, max: 240, modal: 230 },
      description: "Authentic Guntur chillies with strong pungency and vibrant color.",
      benefits: ["High pungency", "Direct from Guntur", "Sun-dried"],
      qualityInfo: "Premium lot.",
      grade: "Premium",
      assay: { assayed: true, grade: "Premium", reportId: "QA-102-CHIL" },
      location: { lat: 16.3, lng: 80.4, city: "Guntur", state: "Andhra Pradesh" },
      deliveryOptions: ["Standard Delivery", "Bulk Freight"],
      eta: "2-3 days",
      isOrganic: false
    },
    {
      id: 104,
      name: "Farm-Fresh Potatoes",
      images: [
        "https://images.pexels.com/photos/2286776/pexels-photo-2286776.jpeg?auto=compress&cs=tinysrgb&w=800",
        "https://images.pexels.com/photos/4110469/pexels-photo-4110469.jpeg?auto=compress&cs=tinysrgb&w=800"
      ],
      category: "Vegetables",
      quantity: 150,
      unit: "kg",
      price: 25,
      originalPrice: 28,
      farmerId: 1,
      dateListed: "2026-03-14T12:00:00Z",
      mandiPriceRange: { min: 20, max: 24, modal: 22 },
      description: "Freshly harvested table potatoes with smooth skin and strong shelf life, ideal for curries, fries, and bulk kitchen supply.",
      benefits: ["Good cooking texture", "Freshly harvested", "Reliable bulk supply"],
      qualityInfo: "Medium-sized potatoes, cleaned and sorted.",
      grade: "B",
      assay: { assayed: false, grade: "B", reportId: "" },
      location: { lat: 17.0, lng: 79.2, city: "Nalgonda", state: "Telangana" },
      deliveryOptions: ["Pickup", "Standard Delivery"],
      eta: "1-2 days",
      isOrganic: false
    },
    {
      id: 105,
      name: "Fresh Onions",
      images: [
        "https://images.pexels.com/photos/4197444/pexels-photo-4197444.jpeg?auto=compress&cs=tinysrgb&w=800"
      ],
      category: "Vegetables",
      quantity: 500,
      unit: "kg",
      price: 35,
      farmerId: 3,
      dateListed: "2026-03-15T08:00:00Z",
      mandiPriceRange: { min: 30, max: 40, modal: 36 },
      description: "Firm red onions suited for both home kitchens and retail buyers, with good drying and storage quality.",
      benefits: ["Long shelf life", "Strong flavor", "Suitable for bulk retail"],
      qualityInfo: "Medium to large size, properly dried and bag-ready.",
      grade: "A",
      assay: { assayed: false, grade: "A", reportId: "" },
      location: { lat: 15.8, lng: 78.0, city: "Kurnool", state: "Andhra Pradesh" },
      deliveryOptions: ["Standard Delivery", "Bulk Freight"],
      eta: "2 days",
      isOrganic: false
    },
    {
      id: 103,
      name: "Sona Masoori Rice",
      images: [
        "https://images.pexels.com/photos/4110251/pexels-photo-4110251.jpeg?auto=compress&cs=tinysrgb&w=800"
      ],
      category: "Grains",
      quantity: 10,
      unit: "quintal",
      price: 3200,
      farmerId: 3,
      dateListed: "2026-03-11T09:00:00Z",
      mandiPriceRange: { min: 3000, max: 3150, modal: 3050 },
      description: "Premium quality Sona Masoori rice for daily meals and bulk buyers.",
      benefits: ["Low starch", "Aged stock", "Cleaned and sorted"],
      qualityInfo: "Grade A.",
      grade: "Grade A",
      assay: { assayed: false, grade: "A", reportId: "" },
      location: { lat: 15.8, lng: 78.0, city: "Kurnool", state: "Andhra Pradesh" },
      deliveryOptions: ["Pickup", "Bulk Freight"],
      eta: "3 days",
      isOrganic: false
    },
    {
      id: 106,
      name: "Premium Maize Grain",
      images: [
        "https://images.pexels.com/photos/547263/pexels-photo-547263.jpeg?auto=compress&cs=tinysrgb&w=800"
      ],
      category: "Grains",
      quantity: 120,
      unit: "kg",
      price: 28,
      farmerId: 3,
      dateListed: "2026-03-16T07:30:00Z",
      mandiPriceRange: { min: 24, max: 29, modal: 27 },
      description: "Well-dried yellow maize grain suitable for feed buyers, flour mills, and wholesale cereal procurement.",
      benefits: ["Uniform kernels", "Low moisture", "Good feed and milling quality"],
      qualityInfo: "Sun-dried grain with low visible breakage.",
      grade: "A",
      assay: { assayed: true, grade: "A", reportId: "QA-106-MAIZE" },
      location: { lat: 15.8, lng: 78.0, city: "Kurnool", state: "Andhra Pradesh" },
      deliveryOptions: ["Bulk Freight", "Pickup"],
      eta: "2-3 days",
      isOrganic: false
    },
    {
      id: 107,
      name: "Foxtail Millet",
      images: [
        "https://cdn-icons-png.flaticon.com/512/2909/2909761.png"
      ],
      category: "Grains",
      quantity: 80,
      unit: "kg",
      price: 68,
      farmerId: 2,
      dateListed: "2026-03-16T10:45:00Z",
      mandiPriceRange: { min: 60, max: 72, modal: 66 },
      description: "Nutri-cereal grade foxtail millet cleaned for direct cooking or packaged health-food supply.",
      benefits: ["High fiber", "Popular healthy cereal", "Cleaned and ready for packing"],
      qualityInfo: "Small golden grains with low impurity load.",
      grade: "Premium",
      assay: { assayed: true, grade: "Premium", reportId: "QA-107-MILLET" },
      location: { lat: 16.3, lng: 80.4, city: "Guntur", state: "Andhra Pradesh" },
      deliveryOptions: ["Standard Delivery", "Bulk Freight"],
      eta: "3-4 days",
      isOrganic: true
    },
    {
      id: 108,
      name: "Fresh Mangoes (Banganapalli)",
      images: [
        "https://images.pexels.com/photos/2294471/pexels-photo-2294471.jpeg?auto=compress&cs=tinysrgb&w=800",
        "https://images.pexels.com/photos/2789328/pexels-photo-2789328.jpeg?auto=compress&cs=tinysrgb&w=800"
      ],
      category: "Fruits",
      quantity: 100,
      unit: "kg",
      price: 80,
      farmerId: 2,
      dateListed: "2026-03-13T11:00:00Z",
      mandiPriceRange: { min: 70, max: 78, modal: 74 },
      description: "Sweet Banganapalli mangoes with bright pulp and low fiber, harvested for fresh fruit buyers and seasonal resellers.",
      benefits: ["Naturally ripened", "Good sweetness", "Popular table fruit"],
      qualityInfo: "Medium to large fruit, sorted orchard lot.",
      grade: "Export Quality",
      assay: { assayed: true, grade: "Export", reportId: "QA-108-MANGO" },
      location: { lat: 16.3, lng: 80.4, city: "Guntur", state: "Andhra Pradesh" },
      deliveryOptions: ["Cold Chain", "Express Delivery"],
      eta: "24-48 hours",
      isOrganic: true
    },
    {
      id: 109,
      name: "Organic Apples",
      images: [
        "https://images.pexels.com/photos/206959/pexels-photo-206959.jpeg?auto=compress&cs=tinysrgb&w=800"
      ],
      category: "Fruits",
      quantity: 50,
      unit: "kg",
      price: 120,
      farmerId: 1,
      dateListed: "2026-03-15T10:00:00Z",
      mandiPriceRange: { min: 100, max: 140, modal: 125 },
      description: "Crisp sweet apples packed for premium fruit buyers, supplied in small-batch lots with careful grading.",
      benefits: ["High fiber", "Good crunch", "Premium consumer appeal"],
      qualityInfo: "Grade A, hand-picked and tray packed.",
      grade: "A",
      assay: { assayed: true, grade: "A", reportId: "QA-109-APPLE" },
      location: { lat: 17.0, lng: 79.2, city: "Nalgonda", state: "Telangana" },
      deliveryOptions: ["Cold Chain", "Standard Delivery"],
      eta: "1-2 days",
      isOrganic: true
    },
    {
      id: 110,
      name: "Farm Bananas",
      images: [
        "https://images.pexels.com/photos/5945844/pexels-photo-5945844.jpeg?auto=compress&cs=tinysrgb&w=800"
      ],
      category: "Fruits",
      quantity: 180,
      unit: "dozen",
      price: 55,
      farmerId: 2,
      dateListed: "2026-03-17T06:45:00Z",
      mandiPriceRange: { min: 48, max: 58, modal: 53 },
      description: "Fresh banana bunches harvested for everyday retail sale, ripening evenly and suited for household and shop buyers.",
      benefits: ["Fast-moving fruit", "Consistent ripening", "Suitable for retail resale"],
      qualityInfo: "Medium-long fingers, clean bunch selection.",
      grade: "A",
      assay: { assayed: false, grade: "A", reportId: "" },
      location: { lat: 16.3, lng: 80.4, city: "Guntur", state: "Andhra Pradesh" },
      deliveryOptions: ["Standard Delivery", "Pickup"],
      eta: "1-2 days",
      isOrganic: false
    },
    {
      id: 114,
      name: "Certified Paddy Seeds",
      images: [
        "https://images.pexels.com/photos/2255904/pexels-photo-2255904.jpeg?auto=compress&cs=tinysrgb&w=800"
      ],
      category: "Seeds",
      quantity: 75,
      unit: "bags",
      price: 950,
      farmerId: 1,
      dateListed: "2026-03-17T09:30:00Z",
      mandiPriceRange: { min: 900, max: 1000, modal: 950 },
      description: "Certified paddy seed bags with strong germination performance for seasonal sowing and transplanting prep.",
      benefits: ["High germination", "Seed-lot traceability", "Suitable for bulk sowing"],
      qualityInfo: "Packed seed lots with clean grading and labeled batches.",
      grade: "Certified",
      assay: { assayed: true, grade: "Certified", reportId: "QA-114-SEED" },
      location: { lat: 17.0, lng: 79.2, city: "Nalgonda", state: "Telangana" },
      deliveryOptions: ["Standard Delivery", "Pickup"],
      eta: "2 days",
      isOrganic: false
    },
    {
      id: 115,
      name: "Bio Neem Crop Protector",
      images: [
        "https://cdn-icons-png.flaticon.com/512/1046/1046857.png"
      ],
      category: "Pesticides",
      quantity: 120,
      unit: "liters",
      price: 340,
      farmerId: 2,
      dateListed: "2026-03-17T11:00:00Z",
      mandiPriceRange: { min: 320, max: 360, modal: 340 },
      description: "Neem-based bio pesticide concentrate for preventive spray programs in vegetables and fruit crops.",
      benefits: ["Botanical formulation", "Useful against sucking pests", "Lower residue approach"],
      qualityInfo: "Liquid concentrate. Dilute before application as per use guidance.",
      grade: "Premium",
      assay: { assayed: true, grade: "Premium", reportId: "QA-115-PEST" },
      location: { lat: 16.3, lng: 80.4, city: "Guntur", state: "Andhra Pradesh" },
      deliveryOptions: ["Standard Delivery"],
      eta: "2-3 days",
      isOrganic: true
    },
    {
      id: 116,
      name: "Mini Power Tiller",
      images: [
        "https://images.pexels.com/photos/162553/tractor-field-agriculture-plow-162553.jpeg?auto=compress&cs=tinysrgb&w=800"
      ],
      category: "Machinery",
      quantity: 8,
      unit: "units",
      price: 68500,
      farmerId: 3,
      dateListed: "2026-03-17T14:15:00Z",
      mandiPriceRange: { min: 67000, max: 71000, modal: 68500 },
      description: "Compact power tiller for small and medium farms, suited for soil prep, intercultivation, and quick field turns.",
      benefits: ["Fuel efficient", "Compact turning radius", "Useful for small farms"],
      qualityInfo: "Serviced machinery unit ready for field use.",
      grade: "Commercial",
      location: { lat: 15.8, lng: 78.0, city: "Kurnool", state: "Andhra Pradesh" },
      deliveryOptions: ["Bulk Freight", "Pickup"],
      eta: "5-7 days",
      isOrganic: false
    }
  ],
  listings: [],
  orders: [],
  sessions: [],
  communityPosts: [
    {
      id: "post_101",
      authorId: "farmer-demo",
      authorName: "Raj Varshith",
      authorRole: "Farmer",
      authorAvatar: "https://cdn-icons-png.flaticon.com/512/3135/3135715.png",
      location: "Nalgonda, Telangana",
      category: "Crop Stories",
      content: "This season I shifted one tomato block to neem oil and sticky traps instead of routine chemical sprays. The yield dipped a little, but buyers paid better for cleaner produce. Anyone else seeing the same tradeoff?",
      createdAt: "2026-03-19T08:30:00.000Z",
      likes: 18,
      shareCount: 3,
      likedBy: [],
      mediaAssets: [
        {
          type: "image",
          url: "https://images.unsplash.com/photo-1592841200221-a6898f307baa?auto=format&fit=crop&q=80&w=800"
        }
      ],
      replies: [
        {
          id: "reply_101_1",
          authorId: "expert_seed_1",
          authorName: "Dr. Ramesh Kumar",
          authorRole: "Expert",
          authorAvatar: "https://i.pravatar.cc/150?u=ramesh_expert",
          content: "That pattern is common when growers move gradually to bio-based control. Pairing neem with field sanitation and trap crops usually closes most of the yield gap.",
          createdAt: "2026-03-19T09:10:00.000Z",
          likes: 6,
          likedBy: []
        }
      ]
    },
    {
      id: "post_102",
      authorId: "buyer-demo",
      authorName: "Demo Buyer",
      authorRole: "Buyer",
      authorAvatar: "https://cdn-icons-png.flaticon.com/512/3135/3135715.png",
      location: "Hyderabad, Telangana",
      category: "Buyer Queries",
      content: "Looking for consistent weekly supply of sorted tomatoes and onions for a retail chain in Hyderabad. Verified farmers or FPOs preferred. Reply with quantity and district.",
      createdAt: "2026-03-19T06:15:00.000Z",
      likes: 11,
      shareCount: 2,
      likedBy: [],
      mediaAssets: [
        {
          type: "image",
          url: "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&q=80&w=800"
        }
      ],
      replies: []
    },
    {
      id: "post_103",
      authorId: "seed_farmer_3",
      authorName: "Lakshmi Naik",
      authorRole: "Farmer",
      authorAvatar: "https://i.pravatar.cc/150?u=lakshmi_naik",
      location: "Warangal, Telangana",
      category: "Farming Tips",
      content: "Moved part of my chilli field to drip irrigation last year. Water use dropped sharply and plant stress during hot afternoons was lower. The setup cost hurt once, but the field is easier to manage now. #DripIrrigation #FarmerLife",
      createdAt: "2026-03-18T15:20:00.000Z",
      likes: 24,
      shareCount: 5,
      likedBy: [],
      mediaAssets: [
        {
          type: "image",
          url: "https://images.unsplash.com/photo-1500937386664-56d1dfef3854?auto=format&fit=crop&q=80&w=800"
        }
      ],
      replies: []
    }
  ],
  communitySchemes: [
    {
      id: "scheme_001",
      title: "PM-KUSUM Solar Pump Subsidy",
      department: "Ministry of New and Renewable Energy",
      summary: "Support for standalone solar pumps and feeder solarization for irrigation.",
      deadline: "15 April 2026",
      link: "https://pmkusum.mnre.gov.in/",
      isPriority: true
    },
    {
      id: "scheme_002",
      title: "Soil Health Card Scheme",
      department: "Department of Agriculture",
      summary: "Free soil testing support and crop-wise soil recommendations.",
      deadline: "",
      link: "https://soilhealth.dac.gov.in/",
      isPriority: false
    }
  ],
  learningContent: referenceContent.learningContent,
  marketNews: referenceContent.marketNews,
  cropCalendarRegions: referenceContent.cropCalendarRegions
};
