import React, { useState, useEffect } from 'react';
import { getDebts } from '../services/mockData';
import { prioritizeDebts } from '../services/geminiService';
import { Debt } from '../types';
import { ShieldCheck, TrendingDown, Wand2, ArrowRight } from 'lucide-react';

const Debts = () => {
  const [debts, setDebts] = useState<Debt[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showPlan, setShowPlan] = useState(false);

  useEffect(() => {
    getDebts().then(setDebts);
  }, []);

  const handleAiPlan = async () => {
    setIsLoading(true);
    const optimized = await prioritizeDebts(debts);
    setDebts(optimized);
    setShowPlan(true);
    setIsLoading(false);
  };

  return (
    <div className="space-y-6">
       <header className="flex justify-between items-center">
        <div>
            <h2 className="text-3xl font-bold text-slate-800">Debt Destroyer</h2>
            <p className="text-slate-500">Track liabilities and optimize payoff strategies.</p>
        </div>
        <button 
            onClick={handleAiPlan}
            disabled={isLoading}
            className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 shadow-lg shadow-indigo-200 transition-all"
        >
            {isLoading ? <span className="animate-spin">...</span> : <Wand2 size={18} />}
            <span>Generate AI Payoff Plan</span>
        </button>
      </header>

      {showPlan && (
        <div className="bg-indigo-50 border border-indigo-100 p-6 rounded-xl animate-in fade-in slide-in-from-top-4">
            <h3 className="font-bold text-indigo-900 flex items-center gap-2">
                <ShieldCheck size={20} className="text-indigo-600"/>
                AI Strategy: Hybrid Avalanche
            </h3>
            <p className="text-indigo-700 mt-2 max-w-3xl">
                {debts[0]?.aiRationale || "The AI recommends prioritizing the debt with the highest psychological win while managing high interest rates."}
            </p>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4">
        {debts.map((debt, index) => (
            <div key={debt.id} className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                    <div className="flex items-center justify-center w-10 h-10 rounded-full bg-slate-100 font-bold text-slate-500">
                        {index + 1}
                    </div>
                    <div>
                        <h4 className="font-bold text-slate-800">{debt.name}</h4>
                        <div className="flex gap-4 text-sm text-slate-500 mt-1">
                            <span>{debt.interestRate}% APR</span>
                            <span>Min: ${debt.minPayment}/mo</span>
                        </div>
                    </div>
                </div>
                
                <div className="flex items-center gap-8 w-full sm:w-auto justify-between">
                     <div className="text-right">
                        <span className="block text-xs text-slate-400">Balance</span>
                        <span className="text-xl font-bold text-slate-900">${debt.balance.toLocaleString()}</span>
                     </div>
                     <div className="w-32 bg-slate-100 rounded-full h-2">
                        <div className="bg-rose-500 h-2 rounded-full" style={{ width: `${Math.min((debt.balance / 15000) * 100, 100)}%` }}></div>
                     </div>
                     <button className="text-slate-400 hover:text-indigo-600">
                        <ArrowRight size={20} />
                     </button>
                </div>
            </div>
        ))}
      </div>
    </div>
  );
};

export default Debts;