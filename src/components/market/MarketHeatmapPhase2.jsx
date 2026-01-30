import { useMemo, useState, useEffect } from 'react';
import { useMarket } from '../../context/MarketContextDefinition';
import Card, { CardHeader, CardTitle, CardContent } from '../ui/Card';
import { LayoutGrid, Maximize2, ZoomIn, ZoomOut, RotateCcw, Palette, Ruler, Clock, TrendingUp, Info, Download, Filter, Sliders } from 'lucide-react';
import html2canvas from 'html2canvas';
import { useNavigate } from 'react-router-dom';
import Button from '../ui/Button';
import { hierarchy, treemap, treemapBinary } from 'd3-hierarchy';
import { TransformWrapper, TransformComponent } from 'react-zoom-pan-pinch';
import clsx from 'clsx';

// Color Schemes
const COLOR_SCHEMES = {
    tradingview: {
        name: 'TradingView',
        deepRed: { r: 200, g: 50, b: 50 },
        red: { r: 255, g: 100, b: 100 },
        darkGreen: { r: 50, g: 150, b: 80 },
        green: { r: 80, g: 200, b: 120 }
    },
    bloomberg: {
        name: 'Bloomberg',
        deepRed: { r: 180, g: 40, b: 40 },
        red: { r: 220, g: 80, b: 80 },
        darkGreen: { r: 40, g: 120, b: 60 },
        green: { r: 60, g: 180, b: 100 }
    },
    colorblind: {
        name: 'Colorblind',
        deepRed: { r: 213, g: 94, b: 0 },
        red: { r: 240, g: 128, b: 128 },
        darkGreen: { r: 0, g: 114, b: 178 },
        green: { r: 86, g: 180, b: 233 }
    },
    highContrast: {
        name: 'High Contrast',
        deepRed: { r: 255, g: 0, b: 0 },
        red: { r: 255, g: 100, b: 100 },
        darkGreen: { r: 0, g: 0, b: 255 },
        green: { r: 100, g: 100, b: 255 }
    },
    neon: {
        name: 'Neon',
        deepRed: { r: 255, g: 0, b: 100 },
        red: { r: 255, g: 50, b: 150 },
        darkGreen: { r: 0, g: 255, b: 200 },
        green: { r: 50, g: 255, b: 220 }
    }
};

// Time periods
const TIME_PERIODS = [
    { value: '1D', label: '1 Day', multiplier: 1 },
    { value: '1W', label: '1 Week', multiplier: 5 },
    { value: '1M', label: '1 Month', multiplier: 20 },
    { value: '3M', label: '3 Months', multiplier: 60 },
    { value: 'YTD', label: 'YTD', multiplier: 180 },
    { value: '1Y', label: '1 Year', multiplier: 252 }
];

// Parse market cap string to number (in billions)
const parseMarketCap = (cap) => {
    if (!cap) return 1;
    const num = parseFloat(cap);
    if (cap.includes('T')) return num * 1000;
    if (cap.includes('B')) return num;
    if (cap.includes('M')) return num / 1000;
    return 1;
};

// Parse volume string to number
const parseVolume = (vol) => {
    if (!vol) return 1;
    const num = parseFloat(vol);
    if (typeof vol === 'number') return vol;
    if (vol.includes('M')) return num * 1000000;
    if (vol.includes('B')) return num * 1000000000;
    return num;
};

// Calculate performance over time period
const calculatePeriodPerformance = (currentChange, periodMultiplier) => {
    // Simulate historical performance based on current change
    // In production, this would fetch real historical data
    const volatility = Math.random() * 0.5 + 0.5; // 0.5 to 1.0
    return currentChange * periodMultiplier * volatility;
};

// Generate 52-week high/low data
const generate52WeekData = (currentPrice, changePercent) => {
    const yearHigh = currentPrice * (1 + Math.abs(changePercent) / 100 + Math.random() * 0.3);
    const yearLow = currentPrice * (1 - Math.abs(changePercent) / 100 - Math.random() * 0.2);
    const distanceFromHigh = ((yearHigh - currentPrice) / yearHigh) * 100;
    const distanceFromLow = ((currentPrice - yearLow) / yearLow) * 100;

    return {
        yearHigh: yearHigh.toFixed(2),
        yearLow: yearLow.toFixed(2),
        nearHigh: distanceFromHigh < 5,
        nearLow: distanceFromLow < 5
    };
};

