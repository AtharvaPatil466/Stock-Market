import Card, { CardContent } from '../ui/Card';
import Sparkline from '../ui/Sparkline';
import { TrendingUp, TrendingDown } from 'lucide-react';
import clsx from 'clsx';

const INDICES = [
    { symbol: 'SPX', name: 'S&P 500', price: 5234.18, change: 1.25, changePercent: 0.53, data: [5200, 5210, 5205, 5220, 5234] },
    { symbol: 'NDX', name: 'NASDAQ 100', price: 18342.50, change: -5.20, changePercent: -1.50, data: [18400, 18380, 18350, 18300, 18342] },
    { symbol: 'DJI', name: 'Dow Jones', price: 39120.80, change: 145.18, changePercent: 0.37, data: [39000, 39050, 39100, 39080, 39120] },
    { symbol: 'RUT', name: 'Russell 2000', price: 2050.10, change: 12.50, changePercent: 0.61, data: [2030, 2035, 2040, 2045, 2050] },
];

const MarketIndices = () => {
    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {INDICES.map((index) => {
                const isPositive = index.change >= 0;
                return (
                    <Card key={index.symbol} className="hover:shadow-md transition-shadow">
                        <CardContent className="p-4">
                            <div className="flex justify-between items-start mb-2">
                                <div>
                                    <h3 className="font-bold text-lg">{index.name}</h3>
                                    <span className="text-xs text-muted-foreground">{index.symbol}</span>
                                </div>
                                <div className={clsx("flex items-center gap-1 text-sm font-medium", isPositive ? "text-success" : "text-destructive")}>
                                    {isPositive ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
                                    {isPositive ? "+" : ""}{index.changePercent}%
                                </div>
                            </div>
                            <div className="flex justify-between items-end">
                                <div className="text-2xl font-bold">
                                    {index.price.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                </div>
                                <div className="w-24 h-10">
                                    <Sparkline data={index.data} color={isPositive ? "#10B981" : "#EF4444"} />
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                );
            })}
        </div>
    );
};

export default MarketIndices;
