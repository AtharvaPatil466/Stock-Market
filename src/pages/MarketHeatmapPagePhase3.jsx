import { useState, useMemo } from 'react';
import { useMarket } from '../context/MarketContextDefinition';
import MarketHeatmap from '../components/market/MarketHeatmapPhase2';
import { Search, Filter, ArrowLeft, TrendingUp, TrendingDown, X, Star, DollarSign, BarChart3 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import clsx from 'clsx';

const MarketHeatmapPagePhase3 = () => {
    const { stocks, watchlist } = useMarket();
    const navigate = useNavigate();

    // Search and filter state
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedSector, setSelectedSector] = useState('All');
    const [priceRange, setPriceRange] = useState({ min: 0, max: 10000 });
    const [marketCapFilter, setMarketCapFilter] = useState(['small', 'mid', 'large']);
    const [performanceFilter, setPerformanceFilter] = useState('all');
    const [showWatchlistOnly, setShowWatchlistOnly] = useState(false);
    const [showFilters, setShowFilters] = useState(false);

    // Get unique sectors
    const sectors = useMemo(() => {
        const sectorSet = new Set(stocks.map(s => s.sector || 'Other'));
        return ['All', ...Array.from(sectorSet).sort()];
    }, [stocks]);

    // Parse market cap for filtering
    const parseMarketCap = (cap) => {
        if (!cap) return 0;
        const num = parseFloat(cap);
        if (cap.includes('T')) return num * 1000;
        if (cap.includes('B')) return num;
        if (cap.includes('M')) return num / 1000;
        return 0;
    };

    // Categorize market cap
    const getMarketCapCategory = (marketCap) => {
        const capInB = parseMarketCap(marketCap);
        if (capInB < 2) return 'small';
        if (capInB < 10) return 'mid';
        return 'large';
    };

    // Apply all filters
    const filteredStocks = useMemo(() => {
        let filtered = stocks;

        // Search filter
        if (searchQuery.trim()) {
            const query = searchQuery.toLowerCase();
            filtered = filtered.filter(stock =>
                stock.symbol.toLowerCase().includes(query) ||
                stock.name.toLowerCase().includes(query)
            );
        }

        // Sector filter
        if (selectedSector !== 'All') {
            filtered = filtered.filter(stock => (stock.sector || 'Other') === selectedSector);
        }

        // Price range filter
        filtered = filtered.filter(stock =>
            stock.price >= priceRange.min && stock.price <= priceRange.max
        );

        // Market cap filter
        filtered = filtered.filter(stock => {
            const category = getMarketCapCategory(stock.marketCap);
            return marketCapFilter.includes(category);
        });

        // Performance filter
        if (performanceFilter === 'gainers') {
            filtered = filtered.filter(stock => stock.changePercent > 0);
        } else if (performanceFilter === 'losers') {
            filtered = filtered.filter(stock => stock.changePercent < 0);
        } else if (performanceFilter === 'volatile') {
            filtered = filtered.filter(stock => Math.abs(stock.changePercent) > 2);
        }

        // Watchlist filter
        if (showWatchlistOnly) {
            filtered = filtered.filter(stock => watchlist.includes(stock.symbol));
        }

        return filtered;
    }, [stocks, searchQuery, selectedSector, priceRange, marketCapFilter, performanceFilter, showWatchlistOnly, watchlist]);

    // Calculate stats (using filtered stocks)
    const stats = useMemo(() => {
        const gainers = filteredStocks.filter(s => s.changePercent > 0).length;
        const losers = filteredStocks.filter(s => s.changePercent < 0).length;
        const avgChange = filteredStocks.length > 0
            ? filteredStocks.reduce((sum, s) => sum + s.changePercent, 0) / filteredStocks.length
            : 0;

        return { gainers, losers, avgChange, total: filteredStocks.length };
    }, [filteredStocks]);

    // Count active filters
    const activeFilterCount = useMemo(() => {
        let count = 0;
        if (searchQuery.trim()) count++;
        if (selectedSector !== 'All') count++;
        if (priceRange.min > 0 || priceRange.max < 10000) count++;
        if (marketCapFilter.length < 3) count++;
        if (performanceFilter !== 'all') count++;
        if (showWatchlistOnly) count++;
        return count;
    }, [searchQuery, selectedSector, priceRange, marketCapFilter, performanceFilter, showWatchlistOnly]);

    // Clear all filters
    const clearAllFilters = () => {
        setSearchQuery('');
        setSelectedSector('All');
        setPriceRange({ min: 0, max: 10000 });
        setMarketCapFilter(['small', 'mid', 'large']);
        setPerformanceFilter('all');
        setShowWatchlistOnly(false);
    };

    // Toggle market cap filter
    const toggleMarketCap = (category) => {
        setMarketCapFilter(prev =>
            prev.includes(category)
                ? prev.filter(c => c !== category)
                : [...prev, category]
        );
    };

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
                                    {stats.total} stocks {activeFilterCount > 0 && `(${activeFilterCount} filter${activeFilterCount > 1 ? 's' : ''} active)`}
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

                    {/* Search and Filter Bar */}
                    <div className="flex flex-col gap-3">
                        <div className="flex gap-2">
                            {/* Search */}
                            <div className="relative flex-1 max-w-md">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                                <Input
                                    placeholder="Search stocks by symbol or name..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    className="pl-10 pr-10"
                                />
                                {searchQuery && (
                                    <button
                                        onClick={() => setSearchQuery('')}
                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                                    >
                                        <X size={16} />
                                    </button>
                                )}
                            </div>

                            {/* Filter Toggle */}
                            <Button
                                variant={showFilters ? "default" : "outline"}
                                size="sm"
                                onClick={() => setShowFilters(!showFilters)}
                                className="gap-2"
                            >
                                <Filter size={16} />
                                Filters
                                {activeFilterCount > 0 && (
                                    <span className="bg-primary-foreground text-primary rounded-full w-5 h-5 flex items-center justify-center text-xs font-bold">
                                        {activeFilterCount}
                                    </span>
                                )}
                            </Button>

                            {/* Watchlist Toggle */}
                            <Button
                                variant={showWatchlistOnly ? "default" : "outline"}
                                size="sm"
                                onClick={() => setShowWatchlistOnly(!showWatchlistOnly)}
                                className="gap-2"
                            >
                                <Star size={16} className={showWatchlistOnly ? "fill-current" : ""} />
                                Watchlist
                            </Button>

                            {/* Clear Filters */}
                            {activeFilterCount > 0 && (
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={clearAllFilters}
                                    className="gap-2"
                                >
                                    <X size={16} />
                                    Clear All
                                </Button>
                            )}
                        </div>

                        {/* Advanced Filters Panel */}
                        {showFilters && (
                            <div className="bg-secondary/30 border border-border rounded-lg p-4 space-y-4 animate-fade-in">
                                {/* Price Range */}
                                <div>
                                    <label className="text-sm font-medium flex items-center gap-2 mb-2">
                                        <DollarSign size={14} />
                                        Price Range
                                    </label>
                                    <div className="flex items-center gap-3">
                                        <Input
                                            type="number"
                                            placeholder="Min"
                                            value={priceRange.min}
                                            onChange={(e) => setPriceRange(prev => ({ ...prev, min: Number(e.target.value) }))}
                                            className="w-24"
                                        />
                                        <span className="text-muted-foreground">to</span>
                                        <Input
                                            type="number"
                                            placeholder="Max"
                                            value={priceRange.max}
                                            onChange={(e) => setPriceRange(prev => ({ ...prev, max: Number(e.target.value) }))}
                                            className="w-24"
                                        />
                                        <span className="text-xs text-muted-foreground">
                                            ${priceRange.min} - ${priceRange.max}
                                        </span>
                                    </div>
                                </div>

                                {/* Market Cap */}
                                <div>
                                    <label className="text-sm font-medium flex items-center gap-2 mb-2">
                                        <BarChart3 size={14} />
                                        Market Cap
                                    </label>
                                    <div className="flex gap-2">
                                        {[
                                            { value: 'small', label: 'Small Cap (<$2B)' },
                                            { value: 'mid', label: 'Mid Cap ($2B-$10B)' },
                                            { value: 'large', label: 'Large Cap (>$10B)' }
                                        ].map(({ value, label }) => (
                                            <button
                                                key={value}
                                                onClick={() => toggleMarketCap(value)}
                                                className={clsx(
                                                    "px-3 py-1.5 text-xs font-medium rounded-lg transition-all",
                                                    marketCapFilter.includes(value)
                                                        ? "bg-primary text-primary-foreground"
                                                        : "bg-secondary text-secondary-foreground hover:bg-secondary/80"
                                                )}
                                            >
                                                {label}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                {/* Performance Filter */}
                                <div>
                                    <label className="text-sm font-medium flex items-center gap-2 mb-2">
                                        <TrendingUp size={14} />
                                        Performance
                                    </label>
                                    <div className="flex gap-2">
                                        {[
                                            { value: 'all', label: 'All Stocks' },
                                            { value: 'gainers', label: 'Gainers Only' },
                                            { value: 'losers', label: 'Losers Only' },
                                            { value: 'volatile', label: 'Most Volatile (>2%)' }
                                        ].map(({ value, label }) => (
                                            <button
                                                key={value}
                                                onClick={() => setPerformanceFilter(value)}
                                                className={clsx(
                                                    "px-3 py-1.5 text-xs font-medium rounded-lg transition-all",
                                                    performanceFilter === value
                                                        ? "bg-primary text-primary-foreground"
                                                        : "bg-secondary text-secondary-foreground hover:bg-secondary/80"
                                                )}
                                            >
                                                {label}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        )}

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
            </div>

            {/* Heatmap Content */}
            <div className="flex-1 container mx-auto px-4 py-6">
                <div className="h-[calc(100vh-350px)]">
                    <MarketHeatmap
                        fullScreen={true}
                        selectedSector={selectedSector}
                        filteredStocks={filteredStocks}
                        searchQuery={searchQuery}
                    />
                </div>
            </div>
        </div>
    );
};

export default MarketHeatmapPagePhase3;
