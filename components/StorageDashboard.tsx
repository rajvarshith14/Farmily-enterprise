import React, { useState } from 'react';
import { User, StorageRequest } from '../types';
import { HomeIcon } from './Icons';

export const StorageDashboard: React.FC<{ user: User }> = ({ user }) => {
    const [requests, setRequests] = useState<StorageRequest[]>(() => {
        const saved = localStorage.getItem('farmily_storage_requests');
        return saved ? JSON.parse(saved) : [
            { id: '1', farmerId: 'F1', farmerName: 'Suresh Reddy', crop: 'Potato', quantity: 50, unit: 'quintal', durationDays: 30, status: 'pending', timestamp: new Date().toISOString() }
        ];
    });

    const handleAccept = (id: string) => {
        const updated = requests.map(r => r.id === id ? { ...r, status: 'accepted', storagePartnerId: user.id } : r);
        setRequests(updated as any);
        localStorage.setItem('farmily_storage_requests', JSON.stringify(updated));
    };

    const handleComplete = (id: string) => {
        const updated = requests.map(r => r.id === id ? { ...r, status: 'completed' } : r);
        setRequests(updated as any);
        localStorage.setItem('farmily_storage_requests', JSON.stringify(updated));
    };

    return (
        <div className="p-4 bg-gray-50 min-h-screen pb-24">
            <h1 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-2">
                <HomeIcon className="w-8 h-8 text-teal-600" />
                Storage Partner Dashboard
            </h1>
            <div className="space-y-4">
                {requests.length === 0 ? <p className="text-gray-400 text-center py-10">No pending storage requests.</p> : requests.map(req => (
                    <div key={req.id} className="bg-white p-5 rounded-3xl shadow-sm border border-gray-100">
                        <div className="flex justify-between items-start mb-4">
                            <div>
                                <h3 className="font-bold text-lg text-gray-800">{req.crop}</h3>
                                <p className="text-xs text-gray-400">Request ID: {req.id}</p>
                            </div>
                            <span className={`text-[10px] font-bold px-2 py-1 rounded-full uppercase ${req.status === 'pending' ? 'bg-orange-100 text-orange-600' : req.status === 'accepted' ? 'bg-blue-100 text-blue-600' : 'bg-green-100 text-green-600'}`}>
                                {req.status}
                            </span>
                        </div>
                        <div className="grid grid-cols-2 gap-4 text-sm mb-6">
                            <div className="bg-gray-50 p-3 rounded-2xl">
                                <p className="text-[10px] text-gray-400 font-bold uppercase mb-1">Farmer</p>
                                <p className="font-bold">{req.farmerName}</p>
                            </div>
                            <div className="bg-gray-50 p-3 rounded-2xl">
                                <p className="text-[10px] text-gray-400 font-bold uppercase mb-1">Details</p>
                                <p className="font-bold">{req.quantity} {req.unit}</p>
                                <p className="text-xs text-gray-600">For {req.durationDays} days</p>
                            </div>
                        </div>
                        {req.status === 'pending' && <button onClick={() => handleAccept(req.id)} className="w-full bg-teal-600 text-white p-3 rounded-2xl font-bold">Accept Request</button>}
                        {req.status === 'accepted' && <button onClick={() => handleComplete(req.id)} className="w-full bg-blue-600 text-white p-3 rounded-2xl font-bold">Mark as Completed</button>}
                    </div>
                ))}
            </div>
        </div>
    );
};