const MarketHeatmapPhase2 = ({ fullScreen = false, limit = null, selectedSector = 'All' }) => {
    const { stocks } = useMarket();
    const navigate = useNavigate();

    // Phase 1 state
    const [colorScheme, setColorScheme] = useState(() =>
        localStorage.getItem('heatmap_color_scheme') || 'tradingview'
    );
    const [sizeMetric, setSizeMetric] = useState(() =>
        localStorage.getItem('heatmap_size_metric') || 'marketCap'
    );
    const [layoutType, setLayoutType] = useState(() =>
        localStorage.getItem('heatmap_layout') || 'treemap'
    );

    // Phase 2 state
    const [timePeriod, setTimePeriod] = useState(() =>
        localStorage.getItem('heatmap_time_period') || '1D'
    );
    const [displayMetric, setDisplayMetric] = useState(() =>
        localStorage.getItem('heatmap_display_metric') || 'change'
    );
    const [showIndicators, setShowIndicators] = useState(() =>
        localStorage.getItem('heatmap_show_indicators') === 'true'
    );
    const [autoRefresh, setAutoRefresh] = useState(true);
    const [lastUpdate, setLastUpdate] = useState(() => Date.now());

    // New Features State
    const [internalSector, setInternalSector] = useState(selectedSector);
    const [threshold, setThreshold] = useState(5); // % change for max color intensity
    const [showMiniCharts, setShowMiniCharts] = useState(false);

    // Sync prop with internal state
    useEffect(() => {
        setInternalSector(selectedSector);
    }, [selectedSector]);

    // Save preferences
    useEffect(() => {
        localStorage.setItem('heatmap_color_scheme', colorScheme);
    }, [colorScheme]);

    useEffect(() => {
        localStorage.setItem('heatmap_size_metric', sizeMetric);
    }, [sizeMetric]);

    useEffect(() => {
        localStorage.setItem('heatmap_layout', layoutType);
    }, [layoutType]);

    useEffect(() => {
        localStorage.setItem('heatmap_time_period', timePeriod);
    }, [timePeriod]);

    useEffect(() => {
        localStorage.setItem('heatmap_display_metric', displayMetric);
    }, [displayMetric]);

    useEffect(() => {
        localStorage.setItem('heatmap_show_indicators', showIndicators.toString());
    }, [showIndicators]);

    // Auto-refresh every 3 seconds
    useEffect(() => {
        if (!autoRefresh) return;

        const interval = setInterval(() => {
            setLastUpdate(Date.now());
        }, 3000);

        return () => clearInterval(interval);
    }, [autoRefresh]);

    // Calculate stock value based on selected metric
    const getStockValue = useMemo(() => (stock) => {
        switch (sizeMetric) {
            case 'marketCap':
                return parseMarketCap(stock.marketCap);
            case 'volume':
                return parseVolume(stock.volume) / 1000000;
            case 'priceChange':
                return Math.abs(stock.changePercent) || 0.1;
            case 'equal':
                return 1;
            default:
                return parseMarketCap(stock.marketCap);
        }
    }, [sizeMetric]);

    // Get period multiplier
    const periodMultiplier = TIME_PERIODS.find(p => p.value === timePeriod)?.multiplier || 1;

    // Transform flat stock data to hierarchical treemap structure
    const treemapData = useMemo(() => {
        // Filter by sector
        let filteredStocks = stocks;
        if (internalSector !== 'All') {
            filteredStocks = stocks.filter(stock => (stock.sector || 'Other') === internalSector);
        }

        // Calculate values and enrich with period data
        const enrichedStocks = filteredStocks.map(stock => {
            const periodChange = calculatePeriodPerformance(stock.changePercent, periodMultiplier);
            const weekData = generate52WeekData(stock.price, stock.changePercent);

            // Generate mock history for sparkline
            const history = Array.from({ length: 20 }, (_, i) => {
                const base = stock.price * (1 - (stock.changePercent / 100));
                return base * (1 + (Math.random() * 0.1 - 0.05) + (i / 20) * (stock.changePercent / 100));
            });

            return {
                ...stock,
                calculatedValue: getStockValue(stock),
                periodChange: periodChange,
                weekData: weekData,
                history: history,
                // Trigger animation on update
                _lastUpdate: lastUpdate
            };
        });

        // Sort and limit
        const sortedStocks = [...enrichedStocks]
            .sort((a, b) => b.calculatedValue - a.calculatedValue);

        const maxStocks = limit || 50;
        const topStocks = sortedStocks.slice(0, maxStocks);

        // Group by sector
        const grouped = topStocks.reduce((acc, stock) => {
            const sector = stock.sector || 'Other';
            if (!acc[sector]) acc[sector] = [];
            acc[sector].push(stock);
            return acc;
        }, {});

        // Convert to treemap format
        const children = Object.entries(grouped).map(([sector, sectorStocks]) => {
            return {
                name: sector,
                children: sectorStocks.map(stock => ({
                    name: stock.symbol,
                    fullName: stock.name,
                    value: stock.calculatedValue,
                    change: timePeriod === '1D' ? stock.changePercent : stock.periodChange,
                    price: stock.price,
                    volume: stock.volume,
                    marketCap: parseMarketCap(stock.marketCap),
                    sector: sector,
                    weekData: stock.weekData,
                    history: stock.history,
                    peRatio: stock.peRatio || (Math.random() * 30 + 10).toFixed(2),
                    dividendYield: stock.dividendYield || (Math.random() * 3).toFixed(2)
                }))
            };
        });

        return {
            name: 'Market',
            children: children.filter(sector => sector.children.length > 0)
        };
    }, [stocks, limit, internalSector, timePeriod, periodMultiplier, lastUpdate, getStockValue]);

    // Get color from change percentage
    const getColorFromChange = (change, scheme = colorScheme) => {
        const clampedChange = Math.max(-threshold, Math.min(threshold, change));
        const normalized = (clampedChange + threshold) / (threshold * 2);

        const colors = COLOR_SCHEMES[scheme];
        let r, g, b;

        if (normalized < 0.5) {
            const t = normalized * 2;
            r = Math.round(colors.deepRed.r + (colors.red.r - colors.deepRed.r) * t);
            g = Math.round(colors.deepRed.g + (colors.red.g - colors.deepRed.g) * t);
            b = Math.round(colors.deepRed.b + (colors.red.b - colors.deepRed.b) * t);
        } else {
            const t = (normalized - 0.5) * 2;
            r = Math.round(colors.darkGreen.r + (colors.green.r - colors.darkGreen.r) * t);
            g = Math.round(colors.darkGreen.g + (colors.green.g - colors.darkGreen.g) * t);
            b = Math.round(colors.darkGreen.b + (colors.green.b - colors.darkGreen.b) * t);
        }

        return `rgb(${r}, ${g}, ${b})`;
    };

    // Treemap layout
    const treemapLayout = useMemo(() => {
        const root = hierarchy(treemapData)
            .sum(d => d.value || 0)
            .sort((a, b) => b.value - a.value);

        const treemapGenerator = treemap()
            .size([1000, 600])
            .paddingTop(26)
            .paddingRight(1)
            .paddingBottom(1)
            .paddingLeft(1)
            .paddingInner(0.5)
            .tile(treemapBinary)
            .round(true);

        return treemapGenerator(root);
    }, [treemapData]);

    // Extract nodes
    const { sectors, stockCells } = useMemo(() => {
        const nodes = treemapLayout.descendants();
        const sectors = nodes.filter(node => node.depth === 1).map(node => ({
            name: node.data.name,
            x: node.x0,
            y: node.y0,
            width: node.x1 - node.x0,
            height: node.y1 - node.y0
        }));

        const stockCells = nodes.filter(node => node.depth === 2).map(node => ({
            ...node.data,
            x: node.x0,
            y: node.y0,
            width: node.x1 - node.x0,
            height: node.y1 - node.y0
        }));

        return { sectors, stockCells };
    }, [treemapLayout]);

    // Grid layout
    const gridLayout = useMemo(() => {
        if (layoutType !== 'grid') return null;

        const cols = Math.ceil(Math.sqrt(stockCells.length));
        const cellWidth = 1000 / cols;
        const cellHeight = 600 / Math.ceil(stockCells.length / cols);

        return stockCells.map((stock, idx) => ({
            ...stock,
            x: (idx % cols) * cellWidth,
            y: Math.floor(idx / cols) * cellHeight,
            width: cellWidth - 2,
            height: cellHeight - 2
        }));
    }, [stockCells, layoutType]);

    // Get display value for metric
    const getDisplayValue = (stock) => {
        switch (displayMetric) {
            case 'change':
                return `${stock.change > 0 ? '+' : ''}${stock.change?.toFixed(2)}%`;
            case 'volume':
                return stock.volume;
            case 'pe':
                return `P/E: ${stock.peRatio}`;
            case 'dividend':
                return `Div: ${stock.dividendYield}%`;
            default:
                return `${stock.change > 0 ? '+' : ''}${stock.change?.toFixed(2)}%`;
        }
    };

    // Export to Image
    const handleExport = async () => {
        const element = document.getElementById('market-heatmap-container');
        if (!element) return;

        try {
            const canvas = await html2canvas(element, {
                backgroundColor: '#000000',
                scale: 2 // High resolution
            });

            const link = document.createElement('a');
            link.download = `market-heatmap-${new Date().toISOString().split('T')[0]}.png`;
            link.href = canvas.toDataURL('image/png');
            link.click();
        } catch (error) {
            console.error('Export failed:', error);
        }
    };

    // Simple Sparkline Component
    const Sparkline = ({ data, color, width, height }) => {
        if (!data || data.length < 2) return null;

        const min = Math.min(...data);
        const max = Math.max(...data);
        const range = max - min || 1;

        const points = data.map((d, i) => {
            const x = (i / (data.length - 1)) * width;
            const y = height - ((d - min) / range) * height;
            return `${x},${y}`;
        }).join(' ');

        return (
            <svg width={width} height={height} className="overflow-visible opacity-50">
                <polyline
                    points={points}
                    fill="none"
                    stroke={color || "white"}
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                />
            </svg>
        );
    };

    const renderContent = () => {
        const cellsToRender = layoutType === 'grid' ? gridLayout : stockCells;

        return (
            <div id="market-heatmap-container" className="w-full h-full relative overflow-hidden bg-transparent" style={{ minHeight: fullScreen ? '100vh' : '600px' }}>
                {/* Render Sectors */}
                {layoutType === 'treemap' && sectors.map((sector) => (
                    <div
                        key={sector.name}
                        className="absolute border border-gray-700/50 bg-gray-900/30"
                        style={{
                            left: `${(sector.x / 1000) * 100}%`,
                            top: `${(sector.y / 600) * 100}%`,
                            width: `${(sector.width / 1000) * 100}%`,
                            height: `${(sector.height / 600) * 100}%`,
                        }}
                    >
                        <div className="absolute top-0 left-0 w-full h-7 px-2 flex items-center bg-gray-800/50">
                            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider truncate">
                                {sector.name}
                            </span>
                        </div>
                    </div>
                ))}

                {/* Render Stocks */}
                {cellsToRender && cellsToRender.length > 0 ? (
                    <div className="absolute inset-0">
                        {cellsToRender.map((stock) => (
                            <div
                                key={stock.name}
                                onClick={() => navigate(`/stock/${stock.name}`)}
                                className={clsx(
                                    "group absolute flex flex-col items-center justify-center cursor-pointer transition-all duration-300 border border-black/20",
                                    autoRefresh && "hover:scale-105 hover:z-10 hover:shadow-lg"
                                )}
                                style={{
                                    left: `${(stock.x / 1000) * 100}%`,
                                    top: `${(stock.y / 600) * 100}%`,
                                    width: `${(stock.width / 1000) * 100}%`,
                                    height: `${(stock.height / 600) * 100}%`,
                                    backgroundColor: getColorFromChange(stock.change || 0),
                                }}
                            >
                                {/* Performance Indicators */}
                                {showIndicators && stock.weekData && (
                                    <div className="absolute top-1 right-1 flex gap-1">
                                        {stock.weekData.nearHigh && (
                                            <div className="bg-success/80 text-white text-[8px] px-1 rounded" title="Near 52-week high">
                                                ↑52W
                                            </div>
                                        )}
                                        {stock.weekData.nearLow && (
                                            <div className="bg-destructive/80 text-white text-[8px] px-1 rounded" title="Near 52-week low">
                                                ↓52W
                                            </div>
                                        )}
                                    </div>
                                )}

                                {stock.width > 30 && stock.height > 20 && (
                                    <>
                                        <span
                                            className="text-white font-bold text-center drop-shadow-md px-1 leading-tight truncate w-full"
                                            style={{ fontSize: `${Math.min(stock.width / 4, stock.height / 3, 16)}px` }}
                                        >
                                            {stock.name}
                                        </span>
                                        {stock.height > 35 && (
                                            <span
                                                className="text-white font-semibold drop-shadow-md mt-0.5"
                                                style={{ fontSize: `${Math.min(stock.width / 6, stock.height / 5, 12)}px` }}
                                            >
                                                {getDisplayValue(stock)}
                                            </span>
                                        )}
                                    </>
                                )}

                                {/* Sparkline */}
                                {showMiniCharts && stock.width > 60 && stock.height > 40 && (
                                    <div className="absolute inset-x-2 bottom-2 h-1/3 opacity-80 pointer-events-none">
                                        <Sparkline
                                            data={stock.history}
                                            width={stock.width - 16}
                                            height={stock.height / 3}
                                            color="white"
                                        />
                                    </div>
                                )}

                                {/* Hover Tooltip */}
                                <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover:block z-50 pointer-events-none">
                                    <div className="bg-popover border border-border rounded-lg p-3 shadow-xl whitespace-nowrap">
                                        <div className="font-bold text-sm mb-1">{stock.name}</div>
                                        {stock.fullName && (
                                            <div className="text-xs text-muted-foreground mb-2">{stock.fullName}</div>
                                        )}
                                        <div className="space-y-1 text-xs">
                                            <div className="flex justify-between gap-4">
                                                <span className="text-muted-foreground">Period:</span>
                                                <span className="font-medium text-primary">{timePeriod}</span>
                                            </div>
                                            <div className="flex justify-between gap-4">
                                                <span className="text-muted-foreground">Change:</span>
                                                <span className={stock.change >= 0 ? 'text-success font-medium' : 'text-destructive font-medium'}>
                                                    {stock.change > 0 ? '+' : ''}{stock.change?.toFixed(2)}%
                                                </span>
                                            </div>
                                            <div className="flex justify-between gap-4">
                                                <span className="text-muted-foreground">Price:</span>
                                                <span className="font-medium">${stock.price?.toFixed(2)}</span>
                                            </div>
                                            {stock.weekData && (
                                                <>
                                                    <div className="flex justify-between gap-4">
                                                        <span className="text-muted-foreground">52W High:</span>
                                                        <span className="font-medium">${stock.weekData.yearHigh}</span>
                                                    </div>
                                                    <div className="flex justify-between gap-4">
                                                        <span className="text-muted-foreground">52W Low:</span>
                                                        <span className="font-medium">${stock.weekData.yearLow}</span>
                                                    </div>
                                                </>
                                            )}
                                            <div className="flex justify-between gap-4">
                                                <span className="text-muted-foreground">P/E:</span>
                                                <span className="font-medium">{stock.peRatio}</span>
                                            </div>
                                            <div className="flex justify-between gap-4">
                                                <span className="text-muted-foreground">Div Yield:</span>
                                                <span className="font-medium">{stock.dividendYield}%</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="flex items-center justify-center h-full text-muted-foreground">
                        <div className="text-center">
                            <p className="text-lg mb-2">No market data available</p>
                            <p className="text-sm">Loading stocks...</p>
                        </div>
                    </div>
                )}
            </div>
        );
    };

    const controls = (
        <div className="flex flex-wrap items-center gap-3 mb-4">
            {/* Time Period Selector */}
            <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-muted-foreground" />
                <div className="flex gap-1 bg-secondary/50 p-1 rounded-lg">
                    {TIME_PERIODS.map((period) => (
                        <button
                            key={period.value}
                            onClick={() => setTimePeriod(period.value)}
                            className={clsx(
                                "px-2 py-1 text-xs font-medium rounded transition-all",
                                timePeriod === period.value
                                    ? "bg-primary text-primary-foreground shadow-sm"
                                    : "text-muted-foreground hover:text-foreground"
                            )}
                        >
                            {period.value}
                        </button>
                    ))}
                </div>
            </div>

            {/* Color Scheme */}
            <div className="flex items-center gap-2">
                <Palette className="w-4 h-4 text-muted-foreground" />
                <select
                    value={colorScheme}
                    onChange={(e) => setColorScheme(e.target.value)}
                    className="px-3 py-1.5 text-xs font-medium rounded-lg bg-secondary text-secondary-foreground border border-border hover:bg-secondary/80 transition-all"
                >
                    {Object.entries(COLOR_SCHEMES).map(([key, scheme]) => (
                        <option key={key} value={key}>{scheme.name}</option>
                    ))}
                </select>
            </div>

            {/* Size Metric */}
            <div className="flex items-center gap-2">
                <Ruler className="w-4 h-4 text-muted-foreground" />
                <select
                    value={sizeMetric}
                    onChange={(e) => setSizeMetric(e.target.value)}
                    className="px-3 py-1.5 text-xs font-medium rounded-lg bg-secondary text-secondary-foreground border border-border hover:bg-secondary/80 transition-all"
                >
                    <option value="marketCap">Market Cap</option>
                    <option value="volume">Volume</option>
                    <option value="priceChange">Price Change %</option>
                    <option value="equal">Equal Size</option>
                </select>
            </div>

            {/* Display Metric */}
            <div className="flex items-center gap-2">
                <Info className="w-4 h-4 text-muted-foreground" />
                <select
                    value={displayMetric}
                    onChange={(e) => setDisplayMetric(e.target.value)}
                    className="px-3 py-1.5 text-xs font-medium rounded-lg bg-secondary text-secondary-foreground border border-border hover:bg-secondary/80 transition-all"
                >
                    <option value="change">Change %</option>
                    <option value="volume">Volume</option>
                    <option value="pe">P/E Ratio</option>
                    <option value="dividend">Dividend</option>
                </select>
            </div>

            {/* Layout */}
            <div className="flex items-center gap-2">
                <LayoutGrid className="w-4 h-4 text-muted-foreground" />
                <select
                    value={layoutType}
                    onChange={(e) => setLayoutType(e.target.value)}
                    className="px-3 py-1.5 text-xs font-medium rounded-lg bg-secondary text-secondary-foreground border border-border hover:bg-secondary/80 transition-all"
                >
                    <option value="treemap">Treemap</option>
                    <option value="grid">Grid</option>
                </select>
            </div>

            {/* Indicators Toggle */}
            <button
                onClick={() => setShowIndicators(!showIndicators)}
                className={clsx(
                    "px-3 py-1.5 text-xs font-medium rounded-lg transition-all flex items-center gap-2",
                    showIndicators
                        ? "bg-primary text-primary-foreground"
                        : "bg-secondary text-secondary-foreground hover:bg-secondary/80"
                )}
            >
                <TrendingUp className="w-3 h-3" />
                Indicators
            </button>

            {/* Sector Filter */}
            <div className="flex items-center gap-2">
                <Filter className="w-4 h-4 text-muted-foreground" />
                <select
                    value={internalSector}
                    onChange={(e) => setInternalSector(e.target.value)}
                    className="px-3 py-1.5 text-xs font-medium rounded-lg bg-secondary text-secondary-foreground border border-border hover:bg-secondary/80 transition-all max-w-[120px]"
                >
                    <option value="All">All Sectors</option>
                    <option value="Technology">Technology</option>
                    <option value="Finance">Finance</option>
                    <option value="Healthcare">Healthcare</option>
                    <option value="Consumer">Consumer</option>
                    <option value="Energy">Energy</option>
                    <option value="Industrial">Industrial</option>
                    <option value="Automotive">Automotive</option>
                    <option value="Real Estate">Real Estate</option>
                    <option value="Materials">Materials</option>
                    <option value="Utilities">Utilities</option>
                    <option value="Media">Media</option>
                    <option value="Telecom">Telecom</option>
                </select>
            </div>

            {/* Threshold Slider */}
            <div className="flex items-center gap-2 bg-secondary/30 px-2 py-1 rounded-lg border border-border/50">
                <Sliders className="w-3 h-3 text-muted-foreground" />
                <span className="text-[10px] text-muted-foreground whitespace-nowrap">Scale: {threshold}%</span>
                <input
                    type="range"
                    min="2"
                    max="20"
                    step="1"
                    value={threshold}
                    onChange={(e) => setThreshold(parseInt(e.target.value))}
                    className="w-16 h-1 bg-gray-700 rounded-lg appearance-none cursor-pointer"
                />
            </div>

            {/* Mini Charts Toggle */}
            <button
                onClick={() => setShowMiniCharts(!showMiniCharts)}
                className={clsx(
                    "px-3 py-1.5 text-xs font-medium rounded-lg transition-all flex items-center gap-2",
                    showMiniCharts
                        ? "bg-primary text-primary-foreground"
                        : "bg-secondary text-secondary-foreground hover:bg-secondary/80"
                )}
            >
                <TrendingUp className="w-3 h-3" />
                Trends
            </button>

            {/* Auto-refresh Toggle */}
            <button
                onClick={() => setAutoRefresh(!autoRefresh)}
                className={clsx(
                    "px-3 py-1.5 text-xs font-medium rounded-lg transition-all",
                    autoRefresh
                        ? "bg-success text-white"
                        : "bg-secondary text-secondary-foreground hover:bg-secondary/80"
                )}
            >
                {autoRefresh ? '● Live' : '○ Paused'}
            </button>

            {/* Export Button */}
            <button
                onClick={handleExport}
                className="px-3 py-1.5 text-xs font-medium rounded-lg bg-secondary text-secondary-foreground hover:bg-secondary/80 transition-all flex items-center gap-2 ml-auto"
                title="Download as Image"
            >
                <Download className="w-3 h-3" />
                <span className="hidden sm:inline">Export</span>
            </button>
        </div>
    );

    if (fullScreen) {
        return (
            <div className="w-full h-full">
                {controls}
                <TransformWrapper
                    initialScale={1}
                    minScale={0.5}
                    maxScale={3}
                    wheel={{ step: 0.1 }}
                    doubleClick={{ mode: 'reset' }}
                >
                    {({ zoomIn, zoomOut, resetTransform }) => (
                        <>
                            <div className="absolute top-4 right-4 z-10 flex flex-col gap-2">
                                <Button
                                    variant="outline"
                                    size="icon"
                                    onClick={() => zoomIn()}
                                    className="bg-background/95 backdrop-blur"
                                >
                                    <ZoomIn className="w-4 h-4" />
                                </Button>
                                <Button
                                    variant="outline"
                                    size="icon"
                                    onClick={() => zoomOut()}
                                    className="bg-background/95 backdrop-blur"
                                >
                                    <ZoomOut className="w-4 h-4" />
                                </Button>
                                <Button
                                    variant="outline"
                                    size="icon"
                                    onClick={() => resetTransform()}
                                    className="bg-background/95 backdrop-blur"
                                >
                                    <RotateCcw className="w-4 h-4" />
                                </Button>
                            </div>
                            <TransformComponent wrapperStyle={{ width: '100%', height: '100%' }}>
                                {renderContent()}
                            </TransformComponent>
                        </>
                    )}
                </TransformWrapper>
            </div>
        );
    }

    return (
        <Card>
            <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="flex items-center gap-2">
                    <LayoutGrid className="w-5 h-5 text-primary" />
                    Market Heatmap
                </CardTitle>
                <Button
                    variant="outline"
                    size="sm"
                    onClick={() => navigate('/market/heatmap')}
                    className="gap-2"
                >
                    <Maximize2 size={16} />
                    <span className="hidden sm:inline">View Full Heatmap</span>
                </Button>
            </CardHeader>
            <CardContent>
                {controls}
                {renderContent()}
            </CardContent>
        </Card>
    );
};

export default MarketHeatmapPhase2;
