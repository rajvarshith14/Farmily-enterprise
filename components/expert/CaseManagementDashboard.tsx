import React, { useState, useMemo } from 'react';
import { ExpertCase } from '../../types';
import { mockExpertCases } from './expert-mock-data';

const MagnifyingGlassIcon = () => (
  <svg className="w-5 h-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
  </svg>
);

const ArrowDownTrayIcon = () => (
  <svg className="w-5 h-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
  </svg>
);

const ChevronDownIcon = ({ className = "w-5 h-5" }) => (
  <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
  </svg>
);

export const CaseManagementDashboard: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [expandedRow, setExpandedRow] = useState<string | null>(null);

  const filteredCases = useMemo(() => {
    return mockExpertCases.filter(c => {
      const matchSearch = c.farmerName.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          c.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          c.crop.toLowerCase().includes(searchTerm.toLowerCase());
      const matchStatus = statusFilter === 'All' || c.status === statusFilter;
      return matchSearch && matchStatus;
    }).sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  }, [searchTerm, statusFilter]);

  const toggleRow = (id: string) => {
    setExpandedRow(prev => prev === id ? null : id);
  };

  const exportData = () => {
    alert("Exporting case history as CSV...");
  };

  return (
    <div className="p-6 h-full font-['Plus_Jakarta_Sans'] flex flex-col">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
        <div>
          <h2 className="text-2xl font-bold font-['Playfair_Display'] text-[#113a20]">Case Management</h2>
          <p className="text-gray-500 text-sm mt-1">Complete record of your clinical cases and outcomes.</p>
        </div>
        
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <MagnifyingGlassIcon />
            </div>
            <input 
              type="text" 
              placeholder="Search ID, Name, Crop..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-[#1f5c36] outline-none w-full md:w-64"
            />
          </div>
          <select 
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white focus:ring-2 focus:ring-[#1f5c36] outline-none"
          >
            <option value="All">All Statuses</option>
            <option value="Open">Open</option>
            <option value="Awaiting Follow-up">Awaiting Follow-up</option>
            <option value="Closed">Closed</option>
          </select>
          <button 
            onClick={exportData}
            className="flex items-center px-4 py-2 bg-white border border-[#113a20] text-[#113a20] rounded-lg text-sm font-bold hover:bg-gray-50 transition-colors shadow-sm"
          >
            <ArrowDownTrayIcon />
            Export
          </button>
        </div>
      </div>

      {/* Modern Table Layout */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden flex-1 flex flex-col">
        <div className="overflow-x-auto">
          <table className="w-full text-left whitespace-nowrap">
            <thead className="bg-[#f9faeb] border-b border-gray-200 text-xs uppercase font-bold text-gray-500 tracking-wider">
              <tr>
                <th className="px-6 py-4">Case ID</th>
                <th className="px-6 py-4">Farmer & Region</th>
                <th className="px-6 py-4">Crop & Issue</th>
                <th className="px-6 py-4">Date Opened</th>
                <th className="px-6 py-4">Status & Outcome</th>
                <th className="px-6 py-4 text-right">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredCases.map((c) => (
                <React.Fragment key={c.id}>
                  <tr 
                    onClick={() => toggleRow(c.id)}
                    className={`cursor-pointer transition-colors ${expandedRow === c.id ? 'bg-[#f0f4f2]' : 'hover:bg-gray-50'}`}
                  >
                    <td className="px-6 py-4 font-bold text-[#113a20]">{c.id}</td>
                    <td className="px-6 py-4">
                      <div className="font-bold text-gray-900">{c.farmerName}</div>
                      <div className="text-xs text-gray-500">{c.farmerLocation.district}, {c.farmerLocation.state}</div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="font-bold text-gray-900">{c.crop}</div>
                      <div className="text-xs text-gray-500">{c.issueCategory}</div>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-700">
                      {new Date(c.timestamp).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                        c.status === 'Open' ? 'bg-orange-100 text-orange-800' : 
                        c.status === 'Closed' ? 'bg-gray-100 text-gray-600' : 'bg-blue-100 text-blue-800'
                      }`}>
                        {c.status.toUpperCase()}
                      </span>
                      {c.outcome && (
                        <span className="ml-2 px-2.5 py-1 rounded-full text-[10px] font-bold bg-green-100 text-green-800">
                          {c.outcome.toUpperCase()}
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button className="text-gray-400 hover:text-gray-600">
                        <ChevronDownIcon className={`w-5 h-5 transform transition-transform ${expandedRow === c.id ? 'rotate-180' : ''}`} />
                      </button>
                    </td>
                  </tr>

                  {/* Expanded Detail View */}
                  {expandedRow === c.id && (
                    <tr>
                      <td colSpan={6} className="bg-gray-50 px-6 py-6 border-b border-gray-200">
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {/* Original Request Info */}
                            <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-100">
                                <h4 className="font-bold text-[#113a20] mb-2 text-sm uppercase tracking-wider">Initial Diagnosis Info</h4>
                                <p className="text-xs text-gray-500 mb-2"><span className="font-bold text-gray-700">Growth Stage:</span> {c.growthStage}</p>
                                <p className="text-sm text-gray-800 mb-3">{c.description}</p>
                                {c.photographs.length > 0 && (
                                    <div className="flex gap-2 mt-2">
                                        {c.photographs.map((pic, idx) => (
                                            <img key={idx} src={pic} alt="Case media" className="w-16 h-16 object-cover rounded border border-gray-200" />
                                        ))}
                                    </div>
                                )}
                            </div>

                            {/* Clinical Notes & Prescription context placeholder */}
                            <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-100">
                                <h4 className="font-bold text-[#113a20] mb-2 text-sm uppercase tracking-wider">Clinical Notes</h4>
                                {c.status === 'Closed' ? (
                                    <p className="text-sm text-gray-600 italic">"Advised root feeding. Farmer reported significant recovery within 2 weeks."</p>
                                ) : (
                                    <button className="w-full py-2 border-2 border-dashed border-[#c3d9cc] text-[#1f5c36] font-bold text-xs rounded-lg hover:bg-[#eaf0ec] transition-colors">
                                        + Add Clinical Note
                                    </button>
                                )}
                            </div>

                            {/* Actions */}
                            <div className="flex flex-col justify-between">
                                <div className="space-y-2">
                                    <button className="w-full bg-[#113a20] text-white py-2 rounded-lg text-sm font-bold hover:bg-[#0a2313] transition-colors shadow-sm">
                                        View Full Prescription
                                    </button>
                                    <button className="w-full bg-white text-[#113a20] border border-[#113a20] py-2 rounded-lg text-sm font-bold hover:bg-gray-50 transition-colors shadow-sm">
                                        Open Farmer Profile
                                    </button>
                                </div>
                                {c.status === 'Closed' && (
                                    <button className="text-xs font-bold text-orange-600 hover:text-orange-700 text-center mt-4">
                                        Reopen Case
                                    </button>
                                )}
                            </div>
                        </div>
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
