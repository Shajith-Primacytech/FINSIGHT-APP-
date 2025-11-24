import React, { useState, useEffect } from 'react';
import { getBuckets, runAllocation, getTransactions } from '../services/mockData';
import { Bucket, TransactionType } from '../types';
import { PieChart, ArrowRightLeft, DollarSign, History } from 'lucide-react';

const Buckets = () => {
  const [buckets, setBuckets] = useState<Bucket[]>([]);
  const [allocationAmount, setAllocationAmount] = useState<number>(0);
  const [isAllocating, setIsAllocating] = useState(false);
  const [lastEvent, setLastEvent] = useState<any>(null);

  useEffect(() => {
    refreshData();
    // Auto-calculate unallocated income (simulated)
    getTransactions().then(txs => {
        const income = txs
            .filter(t => t.type === TransactionType.INCOME)
            .reduce((sum, t) => sum + t.amount, 0);
        setAllocationAmount(income > 1000 ? 1500 : 0); // Just a dummy default
    });
  }, []);

  const refreshData = () => {
    getBuckets().then(setBuckets);
  };

  const handleAllocate = async () => {
    if (allocationAmount <= 0) return;
    setIsAllocating(true);
    const event = await runAllocation(allocationAmount);
    setLastEvent(event);
    await refreshData();
    setIsAllocating(false);
    setAllocationAmount(0);
  };

  return (
    <div className="space-y-8">
      <header>
        <h2 className="text-3xl font-bold text-slate-800">Profit First Allocation</h2>
        <p className="text-slate-500">Distribute your revenue into purposeful buckets.</p>
      </header>

      {/* Allocation Control */}
      <div className="bg-gradient-to-r from-slate-900 to-slate-800 rounded-xl p-8 text-white shadow-xl">
        <div className="flex flex-col lg:flex-row items-center justify-between gap-8">
          <div>
            <h3 className="text-xl font-bold mb-2 flex items-center gap-2">
              <ArrowRightLeft className="text-emerald-400" />
              New Income Available
            </h3>
            <p className="text-slate-400 text-sm max-w-md">
              Allocate your unassigned revenue based on your pre-set percentages. 
              Always pay yourself first.
            </p>
          </div>
          
          <div className="flex items-center gap-4 bg-slate-700/50 p-4 rounded-lg backdrop-blur-sm border border-slate-600">
             <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">$</span>
                <input 
                    type="number" 
                    value={allocationAmount} 
                    onChange={(e) => setAllocationAmount(Number(e.target.value))}
                    className="bg-slate-900 border border-slate-600 text-white pl-8 pr-4 py-3 rounded-lg w-48 focus:ring-2 focus:ring-emerald-500 outline-none font-mono text-lg"
                    placeholder="0.00"
                />
             </div>
             <button 
                onClick={handleAllocate}
                disabled={isAllocating || allocationAmount <= 0}
                className="bg-emerald-500 hover:bg-emerald-600 disabled:opacity-50 disabled:cursor-not-allowed text-white px-6 py-3 rounded-lg font-semibold transition-all shadow-lg shadow-emerald-500/20 flex items-center gap-2"
             >
                {isAllocating ? 'Processing...' : 'Run Allocation'}
                {!isAllocating && <ArrowRightLeft size={18} />}
             </button>
          </div>
        </div>
        
        {lastEvent && (
            <div className="mt-6 pt-6 border-t border-slate-700/50 animate-in fade-in slide-in-from-top-2">
                <p className="text-emerald-400 text-sm font-medium mb-2 flex items-center gap-2">
                    <History size={14} /> Last Allocation Breakdown
                </p>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {Object.entries(lastEvent.breakdown).map(([key, val]: [string, any]) => (
                        <div key={key} className="bg-slate-800/80 p-2 rounded border border-slate-700">
                            <span className="text-xs text-slate-400 block">{key}</span>
                            <span className="font-mono text-sm">${val.toFixed(2)}</span>
                        </div>
                    ))}
                </div>
            </div>
        )}
      </div>

      {/* Buckets Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {buckets.map((bucket) => (
          <div key={bucket.id} className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                <PieChart size={64} color={bucket.color} />
            </div>
            
            <div className="relative z-10">
                <div className="flex items-center justify-between mb-4">
                    <span 
                        className="text-xs font-bold px-2 py-1 rounded uppercase tracking-wider bg-slate-100"
                        style={{ color: bucket.color }}
                    >
                        {bucket.percentage}% Target
                    </span>
                    <button className="text-slate-400 hover:text-slate-600">
                        <History size={16} />
                    </button>
                </div>
                
                <h3 className="text-lg font-medium text-slate-600">{bucket.name}</h3>
                <div className="mt-2 flex items-baseline gap-1">
                    <span className="text-3xl font-bold text-slate-900">${bucket.balance.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                </div>
                
                <div className="mt-4 w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                     <div className="h-full rounded-full transition-all duration-1000" style={{ width: '40%', backgroundColor: bucket.color }}></div>
                </div>
                <p className="text-xs text-slate-400 mt-2 text-right">Last updated today</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Buckets;