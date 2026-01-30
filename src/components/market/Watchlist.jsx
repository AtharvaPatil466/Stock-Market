import { useMarket } from '../../context/MarketContextDefinition';
import Card, { CardHeader, CardTitle, CardContent } from '../ui/Card';
import { TrendingUp, TrendingDown } from 'lucide-react';
import clsx from 'clsx';

import { useNavigate } from 'react-router-dom';

const Watchlist = () => {
    const { stocks, watchlist } = useMarket();
    const navigate = useNavigate();
    const watchedStocks = stocks.filter(s => watchlist.includes(s.symbol));

    return (
        <Card>
            <CardHeader>
                <CardTitle>Watchlist</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
                {watchedStocks.map(stock => {
                    const isPositive = stock.change >= 0;
                    return (
                        <div
                            key={stock.symbol}
                            onClick={() => navigate(`/stock/${stock.symbol}`)}
                            className="flex items-center justify-between p-2 hover:bg-accent/50 rounded-lg transition-colors cursor-pointer"
                        >
                            <div>
                                <div className="font-bold">{stock.symbol}</div>
                                <div className="text-xs text-muted-foreground">{stock.name}</div>
                            </div>
                            <div className="text-right">
                                <div className="font-medium">${stock.price.toFixed(2)}</div>
                                <div className={clsx("text-xs flex items-center justify-end gap-1", isPositive ? "text-success" : "text-destructive")}>
                                    {isPositive ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                                    {isPositive ? "+" : ""}{stock.changePercent}%
                                </div>
                            </div>
                        </div>
                    );
                })}
                {watchedStocks.length === 0 && (
                    <div className="text-center text-muted-foreground py-4">
                        No stocks in watchlist
                    </div>
                )}
            </CardContent>
        </Card>
    );
};

export default Watchlist;
