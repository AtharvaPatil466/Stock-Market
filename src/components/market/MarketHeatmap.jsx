import { useMemo } from 'react';
import { useMarket } from '../../context/MarketContextDefinition';
import Card, { CardHeader, CardTitle, CardContent } from '../ui/Card';
import { LayoutGrid, Maximize2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import Button from '../ui/Button';
import { hierarchy, treemap, treemapBinary } from 'd3-hierarchy';

// Parse market cap string to number (in billions) - outside component to avoid re-creation
const parseMarketCap = (cap) => {
    if (!cap) return 1;
    const num = parseFloat(cap);
    if (cap.includes('T')) return num * 1000; // Trillion to billion
    if (cap.includes('B')) return num; // Already in billions
    if (cap.includes('M')) return num / 1000; // Million to billion
    return 1;
};

const MarketHeatmap = ({ fullScreen = false, limit = null, selectedSector = 'All' }) => {
    const { stocks } = useMarket();
    const navigate = useNavigate();

    // Transform flat stock data to hierarchical treemap structure
    const treemapData = useMemo(() => {
        // 1. Filter by sector if not 'All'
        let filteredStocks = stocks;
        if (selectedSector !== 'All') {
            filteredStocks = stocks.filter(stock => (stock.sector || 'Other') === selectedSector);
        }

        // 2. Parse market caps and sort all stocks by value
        const sortedStocks = [...filteredStocks]
            .map(stock => ({ ...stock, numericMarketCap: parseMarketCap(stock.marketCap) }))
            .sort((a, b) => b.numericMarketCap - a.numericMarketCap);

        // 3. Take top 50 stocks (or limit if specified) to improve performance
        const maxStocks = limit || 50;
        const topStocks = sortedStocks.slice(0, maxStocks);

        // 4. Group top stocks by sector
        const grouped = topStocks.reduce((acc, stock) => {
            const sector = stock.sector || 'Other';
            if (!acc[sector]) acc[sector] = [];
            acc[sector].push(stock);
            return acc;
        }, {});

        // Convert to treemap format - D3 will calculate sector sizes from stock values
        const children = Object.entries(grouped).map(([sector, sectorStocks]) => {
            return {
                name: sector,
                // Don't set value here - D3's .sum() will calculate it from children
                children: sectorStocks.map(stock => ({
                    name: stock.symbol,
                    fullName: stock.name,
                    value: stock.numericMarketCap, // Use pre-calculated value
                    change: stock.changePercent,
                    price: stock.price,
                    volume: stock.volume,
                    sector: sector
                }))
            };
        });

        return {
            name: 'Market',
            children: children.filter(sector => sector.children.length > 0)
        };
    }, [stocks, limit, selectedSector]);

    // Get color from change percentage (TradingView exact colors - deep saturated)
    const getColorFromChange = (change) => {
        // Clamp change to -5% to +5% range for more color variation
        const clampedChange = Math.max(-5, Math.min(5, change));
        const normalized = (clampedChange + 5) / 10; // 0 to 1

        // TradingView colors: Deep Red to Red to Dark Green to Green
        const deepRed = { r: 200, g: 50, b: 50 };      // Deep red for big losers
        const red = { r: 255, g: 100, b: 100 };        // Red for losers
        const darkGreen = { r: 50, g: 150, b: 80 };    // Dark green for small gainers
        const green = { r: 80, g: 200, b: 120 };       // Green for big gainers

        let r, g, b;
        if (normalized < 0.5) {
            // Deep Red to Red (losers)
            const t = normalized * 2;
            r = Math.round(deepRed.r + (red.r - deepRed.r) * t);
            g = Math.round(deepRed.g + (red.g - deepRed.g) * t);
            b = Math.round(deepRed.b + (red.b - deepRed.b) * t);
        } else {
            // Dark Green to Green (gainers)
            const t = (normalized - 0.5) * 2;
            r = Math.round(darkGreen.r + (green.r - darkGreen.r) * t);
            g = Math.round(darkGreen.g + (green.g - darkGreen.g) * t);
            b = Math.round(darkGreen.b + (green.b - darkGreen.b) * t);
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
            .paddingTop(26) // Space for sector header
            .paddingRight(1)
            .paddingBottom(1)
            .paddingLeft(1)
            .paddingInner(0.5) // Minimal gap between stocks
            .tile(treemapBinary)
            .round(true); // Round to pixels for cleaner rendering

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

    const content = (
        <div className="w-full h-full relative overflow-hidden bg-transparent" style={{ minHeight: fullScreen ? '100vh' : '600px' }}>
            {/* Render Sectors (Background/Containers) */}
            {sectors.map((sector) => (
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

            {/* Render Stocks (Cells) */}
            {stockCells.length > 0 ? (
                <div className="absolute inset-0">
                    {stockCells.map((stock) => (
                        <div
                            key={stock.name}
                            onClick={() => navigate(`/stock/${stock.name}`)}
                            className="group absolute flex flex-col items-center justify-center cursor-pointer hover:opacity-90 transition-opacity duration-150"
                            style={{
                                left: `${(stock.x / 1000) * 100}%`,
                                top: `${(stock.y / 600) * 100}%`,
                                width: `${(stock.width / 1000) * 100}%`,
                                height: `${(stock.height / 600) * 100}%`,
                                backgroundColor: getColorFromChange(stock.change || 0),
                                // border: '1px solid rgba(0,0,0,0.1)' // Removed border for tighter look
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
                                            <span className="font-medium">${stock.value?.toFixed(0)}B</span>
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

    if (fullScreen) {
        return <div className="w-full h-full">{content}</div>;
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
                {content}
            </CardContent>
        </Card>
    );
};

export default MarketHeatmap;
