import React from 'react';
import { PhoneIcon, HospitalIcon, DisasterReliefIcon, ExpertChatIcon } from './Icons';

interface EmergencyModalProps {
    onClose: () => void;
    onOpenExpertChat: () => void;
}

export const EmergencyModal: React.FC<EmergencyModalProps> = ({ onClose, onOpenExpertChat }) => {
    
    const handleHospitalClick = () => {
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(position => {
                const { latitude, longitude } = position.coords;
                window.open(`https://www.google.com/maps/search/hospitals/@${latitude},${longitude},14z`, '_blank');
            }, () => {
                alert('Could not get your location. Please enable location services.');
                window.open('https://www.google.com/maps/search/hospitals', '_blank');
            });
        } else {
            window.open('https://www.google.com/maps/search/hospitals', '_blank');
        }
        onClose();
    };
    
    const kisanCallCenterNumber = '1800-180-1551';

    return (
        <div className="fixed inset-0 bg-black bg-opacity-60 z-50 flex items-center justify-center p-4 fade-in">
            <div className="bg-white rounded-2xl w-full max-w-sm shadow-xl p-6 text-center">
                <h2 className="text-2xl font-bold text-red-600 mb-6">Emergency Help</h2>
                
                <div className="space-y-3">
                    <a href={`tel:${kisanCallCenterNumber.replace(/-/g, '')}`} className="block w-full bg-red-50 text-red-700 p-4 rounded-lg font-bold text-lg flex items-center justify-center hover:bg-red-100 transition-colors">
                        <PhoneIcon className="w-6 h-6 mr-3" />
                        Kisan Call Center ({kisanCallCenterNumber})
                    </a>
                    <button onClick={handleHospitalClick} className="w-full bg-blue-100 text-blue-700 p-4 rounded-lg font-bold text-lg flex items-center justify-center hover:bg-blue-200 transition-colors">
                        <HospitalIcon className="w-6 h-6 mr-3" />
                        Nearest Hospitals
                    </button>
                    <a href="https://ndma.gov.in/" target="_blank" rel="noopener noreferrer" className="block w-full bg-green-100 text-green-700 p-4 rounded-lg font-bold text-lg flex items-center justify-center hover:bg-green-200 transition-colors">
                        <DisasterReliefIcon className="w-6 h-6 mr-3" />
                        Disaster Relief
                    </a>
                    <button onClick={() => { onClose(); onOpenExpertChat(); }} className="w-full bg-amber-100 text-amber-700 p-4 rounded-lg font-bold text-lg flex items-center justify-center hover:bg-amber-200 transition-colors">
                        <ExpertChatIcon className="w-6 h-6 mr-3" />
                        Ask Agri Expert
                    </button>
                </div>
                
                <button onClick={onClose} className="w-full mt-8 p-3 bg-gray-200 text-gray-700 rounded-lg font-bold hover:bg-gray-300 transition-colors">
                    Cancel
                </button>
            </div>
        </div>
    );
};
