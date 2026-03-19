export interface UseOfFunds {
    item: string;
    amount: number;
}

export interface Fundraiser {
    id: string;
    title: string;
    organizer: string;
    short_blurb: string;
    description: string;
    goal_amount: number;
    raised_amount: number;
    currency: string;
    donor_count: number;
    end_date: string;
    image_url: string;
    platform_url: string;
    verified_platform: boolean;
    location_state: string;
    use_of_funds: UseOfFunds[];
    transparency_docs: string[];
}

export const activeFundraisers: Fundraiser[] = [
    {
        id: "f123",
        title: "Relief for Flood-hit Farmers in Assam",
        organizer: "AgriRelief NGO",
        short_blurb: "Help replace lost seed & livestock after floods.",
        description: "Heavy floods destroyed standing paddy and cattle in District X. We are providing immediate relief and agricultural inputs to help farmers rebuild.",
        goal_amount: 5000000,
        raised_amount: 1200000,
        currency: "INR",
        donor_count: 420,
        end_date: "2026-04-30",
        image_url: "https://images.unsplash.com/photo-1598254826135-2aa084c8a221?q=80&w=800&auto=format&fit=crop",
        platform_url: "https://milaap.org/",
        verified_platform: true,
        location_state: "Assam",
        use_of_funds: [
            { item: "Seed replacement", amount: 2000000 },
            { item: "Temporary shelter", amount: 500000 }
        ],
        transparency_docs: ["https://example.com/report.pdf"]
    },
    {
        id: "f124",
        title: "Drought Mitigation in Marathwada",
        organizer: "Jal Jeevan Trust",
        short_blurb: "Support drip irrigation kits for 500 marginal farmers.",
        description: "Severe drought conditions have left farmers without water. This campaign funds the installation of subsidized drip irrigation to save the current crop cycle.",
        goal_amount: 2500000,
        raised_amount: 1950000,
        currency: "INR",
        donor_count: 850,
        end_date: "2026-05-15",
        image_url: "https://images.unsplash.com/photo-1505672678657-cc7037095e60?q=80&w=800&auto=format&fit=crop",
        platform_url: "https://ketto.org/",
        verified_platform: true,
        location_state: "Maharashtra",
        use_of_funds: [
            { item: "Drip Irrigation Kits", amount: 2000000 },
            { item: "Training & Setup", amount: 500000 }
        ],
        transparency_docs: []
    },
    {
        id: "f125",
        title: "Widows of Farm Suicides Support Fund",
        organizer: "Kisan Sahayata",
        short_blurb: "Empowering women to sustain their family farms.",
        description: "Providing capital and agricultural training to women who have lost their husbands to the agrarian crisis, ensuring their children stay in school.",
        goal_amount: 1000000,
        raised_amount: 450000,
        currency: "INR",
        donor_count: 215,
        end_date: "2026-06-01",
        image_url: "https://images.unsplash.com/photo-1542838132-92c53300491e?q=80&w=800&auto=format&fit=crop",
        platform_url: "https://giveindia.org/",
        verified_platform: true,
        location_state: "Punjab",
        use_of_funds: [
            { item: "Micro-loans", amount: 700000 },
            { item: "Education Stipends", amount: 300000 }
        ],
        transparency_docs: ["https://example.com/audit2025.pdf"]
    },
    {
        id: "f126",
        title: "Pest Attack Recovery - Cotton Belt",
        organizer: "Local Gram Panchayat",
        short_blurb: "Recovering from the devastating Pink Bollworm attack.",
        description: "A sudden pest outbreak decimated 80% of the cotton yield. Funds needed to cover massive debts and purchase resistant seeds for the next cycle.",
        goal_amount: 750000,
        raised_amount: 150000,
        currency: "INR",
        donor_count: 85,
        end_date: "2026-03-31",
        image_url: "https://images.unsplash.com/photo-1599863261642-17ae7a8cb406?q=80&w=800&auto=format&fit=crop",
        platform_url: "https://impactguru.com/",
        verified_platform: false,
        location_state: "Telangana",
        use_of_funds: [
            { item: "Debt Relief", amount: 500000 },
            { item: "Resistant Seeds", amount: 250000 }
        ],
        transparency_docs: []
    },
    {
        id: "f127",
        title: "Organic Transition Support",
        organizer: "Green Earth Connect",
        short_blurb: "Helping 50 farmers transition away from chemical pesticides.",
        description: "Transitioning to organic farming requires a 3-year certification period where yields drop. This fund bridges the income gap for farmers taking this brave step.",
        goal_amount: 3000000,
        raised_amount: 2800000,
        currency: "INR",
        donor_count: 1200,
        end_date: "2026-08-20",
        image_url: "https://images.unsplash.com/photo-1558904541-efa843a96f1d?q=80&w=800&auto=format&fit=crop",
        platform_url: "https://milaap.org/",
        verified_platform: true,
        location_state: "Kerala",
        use_of_funds: [
            { item: "Income Support (Year 1)", amount: 1500000 },
            { item: "Bio-fertilizers", amount: 1000000 },
            { item: "Certification Fees", amount: 500000 }
        ],
        transparency_docs: ["https://example.com/organic-cert.pdf"]
    }
];
