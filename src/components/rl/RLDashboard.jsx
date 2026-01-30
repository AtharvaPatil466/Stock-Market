import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
    TrendingUp,
    TrendingDown,
    Minus,
    RefreshCw,
    ShieldCheck,
    MessageSquare,
    Send,
    Loader2,
    AlertTriangle,
    Zap
} from 'lucide-react';
import ReactMarkdown from 'react-markdown';

const API_BASE = 'http://localhost:3000/api/rl';

const FormatMessage = ({ text }) => {
    if (!text) return null;

    // Use a more conservative normalization that only affects markers at the START of a line
    const normalizedText = text
        .replace(/(^|\n)(##+ )/g, '$1\n$2')  // Ensure newline before headers
        .replace(/(^|\n)(---)/g, '$1\n$2\n') // Ensure newlines around dividers
        .replace(/(^|\n)(- |\* )/g, '$1$2');  // Keep bullets as they are

    return (
        <div className="space-y-4"> {/* Reduced from space-y-6 */}
            {normalizedText.split('\n').filter(l => l.trim() !== '').map((line, i) => {
                const trimmed = line.trim();

                // Header 2 (Major Sections)
                if (trimmed.startsWith('## ')) {
                    return (
                        <div key={i} className="mt-6 mb-2 border-b border-indigo-500/30 pb-2">
                            <h2 className="text-lg font-black text-white flex items-center gap-3 tracking-wide">
                                <span className="text-indigo-500">◈</span>
                                {trimmed.replace(/^##+ /, '')}
                            </h2>
                        </div>
                    );
                }

                // Header 3 (Sub-sections)
                if (trimmed.startsWith('### ')) {
                    return (
                        <div key={i} className="mt-4 mb-2 flex items-center gap-3">
                            <div className="w-1 h-5 bg-indigo-500 rounded-full" />
                            <h3 className="text-base font-bold text-slate-100 uppercase tracking-wider">
                                {trimmed.replace(/^###+ /, '')}
                            </h3>
                        </div>
                    );
                }

                // Divider
                if (trimmed === '---') {
                    return <div key={i} className="my-6 h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />;
                }

                // Bullet Points
                if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
                    const content = trimmed.substring(2);
                    const parts = content.split(/(\*\*.*?\*\*)/g);
                    return (
                        <div key={i} className="flex gap-3 mb-1 pl-2 group">
                            <div className="mt-2 w-1.5 h-1.5 rounded-full bg-indigo-500/40 group-hover:bg-indigo-400 transition-colors shrink-0" />
                            <div className="text-slate-300 text-sm leading-relaxed">
                                {parts.map((part, j) => {
                                    if (part.startsWith('**') && part.endsWith('**')) {
                                        return <strong key={j} className="text-indigo-300 font-bold">{part.slice(2, -2)}</strong>;
                                    }
                                    return part;
                                })}
                            </div>
                        </div>
                    );
                }

                // Standard Paragraphs
                const parts = trimmed.split(/(\*\*.*?\*\*)/g);
                return (
                    <p key={i} className="leading-relaxed text-slate-400 text-sm font-light tracking-wide min-h-[1rem]">
                        {parts.map((part, j) => {
                            if (part.startsWith('**') && part.endsWith('**')) {
                                return (
                                    <strong key={j} className="text-white font-semibold px-1 py-0.5 bg-indigo-500/10 rounded border border-indigo-500/10 mx-0.5">
                                        {part.slice(2, -2)}
                                    </strong>
                                );
                            }
                            return part;
                        })}
                    </p>
                );
            })}
        </div>
    );
};

const RLDashboard = () => {
    // Persistent state to avoid flashes on re-navigation
    const [data, setData] = useState(() => {
        const cached = localStorage.getItem('ai_insight_data');
        return cached ? JSON.parse(cached) : null;
    });
    const [loading, setLoading] = useState(!data);
    const [error, setError] = useState(null);
    const [autoRefresh, setAutoRefresh] = useState(false);
    const [question, setQuestion] = useState('');
    const [chatHistory, setChatHistory] = useState(() => {
        const cached = localStorage.getItem('ai_chat_history');
        return cached ? JSON.parse(cached) : [];
    });
    const [asking, setAsking] = useState(false);

    const getHeaders = () => ({
        'Authorization': `Bearer ${localStorage.getItem('token')}`
    });

    const fetchData = async (background = false) => {
        if (!background) setLoading(true);
        try {
            const token = localStorage.getItem('token');
            const url = token ? `${API_BASE}/allocation` : `${API_BASE}/allocation/public`;
            const response = await axios.get(url, {
                headers: token ? getHeaders() : {}
            });
            setData(response.data);
            localStorage.setItem('ai_insight_data', JSON.stringify(response.data));
            setError(null);
        } catch (err) {
            if (!data) {
                setError('Failed to fetch AI insights. Make sure the backend is running.');
            }
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        localStorage.setItem('ai_chat_history', JSON.stringify(chatHistory));
    }, [chatHistory]);

    useEffect(() => {
        fetchData();
    }, []);

    useEffect(() => {
        let interval;
        if (autoRefresh) {
            interval = setInterval(() => fetchData(true), 300000); // 5 minutes
        }
        return () => clearInterval(interval);
    }, [autoRefresh]);

    const handleAsk = async (e) => {
        e.preventDefault();
        if (!question.trim()) return;

        const userMsg = { role: 'user', content: question };
        setChatHistory([...chatHistory, userMsg]);
        setAsking(true);
        const currentQuestion = question;
        setQuestion('');

        try {
            const response = await axios.post(`${API_BASE}/ask`, {
                question: currentQuestion,
                portfolio_data: data,
                history: chatHistory // Send chat history for context
            }, {
                headers: getHeaders()
            });

            const aiMsg = { role: 'ai', content: response.data.answer };
            setChatHistory(prev => [...prev, aiMsg]);

            // If the AI executed a trade, refresh the dashboard data
            if (response.data.refresh) {
                fetchData();
            }
        } catch (err) {
            const errorMsg = { role: 'ai', content: 'Sorry, I couldn\'t reach the AI at the moment.' };
            setChatHistory(prev => [...prev, errorMsg]);
        } finally {
            setAsking(false);
        }
    };

    if (loading && !data) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[600px] text-white">
                <Loader2 className="w-12 h-12 animate-spin text-blue-500 mb-4" />
                <p className="text-xl font-semibold">Initializing Anti Gravity AI...</p>
                <p className="text-slate-400">Loading RL Model & Market Context</p>
            </div>
        );
    }

    return (
        <div className="p-6 bg-slate-900 min-h-screen text-white rounded-3xl border border-white/5 shadow-2xl">
            {/* Header */}
            <div className="flex justify-between items-center mb-10">
                <div>
                    <h1 className="text-4xl font-black bg-gradient-to-r from-blue-400 via-indigo-400 to-purple-400 bg-clip-text text-transparent flex items-center gap-3">
                        <Zap className="fill-blue-400 text-blue-400" />
                        AI STRATEGY ENGINE
                    </h1>
                    <p className="text-slate-400 mt-1">PPO Reinforcement Learning + Claude Hybrid Intelligence</p>
                </div>

                <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2 px-3 py-1.5 bg-slate-800 rounded-full border border-white/5">
                        <span className="text-xs text-slate-400">Auto-refresh</span>
                        <button
                            onClick={() => setAutoRefresh(!autoRefresh)}
                            className={`w-10 h-5 rounded-full relative transition-colors ${autoRefresh ? 'bg-blue-600' : 'bg-slate-700'}`}
                        >
                            <div className={`absolute top-1 w-3 h-3 rounded-full bg-white transition-all ${autoRefresh ? 'left-6' : 'left-1'}`} />
                        </button>
                    </div>
                    <button
                        onClick={fetchData}
                        disabled={loading}
                        className="p-2 hover:bg-white/10 rounded-full transition-colors active:scale-95 disabled:opacity-50"
                    >
                        <RefreshCw className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`} />
                    </button>
                </div>
            </div>

            {error ? (
                <div className="bg-red-500/10 border border-red-500/20 p-4 rounded-2xl flex items-center gap-3 text-red-400 mb-8">
                    <AlertTriangle /> {error}
                </div>
            ) : null}

            <div className="grid grid-cols-1 lg:grid-cols-10 gap-10">
                {/* Left Column: Recommendations */}
                <div className="lg:col-span-6 space-y-12">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {data?.allocation?.recommendations?.map((item) => (
                            <div
                                key={item.ticker}
                                className="group relative bg-slate-800/40 hover:bg-slate-800/60 p-6 rounded-[2.5rem] border border-white/5 hover:border-indigo-500/20 transition-all duration-500 backdrop-blur-sm overflow-hidden"
                            >
                                {/* Status Glow */}
                                <div className={`absolute -right-4 -top-10 w-24 h-24 rounded-full blur-[40px] opacity-20 ${item.action === 'BUY' ? 'bg-emerald-500' :
                                    item.action === 'SELL' ? 'bg-rose-500' : 'bg-amber-500'
                                    }`} />

                                <div className="flex justify-between items-start mb-4">
                                    <div>
                                        <h3 className="text-2xl font-bold">{item.ticker}</h3>
                                        <p className="text-sm text-slate-400">${item.price}</p>
                                    </div>
                                    <div className={`px-4 py-1.5 rounded-2xl font-black text-xs tracking-widest ${item.action === 'BUY' ? 'bg-emerald-500/10 text-emerald-400' :
                                        item.action === 'SELL' ? 'bg-rose-500/10 text-rose-400' : 'bg-slate-700 text-slate-400'
                                        }`}>
                                        {item.action}
                                    </div>
                                </div>

                                <div className="grid grid-cols-3 gap-2 mb-4">
                                    <Stat label="RSI" value={item.rsi} />
                                    <Stat label="CONF" value={`${item.confidence}%`} />
                                    <Stat label="ALLOC" value={`${item.percentage}%`} />
                                </div>

                                <div className="flex items-center gap-2 mt-4 text-[10px] font-bold tracking-tighter uppercase text-slate-500">
                                    <ShieldCheck className="w-3 h-3 text-blue-500/50" />
                                    {item.strength} SIGNAL STRENGTH
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* LLM Insight Section */}
                    <div className="bg-indigo-600/5 border border-indigo-500/10 rounded-3xl p-8 backdrop-blur-xl">
                        <h2 className="text-lg font-bold flex items-center gap-2 mb-4 text-indigo-400">
                            <MessageSquare className="w-5 h-5" />
                            CLAUDE ANALYSIS
                        </h2>
                        <div className="prose prose-invert max-w-none text-slate-300 leading-relaxed text-sm">
                            {data?.explanation || "Analyzing market signals..."}
                        </div>

                        <div className="mt-8 pt-8 border-t border-indigo-500/10">
                            <h3 className="text-xs font-black text-slate-500 uppercase tracking-widest mb-4">Risk Profile</h3>
                            <div className="text-sm italic text-slate-400 border-l-2 border-indigo-500/30 pl-4 py-1">
                                {data?.risk_assessment || "Evaluating portfolio exposure..."}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Right Column: Q&A Chat */}
                <div className="lg:col-span-4 h-full">
                    <div className="bg-slate-800/20 border border-white/5 rounded-[2rem] p-8 flex flex-col h-[750px] sticky top-6 backdrop-blur-md">
                        <div className="flex justify-between items-center mb-8">
                            <h2 className="text-sm font-black text-slate-400 tracking-widest uppercase">Agent Interaction</h2>
                            <button
                                onClick={() => setChatHistory([])}
                                className="text-[10px] text-slate-500 hover:text-rose-400 transition-colors uppercase font-bold"
                            >
                                Clear Chat
                            </button>
                        </div>

                        <div className="flex-1 overflow-y-auto space-y-4 mb-4 pr-2 scrollbar-thin scrollbar-thumb-slate-700">
                            {chatHistory.length === 0 ? (
                                <div className="text-center py-10 px-6">
                                    <div className="w-12 h-12 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-4">
                                        <MessageSquare className="text-slate-600 w-6 h-6" />
                                    </div>
                                    <p className="text-sm text-slate-500">Ask the AI about these recommendations or the current market state.</p>
                                </div>
                            ) : null}
                            {chatHistory.map((msg, i) => (
                                <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} animate-fade-in`}>
                                    <div className={`chat-bubble ${msg.role === 'user' ? 'bubble-user' : 'bubble-ai'}`}>
                                        <div className="prose prose-invert">
                                            <FormatMessage text={msg.content} />
                                        </div>
                                    </div>
                                </div>
                            ))}
                            {asking && (
                                <div className="flex justify-start">
                                    <div className="bg-slate-800 p-4 rounded-2xl rounded-bl-none animate-pulse">
                                        <Loader2 className="w-4 h-4 animate-spin text-slate-500" />
                                    </div>
                                </div>
                            )}
                        </div>

                        <form onSubmit={handleAsk} className="relative mt-auto">
                            <input
                                value={question}
                                onChange={(e) => setQuestion(e.target.value)}
                                placeholder="Type a message..."
                                className="w-full bg-slate-900 border border-white/10 rounded-2xl py-4 pl-6 pr-14 focus:outline-none focus:border-blue-500 transition-colors text-sm"
                            />
                            <button
                                type="submit"
                                className="absolute right-3 top-2.5 p-2 bg-blue-600 hover:bg-blue-500 rounded-xl transition-colors"
                                disabled={asking}
                            >
                                <Send className="w-5 h-5" />
                            </button>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    );
};

const Stat = ({ label, value }) => (
    <div className="p-2 bg-slate-900/50 rounded-xl border border-white/5 text-center">
        <p className="text-[10px] text-slate-500 font-black uppercase mb-0.5">{label}</p>
        <p className="text-sm font-bold">{value}</p>
    </div>
);

export default RLDashboard;
