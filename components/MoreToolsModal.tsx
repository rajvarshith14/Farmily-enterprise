
import React from 'react';
import {
    LoanCalculatorIcon,
    IrrigationPlannerIcon,
    SeedRateCalculatorIcon,
    CalendarIcon, // Re-using for Harvest Planner
    SoilHealthTrackerIcon,
    CropRotationPlannerIcon,
    CameraIcon,
    FertilizerCalcIcon
} from './Icons';

interface MoreToolsModalProps {
    onClose: () => void;
    onSelectTool: (toolId: string) => void;
}

type MoreTool = {
    id: string;
    name: string;
    Icon: React.FC<{ className?: string }>;
    bgColor: string;
    iconColor: string;
};

const moreTools: MoreTool[] = [
    { id: 'fertilizer-calc', name: 'Fertilizer Calculator', Icon: FertilizerCalcIcon, bgColor: 'bg-cyan-100', iconColor: 'text-cyan-600' },
    { id: 'promo-video', name: 'Promo Video Maker', Icon: CameraIcon, bgColor: 'bg-pink-100', iconColor: 'text-pink-600' },
    { id: 'loan-calculator', name: 'Loan Calculator', Icon: LoanCalculatorIcon, bgColor: 'bg-indigo-100', iconColor: 'text-indigo-600' },
    { id: 'irrigation-planner', name: 'Irrigation Planner', Icon: IrrigationPlannerIcon, bgColor: 'bg-blue-100', iconColor: 'text-blue-600' },
    { id: 'seed-rate-calculator', name: 'Seed Rate Calculator', Icon: SeedRateCalculatorIcon, bgColor: 'bg-green-100', iconColor: 'text-green-600' },
    { id: 'soil-health-tracker', name: 'Soil Health Tracker', Icon: SoilHealthTrackerIcon, bgColor: 'bg-stone-100', iconColor: 'text-stone-600' },
    { id: 'crop-rotation-planner', name: 'Crop Rotation Planner', Icon: CropRotationPlannerIcon, bgColor: 'bg-purple-100', iconColor: 'text-purple-600' },
];


export const MoreToolsModal: React.FC<MoreToolsModalProps> = ({ onClose, onSelectTool }) => {

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4 fade-in">
            <div className="bg-white rounded-2xl w-full max-w-md shadow-xl">
                <div className="flex justify-between items-center p-4 border-b">
                    <h3 className="font-bold text-lg text-gray-800">More Farming Tools</h3>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-700 p-1 rounded-full">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>

                <div className="p-4 overflow-y-auto max-h-[60vh]">
                    <div className="grid grid-cols-2 gap-4">
                        {moreTools.map(tool => (
                            <div
                                key={tool.id}
                                onClick={() => onSelectTool(tool.id)}
                                className="farmer-card flex flex-col items-center p-4 cursor-pointer"
                            >
                                <div className={`${tool.bgColor} p-4 rounded-full mb-2`}>
                                    <tool.Icon className={`w-8 h-8 ${tool.iconColor}`} />
                                </div>
                                <span className="text-sm font-semibold text-center text-gray-800">{tool.name}</span>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="p-4 border-t">
                    <button
                        onClick={onClose}
                        className="w-full p-3 bg-green-600 text-white rounded-lg font-bold hover:bg-green-700"
                    >
                        Close
                    </button>
                </div>
            </div>
        </div>
    );
};
