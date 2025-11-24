import React from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import Transactions from './components/Transactions';
import Buckets from './components/Buckets';
import Forecast from './components/Forecast';
import Debts from './components/Debts';
import Insights from './components/Insights';
import Chat from './components/Chat';

const App = () => {
  const apiKey = process.env.API_KEY;

  return (
    <HashRouter>
      <div className="flex h-screen bg-slate-50">
        <Sidebar />
        <main className="flex-1 ml-64 overflow-y-auto">
            {!apiKey && (
                <div className="bg-amber-100 text-amber-800 px-6 py-2 text-sm text-center font-medium border-b border-amber-200">
                    Warning: REACT_APP_GEMINI_API_KEY is missing. AI features will use mock fallbacks or fail gracefully.
                </div>
            )}
          <div className="p-8 max-w-7xl mx-auto">
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/transactions" element={<Transactions />} />
              <Route path="/buckets" element={<Buckets />} />
              <Route path="/forecast" element={<Forecast />} />
              <Route path="/debts" element={<Debts />} />
              <Route path="/insights" element={<Insights />} />
              <Route path="/chat" element={<Chat />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </div>
        </main>
      </div>
    </HashRouter>
  );
};

export default App;
