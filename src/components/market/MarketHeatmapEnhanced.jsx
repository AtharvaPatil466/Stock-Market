import { useMemo, useState, useEffect } from 'react';
import { useMarket } from '../../context/MarketContextDefinition';
import Card, { CardHeader, CardTitle, CardContent } from '../ui/Card';
import { LayoutGrid, Maximize2, ZoomIn, ZoomOut, RotateCcw, Palette, Ruler } from 'lucide-react';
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
        deepRed: { r: 213, g: 94, b: 0 },      // Orange
        red: { r: 240, g: 128, b: 128 },       // Light coral
        darkGreen: { r: 0, g: 114, b: 178 },   // Blue
        green: { r: 86, g: 180, b: 233 }       // Sky blue
    }
};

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

const MarketHeatmapEnhanced = ({ fullScreen = false, limit = null, selectedSector = 'All' }) => {
    const { stocks } = useMarket();
    const navigate = useNavigate();

    // State for Phase 1 features
    const [colorScheme, setColorScheme] = useState(() =>
        localStorage.getItem('heatmap_color_scheme') || 'tradingview'
    );
    const [sizeMetric, setSizeMetric] = useState(() =>
        localStorage.getItem('heatmap_size_metric') || 'marketCap'
    );
    const [layoutType, setLayoutType] = useState(() =>
        localStorage.getItem('heatmap_layout') || 'treemap'
    );

    // Save preferences to localStorage
    useEffect(() => {
        localStorage.setItem('heatmap_color_scheme', colorScheme);
    }, [colorScheme]);

    useEffect(() => {
        localStorage.setItem('heatmap_size_metric', sizeMetric);
    }, [sizeMetric]);

    useEffect(() => {
        localStorage.setItem('heatmap_layout', layoutType);
    }, [layoutType]);

    // Calculate stock value based on selected metric
    const getStockValue = (stock) => {
        switch (sizeMetric) {
            case 'marketCap':
                return parseMarketCap(stock.marketCap);
            case 'volume':
                return parseVolume(stock.volume) / 1000000; // Normalize to millions
            case 'priceChange':
                return Math.abs(stock.changePercent) || 0.1;
            case 'equal':
                return 1;
            default:
                return parseMarketCap(stock.marketCap);
        }
    };

    // Transform flat stock data to hierarchical treemap structure
    const treemapData = useMemo(() => {
        // 1. Filter by sector if not 'All'
        let filteredStocks = stocks;
        if (selectedSector !== 'All') {
            filteredStocks = stocks.filter(stock => (stock.sector || 'Other') === selectedSector);
        }

        // 2. Calculate values and sort
        const sortedStocks = [...filteredStocks]
            .map(stock => ({
                ...stock,
                calculatedValue: getStockValue(stock)
            }))
            .sort((a, b) => b.calculatedValue - a.calculatedValue);

        // 3. Take top stocks
        const maxStocks = limit || 50;
        const topStocks = sortedStocks.slice(0, maxStocks);

        // 4. Group by sector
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
                    change: stock.changePercent,
                    price: stock.price,
                    volume: stock.volume,
                    marketCap: parseMarketCap(stock.marketCap),
                    sector: sector
                }))
            };
        });

        return {
            name: 'Market',
            children: children.filter(sector => sector.children.length > 0)
        };
    }, [stocks, limit, selectedSector, sizeMetric]);

    // Get color from change percentage with selected scheme
    const getColorFromChange = (change, scheme = colorScheme) => {
        const clampedChange = Math.max(-5, Math.min(5, change));
        const normalized = (clampedChange + 5) / 10;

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

    // Use d3-hierarchy to create proper treemap layout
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

    // Extract nodes for rendering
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

    // Grid layout (alternative to treemap)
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

    const renderContent = () => {
        const cellsToRender = layoutType === 'grid' ? gridLayout : stockCells;

        return (
            <div className="w-full h-full relative overflow-hidden bg-transparent" style={{ minHeight: fullScreen ? '100vh' : '600px' }}>
                {/* Render Sectors (only for treemap) */}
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
                                className="group absolute flex flex-col items-center justify-center cursor-pointer hover:opacity-90 transition-opacity duration-150 border border-black/20"
                                style={{
                                    left: `${(stock.x / 1000) * 100}%`,
                                    top: `${(stock.y / 600) * 100}%`,
                                    width: `${(stock.width / 1000) * 100}%`,
                                    height: `${(stock.height / 600) * 100}%`,
                                    backgroundColor: getColorFromChange(stock.change || 0),
                                }}
                            >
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
                                                {stock.change > 0 ? '+' : ''}{stock.change?.toFixed(2)}%
                                            </span>
                                        )}
                                    </>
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
                                                <span className="text-muted-foreground">Sector:</span>
                                                <span className="font-medium text-primary">{stock.sector}</span>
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
                                            <div className="flex justify-between gap-4">
                                                <span className="text-muted-foreground">Market Cap:</span>
                                                <span className="font-medium">${stock.marketCap?.toFixed(0)}B</span>
                                            </div>
                                            <div className="flex justify-between gap-4">
                                                <span className="text-muted-foreground">Size by:</span>
                                                <span className="font-medium capitalize">{sizeMetric.replace('Cap', ' Cap')}</span>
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
            {/* Color Scheme Selector */}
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

            {/* Size Metric Selector */}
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

            {/* Layout Selector */}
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
                            {/* Zoom Controls */}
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

export default MarketHeatmapEnhanced;
