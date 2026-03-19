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

export const cropCategories: CropCategory[] = [
    { id: 'leafy', title: 'Leafy Vegetables' },
    { id: 'solanaceae', title: 'Fruits / Vegetables (Solanaceae)' },
    { id: 'grains', title: 'Grains' },
    { id: 'pulses', title: 'Pulses' },
    { id: 'roots', title: 'Root Crops' },
    { id: 'commercial', title: 'Commercial Crops' },
];

export const cropGuidesData: CropGuide[] = [
    // --- Leafy Vegetables ---
    {
        id: 'spinach',
        categoryId: 'leafy',
        name: 'Spinach',
        subtitle: 'Palak / Fast-growing iron-rich greens',
        iconSvg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C7 2 3 6 3 11c0 3.8 2.3 7 5.6 8.5L12 22l3.4-2.5c3.3-1.5 5.6-4.7 5.6-8.5 0-5-4-9-9-9zm0 17l-1.5-1.1c-2.4-1.2-4.1-3.5-4.4-6.2L12 11l5.9 1.7c-.3 2.7-2 5-4.4 6.2L12 19z" fill="#22c55e"/></svg>',
        growingDuration: '30–45 days',
        bestSeason: 'Sep–Nov (Rabi), Dec–Feb',
        intro: 'Spinach is a quick-maturing cool-season crop. It requires consistent moisture and nitrogen-rich soil to produce tender, green leaves.',
        sections: [
            {
                title: 'Soil Preparation',
                items: [
                    'Plough land 2-3 times to achieve a fine tilth.',
                    'Mix well-rotted farmyard manure (FYM) 2 weeks before sowing.',
                    'Maintain a soil pH between 6.0 and 7.0 for optimal leaf growth.'
                ]
            },
            {
                title: 'Planting',
                items: [
                    'Sow seeds directly into lines spaced 20 cm apart.',
                    'Maintain a plant-to-plant distance of 5-7 cm.',
                    'Sow seeds at a shallow depth (1-2 cm) as they require light to germinate well.'
                ]
            },
            {
                title: 'Watering',
                items: [
                    'Provide a light irrigation immediately after sowing.',
                    'Irrigate every 4-6 days depending on soil moisture; do not let the soil crack.',
                    'Use sprinklers if possible to wash dust off leaves and keep soil evenly moist.'
                ]
            },
            {
                title: 'Common Pests',
                items: [
                    'Aphids: Spray Neem oil (5ml/L) at first sign of clustering on young leaves.',
                    'Leaf Miners: Remove and destroy affected leaves; use sticky traps.',
                    'Caterpillars: Handpick in small farms or use Bacillus thuringiensis (Bt) spray.'
                ]
            }
        ]
    },
    {
        id: 'coriander',
        categoryId: 'leafy',
        name: 'Coriander',
        subtitle: 'Dhaniya / High-demand aromatic herb',
        iconSvg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor"><path d="M14 2c-3.5 0-6.8 1.8-8.6 4.8-.4.7-.7 1.4-.9 2.2C2.7 10 2 11.5 2 13c0 4.4 3.6 8 8 8 3.5 0 6.5-2.3 7.6-5.5.7.1 1.5.2 2.4.2 1.1 0 2-.9 2-2s-.9-2-2-2h-1c-.5-5.5-5.2-9.7-11-9.7zm-4 17c-3.3 0-6-2.7-6-6 0-.8.2-1.5.5-2.2C5.9 14.4 8.7 17 12 17c.7 0 1.4-.1 2-.3-1.2 1.4-2.9 2.3-4 2.3z" fill="#16a34a"/></svg>',
        growingDuration: '40–50 days (leaves)',
        bestSeason: 'Jun-Jul (Kharif), Oct–Nov (Rabi)',
        intro: 'Coriander is widely grown for both its fresh green leaves and seeds. It thrives in well-drained loamy soil and cooler climates.',
        sections: [
            {
                title: 'Soil Preparation',
                items: [
                    'Ensure field has no waterlogging history.',
                    'Add 10-15 tonnes of FYM per hectare during final ploughing.',
                    'Prepare flat beds or ridges based on the local irrigation method.'
                ]
            },
            {
                title: 'Planting',
                items: [
                    'Crush seeds lightly into two halves before sowing to improve germination.',
                    'Soak seeds in water for 12 hours before sowing.',
                    'Broadcast or drill in lines 30 cm apart.'
                ]
            },
            {
                title: 'Watering',
                items: [
                    'First irrigation should be light to avoid washing away the seeds.',
                    'Subsequent irrigations every 10-12 days depending on climate.',
                    'Stop watering a week before harvesting seeds, but maintain moisture for leaf harvest.'
                ]
            },
            {
                title: 'Common Pests',
                items: [
                    'Aphids: Spray 5% Neem Seed Kernel Extract (NSKE).',
                    'Powdery Mildew: Spray wettable sulfur at 2g per liter of water.'
                ]
            }
        ]
    },

    // --- Fruits / Vegetables (Solanaceae) ---
    {
        id: 'tomato',
        categoryId: 'solanaceae',
        name: 'Tomato',
        subtitle: 'Tamatar / High-value daily staple',
        iconSvg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2c-.6 0-1 .4-1 1v2H9c-.6 0-1 .4-1 1s.4 1 1 1h2v2c0 .6.4 1 1 1s1-.4 1-1V7h2c.6 0 1-.4 1-1s-.4-1-1-1h-2V3c0-.6-.4-1-1-1zm-6 8c-3.3 0-6 2.7-6 6s2.7 6 6 6 6-2.7 6-6-2.7-6-6-6zm12 0c-3.3 0-6 2.7-6 6s2.7 6 6 6 6-2.7 6-6-2.7-6-6-6z" fill="#ef4444"/></svg>',
        growingDuration: '90–120 days',
        bestSeason: 'Jun–Jul (Kharif), Oct–Nov (Rabi)',
        intro: 'Tomatoes are a major commercial vegetable crop requiring warm weather, plenty of sunlight, and careful disease management.',
        sections: [
            {
                title: 'Soil Preparation',
                items: [
                    'Deep ploughing followed by 2-3 harrowings to bring soil to fine tilth.',
                    'Apply 20-25 tonnes of FYM per hectare.',
                    'Prepare raised beds (120 cm wide) to improve drainage and prevent root rot.'
                ]
            },
            {
                title: 'Planting',
                items: [
                    'Raise seedlings in a nursery for 25-30 days before transplanting.',
                    'Transplant in the late afternoon to reduce seedling shock.',
                    'Maintain spacing of 60x45 cm or 90x60 cm depending on variety spread.'
                ]
            },
            {
                title: 'Watering',
                items: [
                    'Irrigate immediately after transplanting.',
                    'Maintain consistent moisture during flowering and fruit setting to prevent flower drop.',
                    'Avoid overhead sprinkling to reduce fungal diseases; use drip irrigation ideally.'
                ]
            },
            {
                title: 'Common Pests',
                items: [
                    'Fruit Borer: Set up pheromone traps; spray Spinosad 45 SC.',
                    'Whitefly: Use yellow sticky traps; spray Neem oil.',
                    'Early/Late Blight: Preventative sprays of Mancozeb or Copper Oxychloride.'
                ]
            }
        ]
    },
    {
        id: 'brinjal',
        categoryId: 'solanaceae',
        name: 'Brinjal',
        subtitle: 'Eggplant / Baingan',
        iconSvg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C8 2 5 6 5 11v6c0 3.3 2.7 6 6 6s6-2.7 6-6v-6c0-5-3-9-7-9zm-1 3.5c1.4 0 2.5 1.1 2.5 2.5s-1.1 2.5-2.5 2.5S8.5 9.4 8.5 8 9.6 5.5 11 5.5z" fill="#8b5cf6"/></svg>',
        growingDuration: '120–150 days',
        bestSeason: 'Jun–Jul, Oct–Nov, Feb-Mar',
        intro: 'A hardy crop adapted to various climates. It requires a long, warm growing season for optimal fruit production.',
        sections: [
            {
                title: 'Soil Preparation',
                items: [
                    'Grows best in well-drained sandy loam or clay loam.',
                    'Incorporate heavy organic manure during final land preparation.',
                    'Prepare ridges and furrows for proper irrigation flow.'
                ]
            },
            {
                title: 'Planting',
                items: [
                    'Sow seeds in a nursery bed and transplant after 4-5 weeks.',
                    'Dip seedling roots in Trichoderma solution to prevent wilt.',
                    'Spacing depends on variety: usually 60x60 cm or 75x60 cm.'
                ]
            },
            {
                title: 'Watering',
                items: [
                    'Requires frequent irrigation during summer (every 3-4 days).',
                    'Winter irrigation can be spaced to every 7-10 days.',
                    'Avoid water stress during fruit enlargement.'
                ]
            },
            {
                title: 'Common Pests',
                items: [
                    'Shoot & Fruit Borer: Clip and destroy infested shoots. Spray Emamectin Benzoate.',
                    'Jassids & Red Mites: Spray proper miticides and maintain field sanitation.'
                ]
            }
        ]
    },

    // --- Grains ---
    {
        id: 'paddy',
        categoryId: 'grains',
        name: 'Paddy (Rice)',
        subtitle: 'Dhaan / Primary monsoon staple',
        iconSvg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2c-.4 0-.8.3-1 .8L8 10l-6 2c-.6.2-.8 1-.4 1.4l5 5-2 6c-.2.6.4 1 1 .6l6-4 6 4c.6.4 1.2 0 1-.6l-2-6 5-5c.4-.4.2-1.2-.4-1.4l-6-2-3-7.2c-.2-.5-.6-.8-1-.8z" fill="#facc15"/></svg>',
        growingDuration: '120–150 days',
        bestSeason: 'Jun–Jul (Kharif)',
        intro: 'Paddy is a water-intensive staple crop requiring careful nursery management, puddling, and precise transplanting times.',
        sections: [
            {
                title: 'Soil Preparation',
                items: [
                    'Construct strong bunds to hold water.',
                    'Puddle the field (ploughing in standing water) to reduce percolation loss and control weeds.',
                    'Apply basal fertilizer dose before final puddling.'
                ]
            },
            {
                title: 'Planting',
                items: [
                    'Treat seeds with fungicides before sowing in nursery.',
                    'Transplant 21-25 day old seedlings.',
                    'Plant 2-3 seedlings per hill with 20x15 cm spacing, planting shallow (2-3 cm deep).'
                ]
            },
            {
                title: 'Watering',
                items: [
                    'Maintain 2-5 cm standing water for the first few weeks after transplanting.',
                    'Drain water 2-3 days before top dressing fertilizers.',
                    'Drain the field completely 10-15 days before harvesting.'
                ]
            },
            {
                title: 'Common Pests',
                items: [
                    'Stem Borer: Apply Cartap Hydrochloride granules in standing water.',
                    'Brown Plant Hopper (BPH): Ensure alleyways in planting; spray Pymetrozine.',
                    'Blast Disease: Spray Tricyclazole at early symptoms on leaves.'
                ]
            }
        ]
    },
    {
        id: 'wheat',
        categoryId: 'grains',
        name: 'Wheat',
        subtitle: 'Gehu / Primary winter staple',
        iconSvg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor"><path d="M14 2H6c-1.1 0-2 .9-2 2v16c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V8l-6-6zm-1 1.5L18.5 9H13V3.5zM6 20V4h5v6h6v10H6zm3-2h8v-2H9v2zm0-4h8v-2H9v2z" fill="#d97706"/></svg>',
        growingDuration: '120–135 days',
        bestSeason: 'Nov–Dec (Rabi)',
        intro: 'Wheat is a crucial winter cereal crop that strictly relies on cool temperatures during its vegetative stage and warm temperatures for grain filling.',
        sections: [
            {
                title: 'Soil Preparation',
                items: [
                    'Requires a well-pulverized seedbed to ensure good seed-soil contact.',
                    'Plough deeply 1-2 times, followed by harrowing or rotavator use.',
                    'Ensure optimal soil moisture (vatar) at the time of sowing.'
                ]
            },
            {
                title: 'Planting',
                items: [
                    'Sow using a seed drill for uniform depth and spacing (20-22.5 cm between rows).',
                    'Sowing depth should be 4-5 cm.',
                    'Seed treatment with Carboxin + Thiram is essential to prevent loose smut.'
                ]
            },
            {
                title: 'Watering',
                items: [
                    'First irrigation at Crown Root Initiation (CRI) stage (20-25 days after sowing) is highly critical.',
                    'Provide subsequent irrigations at tillering, jointing, flowering, and dough stages.',
                    'Avoid moisture stress during milk/dough stages.'
                ]
            },
            {
                title: 'Common Pests',
                items: [
                    'Termites: Treat seeds and apply Chlorpyriphos with irrigation water.',
                    'Aphids: Spray Imidacloprid if population exceeds damage threshold.',
                    'Yellow Rust: Use resistant varieties; spray Propiconazole promptly.'
                ]
            }
        ]
    },

    // --- Pulses ---
    {
        id: 'chickpea',
        categoryId: 'pulses',
        name: 'Chickpea',
        subtitle: 'Chana / High-protein legume',
        iconSvg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10 10-4.5 10-10S17.5 2 12 2zm0 18c-4.4 0-8-3.6-8-8s3.6-8 8-8 8 3.6 8 8-3.6 8-8 8zm-1-13h2v6h-2zm0 8h2v2h-2z" fill="#a16207"/></svg>',
        growingDuration: '90–110 days',
        bestSeason: 'Oct–Nov (Rabi)',
        intro: 'Chickpea is a hardy winter legume grown primarily on residual soil moisture. It improves soil fertility by fixing atmospheric nitrogen.',
        sections: [
            {
                title: 'Soil Preparation',
                items: [
                    'Avoid fine tilth; a rough seedbed is preferred for better aeration and moisture retention.',
                    'Deep ploughing once every 3 years helps destroy resting pest pupae.',
                    'Do not over-fertilize with nitrogen.'
                ]
            },
            {
                title: 'Planting',
                items: [
                    'Treat seeds with Rhizobium culture before sowing.',
                    'Line sowing behind a plough or by seed drill at 10 cm depth.',
                    'Row spacing should be 30-45 cm depending on the variety type (Desi vs Kabuli).'
                ]
            },
            {
                title: 'Watering',
                items: [
                    'Mostly grown as rainfed. Avoid heavy irrigation.',
                    'If irrigating, provide one before flowering and one at pod development.',
                    'Never irrigate during active full blooming stage to prevent flower shed.'
                ]
            },
            {
                title: 'Common Pests',
                items: [
                    'Gram Pod Borer (Helicoverpa): Major pest. Use pheromone traps, spray NPV or Emamectin.',
                    'Wilt Disease: Ensure deep sowing; practice crop rotation; use Trichoderma.'
                ]
            }
        ]
    },
    {
        id: 'greengram',
        categoryId: 'pulses',
        name: 'Green Gram',
        subtitle: 'Moong / Fast-growing pulse',
        iconSvg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="12" r="10" fill="#4ade80"/><path d="M8 12c0-2.2 1.8-4 4-4s4 1.8 4 4" stroke="#fff" stroke-width="2" fill="none"/></svg>',
        growingDuration: '60–75 days',
        bestSeason: 'Mar-Apr (Zaid), Jun-Jul (Kharif)',
        intro: 'Green gram is a short-duration pulse crop that fits well into crop rotation systems, enhancing soil health and providing quick income.',
        sections: [
            {
                title: 'Soil Preparation',
                items: [
                    'Requires a well-prepared seedbed with good drainage.',
                    'Avoid waterlogged or highly saline soils.',
                    'Apply basal dose of Phosphorus for better root and nodule development.'
                ]
            },
            {
                title: 'Planting',
                items: [
                    'Seed treatment with Captan or Thiram is necessary.',
                    'Inoculate with specific Rhizobium phaseoli culture.',
                    'Sow at a depth of 3-4 cm with 30x10 cm spacing.'
                ]
            },
            {
                title: 'Watering',
                items: [
                    'Kharif crop relies on rainfall; avoid waterlogging.',
                    'Summer (Zaid) crop requires 3-4 irrigations.',
                    'Critical moisture stages are flowering and pod filling.'
                ]
            },
            {
                title: 'Common Pests',
                items: [
                    'Yellow Mosaic Virus (YMV): Transmitted by Whiteflies. Grow resistant varieties and control whiteflies with systemic insecticides.',
                    'Pod Borers: Spray neem-based insecticides early on.'
                ]
            }
        ]
    },

    // --- Root Crops ---
    {
        id: 'potato',
        categoryId: 'roots',
        name: 'Potato',
        subtitle: 'Aloo / Major tuber cash crop',
        iconSvg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10 10-4.5 10-10S17.5 2 12 2zm-3 5c1.1 0 2 .9 2 2s-.9 2-2 2-2-.9-2-2 .9-2 2-2zm6 11c-1.7 0-3-1.3-3-3s1.3-3 3-3 3 1.3 3 3-1.3 3-3 3zm1-7c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2z" fill="#d4d4d8"/></svg>',
        growingDuration: '90–110 days',
        bestSeason: 'Oct–Nov (Plains), Mar-Apr (Hills)',
        intro: 'Potatoes require nutrient-rich, loose soil for unrestricted tuber expansion. Cooler night temperatures aid rapid tuberization.',
        sections: [
            {
                title: 'Soil Preparation',
                items: [
                    'Requires deep ploughing (20-25 cm) to loosen the soil thoroughly.',
                    'Remove all clods, stones, and weeds to allow smooth tuber growth.',
                    'Form ridges and furrows; heavy organic manure application is critical.'
                ]
            },
            {
                title: 'Planting',
                items: [
                    'Use certified, disease-free seed tubers (30-50g weight).',
                    'Plant tubers at a depth of 5-7 cm on ridges.',
                    'Spacing is generally 60 cm between rows and 15-20 cm between plants.'
                ]
            },
            {
                title: 'Watering',
                items: [
                    'First irrigation 3-4 days after planting. Give light, frequent irrigations.',
                    'Ensure water never reaches the top of the ridges (sub-surface moisture only).',
                    'Stop irrigation 10-15 days before harvest to harden the tuber skin.'
                ]
            },
            {
                title: 'Common Pests',
                items: [
                    'Late Blight: Devastating fungal disease. Use Mancozeb preventatively; do not over-irrigate.',
                    'Potato Tuber Moth (PTM): Ensure deep planting and proper earthing up to prevent moth access.',
                    'Aphids: Act as virus vectors. Control early with Imidacloprid.'
                ]
            }
        ]
    },
    {
        id: 'onion',
        categoryId: 'roots',
        name: 'Onion',
        subtitle: 'Pyaz / Short-shelf-life essential',
        iconSvg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.5 2 2 8.7 2 17c0 2.2 1.8 4 4 4 1.3 0 2.5-.6 3.2-1.6 1.1 1.6 2.8 2.6 4.8 2.6s3.7-1 4.8-2.6c.7 1 1.9 1.6 3.2 1.6 2.2 0 4-1.8 4-4 0-8.3-4.5-15-10-15zm-2 16.5c-1.4 0-2.5-1.1-2.5-2.5 0-2.4 2.5-5 4.5-7.5-1.8 2.5-4.5 5.1-4.5 7.5 0 1.4 1.1 2.5 2.5 2.5.5 0 1-.1 1.5-.4-.4-.6-.8-1.3-1.1-2.1.2.6.5 1.2 1 1.7.2.1.4.2.6.3z" fill="#9d174d"/></svg>',
        growingDuration: '100–120 days (post-transplant)',
        bestSeason: 'Oct-Nov (Rabi), May-Jun (Kharif)',
        intro: 'Onions are a widespread shallow-rooted crop highly sensitive to weed competition and waterlogging. Regular, light watering is key.',
        sections: [
            {
                title: 'Soil Preparation',
                items: [
                    'Soil should be friable and fertile with good drainage (pH 6-7).',
                    'Apply well-rotted FYM and add Sulphur to enhance pungency.',
                    'Prepare flat beds or broad bed furrows (BBF) depending on rain levels.'
                ]
            },
            {
                title: 'Planting',
                items: [
                    'Raise seedlings for 6-8 weeks before transplanting.',
                    'Trim seedling tops roughly one-third before planting to reduce transpiration.',
                    'Transplant at 15x10 cm spacing, keeping bulbs near the surface.'
                ]
            },
            {
                title: 'Watering',
                items: [
                    'Requires frequent, light irrigations (every 7-10 days in winter, 4-5 days in summer).',
                    'Crucial moisture stage occurs during bulb formation and enlargement.',
                    'Halt irrigation completely 15 days prior to harvest when tops begin to fall over.'
                ]
            },
            {
                title: 'Common Pests',
                items: [
                    'Thrips: Causes silvery patches on leaves. Spray Fipronil or Profenofos.',
                    'Purple Blotch: Fungal disease common in humid conditions. Spray Mancozeb + Carbendazim.'
                ]
            }
        ]
    },

    // --- Commercial Crops ---
    {
        id: 'cotton',
        categoryId: 'commercial',
        name: 'Cotton',
        subtitle: 'Kapas / High-tier fiber cash crop',
        iconSvg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C8 2 4.5 5 3.5 8.7 1.6 9.5 0 11.6 0 14c0 3.3 2.7 6 6 6 1.4 0 2.6-.5 3.6-1.3 1 .8 2.2 1.3 3.4 1.3 1.2 0 2.4-.5 3.4-1.3 1 .8 2.2 1.3 3.6 1.3 3.3 0 6-2.7 6-6 0-2.4-1.6-4.5-3.5-5.3C21.5 5 18 2 12 2zm0 15c-2.2 0-4-1.8-4-4s1.8-4 4-4 4 1.8 4 4-1.8 4-4 4z" fill="#f8fafc" stroke="#94a3b8" stroke-width="1"/></svg>',
        growingDuration: '150–180 days',
        bestSeason: 'May–Jun (Kharif)',
        intro: 'Cotton is a deep-rooted, long-duration cash crop requiring heavy sunlight. It is highly susceptible to pests but highly rewarding when managed properly.',
        sections: [
            {
                title: 'Soil Preparation',
                items: [
                    'Prefers deep black cotton soils (regur) with excellent water retention mechanics.',
                    'Deep ploughing (at least 20cm) breaks hardpans and destroys deep-buried pest pupae.',
                    'Prepare ridges and furrows for optimized water use.'
                ]
            },
            {
                title: 'Planting',
                items: [
                    'Use acid-delinted seeds and treat with Imidacloprid to protect young seedlings from sucking pests.',
                    'Dibble seeds on the sides of ridges at a spacing of 90x60 cm or 120x60 cm for Bt Hybrids.',
                    'Sow 2-3 seeds per hill and thin to 1 plant after two weeks.'
                ]
            },
            {
                title: 'Watering',
                items: [
                    'Extremely sensitive to waterlogging at young stages, but demands moisture during full bloom.',
                    'Critical irrigation stages: Square formation, flowering, and boll development.',
                    'Drip irrigation drastically improves yields and reduces weed intensity.'
                ]
            },
            {
                title: 'Common Pests',
                items: [
                    'Pink Bollworm: Highly destructive. Use pheromone traps to monitor. Spray Profenophos or Emamectin Benzoate during early boll formation.',
                    'Whitefly/Jassids: Suck sap, turning leaves red/yellow. Spray Flonicamid or Diafenthiuron.'
                ]
            }
        ]
    },
    {
        id: 'sugarcane',
        categoryId: 'commercial',
        name: 'Sugarcane',
        subtitle: 'Ganna / Multi-year industrial crop',
        iconSvg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor"><rect x="10" y="2" width="4" height="20" rx="1" fill="#16a34a"/><rect x="8" y="7" width="8" height="2" fill="#15803d"/><rect x="8" y="15" width="8" height="2" fill="#15803d"/></svg>',
        growingDuration: '10–14 months',
        bestSeason: 'Jan-Feb (Spring), Sep-Oct (Autumn)',
        intro: 'Sugarcane is a massive, high-biomass commercial grass crop. It requires heavy fertilization, copious water, and long-term land dedication.',
        sections: [
            {
                title: 'Soil Preparation',
                items: [
                    'Deep ploughing (using chisel ploughs) up to 45 cm is critical for strong root anchorage.',
                    'Criss-cross harrowing ensures clod-free soil.',
                    'Open deep trenches or furrows at 90-120 cm row spacing.'
                ]
            },
            {
                title: 'Planting',
                items: [
                    'Plant healthy 2-3 budded setts selected from the upper half of healthy canes.',
                    'Treat setts with fungicides (Carbendazim) in a water bath for 15 minutes before planting.',
                    'Place setts end-to-end or slightly overlapping in the furrows and cover with light soil.'
                ]
            },
            {
                title: 'Watering',
                items: [
                    'Sugarcane drinks heavily — requiring 2000-2500 mm of water throughout its lifespan.',
                    'Irrigate every 10-12 days during formative phases and every 7-8 days in hot peak summers.',
                    'Use "trash mulching" (placing dry leaves between rows) to fiercely conserve soil moisture.'
                ]
            },
            {
                title: 'Common Pests',
                items: [
                    'Early Shoot Borer: Causes "dead heart" in young plants. Apply granular Chlorantraniliprole.',
                    'Red Rot: The most dreaded fungal disease causing foul-smelling, hollow, red interiors. Uproot and burn diseased clumps immediately; no chemical cure exists. Use resistant varieties.'
                ]
            }
        ]
    }
];
