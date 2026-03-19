export interface StateAgriData {
    name: string;
    challenges: string[];
    metrics: Record<string, string | number>;
    description: string;
}

export const STATE_AGRI_DATA: Record<string, StateAgriData> = {
    'Telangana': {
        name: 'Telangana',
        challenges: ['Groundwater Depletion', 'High Pesticide Use', 'Market Price Fluctuations'],
        metrics: {
            'Irrigation Shortage (%)': 35,
            'Major Crop': 'Cotton & Paddy',
            'Farmer Distress Incidents (est)': 'High'
        },
        description: 'Telangana faces severe groundwater depletion in several districts, leading to an over-reliance on rain-fed agriculture and deep borewells. High pesticide use in cotton farming also leads to ecological and economic challenges.'
    },
    'Maharashtra': {
        name: 'Maharashtra',
        challenges: ['Severe Droughts', 'Unpredictable Monsoons', 'Soil Degradation'],
        metrics: {
            'Irrigation Shortage (%)': 45,
            'Major Crop': 'Sugarcane & Cotton',
            'Farmer Distress Incidents (est)': 'Very High'
        },
        description: 'Regions like Marathwada and Vidarbha are notorious for severe water scarcity and recurrent droughts. Cash crops like sugarcane consume disproportionate amounts of water, exacerbating the crisis for marginal farmers.'
    },
    'Punjab': {
        name: 'Punjab',
        challenges: ['Rapid Groundwater Depletion', 'Stubble Burning', 'Soil Salinity'],
        metrics: {
            'Groundwater Over-exploitation (%)': 78,
            'Major Crop': 'Wheat & Rice',
            'Fertilizer Use (kg/ha)': '240+'
        },
        description: 'The green revolution hub is now facing a severe ecological crisis. Over-extraction of groundwater and massive fertilizer use have degraded soil health, while stubble burning causes severe seasonal air pollution.'
    },
    'Bihar': {
        name: 'Bihar',
        challenges: ['Recurrent Floods', 'Fragmented Landholdings', 'Poor Market Linkages'],
        metrics: {
            'Flood Prone Area (%)': 73,
            'Major Crop': 'Rice & Maize',
            'Marginal Farmers (%)': 91
        },
        description: 'Agriculture in Bihar suffers immensely from an annual cycle of floods in the north and droughts in the south. Combined with highly fragmented landholdings and weak supply chains, farmers struggle to secure basic livelihoods.'
    },
    'Andhra Pradesh': {
        name: 'Andhra Pradesh',
        challenges: ['Cyclones & Flooding', 'Pesticide Misuse', 'Crop Shift Issues'],
        metrics: {
            'Irrigation Shortage (%)': 28,
            'Major Crop': 'Rice & Chillies',
            'Coastal Vulnerability': 'High'
        },
        description: 'High vulnerability to cyclones significantly impacts coastal agriculture. Inland, the heavy use of chemical pesticides and fertilizers combined with a shift towards cash crops is putting strain on the soil.'
    },
    'Uttar Pradesh': {
        name: 'Uttar Pradesh',
        challenges: ['Cane Arrears', 'Stray Cattle Menace', 'Water Logging'],
        metrics: {
            'Irrigation Coverage (%)': 80,
            'Major Crop': 'Wheat, Sugar & Rice',
            'Average Hold Size (ha)': 0.73
        },
        description: 'Despite having extensive irrigation networks, farmers in UP face delayed payments for sugarcane, a growing stray cattle problem destroying crops, and fragmented plots reducing overall profitability.'
    },
    'Kerala': {
        name: 'Kerala',
        challenges: ['Price Volatility in Spices', 'Labor Shortage', 'Climate Change Vulnerability'],
        metrics: {
            'Major Crop': 'Rubber, Pepper & Coconut',
            'Wages (est relative)': 'Very High',
            'Land Conversion (%)': 'Increasing'
        },
        description: 'Kerala relies heavily on cash crops and spices. It faces unpredictable global price fluctuations, a severe shortage of agricultural labor, and vulnerability to extreme weather events like the 2018 floods.'
    },
    'Orissa': {
        name: 'Orissa', // Note: Using 'Orissa' to match the GeoJSON name
        challenges: ['Frequent Cyclones', 'Low Farm Mechanization', 'Poor Storage Facilities'],
        metrics: {
            'Cyclone Vulnerability': 'Very High',
            'Major Crop': 'Rice',
            'Irrigation Shortage (%)': 40
        },
        description: 'A heavily rain-dependent state consistently battered by cyclones and floods. Lack of modern mechanization and inadequate cold storage facilities result in huge post-harvest losses.'
    },
    'West Bengal': {
        name: 'West Bengal',
        challenges: ['Arsenic Contamination', 'Land Fragmentation', 'Cyclone Damage'],
        metrics: {
            'Groundwater Arsenic Issue': 'Severe',
            'Major Crop': 'Rice & Jute',
            'Marginal Farmers (%)': 95
        },
        description: 'Groundwater arsenic contamination in several districts poses serious health and agricultural risks. Extremely fragmented landholdings make modern farming techniques difficult to implement.'
    }
};

export const getAggregatedStateData = (stateName: string): StateAgriData => {
    return STATE_AGRI_DATA[stateName] || {
        name: stateName,
        challenges: ['General Market Access', 'Climate Change Impacts', 'Input Costs'],
        metrics: {
            'Irrigation Shortage (%)': 'Data unavailable',
            'Major Crop': 'Mixed',
            'Economic Vulnerability': 'Moderate to High'
        },
        description: `Farmers in ${stateName} face generic agricultural constraints including fluctuating market prices, rising costs of agricultural inputs, and changing climate patterns.`
    };
};
