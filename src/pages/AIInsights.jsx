import { useState, useRef, useEffect } from 'react';
import Card, { CardHeader, CardTitle, CardContent } from '../components/ui/Card';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import { Bot, Send, User, Sparkles } from 'lucide-react';
import clsx from 'clsx';

const AIInsights = () => {
    const [messages, setMessages] = useState([
        { id: 1, role: 'assistant', content: 'Hello! I am your AI Investment Assistant. Ask me about market trends, specific stocks, or portfolio advice.' }
    ]);
    const [input, setInput] = useState('');
    const [isTyping, setIsTyping] = useState(false);
    const scrollRef = useRef(null);

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [messages]);

    const handleSend = (e) => {
        e.preventDefault();
        if (!input.trim()) return;

        const userMsg = { id: Date.now(), role: 'user', content: input };
        setMessages(prev => [...prev, userMsg]);
        setInput('');
        setIsTyping(true);

        // Simulate AI response
        setTimeout(() => {
            const responses = [
                "Based on current market volatility, I recommend diversifying your portfolio into defensive sectors like Utilities or Consumer Staples.",
                "AAPL is showing strong technical indicators. The RSI is currently neutral, suggesting potential for upward movement if volume increases.",
                "The tech sector is currently outperforming the broader market. Consider looking at semiconductor stocks for growth opportunities.",
                "Your portfolio is heavily weighted towards Tech. You might want to consider rebalancing to reduce risk exposure.",
                "I've detected a potential breakout pattern in TSLA. Watch for a close above $250 for confirmation."
            ];
            const randomResponse = responses[Math.floor(Math.random() * responses.length)];

            setMessages(prev => [...prev, { id: Date.now() + 1, role: 'assistant', content: randomResponse }]);
            setIsTyping(false);
        }, 1500);
    };

    return (
        <div className="h-[calc(100vh-8rem)] flex flex-col gap-6">
            <div className="flex items-center gap-3">
                <div className="p-3 rounded-xl bg-gradient-to-br from-primary to-purple-600 shadow-lg shadow-primary/20">
                    <Bot className="w-8 h-8 text-white" />
                </div>
                <div>
                    <h1 className="text-3xl font-bold">AI Insights</h1>
                    <p className="text-muted-foreground">Powered by AntiGravity Intelligence</p>
                </div>
            </div>

            <div className="flex-1 grid grid-cols-1 lg:grid-cols-3 gap-6 min-h-0">
                {/* Chat Interface */}
                <Card className="lg:col-span-2 flex flex-col min-h-0 border-primary/20">
                    <CardContent className="flex-1 flex flex-col p-0 min-h-0">
                        <div className="flex-1 overflow-y-auto p-6 space-y-4" ref={scrollRef}>
                            {messages.map((msg) => (
                                <div
                                    key={msg.id}
                                    className={clsx(
                                        "flex gap-3 max-w-[80%]",
                                        msg.role === 'user' ? "ml-auto flex-row-reverse" : ""
                                    )}
                                >
                                    <div className={clsx(
                                        "w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0",
                                        msg.role === 'user' ? "bg-secondary" : "bg-primary"
                                    )}>
                                        {msg.role === 'user' ? <User className="w-5 h-5" /> : <Bot className="w-5 h-5 text-white" />}
                                    </div>
                                    <div className={clsx(
                                        "p-4 rounded-2xl text-sm leading-relaxed",
                                        msg.role === 'user'
                                            ? "bg-secondary text-secondary-foreground rounded-tr-none"
                                            : "bg-primary/10 text-foreground rounded-tl-none border border-primary/10"
                                    )}>
                                        {msg.content}
                                    </div>
                                </div>
                            ))}
                            {isTyping && (
                                <div className="flex gap-3">
                                    <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center">
                                        <Bot className="w-5 h-5 text-white" />
                                    </div>
                                    <div className="p-4 rounded-2xl rounded-tl-none bg-primary/10 border border-primary/10 flex items-center gap-1">
                                        <span className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></span>
                                        <span className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></span>
                                        <span className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></span>
                                    </div>
                                </div>
                            )}
                        </div>
                        <div className="p-4 border-t border-border bg-card/50 backdrop-blur-sm">
                            <form onSubmit={handleSend} className="flex gap-2">
                                <Input
                                    value={input}
                                    onChange={(e) => setInput(e.target.value)}
                                    placeholder="Ask for market analysis..."
                                    className="flex-1"
                                />
                                <Button type="submit" disabled={!input.trim() || isTyping}>
                                    <Send className="w-4 h-4" />
                                </Button>
                            </form>
                        </div>
                    </CardContent>
                </Card>

                {/* Market Sentiment / Quick Actions */}
                <div className="space-y-6 overflow-y-auto">
                    <Card className="bg-gradient-to-br from-card to-primary/5">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Sparkles className="w-5 h-5 text-primary" />
                                Market Sentiment
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            <div className="space-y-2">
                                <div className="flex justify-between text-sm">
                                    <span>Overall Market</span>
                                    <span className="text-success font-bold">Bullish</span>
                                </div>
                                <div className="h-2 bg-secondary rounded-full overflow-hidden">
                                    <div className="h-full bg-success w-[65%]" />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <div className="flex justify-between text-sm">
                                    <span>Tech Sector</span>
                                    <span className="text-success font-bold">Strong Buy</span>
                                </div>
                                <div className="h-2 bg-secondary rounded-full overflow-hidden">
                                    <div className="h-full bg-success w-[85%]" />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <div className="flex justify-between text-sm">
                                    <span>Energy</span>
                                    <span className="text-destructive font-bold">Bearish</span>
                                </div>
                                <div className="h-2 bg-secondary rounded-full overflow-hidden">
                                    <div className="h-full bg-destructive w-[40%]" />
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle>Suggested Actions</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-3">
                            <button className="w-full text-left p-3 rounded-lg hover:bg-accent transition-colors text-sm border border-border">
                                <div className="font-semibold mb-1">Review Portfolio Risk</div>
                                <div className="text-muted-foreground text-xs">Your exposure to volatile stocks is high.</div>
                            </button>
                            <button className="w-full text-left p-3 rounded-lg hover:bg-accent transition-colors text-sm border border-border">
                                <div className="font-semibold mb-1">Check NVDA Earnings</div>
                                <div className="text-muted-foreground text-xs">Earnings report expected next week.</div>
                            </button>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
};

export default AIInsights;
