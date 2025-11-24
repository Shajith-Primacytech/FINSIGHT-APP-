import React, { useState, useEffect } from 'react';
import { getTransactions, addTransaction, generateRandomTransaction } from '../services/mockData';
import { suggestCategory as aiSuggest } from '../services/geminiService';
import { Transaction } from '../types';
import { Search, Plus, Upload, Filter, Wand2 } from 'lucide-react';

const Transactions = () => {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [filter, setFilter] = useState('');
  const [isAiLoading, setIsAiLoading] = useState<string | null>(null);

  useEffect(() => {
    getTransactions().then(setTransactions);
  }, []);

  const handleImport = async () => {
    // Simulate CSV import by adding random transactions
    const newTx = generateRandomTransaction();
    await addTransaction(newTx);
    setTransactions(prev => [newTx, ...prev]);
  };

  const handleCategorize = async (id: string, vendor: string, amount: number) => {
    setIsAiLoading(id);
    const category = await aiSuggest(vendor, amount);
    setTransactions(prev => prev.map(t => t.id === id ? { ...t, category } : t));
    setIsAiLoading(null);
  };

  const filtered = transactions.filter(t => 
    t.vendor.toLowerCase().includes(filter.toLowerCase()) || 
    t.category.toLowerCase().includes(filter.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <header className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-3xl font-bold text-slate-800">Transactions</h2>
          <p className="text-slate-500">Manage and categorize your inflows and outflows.</p>
        </div>
        <div className="flex space-x-3">
          <button 
            onClick={handleImport}
            className="flex items-center space-x-2 bg-white border border-slate-300 text-slate-700 px-4 py-2 rounded-lg hover:bg-slate-50 transition-colors shadow-sm"
          >
            <Upload size={18} />
            <span>Import CSV</span>
          </button>
          <button 
            onClick={handleImport} // Reusing for demo
            className="flex items-center space-x-2 bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition-colors shadow-md shadow-indigo-200"
          >
            <Plus size={18} />
            <span>Add Manual</span>
          </button>
        </div>
      </header>

      {/* Toolbar */}
      <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" size={20} />
          <input 
            type="text" 
            placeholder="Search vendor or category..." 
            className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-700"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          />
        </div>
        <button className="flex items-center space-x-2 px-4 py-2 border border-slate-200 rounded-lg text-slate-600 hover:bg-slate-50">
          <Filter size={18} />
          <span>Filters</span>
        </button>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200">
                <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Date</th>
                <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Vendor</th>
                <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Category</th>
                <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Amount</th>
                <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {filtered.map((tx) => (
                <tr key={tx.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-6 py-4 text-sm text-slate-600 whitespace-nowrap">
                    {new Date(tx.date).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 text-sm font-medium text-slate-900">{tx.vendor}</td>
                  <td className="px-6 py-4 text-sm text-slate-600">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-800">
                      {tx.category}
                    </span>
                  </td>
                  <td className={`px-6 py-4 text-sm font-semibold ${tx.type === 'INCOME' ? 'text-emerald-600' : 'text-slate-900'}`}>
                    {tx.type === 'INCOME' ? '+' : '-'}${tx.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                  </td>
                  <td className="px-6 py-4 text-sm">
                    <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-50 text-green-700 border border-green-200">
                      posted
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm">
                    <button 
                        onClick={() => handleCategorize(tx.id, tx.vendor, tx.amount)}
                        disabled={isAiLoading === tx.id}
                        className="text-indigo-600 hover:text-indigo-900 flex items-center gap-1 text-xs font-medium"
                    >
                        {isAiLoading === tx.id ? (
                             <span className="animate-spin">...</span>
                        ) : (
                            <>
                                <Wand2 size={14} /> AI
                            </>
                        )}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {filtered.length === 0 && (
            <div className="p-8 text-center text-slate-500">
                No transactions found. Try importing some data.
            </div>
        )}
      </div>
    </div>
  );
};

export default Transactions;