export interface NewsArticle {
  id: string;
  title: string;
  source: string;
  date: string;
  snippet: string;
  link: string;
}

export const newsData: NewsArticle[] = [
  {
    id: 'news-1',
    title: 'Government announces MSP hike for Kharif crops, paddy up by 5.35%',
    source: 'The Economic Times',
    date: '2 hours ago',
    snippet: 'The Cabinet Committee on Economic Affairs (CCEA) approved the increase in Minimum Support Prices (MSPs) for all mandated Kharif crops for the 2024-25 marketing season...',
    link: '#',
  },
  {
    id: 'news-2',
    title: 'Delayed monsoon in Maharashtra may impact soybean and cotton sowing',
    source: 'Reuters',
    date: '8 hours ago',
    snippet: 'Farmers in the Vidarbha and Marathwada regions are anxiously waiting for the monsoon to intensify as delays could affect the sowing window for key crops like soybean and cotton.',
    link: '#',
  },
  {
    id: 'news-3',
    title: 'New drone subsidy scheme launched for farmers in Telangana',
    source: 'The Hindu',
    date: '1 day ago',
    snippet: 'The state government has introduced a new scheme offering up to 50% subsidy on agricultural drones for spraying pesticides and fertilizers, aiming to boost farm mechanization.',
    link: '#',
  },
  {
    id: 'news-4',
    title: 'Onion prices likely to remain stable as government releases buffer stock',
    source: 'Livemint',
    date: '2 days ago',
    snippet: 'To curb rising onion prices, the central government has started releasing buffer stock into the market, which is expected to keep retail prices in check for the coming weeks.',
    link: '#',
  }
];
