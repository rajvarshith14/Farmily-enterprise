// --- MOCK DATA FOR LEARNING CENTER ---

export const videoTutorials = [
    { id: 1, isFeatured: true, title: 'Organic Farming Techniques for Small Farms', description: 'Learn sustainable practices to increase yield without chemicals', thumbnailUrl: 'https://images.pexels.com/photos/2131784/pexels-photo-2131784.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2', videoUrl: 'https://www.youtube.com/watch?v=U3vQhFghW2E' },
    { id: 2, isFeatured: false, title: 'Soil Health Management', duration: '12 min', source: 'Krishi Network', thumbnailUrl: 'https://i.ytimg.com/vi/dQw4w9WgXcQ/hq720.jpg', videoUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ' },
    { id: 3, isFeatured: false, title: 'Drip Irrigation Setup', duration: '8 min', source: 'AgriTech', thumbnailUrl: 'https://images.pexels.com/photos/4032588/pexels-photo-4032588.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2', videoUrl: 'https://www.youtube.com/watch?v=rC81n8DDLqQ' },
];

export const cropGuideList = [
    { id: 'tomato', name: 'Tomato', subtitle: 'Growing Guide', image: 'https://cdn-icons-png.flaticon.com/512/590/590772.png', category: 'Vegetables' },
    { id: 'paddy', name: 'Paddy', subtitle: 'Rice Cultivation', image: 'https://cdn-icons-png.flaticon.com/512/2909/2909761.png', category: 'Grains' },
    { id: 'cotton', name: 'Cotton', subtitle: 'Farming Techniques', image: 'https://cdn-icons-png.flaticon.com/512/415/415733.png', category: 'Commercial' },
    { id: 'chilli', name: 'Chilli', subtitle: 'Cultivation Tips', image: 'https://cdn-icons-png.flaticon.com/512/3097/3097241.png', category: 'Vegetables' },
    { id: 'maize', name: 'Maize', subtitle: 'Corn Farming', image: 'https://cdn-icons-png.flaticon.com/512/3753/3753696.png', category: 'Grains' },
    { id: 'onion', name: 'Onion', subtitle: 'Bulb Cultivation', image: 'https://cdn-icons-png.flaticon.com/512/2151/2151043.png', category: 'Vegetables' },
    { id: 'potato', name: 'Potato', subtitle: 'Tuber Farming', image: 'https://cdn-icons-png.flaticon.com/512/1157/1157117.png', category: 'Vegetables' },
] as const;


export const cropGuidesData = {
    tomato: {
      name: "Tomato",
      image: "https://cdn-icons-png.flaticon.com/512/590/590772.png",
      duration: "60-100 days",
      season: "Oct-Nov (Rabi), Jun-Jul (Kharif)",
      description: "Tomatoes are one of the most popular vegetables grown in home gardens. They require warm temperatures and plenty of sunlight.",
      sections: [
        { title: "Soil Preparation", content: "Tomatoes thrive in rich soil. Till the soil to a depth of 8-12 inches. Incorporate 2-4 inches of aged manure or compost to improve fertility and drainage. If your soil is heavy clay, add sand or peat moss. Test the soil pH and amend with lime (to raise pH) or sulfur (to lower pH) as needed to reach the optimal 6.0-6.8 range." },
        { title: "Planting", content: "Start seeds indoors 6-8 weeks before the last expected frost. Harden off seedlings for a week by gradually exposing them to outdoor conditions. When transplanting, bury about two-thirds of the stem to encourage strong root growth. Spacing should be 24-36 inches between plants and 3-4 feet between rows. Stake or cage indeterminate varieties at planting time." },
        { title: "Watering", content: "Provide about 1-2 inches of water per week. Deep, infrequent watering is better than shallow, frequent watering. Use drip irrigation or soaker hoses to deliver water directly to the soil and keep foliage dry, which helps prevent fungal diseases like blight. Mulch with straw or plastic to retain soil moisture and suppress weeds." },
        { title: "Common Pests", content: "Manually pick off large pests like tomato hornworms. Control aphids and whiteflies by spraying with insecticidal soap or neem oil. Encourage beneficial insects like ladybugs and lacewings, which prey on these pests. Companion planting with marigolds or basil can also help deter pests." }
      ],
      videos: [
          { title: 'Tomato Growing Tips', thumbnailUrl: 'https://i.ytimg.com/vi/b2b21y_p-gI/hqdefault.jpg', videoUrl: 'https://www.youtube.com/watch?v=b2b21y_p-gI' },
          { title: 'Tomato Pest Control', thumbnailUrl: 'https://i.ytimg.com/vi/DEH-csb8-Pg/hqdefault.jpg', videoUrl: 'https://www.youtube.com/watch?v=DEH-csb8-Pg' }
      ],
      pdfUrl: 'https://vikaspedia.in/agriculture/crop-production/integrated-pest-managment/ipm-for-vegetables/ipm-strategies-for-tomato/tomato-cultivation-guide.pdf'
    },
    paddy: {
      name: "Paddy (Rice)",
      image: "https://cdn-icons-png.flaticon.com/512/2909/2909761.png",
      duration: "90-150 days",
      season: "Jun-Jul (Kharif)",
      description: "Rice is the staple food for more than half the world's population. It requires standing water during most of its growth period.",
      sections: [
        { title: "Land Preparation", content: "Begin by dry ploughing the field 2-3 times. For wet cultivation, flood the field with 5-10 cm of water and use a puddler to create a soft, muddy seedbed. Puddling helps control weeds, reduce water loss through percolation, and makes transplanting easier. Laser leveling is highly recommended for uniform water distribution and better crop establishment." },
        { title: "Transplanting", content: "Carefully uproot seedlings from the nursery without damaging the roots. Transplant at a spacing of 20x10 cm for normal varieties or 20x15 cm for hybrids. Plant 2-3 seedlings per hill at a depth of 2-3 cm. This ensures optimal plant population for better tillering and higher yield." },
        { title: "Water Management", content: "Water management is critical. After transplanting, maintain a shallow water level of 2 cm for a week. Gradually increase to 5 cm as the crop grows. Intermittent drainage during the tillering phase can improve root aeration. Stop irrigation and drain the field completely about 10-15 days before harvesting to facilitate ripening and harvesting operations." },
        { title: "Fertilizer Application", content: "A general recommendation is 80-120 kg Nitrogen (N), 40-60 kg Phosphorus (P₂O₅), and 40-50 kg Potassium (K₂O) per hectare. Apply the full dose of P and K along with 1/3 of N as a basal application before transplanting. Top-dress the remaining N in two equal splits, one at the active tillering stage (25-30 days after transplanting) and the other at the panicle initiation stage." }
      ],
      videos: [
          { title: 'Rice Cultivation Tips', thumbnailUrl: 'https://i.ytimg.com/vi/G_y6k12KYHA/hqdefault.jpg', videoUrl: 'https://www.youtube.com/watch?v=G_y6k12KYHA' },
          { title: 'Paddy Pest Management', thumbnailUrl: 'https://i.ytimg.com/vi/5aJ-leI82-s/hqdefault.jpg', videoUrl: 'https://www.youtube.com/watch?v=5aJ-leI82-s' }
      ],
      pdfUrl: 'https://www.pau.edu/content/pf/pp_rice.pdf'
    },
    cotton: {
      name: "Cotton",
      image: "https://cdn-icons-png.flaticon.com/512/415/415733.png",
      duration: "150-180 days",
      season: "May-Jun (Kharif)",
      description: "Cotton is a fiber crop crucial for the textile industry. It thrives in hot and humid climates.",
      sections: [
        { title: "Soil & Climate", content: "Cotton grows best in deep, well-drained alluvial or black soils with a pH of 6.0 to 7.5. It's a Kharif crop that requires a long frost-free period (at least 200 days). The ideal temperature for germination is 32-34°C, and for vegetative growth, it's 21-30°C. Adequate rainfall during the growing season followed by sunny, dry weather during the boll opening period is essential." },
        { title: "Sowing", content: "Sowing time is crucial and typically aligns with the onset of the monsoon. Use certified, delinted seeds treated with fungicide and biofertilizers. Spacing depends on the variety and soil type. For American cotton, use a spacing of 90-120 cm x 45-60 cm. For Desi cotton, a closer spacing might be appropriate. Dibbling or drilling are common sowing methods." },
        { title: "Pest Management", content: "Cotton is a major target for pests. Key pests include the Pink Bollworm, American Bollworm, and sucking pests like aphids, jassids, and whiteflies. An effective IPM strategy includes using pest-resistant varieties (like Bt cotton), setting up pheromone traps for monitoring, encouraging natural predators, and need-based application of recommended insecticides. Avoid excessive use of nitrogenous fertilizers, which can make plants more susceptible to sucking pests." },
        { title: "Harvesting", content: "Harvesting is done in several pickings as the bolls mature at different times. Start picking when about 50% of bolls are fully open. Pick in the morning hours to avoid trash and moisture. Pick cotton from fully burst bolls only. Store the picked cotton in a clean, dry place away from direct sunlight." }
      ],
      videos: [
          { title: 'Cotton Farming Guide', thumbnailUrl: 'https://i.ytimg.com/vi/8g_tM1dYy-I/hqdefault.jpg', videoUrl: 'https://www.youtube.com/watch?v=8g_tM1dYy-I' },
          { title: 'Cotton Pest Control', thumbnailUrl: 'https://i.ytimg.com/vi/e_0d2nCg7sE/hqdefault.jpg', videoUrl: 'https://www.youtube.com/watch?v=e_0d2nCg7sE' }
      ],
      pdfUrl: 'https://www.tnau.ac.in/wp-content/uploads/2020/12/Cotton.pdf'
    },
    chilli: {
      name: "Chilli",
      image: "https://cdn-icons-png.flaticon.com/512/3097/3097241.png",
      duration: "120-150 days",
      season: "Kharif, Rabi, and Summer seasons",
      description: "Chillies are cultivated for their pungent fruit, a key ingredient in many cuisines. It is a tropical and sub-tropical plant.",
      sections: [
        { title: "Nursery & Planting", content: "Prepare raised nursery beds of 1 meter width. Sow seeds thinly in rows and cover with a fine layer of soil. Drench the nursery with a fungicide to prevent damping-off disease. Seedlings are ready for transplanting in about 40-45 days, when they have 4-6 leaves. Transplant them into the main field during the evening to reduce transplant shock." },
        { title: "Irrigation", content: "Chillies are sensitive to both drought and excess water. Provide light, frequent irrigation during the initial growth stages. The most critical stages for irrigation are flowering and fruit development. Drip irrigation is highly beneficial as it saves water by up to 50%, reduces weed growth, and allows for fertigation (applying fertilizers through the drip system)." },
        { title: "Disease Control", content: "Common diseases include Anthracnose (fruit rot), powdery mildew, and bacterial leaf spot, especially in humid conditions. To manage these, ensure proper spacing for good air circulation, avoid overhead irrigation, and remove and destroy infected plant parts. If necessary, spray appropriate fungicides like Mancozeb for fruit rot or wettable sulfur for powdery mildew, following recommended dosages." },
        { title: "Harvesting", content: "Harvesting depends on the intended use. For the fresh market, pick green chillies. For drying, wait until the chillies turn fully red and slightly shriveled. Harvesting is typically done by hand. Multiple pickings (5-6) can be done at intervals of 10-15 days. After harvesting, sort the chillies based on quality and size." }
      ],
      videos: [
          { title: 'Chilli Farming Tips', thumbnailUrl: 'https://i.ytimg.com/vi/kSGr-YCQa2I/hqdefault.jpg', videoUrl: 'https://www.youtube.com/watch?v=kSGr-YCQa2I' },
          { title: 'Chilli Pest & Disease', thumbnailUrl: 'https://i.ytimg.com/vi/j9_j2hChp4c/hqdefault.jpg', videoUrl: 'https://www.youtube.com/watch?v=j9_j2hChp4c' }
      ],
      pdfUrl: 'https://www.agrifarming.in/wp-content/uploads/2022/04/Chilli-Project-Report-5-Acre.pdf'
    },
    maize: {
      name: "Maize (Corn)",
      image: "https://cdn-icons-png.flaticon.com/512/3753/3753696.png",
      duration: "90-120 days",
      season: "Kharif & Rabi",
      description: "Maize is a versatile cereal grain used for both human consumption and animal feed. It is grown across a wide range of climatic conditions.",
      sections: [
        { title: "Sowing", content: "Sow seeds at a depth of 5 cm. Recommended spacing is 60 cm between rows and 20 cm between plants. Use a seed rate of 20 kg/ha for hybrids and 25 kg/ha for composites. Sowing should be done on ridges to ensure good drainage, especially during the Kharif season." },
        { title: "Weed Control", content: "Weeds are a major problem in maize. The critical period for weed control is the first 25-45 days. Use pre-emergence herbicides like Atrazine @ 1.0-1.5 kg/ha. One or two hand weedings at 20 and 40 days after sowing are also effective." },
        { title: "Pest Management", content: "The most significant pest is the Fall Armyworm. Monitor the crop regularly for signs of infestation. Spray Emamectin benzoate 5 SG @ 0.4 g/litre of water for effective control. Another major pest is the stem borer, which can be controlled by applying carbofuran granules in the leaf whorls." },
        { title: "Harvesting", content: "Harvest when the outer cover of the cobs turns from green to white/yellowish. The silks should be dry and brown, and the grains hard and dry (less than 20% moisture). Dehusk the cobs and dry them in the sun for 3-4 days before shelling." }
      ],
      videos: [
          { title: 'Maize Farming A to Z', thumbnailUrl: 'https://i.ytimg.com/vi/s9H61Z-k-E0/hqdefault.jpg', videoUrl: 'https://www.youtube.com/watch?v=s9H61Z-k-E0' },
          { title: 'Fall Armyworm Control', thumbnailUrl: 'https://i.ytimg.com/vi/mIqyv8gjT6A/hqdefault.jpg', videoUrl: 'https://www.youtube.com/watch?v=mIqyv8gjT6A' }
      ],
      pdfUrl: 'https://www.manage.gov.in/publications/discussionpapers/MANAGE-Discussion-Paper-1.pdf'
    },
    onion: {
        name: "Onion",
        image: "https://cdn-icons-png.flaticon.com/512/2151/2151043.png",
        duration: "100-150 days",
        season: "Rabi & Kharif",
        description: "Onion is one of the most important commercial vegetable crops grown in India. It requires cool weather during its early growth and warm, dry weather during bulb development.",
        sections: [
          { title: "Nursery & Transplanting", content: "Raise seedlings in nursery beds for 6-8 weeks. Transplant seedlings when they are 15 cm high with 3-4 leaves. Plant them in the main field on raised beds or in furrows at a spacing of 15 cm x 10 cm." },
          { title: "Fertilizer Management", content: "Onion is a heavy feeder. Apply 20-25 tonnes of FYM per hectare during land preparation. A general dose of 100 kg N, 50 kg P₂O₅, and 50 kg K₂O per hectare is recommended. Apply half of N and the full amount of P and K at the time of transplanting. Apply the remaining half of N in two splits at 30 and 45 days after transplanting." },
          { title: "Disease Management", content: "Purple blotch and downy mildew are major diseases. To control them, spray Mancozeb @ 2.5 g/litre of water at 10-15 day intervals. Ensure good drainage and avoid water stagnation. Thrips are a major pest; spray Imidacloprid or Fipronil for control." },
          { title: "Curing & Storage", content: "Harvest when 75% of the tops have fallen over. After harvesting, cure the bulbs for 10-15 days in the field or in a shaded area. Curing helps to remove excess moisture and improves shelf life. Store in well-ventilated rooms on racks or in ventilated bags." }
        ],
        videos: [
            { title: 'Onion Cultivation Guide', thumbnailUrl: 'https://i.ytimg.com/vi/b_57p5aPNgE/hqdefault.jpg', videoUrl: 'https://www.youtube.com/watch?v=b_57p5aPNgE' },
        ],
        pdfUrl: 'https://iihr.res.in/sites/default/files/onion-production-technology.pdf'
    },
    potato: {
        name: "Potato",
        image: "https://cdn-icons-png.flaticon.com/512/1157/1157117.png",
        duration: "70-120 days",
        season: "Rabi",
        description: "The potato is a starchy tuber and one of the world's main food crops. It is a cool-season crop.",
        sections: [
          { title: "Seed & Sowing", content: "Use certified, disease-free seed tubers. For best results, use tubers that have started sprouting. Cut larger tubers into pieces, each with at least 2-3 eyes. Treat the cut pieces with a fungicide like Mancozeb before planting. Plant at a spacing of 50-60 cm between ridges and 15-20 cm between tubers." },
          { title: "Earthing Up", content: "Earthing up is a crucial operation. It involves mounding soil up around the base of the plant. This should be done when the plants are 15-20 cm high. It prevents the developing tubers from being exposed to sunlight (which turns them green and toxic), supports the plant, and helps in tuber development." },
          { title: "Irrigation", content: "Consistent moisture is key. The most critical period for irrigation is during tuber formation and development. Avoid water stress during this phase. Stop irrigation about 10 days before harvesting to allow the skins to set." },
          { title: "Pest & Disease Control", content: "Late blight is the most devastating disease. Prophylactic sprays of Mancozeb or Copper Oxychloride are necessary, especially during cloudy weather. Aphids, which transmit viral diseases, should be controlled by spraying systemic insecticides." }
        ],
        videos: [
            { title: 'Potato Farming Techniques', thumbnailUrl: 'https://i.ytimg.com/vi/xV2C5oA7e7g/hqdefault.jpg', videoUrl: 'https://www.youtube.com/watch?v=xV2C5oA7e7g' }
        ],
        pdfUrl: 'https://cpri.icar.gov.in/wp-content/uploads/2023/03/bulletin46.pdf'
    }
};

export const articleList = [
    { id: 'organic-pesticides', title: '5 Organic Pesticides You Can Make at Home', snippet: 'Learn to create effective pest control solutions using neem, garlic, and other natural ingredients.', readTime: '8 min read', date: '2 days ago' },
    { id: 'water-conservation', title: 'Water Conservation for Dry Seasons', snippet: 'Discover innovative methods to reduce water usage while maintaining crop yields during drought conditions.', readTime: '6 min read', date: '1 week ago' },
    { id: 'soil-health-improvement', title: 'Improve Soil Health with Cover Crops', snippet: 'Understand how cover crops can prevent erosion, improve soil structure, and increase nutrients.', readTime: '10 min read', date: '2 weeks ago' },
    { id: 'companion-planting', title: 'Companion Planting for Natural Pest Control', snippet: 'A guide to planting beneficial herbs and flowers alongside your crops to deter pests naturally.', readTime: '7 min read', date: '3 weeks ago' }
] as const;

export const articlesData = {
  'organic-pesticides': {
    title: "5 Organic Pesticides You Can Make at Home",
    author: "Dr. Rajesh Kumar, Agricultural Scientist",
    date: "May 15, 2023",
    content: `
      <p class="mb-4">Chemical pesticides can harm beneficial insects and contaminate your produce. Here are five effective organic alternatives you can prepare using common household items:</p>
      
      <div class="farmer-card p-3 mb-3">
        <h4 class="font-bold text-green-700 mb-2">1. Neem Oil Spray</h4>
        <p><strong>Ingredients:</strong> 5ml neem oil, 1 liter water, 2ml liquid soap</p>
        <p><strong>Method:</strong> Mix neem oil with soap, then add water. Spray on plants weekly.</p>
        <p><strong>Effective Against:</strong> Aphids, whiteflies, mealybugs</p>
      </div>
      
      <div class="farmer-card p-3 mb-3">
        <h4 class="font-bold text-green-700 mb-2">2. Garlic-Chili Spray</h4>
        <p><strong>Ingredients:</strong> 10 garlic cloves, 5 hot chilies, 1 liter water</p>
        <p><strong>Method:</strong> Blend ingredients, strain, and dilute with water. Spray every 10 days.</p>
        <p><strong>Effective Against:</strong> Caterpillars, beetles, borers</p>
      </div>
      
      <p class="mt-4">Always test sprays on a small portion of plants first. Apply in early morning or late evening to prevent leaf burn.</p>
    `,
    related: [
      {title: "Companion Planting for Natural Pest Control", id: "companion-planting"},
      {title: "Improve Soil Health with Cover Crops", id: "soil-health-improvement"}
    ]
  },
  'water-conservation': {
    title: "Water Conservation Techniques for Dry Seasons",
    author: "Water Management Board",
    date: "April 28, 2023",
    content: `
      <p class="mb-4">With changing climate patterns, water conservation has become crucial for sustainable farming. These techniques can help reduce water usage by 30-50%:</p>
      <h4 class="font-bold mt-4 mb-2">Drip Irrigation</h4>
      <p>Delivers water directly to plant roots with minimal evaporation. Can save up to 60% water compared to flood irrigation.</p>
      <h4 class="font-bold mt-4 mb-2">Mulching</h4>
      <p>Use organic mulch (straw, leaves) or plastic mulch to reduce evaporation. Maintains soil moisture and temperature.</p>
      <h4 class="font-bold mt-4 mb-2">Rainwater Harvesting</h4>
      <p>Collect rainwater in ponds or tanks during monsoon for use in dry periods. Even small systems can provide critical backup.</p>
      <h4 class="font-bold mt-4 mb-2">Drought-Resistant Varieties</h4>
      <p>Choose crop varieties bred for drought tolerance. Many modern varieties require less water without sacrificing yield.</p>
    `,
    related: [
      {title: "Drip Irrigation Setup Guide", id: "drip-irrigation"},
      {title: "Improve Soil Health with Cover Crops", id: "soil-health-improvement"}
    ]
  },
  'soil-health-improvement': {
    title: "Improve Soil Health with Cover Crops",
    author: "Agronomy Today Magazine",
    date: "May 1, 2023",
    content: `
        <p>Cover crops are a cornerstone of sustainable agriculture. Planting crops like clover, vetch, or rye during off-seasons can dramatically improve soil health.</p>
        <h4 class="font-bold mt-4 mb-2">Benefits of Cover Cropping</h4>
        <p><strong>Erosion Control:</strong> The roots hold soil in place, preventing wind and water erosion.</p>
        <p><strong>Weed Suppression:</strong> A dense cover crop canopy can outcompete and smother weeds.</p>
        <p><strong>Nutrient Cycling:</strong> Legume cover crops fix atmospheric nitrogen, providing free fertilizer for your next cash crop.</p>`,
    related: [
      {title: "5 Organic Pesticides You Can Make at Home", id: "organic-pesticides"},
      {title: "Water Conservation for Dry Seasons", id: "water-conservation"}
    ]
  },
  'companion-planting': {
    title: "Companion Planting for Natural Pest Control",
    author: "Farmily Green Guide",
    date: "April 20, 2023",
    content: `
        <p>Companion planting is the practice of growing different plants together for mutual benefit. It's a key strategy in organic farming for pest control and improving plant health.</p>
        <h4 class="font-bold mt-4 mb-2">Popular Companions</h4>
        <p><strong>Marigolds:</strong> Their scent repels nematodes and other pests. Plant them around tomatoes and potatoes.</p>
        <p><strong>Basil:</strong> Known to repel tomato hornworms and whiteflies. It's also said to improve tomato flavor.</p>
        <p><strong>Garlic:</strong> Deters aphids and Japanese beetles. Plant near roses and fruit trees.</p>`,
    related: [
      {title: "5 Organic Pesticides You Can Make at Home", id: "organic-pesticides"},
      {title: "Improve Soil Health with Cover Crops", id: "soil-health-improvement"}
    ]
  },
  'drip-irrigation': {
    title: "Drip Irrigation Setup Guide",
    author: "AgriTech",
    date: "April 15, 2023",
    content: `<p>A simple guide to setting up drip irrigation for small to medium-sized farms to conserve water and improve crop yields.</p>`,
    related: []
  }
};