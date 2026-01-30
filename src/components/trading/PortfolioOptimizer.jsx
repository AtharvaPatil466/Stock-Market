import { useState } from 'react';

import Card, { CardHeader, CardTitle, CardContent } from '../ui/Card';
import Button from '../ui/Button';
import Badge from '../ui/Badge';
import { Brain, RefreshCw, CheckCircle, AlertTriangle, TrendingUp, TrendingDown } from 'lucide-react';
import Term from '../ui/Term';

const PortfolioOptimizer = () => {
    // const { } = useMarket(); // Removed unused context
    const [riskProfile, setRiskProfile] = useState('balanced');
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [suggestions, setSuggestions] = useState(null);

    const analyzePortfolio = () => {
        setIsAnalyzing(true);

        // Simulate AI Analysis
        setTimeout(() => {
            const newSuggestions = [];

            // Mock logic based on risk profile
            if (riskProfile === 'conservative') {
                newSuggestions.push({
                    type: 'sell',
                    symbol: 'TSLA',
                    reason: 'High volatility exceeds conservative risk threshold.',
                    action: 'Reduce position by 20%'
                });
                newSuggestions.push({
                    type: 'buy',
                    symbol: 'MSFT',
                    reason: 'Stable growth aligns with capital preservation.',
                    action: 'Allocate 15% of cash'
                });
            } else if (riskProfile === 'aggressive') {
                newSuggestions.push({
                    type: 'buy',
                    symbol: 'NVDA',
                    reason: 'Strong momentum in AI sector.',
                    action: 'Increase exposure by 10%'
                });
            } else {
                newSuggestions.push({
                    type: 'hold',
                    symbol: 'AAPL',
                    reason: 'Balanced core holding.',
                    action: 'Maintain current weight'
                });
            }

            setSuggestions(newSuggestions);
            setIsAnalyzing(false);
        }, 1500);
    };

    return (
        <Card className="border-primary/20 bg-gradient-to-br from-card to-primary/5">
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <Brain className="w-6 h-6 text-primary" />
                    <Term definition="AI-driven tool that analyzes your holdings and suggests changes to optimize returns based on your risk tolerance.">
                        AI Portfolio Optimizer
                    </Term>
                </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
                <div className="flex flex-col md:flex-row gap-4 items-end">
                    <div className="flex-1 space-y-2 w-full">
                        <label className="text-sm text-muted-foreground">Risk Profile</label>
                        <div className="flex gap-2">
                            {['conservative', 'balanced', 'aggressive'].map((profile) => (
                                <button
                                    key={profile}
                                    onClick={() => setSuggestions(null) || setRiskProfile(profile)}
                                    className={`flex-1 py-2 px-4 rounded-lg border transition-all capitalize ${riskProfile === profile
                                        ? 'bg-primary text-primary-foreground border-primary'
                                        : 'bg-background border-border hover:bg-accent'
                                        }`}
                                >
                                    {profile}
                                </button>
                            ))}
                        </div>
                    </div>
                    <Button
                        onClick={analyzePortfolio}
                        disabled={isAnalyzing}
                        className="w-full md:w-auto min-w-[140px]"
                    >
                        {isAnalyzing ? (
                            <>
                                <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                                Analyzing...
                            </>
                        ) : (
                            <>
                                <Brain className="w-4 h-4 mr-2" />
                                Optimize
                            </>
                        )}
                    </Button>
                </div>

                {suggestions && (
                    <div className="animate-fade-in space-y-3">
                        <h4 className="font-semibold flex items-center gap-2">
                            <CheckCircle className="w-4 h-4 text-success" />
                            Optimization Suggestions
                        </h4>
                        <div className="grid gap-3">
                            {suggestions.map((suggestion, idx) => (
                                <div key={idx} className="p-4 rounded-lg bg-background/50 border border-border flex items-start gap-3">
                                    {suggestion.type === 'buy' && <div className="p-2 rounded-full bg-success/10 text-success"><TrendingUp className="w-4 h-4" /></div>}
                                    {suggestion.type === 'sell' && <div className="p-2 rounded-full bg-destructive/10 text-destructive"><TrendingDown className="w-4 h-4" /></div>}
                                    {suggestion.type === 'hold' && <div className="p-2 rounded-full bg-primary/10 text-primary"><AlertTriangle className="w-4 h-4" /></div>}

                                    <div>
                                        <div className="flex items-center gap-2 mb-1">
                                            <span className="font-bold">{suggestion.symbol}</span>
                                            <Badge variant={suggestion.type === 'buy' ? 'success' : suggestion.type === 'sell' ? 'destructive' : 'secondary'}>
                                                {suggestion.type.toUpperCase()}
                                            </Badge>
                                        </div>
                                        <p className="text-sm text-muted-foreground mb-1">{suggestion.reason}</p>
                                        <p className="text-xs font-medium text-primary">{suggestion.action}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </CardContent>
        </Card>
    );
};

export default PortfolioOptimizer;


