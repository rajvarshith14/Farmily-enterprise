
import React, { useState, useEffect, useRef } from 'react';
import { LoanCalculatorIcon } from './Icons';
import Chart from 'chart.js/auto';
import { InlineAIGuidance } from './InlineAIGuidance';
import { FarmerAIProfile } from '../types';
import { useTranslation } from '../contexts/LanguageContext';
import { TutorialOverlay } from './tutorial/TutorialOverlay';

interface LoanCalculatorModalProps {
    onClose: () => void;
}

export const LoanCalculatorModal: React.FC<LoanCalculatorModalProps> = ({ onClose }) => {
    const { t } = useTranslation();
    const [userProfile, setUserProfile] = useState<FarmerAIProfile | null>(() => {
        const stored = localStorage.getItem('farmily_ai_profile');
        return stored ? JSON.parse(stored) : null;
    });

    const [loanAmount, setLoanAmount] = useState('100000');
    const [interestRate, setInterestRate] = useState('7.5');
    const [loanTerm, setLoanTerm] = useState('5');
    const [loanType, setLoanType] = useState('Kisan Credit Card');
    const [results, setResults] = useState<{ emi: number; totalInterest: number; totalPayment: number; principal: number } | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [forceReplayTutorial, setForceReplayTutorial] = useState(false);

    const chartRef = useRef<HTMLCanvasElement>(null);
    const chartInstance = useRef<Chart | null>(null);

    useEffect(() => {
        if (results && chartRef.current) {
            if (chartInstance.current) chartInstance.current.destroy();
            const ctx = chartRef.current.getContext('2d');
            if (ctx) {
                chartInstance.current = new Chart(ctx, {
                    type: 'doughnut',
                    data: {
                        labels: ['Principal', 'Interest'],
                        datasets: [{
                            data: [results.principal, results.totalInterest],
                            backgroundColor: ['#16a34a', '#ef4444'],
                            borderWidth: 0,
                        }]
                    },
                    options: {
                        responsive: true,
                        maintainAspectRatio: false,
                        plugins: { legend: { position: 'right', labels: { boxWidth: 12, font: { size: 10 } } } },
                        cutout: '70%'
                    }
                });
            }
        }
        return () => chartInstance.current?.destroy();
    }, [results]);

    const calculateLoan = () => {
        const principal = parseFloat(loanAmount);
        const rate = parseFloat(interestRate) / 100 / 12;
        const term = parseFloat(loanTerm) * 12;

        if (isNaN(principal) || isNaN(rate) || isNaN(term) || principal <= 0) return;

        const emi = (principal * rate * Math.pow(1 + rate, term)) / (Math.pow(1 + rate, term) - 1);
        const totalPayment = emi * term;
        const totalInterest = totalPayment - principal;

        setResults({ emi, totalInterest, totalPayment, principal });
    };

    const inputStyle = "w-full p-2 border rounded-lg bg-gray-50 text-gray-900 focus:ring-2 focus:ring-green-500";

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4 fade-in">
            <div className="bg-white rounded-xl w-full max-w-md max-h-[90vh] flex flex-col">
                <div className="flex justify-between items-center p-4 border-b">
                    <h3 className="font-bold text-lg flex items-center text-gray-800">
                        <LoanCalculatorIcon className="w-6 h-6 mr-2 text-indigo-600" />
                        Loan Analysis Tool
                    </h3>
                    <div className="flex items-center gap-3">
                        <button onClick={() => setForceReplayTutorial(prev => !prev)} className="text-[10px] underline text-gray-500 hover:text-gray-800">
                            {t('tutorial.showMeAgain')}
                        </button>
                        <button onClick={onClose} className="text-gray-400 hover:text-gray-700 text-2xl font-bold">&times;</button>
                    </div>
                </div>

                <div className="p-6 space-y-4 overflow-y-auto relative">
                    <TutorialOverlay toolId="loan-calculator" forceReplay={forceReplayTutorial} />
                    <InlineAIGuidance 
                        toolName="Loan Calculator" 
                        userProfile={userProfile} 
                        validationError={null} 
                        toolResult={results} 
                        inputValues={{ loanAmount, interestRate, loanTerm, loanType }} 
                    />
                    
                    <div className="grid grid-cols-2 gap-3">
                        <div className="col-span-2">
                            <label className="block text-xs font-bold text-gray-500 mb-1 uppercase">Principal Amount (₹)</label>
                            <input id="tutorial-loan-amount" type="number" value={loanAmount} onChange={e => setLoanAmount(e.target.value)} className={inputStyle} />
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-gray-500 mb-1 uppercase">Rate (% p.a.)</label>
                            <input type="number" value={interestRate} onChange={e => setInterestRate(e.target.value)} step="0.1" className={inputStyle} />
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-gray-500 mb-1 uppercase">Term (Years)</label>
                            <input type="number" value={loanTerm} onChange={e => setLoanTerm(e.target.value)} min="1" className={inputStyle} />
                        </div>
                    </div>

                    <button id="tutorial-loan-btn" onClick={calculateLoan} className="w-full bg-indigo-600 text-white p-3 rounded-lg font-bold hover:bg-indigo-700 transition-colors">
                        Calculate Repayment
                    </button>

                    {results && (
                        <div id="tutorial-loan-result" className="mt-2 p-4 bg-gray-50 rounded-lg border border-gray-200 animate-fade-in">
                            <h4 className="font-bold text-xs text-gray-600 mb-3 uppercase tracking-wider">Repayment Breakdown</h4>
                            <div className="h-40 relative mb-4">
                                <canvas ref={chartRef}></canvas>
                                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none" style={{ paddingTop: '20px', paddingRight: '60px' }}>
                                    <p className="text-[10px] text-gray-400 font-bold uppercase">Monthly EMI</p>
                                    <p className="text-lg font-extrabold text-indigo-700">₹{Math.round(results.emi)}</p>
                                </div>
                            </div>
                            <div className="grid grid-cols-2 gap-2 text-sm pt-2 border-t">
                                <div>
                                    <p className="text-gray-500 text-xs uppercase font-bold">Total Interest</p>
                                    <p className="font-bold text-red-600">₹{Math.round(results.totalInterest).toLocaleString('en-IN')}</p>
                                </div>
                                <div className="text-right">
                                    <p className="text-gray-500 text-xs uppercase font-bold">Total Payable</p>
                                    <p className="font-bold text-gray-800">₹{Math.round(results.totalPayment).toLocaleString('en-IN')}</p>
                                </div>
                            </div>
                            <div className="text-xs text-blue-700 mt-4 bg-blue-50 p-3 rounded-lg border border-blue-100 leading-relaxed italic">
                                <strong>Discussion:</strong> Kisan Credit Card (KCC) loans often provide a 3% subvention for prompt repayment, which would reduce your effective rate significantly.
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};
