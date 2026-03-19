import React, { useState, useMemo } from 'react';
import { ExpertPrescription } from '../../types';
import { mockExpertPrescriptions } from './expert-mock-data';

const DocumentIcon = () => (
  <svg className="w-5 h-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
  </svg>
);

const PlusIcon = () => (
  <svg className="w-5 h-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
  </svg>
);

export const PrescriptionArchive: React.FC = () => {
    const [searchTerm, setSearchTerm] = useState('');

    const filteredPrescriptions = useMemo(() => {
        return mockExpertPrescriptions.filter(p => 
            p.farmerName.toLowerCase().includes(searchTerm.toLowerCase()) || 
            p.crop.toLowerCase().includes(searchTerm.toLowerCase()) ||
            p.diagnosedIssue.toLowerCase().includes(searchTerm.toLowerCase())
        );
    }, [searchTerm]);

    const templates = [
        { id: 'T1', title: 'Early Blight Protocol', crop: 'Tomato', issues: 'Fungal' },
        { id: 'T2', title: 'N-Deficiency Adjustment', crop: 'Cotton', issues: 'Soil' }
    ];

    return (
        <div className="p-6 h-full font-['Plus_Jakarta_Sans'] flex flex-col md:flex-row gap-6">
            
            {/* Left: Issued Prescriptions */}
            <div className="flex-1 flex flex-col">
                <div className="mb-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-gray-200 pb-4">
                    <div>
                        <h2 className="text-2xl font-bold font-['Playfair_Display'] text-[#113a20]">Prescription Archive</h2>
                        <p className="text-gray-500 text-sm mt-1">Search previously issued clinical prescriptions.</p>
                    </div>
                    
                    <div className="relative w-full md:w-64">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <DocumentIcon />
                        </div>
                        <input 
                            type="text" 
                            placeholder="Search records..." 
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-[#1f5c36] outline-none w-full"
                        />
                    </div>
                </div>

                <div className="flex-1 overflow-y-auto space-y-4 pr-2">
                    {filteredPrescriptions.map(p => (
                        <div key={p.id} className="bg-white p-5 rounded-xl shadow-sm border border-gray-100 flex flex-col hover:shadow-md transition-shadow">
                            <div className="flex justify-between items-start mb-3">
                                <div>
                                    <h3 className="font-bold text-gray-900">{p.farmerName}</h3>
                                    <p className="text-xs text-gray-500">Case {p.caseId} • {new Date(p.dateIssued).toLocaleDateString()}</p>
                                </div>
                                <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                                    p.outcome === 'Resolved' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                                }`}>
                                    {p.outcome?.toUpperCase() || 'PENDING'}
                                </span>
                            </div>
                            
                            <div className="bg-[#f9faeb] p-4 rounded-lg border border-gray-100 mb-3 grid grid-cols-2 gap-4">
                                <div>
                                    <p className="text-[10px] text-gray-500 uppercase font-bold tracking-wider">Diagnosis</p>
                                    <p className="text-sm font-bold text-[#113a20]">{p.crop}: {p.diagnosedIssue}</p>
                                </div>
                                <div>
                                    <p className="text-[10px] text-gray-500 uppercase font-bold tracking-wider">Treatment</p>
                                    <p className="text-sm font-bold text-gray-800">{p.treatment}</p>
                                </div>
                            </div>

                            <div className="flex justify-between items-center text-xs text-gray-500">
                                <span><span className="font-bold">Dosage:</span> {p.dosage}</span>
                                <button className="text-[#1f5c36] font-bold hover:underline">Download PDF</button>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Right: Templates Manager */}
            <div className="w-full md:w-80 bg-white shadow-sm border border-gray-200 rounded-xl p-5 flex flex-col h-full shrink-0">
                <h3 className="font-bold text-lg text-[#113a20] mb-1 font-['Playfair_Display']">Standard Templates</h3>
                <p className="text-xs text-gray-500 mb-6">Manage reusable prescription protocols for your specialization.</p>

                <div className="space-y-3 flex-1 overflow-y-auto">
                    {templates.map(t => (
                        <div key={t.id} className="p-3 border border-gray-200 rounded-lg hover:border-[#1f5c36] cursor-pointer group transition-colors">
                            <div className="flex justify-between items-center">
                                <h4 className="font-bold text-sm text-gray-800 group-hover:text-[#113a20] transition-colors">{t.title}</h4>
                                <span className="text-[10px] font-bold bg-[#eaf0ec] text-[#113a20] px-1.5 py-0.5 rounded">{t.crop}</span>
                            </div>
                            <p className="text-xs text-gray-500 mt-1">{t.issues}</p>
                        </div>
                    ))}
                </div>

                <div className="pt-4 border-t border-gray-100 mt-4">
                    <button className="w-full bg-white border border-[#113a20] text-[#113a20] hover:bg-gray-50 transition-colors py-2 rounded-lg text-sm font-bold flex items-center justify-center shadow-sm">
                        <PlusIcon /> Create Template
                    </button>
                </div>
            </div>

        </div>
    );
};
