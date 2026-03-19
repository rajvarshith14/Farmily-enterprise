
import React from 'react';

interface SettingsModalProps {
    onClose: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({ onClose }) => {
    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4 fade-in">
            <div className="bg-white rounded-xl w-full max-w-md shadow-lg">
                <div className="flex justify-between items-center p-4 border-b">
                    <h3 className="font-bold text-lg text-gray-800">Account Settings</h3>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-700 font-bold text-2xl">&times;</button>
                </div>
                <div className="p-6 space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Email Address</label>
                        <input type="email" defaultValue="raj.varshith@example.com" className="w-full p-3 border border-gray-300 rounded-lg bg-gray-50" />
                    </div>
                     <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Phone Number</label>
                        <input type="tel" defaultValue="+91 98765 43210" className="w-full p-3 border border-gray-300 rounded-lg bg-gray-50" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Notifications</label>
                        <select className="w-full p-3 border border-gray-300 rounded-lg bg-gray-50">
                            <option>All Notifications</option>
                            <option>Important Only</option>
                            <option>None</option>
                        </select>
                    </div>
                     <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Language</label>
                        <select className="w-full p-3 border border-gray-300 rounded-lg bg-gray-50">
                            <option>English</option>
                            <option>हिन्दी</option>
                            <option>తెలుగు</option>
                        </select>
                    </div>
                </div>
                <div className="flex justify-end p-4 bg-gray-50 rounded-b-xl space-x-3">
                    <button onClick={onClose} className="px-4 py-2 rounded-lg bg-gray-200 text-gray-700 font-bold">Cancel</button>
                    <button onClick={() => { alert('Settings saved!'); onClose(); }} className="px-4 py-2 rounded-lg bg-green-600 text-white font-bold">Save Settings</button>
                </div>
            </div>
        </div>
    );
};
