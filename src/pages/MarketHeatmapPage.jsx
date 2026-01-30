import { useState, useMemo } from 'react';
import { useMarket } from '../context/MarketContextDefinition';
import MarketHeatmap from '../components/market/MarketHeatmapPhase2';
import { Search, Filter, ArrowLeft, TrendingUp, TrendingDown } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import Button from '../components/ui/Button';
import clsx from 'clsx';

const MarketHeatmapPage = () => {
    const { stocks } = useMarket();
    const navigate = useNavigate();
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedSector, setSelectedSector] = useState('All');

    // Get unique sectors
    const sectors = useMemo(() => {
        const sectorSet = new Set(stocks.map(s => s.sector || 'Other'));
        return ['All', ...Array.from(sectorSet).sort()];
    }, [stocks]);

    // Calculate stats (using all stocks, not filtered)
    const stats = useMemo(() => {
        const gainers = stocks.filter(s => s.changePercent > 0).length;
        const losers = stocks.filter(s => s.changePercent < 0).length;
        const avgChange = stocks.length > 0
            ? stocks.reduce((sum, s) => sum + s.changePercent, 0) / stocks.length
            : 0;

        return { gainers, losers, avgChange };
    }, [stocks]);

    return (
        <div className="min-h-screen bg-background flex flex-col">
            {/* Header */}
            <div className="sticky top-0 z-10 bg-background/95 backdrop-blur-sm border-b border-border">
                <div className="container mx-auto px-4 py-4">
                    <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-4">
                            <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => navigate('/market')}
                                className="gap-2"
                            >
                                <ArrowLeft size={16} />
                                Back
                            </Button>
                            <div>
                                <h1 className="text-2xl font-bold">Market Heatmap</h1>
                                <p className="text-sm text-muted-foreground">
                                    {stocks.length} stocks across {sectors.length - 1} sectors
                                </p>
                            </div>
                        </div>

                        {/* Stats */}
                        <div className="hidden md:flex items-center gap-6">
                            <div className="text-center">
                                <div className="text-xs text-muted-foreground">Gainers</div>
                                <div className="text-lg font-bold text-success flex items-center gap-1">
                                    <TrendingUp size={16} />
                                    {stats.gainers}
                                </div>
                            </div>
                            <div className="text-center">
                                <div className="text-xs text-muted-foreground">Losers</div>
                                <div className="text-lg font-bold text-destructive flex items-center gap-1">
                                    <TrendingDown size={16} />
                                    {stats.losers}
                                </div>
                            </div>
                            <div className="text-center">
                                <div className="text-xs text-muted-foreground">Avg Change</div>
                                <div className={clsx(
                                    "text-lg font-bold",
                                    stats.avgChange >= 0 ? "text-success" : "text-destructive"
                                )}>
                                    {stats.avgChange >= 0 ? '+' : ''}{stats.avgChange.toFixed(2)}%
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Sector Filter Buttons */}
                    <div className="flex flex-wrap gap-2">
                        {sectors.map((sector) => (
                            <button
                                key={sector}
                                onClick={() => setSelectedSector(sector)}
                                className={clsx(
                                    "px-3 py-1.5 text-xs font-medium rounded-lg transition-all",
                                    selectedSector === sector
                                        ? "bg-primary text-primary-foreground shadow-md"
                                        : "bg-secondary text-secondary-foreground hover:bg-secondary/80"
                                )}
                            >
                                {sector}
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            {/* Heatmap Content */}
            <div className="flex-1 container mx-auto px-4 py-6">
                <div className="h-[calc(100vh-250px)]">
                    <MarketHeatmap fullScreen={true} selectedSector={selectedSector} />
                </div>
            </div>
        </div>
    );
};

export default MarketHeatmapPage;
