import Card, { CardContent } from '../ui/Card';
import Sparkline from '../ui/Sparkline';
import { TrendingUp, TrendingDown, DollarSign } from 'lucide-react';
import { useMarket } from '../../context/MarketContextDefinition';
import clsx from 'clsx';

const PortfolioSnapshot = () => {
    const { balance, portfolio, stocks } = useMarket();

    // Calculate total portfolio value
    const portfolioValue = portfolio.reduce((total, position) => {
        const stock = stocks.find(s => s.symbol === position.symbol);
        return total + (stock ? stock.price * position.quantity : 0);
    }, 0);

    const totalBalance = balance + portfolioValue;

    // Mock daily change for demonstration (since we don't have historical portfolio data)
    const dailyChange = portfolioValue * 0.015; // +1.5% mock
    const dailyChangePercent = 1.5;
    const isPositive = dailyChange >= 0;

    // Mock history data for sparkline
    const historyData = [totalBalance * 0.95, totalBalance * 0.96, totalBalance * 0.94, totalBalance * 0.98, totalBalance];

    return (
        <Card className="bg-gradient-to-br from-primary/10 to-card border-primary/20">
            <CardContent className="p-6">
                <div className="flex justify-between items-start">
                    <div>
                        <p className="text-sm text-muted-foreground font-medium mb-1">Total Balance</p>
                        <h2 className="text-4xl font-bold flex items-center gap-1">
                            <DollarSign className="w-6 h-6 text-muted-foreground" />
                            {totalBalance.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </h2>
                        <div className={clsx("flex items-center gap-2 mt-2 text-sm font-medium", isPositive ? "text-success" : "text-destructive")}>
                            <span className="flex items-center bg-background/50 px-2 py-1 rounded-full border border-border/50">
                                {isPositive ? <TrendingUp className="w-4 h-4 mr-1" /> : <TrendingDown className="w-4 h-4 mr-1" />}
                                {isPositive ? "+" : ""}{dailyChange.toLocaleString(undefined, { style: 'currency', currency: 'USD' })} ({dailyChangePercent}%)
                            </span>
                            <span className="text-muted-foreground">Today</span>
                        </div>
                    </div>
                    <div className="w-32 h-16">
                        <Sparkline data={historyData} color={isPositive ? "#10B981" : "#EF4444"} />
                    </div>
                </div>
            </CardContent>
        </Card>
    );
};

export default PortfolioSnapshot;
