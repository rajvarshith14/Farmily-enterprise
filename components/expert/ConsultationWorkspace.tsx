import React, { useState } from 'react';
import { ExpertCase } from '../../types';

interface ConsultationWorkspaceProps {
  caseInfo: ExpertCase;
  onEndCall: () => void;
}

const PhoneXMarkIcon = () => (
  <svg className="w-5 h-5 mx-auto" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 8l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2M5 3a2 2 0 00-2 2v1c0 8.284 6.716 15 15 15h1a2 2 0 002-2v-3.28a1 1 0 00-.684-.948l-4.493-1.498a1 1 0 00-1.21.502l-1.13 2.257a11.042 11.042 0 01-5.516-5.517l2.257-1.128a1 1 0 00.502-1.21L9.228 3.683A1 1 0 008.279 3H5z" />
  </svg>
);

const MicrophoneIcon = () => (
  <svg className="w-5 h-5 mx-auto" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
  </svg>
);

const DocumentTextIcon = () => (
  <svg className="w-5 h-5 mr-2 inline" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
  </svg>
);

export const ConsultationWorkspace: React.FC<ConsultationWorkspaceProps> = ({ caseInfo, onEndCall }) => {
  const [activeTab, setActiveTab] = useState<'caseFile'|'prescription'|'reference'>('caseFile');
  const [isMuted, setIsMuted] = useState(false);
  const [prescriptionForm, setPrescriptionForm] = useState({
    diagnosis: '',
    treatment: '',
    dosage: '',
    method: '',
    timeline: ''
  });

  const handleIssuePrescription = () => {
    alert("Prescription issued and saved to case file.");
    // In a real app this would dispatch an event to add an ExpertPrescription and update the case.
  };

  return (
    <div className="flex flex-col lg:flex-row h-full w-full bg-[#0d2a17] text-white">
      {/* Left Area: Video Stream */}
      <div className="flex-1 flex flex-col relative bg-black">
        {/* Mock Farmer Video Stream */}
        <div className="absolute inset-0 z-0">
            <img 
                src="https://images.unsplash.com/photo-1595822527718-ccfbba42b874?auto=format&fit=crop&q=80&w=1200" 
                alt="Farmer video stream" 
                className="w-full h-full object-cover opacity-80"
            />
            {/* Mock Local Expert PiP */}
            <div className="absolute bottom-20 right-4 w-48 h-32 bg-gray-900 border-2 border-[#1f5c36] rounded-lg overflow-hidden shadow-lg z-10">
                <img 
                    src="https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&q=80&w=300"
                    alt="Expert video stream"
                    className="w-full h-full object-cover"
                />
            </div>
        </div>

        {/* Video Overlays */}
        <div className="absolute top-4 left-4 z-10 bg-black/50 px-3 py-1.5 rounded-full backdrop-blur-sm border border-white/10 flex items-center space-x-2">
            <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse"></div>
            <span className="text-xs font-bold tracking-wider">LIVE • {caseInfo.farmerName}</span>
        </div>

        {/* Video Controls Footer */}
        <div className="absolute bottom-0 inset-x-0 h-16 bg-gradient-to-t from-black/80 to-transparent z-10 flex items-center justify-center space-x-4">
            <button 
                onClick={() => setIsMuted(!isMuted)}
                className={`w-12 h-12 rounded-full flex items-center justify-center backdrop-blur-md transition-colors ${isMuted ? 'bg-red-500/80 text-white' : 'bg-white/20 text-white hover:bg-white/30'}`}
            >
                <MicrophoneIcon />
            </button>
            <button 
                onClick={onEndCall}
                className="w-12 h-12 rounded-full bg-red-600 hover:bg-red-700 text-white flex items-center justify-center shadow-lg transition-colors"
                title="End Consultation"
            >
                <PhoneXMarkIcon />
            </button>
        </div>
      </div>

      {/* Right Area: Consultation Panel */}
      <div className="w-full lg:w-[450px] bg-white text-gray-800 flex flex-col border-l border-gray-200">
        
        {/* Panel Header Tabs */}
        <div className="flex border-b border-gray-200">
            <button 
                onClick={() => setActiveTab('caseFile')}
                className={`flex-1 py-3 text-sm font-bold transition-colors ${activeTab === 'caseFile' ? 'text-[#113a20] border-b-2 border-[#113a20]' : 'text-gray-500 hover:bg-gray-50'}`}
            >
                Case File
            </button>
            <button 
                onClick={() => setActiveTab('prescription')}
                className={`flex-1 py-3 text-sm font-bold transition-colors ${activeTab === 'prescription' ? 'text-[#113a20] border-b-2 border-[#113a20]' : 'text-gray-500 hover:bg-gray-50'}`}
            >
                Prescription
            </button>
            <button 
                onClick={() => setActiveTab('reference')}
                className={`flex-1 py-3 text-sm font-bold transition-colors ${activeTab === 'reference' ? 'text-[#113a20] border-b-2 border-[#113a20]' : 'text-gray-500 hover:bg-gray-50'}`}
            >
                Reference
            </button>
        </div>

        {/* Panel Body */}
        <div className="flex-1 overflow-y-auto p-5 bg-[#fcfdfa]">
            {activeTab === 'caseFile' && (
                <div className="space-y-6">
                    {/* Farmer Identity & Primary Info */}
                    <div className="flex space-x-4 pb-4 border-b border-gray-100">
                        <img src={caseInfo.farmerImage} alt={caseInfo.farmerName} className="w-12 h-12 rounded-full object-cover shadow-sm" />
                        <div>
                            <h3 className="font-bold text-lg text-[#113a20]">{caseInfo.farmerName}</h3>
                            <p className="text-sm text-gray-500">{caseInfo.farmerLocation.village}, {caseInfo.farmerLocation.district}</p>
                            <p className="text-xs bg-[#eaf0ec] text-[#1f5c36] px-2 py-0.5 rounded inline-block mt-1 font-bold">Case {caseInfo.id}</p>
                        </div>
                    </div>

                    {/* Issue Summary */}
                    <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm">
                        <h4 className="font-bold text-sm text-gray-400 uppercase tracking-wider mb-2">Issue Description</h4>
                        <div className="flex flex-wrap gap-2 mb-3">
                            <span className="text-xs font-bold px-2 py-1 bg-gray-100 rounded text-gray-700">{caseInfo.crop}</span>
                            <span className="text-xs font-bold px-2 py-1 bg-gray-100 rounded text-gray-700">{caseInfo.growthStage}</span>
                            <span className="text-xs font-bold px-2 py-1 bg-red-50 text-red-700 rounded border border-red-100">{caseInfo.issueCategory}</span>
                        </div>
                        <p className="text-sm text-gray-700 font-medium">{caseInfo.description}</p>
                    </div>

                    {/* Field Conditions */}
                    <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm">
                        <h4 className="font-bold text-sm text-gray-400 uppercase tracking-wider mb-3">Live Field Conditions</h4>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <p className="text-[10px] text-gray-500 uppercase">Weather</p>
                                <p className="text-sm font-bold text-gray-800">{caseInfo.weatherConditions?.temp}°C, {caseInfo.weatherConditions?.condition}</p>
                                <p className="text-xs text-gray-500">Humidity: {caseInfo.weatherConditions?.humidity}%</p>
                            </div>
                            <div>
                                <p className="text-[10px] text-gray-500 uppercase">Disease Risk Index</p>
                                <p className={`text-sm font-bold ${caseInfo.diseaseRiskIndex && caseInfo.diseaseRiskIndex > 70 ? 'text-red-600' : 'text-amber-600'}`}>{caseInfo.diseaseRiskIndex}% High Risk</p>
                            </div>
                        </div>
                    </div>

                    {/* Photographs Gallery */}
                    {caseInfo.photographs.length > 0 && (
                        <div>
                            <h4 className="font-bold text-sm text-gray-400 uppercase tracking-wider mb-2 flex justify-between items-center">
                                Patient Media
                                <button className="text-[10px] text-[#1f5c36] hover:underline">Open Annotator</button>
                            </h4>
                            <div className="flex gap-2 overflow-x-auto pb-2">
                                {caseInfo.photographs.map((photo, idx) => (
                                    <img key={idx} src={photo} alt={`Upload ${idx+1}`} className="w-32 h-32 object-cover rounded-lg border border-gray-200 shadow-sm cursor-pointer hover:opacity-90" />
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            )}

            {activeTab === 'prescription' && (
                <div className="space-y-4 font-['Plus_Jakarta_Sans'] h-full flex flex-col">
                    <div className="flex justify-between items-center bg-[#eaf0ec] p-3 rounded-lg border border-[#c3d9cc]">
                        <span className="text-sm font-bold text-[#113a20]"><DocumentTextIcon />Clinical Prescription</span>
                        <button className="text-xs text-[#1f5c36] font-bold hover:underline">Load Template</button>
                    </div>

                    <div className="flex-1 space-y-3 overflow-y-auto pr-1">
                        <div>
                            <label className="block text-xs font-bold text-gray-600 mb-1">Diagnosis</label>
                            <input 
                                type="text"
                                value={prescriptionForm.diagnosis}
                                onChange={(e) => setPrescriptionForm({...prescriptionForm, diagnosis: e.target.value})}
                                placeholder="e.g. Early Blight (Alternaria solani)"
                                className="w-full text-sm p-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#1f5c36] outline-none"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-gray-600 mb-1">Treatment / Chemical</label>
                            <input 
                                type="text"
                                value={prescriptionForm.treatment}
                                onChange={(e) => setPrescriptionForm({...prescriptionForm, treatment: e.target.value})}
                                placeholder="e.g. Mancozeb 75% WP"
                                className="w-full text-sm p-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#1f5c36] outline-none"
                            />
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                            <div>
                                <label className="block text-xs font-bold text-gray-600 mb-1">Dosage</label>
                                <input 
                                    type="text"
                                    value={prescriptionForm.dosage}
                                    onChange={(e) => setPrescriptionForm({...prescriptionForm, dosage: e.target.value})}
                                    placeholder="e.g. 2.5g / Litre"
                                    className="w-full text-sm p-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#1f5c36] outline-none"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-gray-600 mb-1">Timeline</label>
                                <input 
                                    type="text"
                                    value={prescriptionForm.timeline}
                                    onChange={(e) => setPrescriptionForm({...prescriptionForm, timeline: e.target.value})}
                                    placeholder="e.g. After 7 days"
                                    className="w-full text-sm p-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#1f5c36] outline-none"
                                />
                            </div>
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-gray-600 mb-1">Application Method & Notes</label>
                            <textarea
                                value={prescriptionForm.method}
                                onChange={(e) => setPrescriptionForm({...prescriptionForm, method: e.target.value})}
                                placeholder="Instructions for the farmer..."
                                className="w-full text-sm p-2.5 border border-gray-300 rounded-lg h-24 resize-none focus:ring-2 focus:ring-[#1f5c36] outline-none"
                            ></textarea>
                        </div>
                    </div>

                    <div className="pt-4 border-t border-gray-100 mt-auto">
                        <button 
                            onClick={handleIssuePrescription}
                            className="w-full bg-[#113a20] hover:bg-[#0a2313] text-white font-bold py-3 rounded-xl transition-colors shadow-md"
                        >
                            Issue Prescription
                        </button>
                    </div>
                </div>
            )}

            {activeTab === 'reference' && (
                <div className="text-center py-10">
                    <p className="text-sm text-gray-500 mb-4">Search ICAR database, chemical limits, and soil indices.</p>
                    <input 
                        type="text" 
                        placeholder="Search disease library..." 
                        className="w-full text-sm p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#1f5c36] outline-none shadow-inner bg-gray-50"
                    />
                </div>
            )}
        </div>
      </div>
    </div>
  );
};
