import React from 'react';
import { ExpertAnalytics as ExpertAnalyticsType } from '../../types';
import { mockExpertProfile } from './expert-mock-data';

const TrendingUpIcon = () => (
    <svg className="w-4 h-4 text-green-500 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
    </svg>
);

const UserGroupIcon = ({ className = "w-5 h-5 text-gray-400" }: { className?: string }) => (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
    </svg>
);

const ClockIcon = ({ className = "w-5 h-5 text-gray-400" }: { className?: string }) => (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
);

const StarIcon = ({ solid = false }) => (
    <svg className={`w-5 h-5 ${solid ? 'text-amber-400' : 'text-gray-300'}`} fill={solid ? 'currentColor' : 'none'} viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
    </svg>
);

export const ExpertAnalytics: React.FC = () => {
    // Mock robust analytics object
    const analytics: ExpertAnalyticsType = {
        totalConsultations: 412,
        averageRating: 4.8,
        totalFarmersHelped: 305,
        averageResolutionTimeDays: 2.4,
        consultationsByMonth: [
            { month: 'May', count: 42 },
            { month: 'Jun', count: 58 },
            { month: 'Jul', count: 85 },
            { month: 'Aug', count: 110 },
            { month: 'Sep', count: 95 },
            { month: 'Oct', count: 22 }
        ],
        outcomes: { resolved: 89, ongoing: 8, escalated: 3 },
        issuesByCategory: [
            { category: 'Pest', count: 40 },
            { category: 'Disease', count: 35 },
            { category: 'Soil', count: 15 },
        ],
        cropPerformance: [
             { crop: 'Cotton', successRate: 85, recurrenceRate: 15 },
             { crop: 'Paddy', successRate: 92, recurrenceRate: 8 },
             { crop: 'Chilli', successRate: 78, recurrenceRate: 22 },
        ]
    };

    const maxMonthlyVolume = Math.max(...analytics.consultationsByMonth.map((m: any) => m.count));
    const maxCropCount = Math.max(...analytics.cropPerformance.map((c: any) => c.successRate));

    return (
        <div className="p-6 h-full font-['Plus_Jakarta_Sans'] flex flex-col gap-6 overflow-y-auto">
            <div className="flex justify-between items-end">
                <div>
                    <h2 className="text-2xl font-bold font-['Playfair_Display'] text-[#113a20]">Performance Analytics</h2>
                    <p className="text-gray-500 text-sm mt-1">Review your impact and clinic metrics for this season.</p>
                </div>
                <div className="bg-white px-4 py-2 rounded-lg border border-gray-200 text-sm font-bold text-[#113a20] shadow-sm">
                    Ranking: <span className="text-amber-500">Top 5% of Experts</span>
                </div>
            </div>

            {/* Top Stat Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 flex flex-col justify-between">
                    <div className="flex justify-between items-start mb-2">
                        <p className="text-sm font-bold text-gray-500 uppercase tracking-wider">Total Consultations</p>
                        <div className="p-2 bg-[#eaf0ec] rounded-lg">
                            <DocumentSearchIcon className="w-5 h-5 text-[#1f5c36]" />
                        </div>
                    </div>
                    <div>
                        <h3 className="text-3xl font-bold text-gray-900">{analytics.totalConsultations}</h3>
                        <p className="text-xs text-gray-500 mt-1 flex items-center"><TrendingUpIcon /> +12% from last month</p>
                    </div>
                </div>

                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 flex flex-col justify-between">
                    <div className="flex justify-between items-start mb-2">
                        <p className="text-sm font-bold text-gray-500 uppercase tracking-wider">Farmers Helped</p>
                        <div className="p-2 bg-blue-50 rounded-lg">
                            <UserGroupIcon className="w-5 h-5 text-blue-600" />
                        </div>
                    </div>
                    <div>
                        <h3 className="text-3xl font-bold text-gray-900">{analytics.totalFarmersHelped}</h3>
                        <p className="text-xs text-gray-500 mt-1 flex items-center"><TrendingUpIcon /> 45 brand new farmers</p>
                    </div>
                </div>

                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 flex flex-col justify-between">
                    <div className="flex justify-between items-start mb-2">
                        <p className="text-sm font-bold text-gray-500 uppercase tracking-wider">Avg Resolution Time</p>
                        <div className="p-2 bg-amber-50 rounded-lg">
                            <ClockIcon className="w-5 h-5 text-amber-600" />
                        </div>
                    </div>
                    <div>
                        <h3 className="text-3xl font-bold text-gray-900">{analytics.averageResolutionTimeDays} <span className="text-lg text-gray-500 font-normal">days</span></h3>
                        <p className="text-xs text-gray-500 mt-1 flex items-center text-green-600 font-bold">14% faster than average</p>
                    </div>
                </div>

                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 flex flex-col justify-between">
                    <div className="flex justify-between items-start mb-2">
                        <p className="text-sm font-bold text-gray-500 uppercase tracking-wider">Patient Rating</p>
                        <div className="p-2 bg-yellow-50 rounded-lg">
                           <StarIcon solid={true} />
                        </div>
                    </div>
                    <div>
                        <h3 className="text-3xl font-bold text-gray-900 flex items-center">
                            {analytics.averageRating}
                            <span className="text-lg text-gray-400 font-normal ml-1">/ 5.0</span>
                        </h3>
                        <div className="flex mt-1">
                            {[...Array(5)].map((_, i) => (
                                <StarIcon key={i} solid={i < Math.floor(analytics.averageRating)} />
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            {/* Charts Area */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pb-10">
                {/* Monthly Volume Bar Chart */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                    <h3 className="font-bold text-[#113a20] mb-6 text-lg">Consultation Volume (Last 6 Months)</h3>
                    <div className="h-64 flex items-end space-x-2 md:space-x-6">
                        {analytics.consultationsByMonth.map((data: any, idx: number) => (
                            <div key={idx} className="flex-1 flex flex-col items-center group">
                                <div 
                                    className="w-full bg-[#1f5c36] rounded-t-sm transition-all duration-300 group-hover:bg-[#113a20] relative"
                                    style={{ height: `${(data.count / maxMonthlyVolume) * 100}%` }}
                                >
                                    <span className="absolute -top-7 left-1/2 transform -translate-x-1/2 bg-gray-900 text-white text-[10px] py-1 px-2 rounded opacity-0 group-hover:opacity-100 transition-opacity">
                                        {data.count}
                                    </span>
                                </div>
                                <span className="text-xs text-gray-500 mt-3 font-bold">{data.month}</span>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Crop Distribution Horizontal Bar Chart */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                    <h3 className="font-bold text-[#113a20] mb-6 text-lg">Crop Performance (Success Rate)</h3>
                    <div className="space-y-4">
                        {analytics.cropPerformance.map((crop: any, idx: number) => (
                            <div key={idx}>
                                <div className="flex justify-between text-sm mb-1">
                                    <span className="font-bold text-gray-800">{crop.crop}</span>
                                    <span className="text-gray-500">{crop.successRate}% Success</span>
                                </div>
                                <div className="h-4 bg-gray-100 rounded-full overflow-hidden flex">
                                    <div 
                                        className="h-full bg-amber-500 rounded-full"
                                        style={{ width: `${(crop.successRate / maxCropCount) * 100}%` }}
                                    ></div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Outcomes Breakdown */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 lg:col-span-2">
                    <h3 className="font-bold text-[#113a20] mb-4 text-lg">Case Outcomes</h3>
                    <div className="flex flex-col md:flex-row items-center gap-8">
                        <div className="w-full md:w-1/2">
                            <div className="flex justify-between items-center mb-2">
                                <span className="text-sm font-bold text-gray-700">Resolved Successfully</span>
                                <span className="text-sm font-bold text-green-600">89%</span>
                            </div>
                            <div className="h-2 bg-gray-100 rounded-full mb-4">
                                <div className="h-full bg-green-500 rounded-full" style={{ width: '89%' }}></div>
                            </div>
                            
                            <div className="flex justify-between items-center mb-2">
                                <span className="text-sm font-bold text-gray-700">Referred to Specialist</span>
                                <span className="text-sm font-bold text-blue-600">8%</span>
                            </div>
                            <div className="h-2 bg-gray-100 rounded-full mb-4">
                                <div className="h-full bg-blue-500 rounded-full" style={{ width: '8%' }}></div>
                            </div>

                            <div className="flex justify-between items-center mb-2">
                                <span className="text-sm font-bold text-gray-700">Unresolved / Dropped</span>
                                <span className="text-sm font-bold text-red-600">3%</span>
                            </div>
                            <div className="h-2 bg-gray-100 rounded-full">
                                <div className="h-full bg-red-500 rounded-full" style={{ width: '3%' }}></div>
                            </div>
                        </div>
                        <div className="w-full md:w-1/2 bg-[#f9faeb] p-6 rounded-xl border border-gray-100 flex flex-col justify-center items-center text-center">
                            <h4 className="font-bold text-[#113a20] mb-2 font-['Playfair_Display'] text-xl">Outcome Impact</h4>
                            <p className="text-sm text-gray-600">Your prescriptions have led to an estimated <span className="font-bold text-green-700">18% increase</span> in yield recovery compared to the regional average for Cotton and Paddy.</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export const DocumentSearchIcon = ({ className = "w-5 h-5 text-gray-400" }) => (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 21h7a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v11m0 5l4.879-4.879m0 0a3 3 0 104.243-4.242 3 3 0 00-4.243 4.242z" />
    </svg>
);
