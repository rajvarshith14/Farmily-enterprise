import React, { useState } from 'react';
import { ExpertProfile } from '../../types';
import { mockExpertProfile } from './expert-mock-data';

const VideoCameraIcon = () => (
    <svg className="w-5 h-5 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
    </svg>
);

const ClockIcon = () => (
    <svg className="w-5 h-5 text-[#113a20]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
);

export const ExpertScheduling: React.FC = () => {
    const [isOnCall, setIsOnCall] = useState(mockExpertProfile.isOnCall);
    const [view, setView] = useState<'upcoming' | 'availability'>('upcoming');

    const upcomingAppointments = [
        { id: 1, time: '10:00 AM', farmer: 'Suresh P.', crop: 'Cotton', issue: 'Pink Bollworm review', type: 'Video' },
        { id: 2, time: '11:30 AM', farmer: 'Lakshmi N.', crop: 'Tomato', issue: 'Follow-up on Blight treatment', type: 'Video' },
        { id: 3, time: '2:15 PM', farmer: 'Ramesh V.', crop: 'Maize', issue: 'Initial assessment', type: 'Video' },
    ];

    return (
        <div className="p-6 h-full font-['Plus_Jakarta_Sans'] flex flex-col gap-6">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center">
                <div>
                    <h2 className="text-2xl font-bold font-['Playfair_Display'] text-[#113a20]">Availability & Scheduling</h2>
                    <p className="text-gray-500 text-sm mt-1">Manage your clinic hours and incoming triage requests.</p>
                </div>
                
                {/* On-Call Toggle */}
                <div className="mt-4 md:mt-0 flex items-center bg-white border border-gray-200 rounded-lg p-2 shadow-sm">
                    <span className="text-sm font-bold mr-3 text-gray-700">Accept Live Triage:</span>
                    <button 
                        onClick={() => setIsOnCall(!isOnCall)}
                        className={`relative inline-flex items-center h-6 rounded-full w-11 transition-colors ${isOnCall ? 'bg-red-500' : 'bg-gray-300'}`}
                    >
                        <span className={`inline-block w-4 h-4 transform bg-white rounded-full transition-transform ${isOnCall ? 'translate-x-6' : 'translate-x-1'}`} />
                    </button>
                    <div className="ml-3 flex items-center">
                        <div className={`w-2 h-2 rounded-full mr-1.5 ${isOnCall ? 'bg-red-500 animate-pulse' : 'bg-gray-400'}`}></div>
                        <span className="text-xs text-gray-500">{isOnCall ? 'Online (Urgent)' : 'Offline'}</span>
                    </div>
                </div>
            </div>

            <div className="flex gap-4 border-b border-gray-200">
                <button 
                    onClick={() => setView('upcoming')}
                    className={`pb-2 text-sm font-bold border-b-2 transition-colors ${view === 'upcoming' ? 'border-[#113a20] text-[#113a20]' : 'border-transparent text-gray-500 hover:text-gray-800'}`}
                >
                    Upcoming Appointments
                </button>
                <button 
                    onClick={() => setView('availability')}
                    className={`pb-2 text-sm font-bold border-b-2 transition-colors ${view === 'availability' ? 'border-[#113a20] text-[#113a20]' : 'border-transparent text-gray-500 hover:text-gray-800'}`}
                >
                    Standard Hours
                </button>
            </div>

            <div className="flex-1 min-h-0 bg-white rounded-xl shadow-sm border border-gray-200">
                {view === 'upcoming' && (
                    <div className="p-6 h-full overflow-y-auto">
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="font-bold text-lg text-gray-800">Today, Oct 24</h3>
                            <button className="text-sm text-teal-600 font-bold hover:underline">View Calendar</button>
                        </div>
                        
                        <div className="space-y-4">
                            {upcomingAppointments.map(app => (
                                <div key={app.id} className="flex flex-col sm:flex-row sm:items-center justify-between p-4 border border-gray-100 rounded-lg hover:shadow-sm hover:border-[#c3d9cc] transition-all group">
                                    <div className="flex items-start sm:items-center gap-4 mb-3 sm:mb-0">
                                        <div className="bg-[#eaf0ec] text-[#113a20] font-bold py-2 px-3 rounded text-sm text-center min-w-[90px]">
                                            {app.time}
                                        </div>
                                        <div>
                                            <p className="font-bold text-gray-900 text-sm">{app.farmer}</p>
                                            <p className="text-xs text-gray-500 flex items-center mt-1">
                                                <span className="font-bold text-[#1f5c36] mr-1">{app.crop}</span> • {app.issue}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <button className="bg-gray-100 p-2 rounded-full text-gray-500 hover:bg-gray-200 transition-colors" title="Reschedule">
                                            <ClockIcon />
                                        </button>
                                        <button className="bg-[#113a20] hover:bg-[#0a2313] text-white px-4 py-2 rounded-lg text-sm font-bold transition-colors flex items-center shadow-sm">
                                            <VideoCameraIcon />
                                            <span className="ml-2">Join Call</span>
                                        </button>
                                    </div>
                                </div>
                            ))}
                            {upcomingAppointments.length === 0 && (
                                <div className="text-center py-10 text-gray-500 text-sm">No appointments scheduled for today.</div>
                            )}
                        </div>
                    </div>
                )}

                {view === 'availability' && (
                    <div className="p-6 h-full overflow-y-auto max-w-2xl">
                        <h3 className="font-bold text-lg text-gray-800 mb-2">Set Standard Clinic Hours</h3>
                        <p className="text-sm text-gray-500 mb-6">Farmers can book standard appointments with you during these times. Urgent Live Triage requests bypass this schedule when your 'Accept Live Triage' toggle is active.</p>
                        
                        <div className="space-y-3">
                            {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'].map(day => (
                                <div key={day} className="flex items-center justify-between p-3 border-b border-gray-100 group">
                                    <div className="flex items-center w-32">
                                        <input type="checkbox" defaultChecked className="mr-3 text-[#1f5c36] focus:ring-[#1f5c36] rounded" />
                                        <span className="text-sm font-bold text-gray-800">{day}</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <select className="border border-gray-300 rounded px-2 py-1 text-sm bg-white outline-none focus:border-[#1f5c36]">
                                            <option>09:00 AM</option>
                                            <option>10:00 AM</option>
                                        </select>
                                        <span className="text-gray-400 text-xs">to</span>
                                        <select className="border border-gray-300 rounded px-2 py-1 text-sm bg-white outline-none focus:border-[#1f5c36]">
                                            <option>05:00 PM</option>
                                            <option>06:00 PM</option>
                                        </select>
                                    </div>
                                </div>
                            ))}
                            <div className="flex items-center justify-between p-3 border-b border-gray-100 group opacity-50">
                                <div className="flex items-center w-32">
                                    <input type="checkbox" className="mr-3 text-[#1f5c36] focus:ring-[#1f5c36] rounded" />
                                    <span className="text-sm font-bold text-gray-800">Sunday</span>
                                </div>
                                <div className="flex items-center gap-2 opacity-0">
                                    <select className="border border-gray-300 rounded px-2 py-1 text-sm bg-white outline-none" disabled><option>09:00 AM</option></select>
                                    <span className="text-gray-400 text-xs">to</span>
                                    <select className="border border-gray-300 rounded px-2 py-1 text-sm bg-white outline-none" disabled><option>05:00 PM</option></select>
                                </div>
                            </div>
                        </div>

                        <div className="mt-8 flex justify-end">
                            <button className="bg-[#113a20] hover:bg-[#0a2313] text-white px-6 py-2 rounded-lg text-sm font-bold transition-colors shadow-sm">
                                Save Availability
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};
