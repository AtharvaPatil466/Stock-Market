import { useMarket } from '../context/MarketContextDefinition';
import Card, { CardHeader, CardTitle, CardContent } from '../components/ui/Card';
import MarketHeatmap from '../components/market/MarketHeatmapPhase2';
import MarketIndices from '../components/market/MarketIndices';
import SectorPerformance from '../components/market/SectorPerformance';
import Watchlist from '../components/market/Watchlist';
import StockCard from '../components/market/StockCard';
import NewsFeed from '../components/market/NewsFeed';
import { TrendingUp, Activity, Eye } from 'lucide-react';

import ErrorBoundary from '../components/ui/ErrorBoundary';

const Market = () => {
    const { stocks } = useMarket();

    // Sort stocks by absolute change percent to find top movers
    const topMovers = [...stocks]
        .sort((a, b) => Math.abs(b.changePercent) - Math.abs(a.changePercent))
        .slice(0, 3);

    return (
        <div className="space-y-6 pb-20 md:pb-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold">Market Overview</h1>
                    <p className="text-xs text-muted-foreground mt-1">
                        Tracking {stocks?.length || 0} active assets
                    </p>
                </div>
                <span className="text-sm text-muted-foreground">Global Market Status: <span className="text-success font-medium">Open</span></span>
            </div>

            {/* Indices Ticker */}
            <div className="mb-8">
                <MarketIndices />
            </div>

            <div className="flex flex-col gap-8">
                {/* Heatmap */}
                <div className="min-h-[200px] border border-border/50 rounded-xl p-4">
                    <h3 className="text-xl font-semibold mb-4">Market Heatmap</h3>
                    {stocks?.length > 0 ? (
                        <MarketHeatmap limit={100} />
                    ) : (
                        <div className="text-center py-10 text-muted-foreground">No stocks data</div>
                    )}
                </div>

                {/* Sectors */}
                <div className="min-h-[300px]">
                    <SectorPerformance />
                </div>

                {/* Top Movers */}
                <div>
                    <h3 className="text-xl font-semibold mb-4">Top Movers</h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        {topMovers.map(stock => (
                            <StockCard key={stock.symbol} stock={stock} />
                        ))}
                    </div>
                </div>

                {/* News */}
                <NewsFeed />
            </div>
        </div>
    );
};

export default Market;
