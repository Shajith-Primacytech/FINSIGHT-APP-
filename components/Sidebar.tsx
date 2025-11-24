import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Receipt, PieChart, TrendingUp, CreditCard, Sparkles, Settings, MessageSquare } from 'lucide-react';

const Sidebar = () => {
  const navItems = [
    { name: 'Dashboard', icon: LayoutDashboard, path: '/' },
    { name: 'Transactions', icon: Receipt, path: '/transactions' },
    { name: 'Buckets', icon: PieChart, path: '/buckets' },
    { name: 'Forecast', icon: TrendingUp, path: '/forecast' },
    { name: 'Debts', icon: CreditCard, path: '/debts' },
    { name: 'Insights', icon: Sparkles, path: '/insights' },
    { name: 'Chat', icon: MessageSquare, path: '/chat' },
  ];

  return (
    <div className="w-64 bg-slate-900 text-white h-screen fixed left-0 top-0 flex flex-col border-r border-slate-800">
      <div className="p-6">
        <h1 className="text-2xl font-bold tracking-tight bg-gradient-to-r from-emerald-400 to-cyan-400 bg-clip-text text-transparent">
          Finsight AI
        </h1>
        <div className="mt-2 inline-flex items-center px-2 py-1 rounded bg-slate-800 border border-slate-700">
          <div className="w-2 h-2 rounded-full bg-amber-500 mr-2 animate-pulse"></div>
          <span className="text-xs font-mono text-slate-400">DUMMY MODE: ON</span>
        </div>
      </div>

      <nav className="flex-1 px-4 space-y-2 mt-4">
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              `flex items-center space-x-3 px-4 py-3 rounded-lg transition-all duration-200 ${
                isActive
                  ? 'bg-slate-800 text-white shadow-lg shadow-slate-900/50'
                  : 'text-slate-400 hover:bg-slate-800/50 hover:text-slate-200'
              }`
            }
          >
            <item.icon size={20} />
            <span className="font-medium">{item.name}</span>
          </NavLink>
        ))}
      </nav>

      <div className="p-4 border-t border-slate-800">
        <button className="flex items-center space-x-3 px-4 py-3 text-slate-400 hover:text-white w-full transition-colors">
          <Settings size={20} />
          <span>Settings</span>
        </button>
      </div>
    </div>
  );
};

export default Sidebar;
