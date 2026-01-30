import { useState, useRef, useEffect } from 'react';
import { MessageSquare, X, Send, Bot, User } from 'lucide-react';
import Button from '../ui/Button';
import Input from '../ui/Input';
import Card from '../ui/Card';
import { useMarket } from '../../context/MarketContextDefinition';
import clsx from 'clsx';

// Safe, simple formatter for bold text and line breaks
const FormatMessage = ({ text }) => {
    if (!text) return null;

    // Conservative normalization
    const normalizedText = text
        .replace(/(^|\n)(##+ )/g, '$1\n$2')
        .replace(/(^|\n)(---)/g, '$1\n$2\n')
        .replace(/(^|\n)(- |\* )/g, '$1$2');

    return (
        <div className="space-y-2">
            {normalizedText.split('\n').filter(l => l.trim() !== '').map((line, i) => {
                const trimmed = line.trim();

                // Headers
                if (trimmed.startsWith('### ')) {
                    return <h3 key={i} className="text-sm font-bold text-white mt-2 mb-1 uppercase tracking-tight">{trimmed.replace(/^###+ /, '')}</h3>;
                }
                if (trimmed.startsWith('## ')) {
                    return <h2 key={i} className="text-base font-black text-white mt-4 mb-2 border-b border-white/5 pb-1">{trimmed.replace(/^##+ /, '')}</h2>;
                }

                // Bullet Points
                if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
                    const content = trimmed.substring(2);
                    const parts = content.split(/(\*\*.*?\*\*)/g);
                    return (
                        <div key={i} className="flex gap-2 mb-1 pl-1">
                            <div className="mt-2 w-1 h-1 rounded-full bg-indigo-400 shrink-0" />
                            <div className="text-slate-200 text-xs leading-relaxed">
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
                    <div key={i} className="mb-1 leading-relaxed text-xs min-h-[1rem] text-slate-300">
                        {parts.map((part, j) => {
                            if (part.startsWith('**') && part.endsWith('**')) {
                                return <strong key={j} className="text-white font-bold bg-white/5 px-1 rounded border border-white/5">{part.slice(2, -2)}</strong>;
                            }
                            return part;
                        })}
                    </div>
                );
            })}
        </div>
    );
};
const AIChatWidget = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState([
        { id: 1, sender: 'ai', text: "Hello! I'm your AI financial advisor. Ask me about market trends, specific stocks, or portfolio advice." }
    ]);
    const [input, setInput] = useState('');
    const [isTyping, setIsTyping] = useState(false);
    const messagesEndRef = useRef(null);
    const { stocks, marketStatus, marketTrend } = useMarket();

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages, isOpen]);

    const generateResponse = (query) => {
        const lowerQuery = query.toLowerCase();

        // Check for stock symbols
        const mentionedStock = stocks.find(s => lowerQuery.includes(s.symbol.toLowerCase()) || lowerQuery.includes(s.name.toLowerCase()));

        if (mentionedStock) {
            const sentiment = mentionedStock.change >= 0 ? "bullish" : "bearish";
            return `${mentionedStock.symbol} is currently trading at $${mentionedStock.price}. It's ${sentiment} today with a change of ${mentionedStock.changePercent}%. Volume is ${mentionedStock.volume}.`;
        }

        if (lowerQuery.includes('market') || lowerQuery.includes('trend')) {
            return `The market is currently ${marketStatus} with a ${marketTrend} trend. Major indices are showing mixed signals.`;
        }

        if (lowerQuery.includes('buy') || lowerQuery.includes('invest')) {
            return "I can't give specific financial advice, but generally, it's good to diversify. Consider looking at sector leaders like NVDA for tech or stable dividend payers.";
        }

        if (lowerQuery.includes('risk')) {
            return "Risk management is key. Never invest more than you can afford to lose, and consider using stop-loss orders to protect your capital.";
        }

        return "I'm analyzing that... Could you be more specific? I can tell you about specific stocks or general market conditions.";
    };

    const handleSend = async (e) => {
        e.preventDefault();
        if (!input.trim()) return;

        const userMsg = { id: Date.now(), sender: 'user', text: input };
        setMessages(prev => [...prev, userMsg]);
        setInput('');
        setIsTyping(true);

        try {
            // Use real AI backend with auth and portfolio context
            const response = await fetch('http://localhost:3000/api/rl/ask', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${localStorage.getItem('token')}`
                },
                body: JSON.stringify({
                    question: input,
                    portfolio_data: { stocks }, // Send current stocks as context
                    history: messages // Send chat history for context
                })
            });

            if (!response.ok) throw new Error('AI Error');
            const data = await response.json();

            const aiMsg = { id: Date.now() + 1, sender: 'ai', text: data.answer };
            setMessages(prev => [...prev, aiMsg]);

            // If the AI executed a trade, refresh the page to update everything
            if (data.refresh) {
                setTimeout(() => window.location.reload(), 2000);
            }
        } catch (error) {
            const aiMsg = { id: Date.now() + 1, sender: 'ai', text: "I'm having trouble connecting to my brain. Please try again soon!" };
            setMessages(prev => [...prev, aiMsg]);
        } finally {
            setIsTyping(false);
        }
    };

    return (
        <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end">
            {/* Chat Window */}
            <div className={clsx(
                "mb-4 w-80 md:w-96 bg-card border border-border rounded-xl shadow-2xl transition-all duration-300 origin-bottom-right overflow-hidden flex flex-col",
                isOpen ? "scale-100 opacity-100 h-[500px]" : "scale-0 opacity-0 h-0"
            )}>
                {/* Header */}
                <div className="p-4 border-b border-border bg-primary/10 flex justify-between items-center">
                    <div className="flex items-center gap-2">
                        <div className="p-1.5 bg-primary rounded-lg">
                            <Bot className="w-4 h-4 text-primary-foreground" />
                        </div>
                        <div>
                            <h3 className="font-semibold text-sm">AI Advisor</h3>
                            <p className="text-xs text-muted-foreground">Online</p>
                        </div>
                    </div>
                    <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setIsOpen(false)}>
                        <X className="w-4 h-4" />
                    </Button>
                </div>

                {/* Messages */}
                <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-background/50">
                    {messages.map((msg) => (
                        <div
                            key={msg.id}
                            className={clsx(
                                "flex gap-3 max-w-[85%]",
                                msg.sender === 'user' ? "ml-auto flex-row-reverse" : ""
                            )}
                        >
                            <div className={clsx(
                                "w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0",
                                msg.sender === 'user' ? "bg-secondary" : "bg-primary/20"
                            )}>
                                {msg.sender === 'user' ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4 text-primary" />}
                            </div>
                            <div className={clsx(
                                "chat-bubble",
                                msg.sender === 'user' ? "bubble-user" : "bubble-ai"
                            )}>
                                <div className="prose prose-invert">
                                    <FormatMessage text={msg.text} />
                                </div>
                            </div>
                        </div>
                    ))}
                    {isTyping && (
                        <div className="flex gap-3 max-w-[85%]">
                            <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0">
                                <Bot className="w-4 h-4 text-primary" />
                            </div>
                            <div className="bg-secondary p-3 rounded-2xl rounded-tl-none flex items-center gap-1">
                                <span className="w-1.5 h-1.5 bg-muted-foreground/50 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                                <span className="w-1.5 h-1.5 bg-muted-foreground/50 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                                <span className="w-1.5 h-1.5 bg-muted-foreground/50 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                            </div>
                        </div>
                    )}
                    <div ref={messagesEndRef} />
                </div>

                {/* Input */}
                <form onSubmit={handleSend} className="p-3 border-t border-border bg-card flex gap-2">
                    <Input
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        placeholder="Ask about stocks..."
                        className="flex-1"
                    />
                    <Button type="submit" size="icon" disabled={!input.trim() || isTyping}>
                        <Send className="w-4 h-4" />
                    </Button>
                </form>
            </div>

            {/* Toggle Button */}
            <Button
                onClick={() => setIsOpen(!isOpen)}
                className={clsx(
                    "h-14 w-14 rounded-full shadow-xl transition-transform hover:scale-105",
                    isOpen ? "rotate-90 opacity-0 pointer-events-none absolute" : "rotate-0"
                )}
            >
                <MessageSquare className="w-6 h-6" />
            </Button>
        </div>
    );
};

export default AIChatWidget;
