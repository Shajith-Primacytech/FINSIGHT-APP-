import React, { useState, useEffect } from 'react';
import { generateFinancialDigest } from '../services/geminiService';
import { getTransactions, getBuckets } from '../services/mockData';
import { Sparkles, AlertTriangle, CheckCircle2, TrendingUp, Lock } from 'lucide-react';

const Insights = () => {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<any>(null);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      const [txs, buckets] = await Promise.all([getTransactions(), getBuckets()]);
      const insightData = await generateFinancialDigest(txs, buckets);
      setData(insightData);
      setLoading(false);
    };

    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="h-96 flex flex-col items-center justify-center text-slate-400 space-y-4">
        <Sparkles className="animate-spin text-indigo-500" size={40} />
        <p>Analyzing financial patterns...</p>
      </div>
    );
  }

  if (!data) return <div className="p-8 text-center text-red-500">Failed to load insights. Check API Key.</div>;

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <header className="mb-8">
        <div className="flex items-center gap-2 mb-2">
            <Sparkles className="text-indigo-500" size={24} />
            <span className="text-sm font-bold tracking-wider text-indigo-500 uppercase">Weekly Digest</span>
        </div>
        <h2 className="text-3xl font-bold text-slate-900">Financial Intelligence</h2>
      </header>

      {/* Summary Card */}
      <div className="bg-white p-8 rounded-2xl shadow-lg border border-indigo-100 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-50 rounded-bl-full -mr-8 -mt-8 z-0"></div>
        <div className="relative z-10">
            <h3 className="text-xl font-semibold text-slate-800 mb-4">Executive Summary</h3>
            <p className="text-lg text-slate-600 leading-relaxed">
                {data.summary}
            </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Risks */}
        <div className="bg-rose-50 p-6 rounded-xl border border-rose-100">
            <h4 className="flex items-center gap-2 font-bold text-rose-800 mb-4">
                <AlertTriangle size={18} />
                Identified Risks
            </h4>
            <ul className="space-y-3">
                {data.risks?.map((risk: string, i: number) => (
                    <li key={i} className="flex gap-3 text-rose-700 text-sm">
                        <span className="font-bold">•</span>
                        {risk}
                    </li>
                ))}
            </ul>
        </div>

        {/* Actions */}
        <div className="bg-emerald-50 p-6 rounded-xl border border-emerald-100">
            <h4 className="flex items-center gap-2 font-bold text-emerald-800 mb-4">
                <CheckCircle2 size={18} />
                Recommended Actions
            </h4>
            <ul className="space-y-3">
                {data.actions?.map((action: string, i: number) => (
                    <li key={i} className="flex gap-3 text-emerald-700 text-sm">
                        <span className="font-bold text-emerald-500">{i + 1}.</span>
                        {action}
                    </li>
                ))}
            </ul>
        </div>
      </div>

      {/* Safe Spend */}
      <div className="bg-gradient-to-r from-slate-900 to-slate-800 p-8 rounded-xl text-white flex items-center justify-between shadow-xl">
        <div>
            <h4 className="flex items-center gap-2 font-medium text-slate-300 mb-1">
                <Lock size={16} /> Safe Spend Limit
            </h4>
            <p className="text-sm text-slate-400">Daily discretionary allowance to maintain profitability.</p>
        </div>
        <div className="text-right">
            <span className="block text-4xl font-bold text-emerald-400">
                ${data.safeSpend?.toLocaleString()}
            </span>
            <span className="text-xs text-slate-500 uppercase tracking-wider">Per Day</span>
        </div>
      </div>
    </div>
  );
};

export default Insights;