import React, { useState, useEffect } from 'react';
import { User, ExpertRequest } from '../types';
import { ExpertChatIcon } from './Icons';

export const FarmerExpertRequests: React.FC<{ user: User | null, onOpenChat: () => void }> = ({ user, onOpenChat }) => {
    const [requests, setRequests] = useState<ExpertRequest[]>([]);

    useEffect(() => {
        const loadRequests = () => {
            const saved = localStorage.getItem('farmily_expert_requests');
            let allRequests: ExpertRequest[] = [];
            if (saved) {
                allRequests = JSON.parse(saved);
            } else {
                allRequests = [
                    { id: '1', farmerId: 'F1', farmerName: 'Suresh Reddy', issueType: 'Disease', description: 'Yellow spots on tomato leaves. Spreading fast.', status: 'open', timestamp: new Date().toISOString() }
                ];
            }
            
            if (user) {
                setRequests(allRequests.filter(r => r.farmerId === user.id || r.farmerId === 'F1')); // F1 is mock
            } else {
                setRequests(allRequests);
            }
        };

        loadRequests();
        window.addEventListener('expertRequestsUpdated', loadRequests);
        return () => window.removeEventListener('expertRequestsUpdated', loadRequests);
    }, [user]);

    return (
        <div className="p-4 mt-4 bg-white rounded-t-3xl shadow-[0_-4px_20px_rgba(0,0,0,0.05)]">
            <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                    <ExpertChatIcon className="w-6 h-6 text-green-600" />
                    My Expert Requests
                </h2>
                <button 
                    onClick={onOpenChat}
                    className="bg-green-100 text-green-700 px-3 py-1.5 rounded-lg text-sm font-bold hover:bg-green-200 transition-colors"
                >
                    New Request
                </button>
            </div>
            
            <div className="space-y-3">
                {requests.length === 0 ? (
                    <p className="text-gray-500 text-sm text-center py-4">No requests yet. Ask an expert if you need help!</p>
                ) : (
                    requests.map(req => (
                        <div key={req.id} className="border border-gray-100 p-4 rounded-xl bg-gray-50">
                            <div className="flex justify-between items-start mb-2">
                                <span className="bg-blue-100 text-blue-700 text-[10px] font-bold px-2 py-1 rounded-full uppercase">{req.issueType}</span>
                                <span className={`text-[10px] font-bold ${req.status === 'open' ? 'text-orange-500' : 'text-green-600'}`}>
                                    {req.status.toUpperCase()}
                                </span>
                            </div>
                            <p className="text-sm text-gray-800 font-medium mb-2">{req.description}</p>
                            {req.expertResponse && (
                                <div className="mt-3 bg-green-50 p-3 rounded-lg border border-green-100">
                                    <p className="text-[10px] text-green-700 font-bold uppercase mb-1">Expert Reply</p>
                                    <p className="text-sm text-gray-700 italic">"{req.expertResponse}"</p>
                                </div>
                            )}
                        </div>
                    ))
                )}
            </div>
        </div>
    );
};
