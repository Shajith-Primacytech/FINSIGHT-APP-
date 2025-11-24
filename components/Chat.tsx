import React, { useState, useEffect, useRef } from 'react';
import { getTransactions, getBuckets, getDebts } from '../services/mockData';
import { initializeChatSession } from '../services/geminiService';
import { Chat as GeminiChat, GenerateContentResponse } from "@google/genai";
import { Send, Bot, User, Sparkles, AlertCircle } from 'lucide-react';

interface Message {
  id: string;
  role: 'user' | 'model';
  text: string;
  isStreaming?: boolean;
}

const Chat = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const chatSessionRef = useRef<GeminiChat | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const initChat = async () => {
      try {
        const [txs, buckets, debts] = await Promise.all([
            getTransactions(), 
            getBuckets(),
            getDebts()
        ]);

        const summary = `
          Transactions Count: ${txs.length}
          Total Income: $${txs.filter(t => t.type === 'INCOME').reduce((s, t) => s + t.amount, 0)}
          Total Expenses: $${txs.filter(t => t.type === 'EXPENSE').reduce((s, t) => s + t.amount, 0)}
          Buckets: ${buckets.map(b => `${b.name} ($${b.balance})`).join(', ')}
          Debts: ${debts.map(d => `${d.name} ($${d.balance} @ ${d.interestRate}%)`).join(', ')}
        `;

        const chat = initializeChatSession(summary);
        if (chat) {
          chatSessionRef.current = chat;
          setMessages([
            {
              id: 'init',
              role: 'model',
              text: "Hello! I'm Finsight AI. I've analyzed your latest transaction data, bucket balances, and debts. How can I help you optimize your cashflow today?"
            }
          ]);
        } else {
            setError("API Key not found. Chat features are disabled.");
        }
      } catch (err) {
        console.error(err);
        setError("Failed to initialize AI context.");
      }
    };

    initChat();
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!input.trim() || !chatSessionRef.current || isLoading) return;

    const userMsg: Message = { id: Date.now().toString(), role: 'user', text: input };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    try {
      const result = await chatSessionRef.current.sendMessageStream({ message: input });
      
      const botMsgId = (Date.now() + 1).toString();
      setMessages(prev => [...prev, { id: botMsgId, role: 'model', text: '', isStreaming: true }]);

      let fullText = '';
      
      for await (const chunk of result) {
        const c = chunk as GenerateContentResponse;
        const text = c.text;
        if (text) {
            fullText += text;
            setMessages(prev => prev.map(m => 
                m.id === botMsgId ? { ...m, text: fullText } : m
            ));
        }
      }

      setMessages(prev => prev.map(m => 
        m.id === botMsgId ? { ...m, isStreaming: false } : m
      ));

    } catch (err) {
      console.error(err);
      setMessages(prev => [...prev, { id: Date.now().toString(), role: 'model', text: "I'm sorry, I encountered an error communicating with Gemini." }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="h-[calc(100vh-4rem)] flex flex-col bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden relative">
      <header className="px-6 py-4 border-b border-slate-100 bg-slate-50/50 flex items-center gap-3">
        <div className="bg-indigo-100 p-2 rounded-lg text-indigo-600">
            <Sparkles size={20} />
        </div>
        <div>
            <h2 className="text-lg font-bold text-slate-800">Financial Assistant</h2>
            <p className="text-xs text-slate-500">Powered by Gemini 1.5 Pro</p>
        </div>
      </header>

      {error && (
        <div className="mx-6 mt-4 p-3 bg-red-50 text-red-700 text-sm rounded-lg flex items-center gap-2">
            <AlertCircle size={16} /> {error}
        </div>
      )}

      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        {messages.map((msg) => (
          <div key={msg.id} className={`flex gap-4 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
            <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                msg.role === 'user' ? 'bg-slate-200 text-slate-600' : 'bg-indigo-600 text-white'
            }`}>
                {msg.role === 'user' ? <User size={16} /> : <Bot size={16} />}
            </div>
            <div className={`max-w-[80%] rounded-2xl px-5 py-3 text-sm leading-relaxed ${
                msg.role === 'user' 
                ? 'bg-slate-100 text-slate-800 rounded-tr-none' 
                : 'bg-indigo-50 text-indigo-900 rounded-tl-none border border-indigo-100'
            }`}>
               <p className="whitespace-pre-wrap">{msg.text}</p>
               {msg.isStreaming && <span className="inline-block w-2 h-2 ml-2 bg-indigo-400 rounded-full animate-pulse"></span>}
            </div>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      <div className="p-4 border-t border-slate-100 bg-white">
        <form onSubmit={handleSend} className="relative flex items-center gap-2">
            <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about your cashflow, debts, or buckets..."
                className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-4 pr-12 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all text-slate-700"
                disabled={isLoading || !!error}
            />
            <button 
                type="submit"
                disabled={!input.trim() || isLoading || !!error}
                className="absolute right-2 p-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50 disabled:hover:bg-indigo-600 transition-colors"
            >
                <Send size={18} />
            </button>
        </form>
      </div>
    </div>
  );
};

export default Chat;
