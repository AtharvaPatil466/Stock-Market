import { TrendingUp, TrendingDown, Heart } from 'lucide-react';
import Card from '../ui/Card';
import Badge from '../ui/Badge';
import Button from '../ui/Button';
import { useMarket } from '../../context/MarketContextDefinition';
import clsx from 'clsx';

import { useNavigate } from 'react-router-dom';

const StockCard = ({ stock }) => {
    const { watchlist, toggleWatchlist } = useMarket();
    const navigate = useNavigate();
    const isPositive = stock.change >= 0;
    const isWatched = watchlist.includes(stock.symbol);

    return (
        <Card
            className={clsx(
                "transition-all duration-300 group relative overflow-hidden border-2 border-transparent cursor-pointer hover:shadow-lg",
                isPositive ? "hover:border-success" : "hover:border-destructive"
            )}
            onClick={() => navigate(`/stock/${stock.symbol}`)}
        >
            <div className="absolute top-0 right-0 p-4 opacity-0 group-hover:opacity-100 transition-opacity z-10">
                <Button
                    variant="ghost"
                    size="icon"
                    className={clsx("h-8 w-8", isWatched ? "text-red-500 hover:text-red-600" : "text-muted-foreground")}
                    onClick={(e) => {
                        e.stopPropagation();
                        e.preventDefault();
                        toggleWatchlist(stock.symbol);
                    }}
                >
                    <Heart className={clsx("w-5 h-5", isWatched && "fill-current")} />
                </Button>
            </div>

            <div className="p-6">
                <div className="flex justify-between items-start mb-4">
                    <div>
                        <h3 className="font-bold text-lg">{stock.symbol}</h3>
                        <p className="text-sm text-muted-foreground">{stock.name}</p>
                    </div>
                    <div className={clsx(
                        "p-2 rounded-full bg-opacity-10",
                        isPositive ? "bg-success text-success" : "bg-destructive text-destructive"
                    )}>
                        {isPositive ? <TrendingUp className="w-5 h-5" /> : <TrendingDown className="w-5 h-5" />}
                    </div>
                </div>

                <div className="space-y-1">
                    <div className="text-2xl font-bold">${stock.price.toFixed(2)}</div>
                    <div className="flex items-center gap-2">
                        <Badge variant={isPositive ? "success" : "destructive"}>
                            {isPositive ? "+" : ""}{stock.change.toFixed(2)} ({stock.changePercent}%)
                        </Badge>
                        <span className="text-xs text-muted-foreground">Today</span>
                    </div>
                </div>
            </div>

            {/* Mini Chart Placeholder (Gradient) */}
            <div className={clsx(
                "h-1 w-full absolute bottom-0 left-0 opacity-50",
                isPositive ? "bg-gradient-to-r from-transparent to-success" : "bg-gradient-to-r from-transparent to-destructive"
            )} />
        </Card>
    );
};

export default StockCard;
