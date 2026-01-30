import { useState, useMemo, useEffect, useRef } from 'react';
import { AreaChart, Area, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, ComposedChart, Bar, Brush, ReferenceLine } from 'recharts';
import Card, { CardHeader, CardTitle, CardContent } from '../ui/Card';
import Button from '../ui/Button';
import UiTooltip from '../ui/Tooltip';
import clsx from 'clsx';
import { calculateSMA, calculateEMA, calculateRSI, calculateStochasticRSI, calculateMACD, calculateBollingerBands } from '../../utils/technical_indicators';
import { TrendingUp, BarChart3, Activity, CandlestickChart, ZoomIn, ZoomOut, RotateCcw } from 'lucide-react';

const TIMEFRAMES = ['1D', '1W', '1M', '3M', '1Y', 'ALL'];
const INDICATORS = ['SMA', 'EMA', 'BB', 'RSI', 'StochRSI', 'MACD'];
const CHART_TYPES = [
    { id: 'line', label: 'Line', icon: Activity },
    { id: 'area', label: 'Area', icon: TrendingUp },
    { id: 'candlestick', label: 'Candles', icon: CandlestickChart },
    { id: 'heikinashi', label: 'Heikin-Ashi', icon: BarChart3 }
];

// Custom Candlestick Shape Component
const Candlestick = (props) => {
    const { x, y, width, height, payload } = props;
    if (!payload || !payload.open || !payload.close || !payload.high || !payload.low) return null;

    const isPositive = payload.close >= payload.open;
    // Overlay mode colors: White for positive, Transparent/Black for negative
    // Normal mode colors: Green for positive, Red for negative
    const isOverlay = props.isOverlay;

    let color, strokeColor;

    if (isOverlay) {
        color = isPositive ? '#ffffff' : 'rgba(0,0,0,0.3)';
        strokeColor = '#ffffff';
    } else {
        color = isPositive ? 'hsl(var(--success))' : 'hsl(var(--destructive))';
        strokeColor = color;
    }

    // Calculate positions
    const candleWidth = Math.max(width * 0.6, 2);
    const candleX = x + (width - candleWidth) / 2;

    const high = payload.high;
    const low = payload.low;
    const open = payload.open;
    const close = payload.close;

    // Calculate Y positions (inverted because SVG Y increases downward)
    const yScale = height / (high - low);
    const highY = y;
    const lowY = y + height;
    const openY = y + (high - open) * yScale;
    const closeY = y + (high - close) * yScale;

    const bodyTop = Math.min(openY, closeY);
    const bodyHeight = Math.abs(closeY - openY);

    return (
        <g>
            {/* Upper wick */}
            <line
                x1={candleX + candleWidth / 2}
                y1={highY}
                x2={candleX + candleWidth / 2}
                y2={bodyTop}
                stroke={strokeColor}
                strokeWidth={1}
            />
            {/* Lower wick */}
            <line
                x1={candleX + candleWidth / 2}
                y1={bodyTop + bodyHeight}
                x2={candleX + candleWidth / 2}
                y2={lowY}
                stroke={strokeColor}
                strokeWidth={1}
            />
            {/* Candle body */}
            <rect
                x={candleX}
                y={bodyTop}
                width={candleWidth}
                height={Math.max(bodyHeight, 1)}
                fill={color}
                stroke={strokeColor}
                strokeWidth={1}
                opacity={isPositive ? 0.8 : 1}
            />
        </g>
    );
};

const StockChart = ({ symbol, currentPrice, chartData: propChartData, isOverlay = false, enableControls = false, selectedTimeframe, onTimeframeChange }) => {
    const [internalTimeframe, setInternalTimeframe] = useState('1Y');
    const timeframe = selectedTimeframe || internalTimeframe;

    const handleTimeframeChange = (tf) => {
        if (onTimeframeChange) {
            onTimeframeChange(tf);
        } else {
            setInternalTimeframe(tf);
        }
    };
    const [chartType, setChartType] = useState('area');
    const [showIndicators, setShowIndicators] = useState({
        SMA: false,
        EMA: false,
        RSI: false,
        StochRSI: false,
        MACD: false,
        BB: false
    });
    const [zoomDomain, setZoomDomain] = useState(null);
    const [internalChartData, setInternalChartData] = useState([]);
    const chartRef = useRef(null);

    // Use prop data if available, otherwise use internal state
    const chartData = propChartData && propChartData.length > 0 ? propChartData : internalChartData;

    // Helper function to calculate Heikin-Ashi candles
    const calculateHeikinAshi = (data) => {
        if (!data || data.length === 0) return [];

        const haData = [];
        let prevHA = null;

        data.forEach((candle, index) => {
            const haClose = (candle.open + candle.high + candle.low + candle.close) / 4;
            const haOpen = prevHA ? (prevHA.open + prevHA.close) / 2 : (candle.open + candle.close) / 2;
            const haHigh = Math.max(candle.high, haOpen, haClose);
            const haLow = Math.min(candle.low, haOpen, haClose);

            const haCandle = {
                ...candle,
                open: Number(haOpen.toFixed(2)),
                high: Number(haHigh.toFixed(2)),
                low: Number(haLow.toFixed(2)),
                close: Number(haClose.toFixed(2)),
                price: Number(haClose.toFixed(2)) // For line/area charts
            };

            haData.push(haCandle);
            prevHA = haCandle;
        });

        return haData;
    };

    useEffect(() => {
        // Only generate data if no prop data is provided
        if (propChartData && propChartData.length > 0) return;

        // Generate initial data based on timeframe with OHLC values
        const points = timeframe === '1D' ? 50 : timeframe === '1W' ? 100 : 200;
        const initialData = [];

        // Start from current price and walk backwards
        let price = currentPrice || 150;
        const volatility = price * 0.02; // 2% volatility

        // Generate points backwards then reverse
        for (let i = 0; i < points; i++) {
            // Generate OHLC data
            const open = price;
            const change = (Math.random() - 0.5) * volatility;
            const close = open + change;

            // High and low based on open and close
            const high = Math.max(open, close) + Math.random() * volatility * 0.5;
            const low = Math.min(open, close) - Math.random() * volatility * 0.5;

            initialData.unshift({
                date: new Date(Date.now() - i * 60000 * (timeframe === '1D' ? 1 : 60)).toISOString(),
                price: Number(close.toFixed(2)),
                open: Number(open.toFixed(2)),
                high: Number(high.toFixed(2)),
                low: Number(low.toFixed(2)),
                close: Number(close.toFixed(2)),
                volume: Math.floor(Math.random() * 10000000) + 1000000
            });

            // Walk backwards
            price = close - (Math.random() - 0.5) * volatility;
        }

        // Wrap in setTimeout to avoid synchronous state update warning
        setTimeout(() => {
            setInternalChartData(initialData);
        }, 0);
    }, [symbol, timeframe, propChartData, currentPrice]);

    // Append live updates - only for internal data
    useEffect(() => {
        if (!currentPrice || (propChartData && propChartData.length > 0)) return;

        setTimeout(() => {
            setInternalChartData(prev => {
                if (prev.length === 0) return prev;

                const lastPoint = prev[prev.length - 1];
                // Avoid duplicates if price hasn't changed or it's too fast
                if (lastPoint.close === currentPrice) return prev;

                const open = lastPoint.close;
                const close = currentPrice;
                const high = Math.max(open, close) + Math.random() * 2;
                const low = Math.min(open, close) - Math.random() * 2;

                const newPoint = {
                    date: new Date().toISOString(),
                    price: currentPrice,
                    open: Number(open.toFixed(2)),
                    high: Number(high.toFixed(2)),
                    low: Number(low.toFixed(2)),
                    close: Number(close.toFixed(2)),
                    volume: Math.floor(Math.random() * 10000000) + 1000000
                };

                // Append and keep size roughly constant
                const newData = [...prev, newPoint];
                if (newData.length > 1000) newData.shift();
                return newData;
            });
        }, 0);
    }, [currentPrice, propChartData]);

    const processedData = useMemo(() => {
        if (chartData.length === 0) return [];

        // Apply Heikin-Ashi transformation if selected
        let dataToProcess = chartType === 'heikinashi' ? calculateHeikinAshi(chartData) : chartData;

        const prices = dataToProcess.map(d => d.close);
        const sma = calculateSMA(prices, 20);
        const ema = calculateEMA(prices, 12);
        const rsi = calculateRSI(prices, 14);
        const stochRSI = calculateStochasticRSI(prices, 14, 3, 3);
        const macd = calculateMACD(prices, 12, 26, 9);
        const bb = calculateBollingerBands(prices, 20, 2);

        return dataToProcess.map((d, i) => ({
            ...d,
            sma: sma[i],
            ema: ema[i],
            rsi: rsi[i],
            stochK: stochRSI.k[i],
            stochD: stochRSI.d[i],
            macd: macd.macd[i],
            signal: macd.signal[i],
            histogram: macd.histogram[i],
            bbUpper: bb.upper[i],
            bbMiddle: bb.middle[i],
            bbLower: bb.lower[i]
        })).slice(30); // Trim the buffer used for calculation
    }, [chartData, chartType]);

    // Add wheel event handler for trackpad zoom
    useEffect(() => {
        const chartContainer = chartRef.current;
        if (!chartContainer) return;

        const handleWheel = (e) => {
            // Only handle if we have data
            if (!processedData.length) return;

            // Prevent default scrolling
            e.preventDefault();

            const dataLength = processedData.length;
            const currentStart = zoomDomain?.startIndex || 0;
            const currentEnd = zoomDomain?.endIndex || dataLength - 1;
            const visibleRange = currentEnd - currentStart;

            // Determine zoom direction (negative deltaY = zoom in, positive = zoom out)
            const zoomFactor = e.deltaY < 0 ? 0.9 : 1.1;
            const newRange = Math.floor(visibleRange * zoomFactor);

            // Minimum visible candles
            if (newRange < 10 && e.deltaY < 0) return;

            // Calculate new zoom domain
            const rangeChange = newRange - visibleRange;
            const newStart = Math.max(0, currentStart - Math.floor(rangeChange / 2));
            const newEnd = Math.min(dataLength - 1, currentEnd + Math.ceil(rangeChange / 2));

            // Reset to full view if zoomed out completely
            if (newStart === 0 && newEnd === dataLength - 1) {
                setZoomDomain(null);
            } else {
                setZoomDomain({ startIndex: newStart, endIndex: newEnd });
            }
        };

        // Add event listener with passive: false to allow preventDefault
        chartContainer.addEventListener('wheel', handleWheel, { passive: false });

        return () => {
            chartContainer.removeEventListener('wheel', handleWheel);
        };
    }, [processedData, zoomDomain]);

    // Zoom functions
    const handleZoomIn = () => {
        if (!processedData.length) return;
        const dataLength = processedData.length;
        const currentStart = zoomDomain?.startIndex || 0;
        const currentEnd = zoomDomain?.endIndex || dataLength - 1;
        const visibleRange = currentEnd - currentStart;

        if (visibleRange > 10) { // Minimum visible candles
            const zoomAmount = Math.floor(visibleRange * 0.2);
            setZoomDomain({
                startIndex: currentStart + zoomAmount,
                endIndex: currentEnd - zoomAmount
            });
        }
    };

    const handleZoomOut = () => {
        if (!processedData.length) return;
        const dataLength = processedData.length;
        const currentStart = zoomDomain?.startIndex || 0;
        const currentEnd = zoomDomain?.endIndex || dataLength - 1;
        const visibleRange = currentEnd - currentStart;

        const zoomAmount = Math.floor(visibleRange * 0.25);
        const newStart = Math.max(0, currentStart - zoomAmount);
        const newEnd = Math.min(dataLength - 1, currentEnd + zoomAmount);

        if (newStart === 0 && newEnd === dataLength - 1) {
            setZoomDomain(null); // Reset to full view
        } else {
            setZoomDomain({ startIndex: newStart, endIndex: newEnd });
        }
    };

    const handleResetZoom = () => {
        setZoomDomain(null);
    };

    const handleBrushChange = (e) => {
        if (e.startIndex !== undefined && e.endIndex !== undefined) {
            setZoomDomain({ startIndex: e.startIndex, endIndex: e.endIndex });
        }
    };

    // Get visible data based on zoom
    const visibleData = useMemo(() => {
        if (!zoomDomain || !processedData.length) return processedData;
        return processedData.slice(zoomDomain.startIndex, zoomDomain.endIndex + 1);
    }, [processedData, zoomDomain]);

    const toggleIndicator = (ind) => {
        setShowIndicators(prev => ({
            ...prev,
            [ind]: !prev[ind]
        }));
    };

    const isPositive = visibleData.length > 0 && visibleData[visibleData.length - 1].close >= visibleData[0].close;

    // Custom tooltip for candlestick
    const CustomTooltip = ({ active, payload, label }) => {
        if (!active || !payload || !payload.length) return null;

        const data = payload[0].payload;
        const isGreen = data.close >= data.open;

        return (
            <div className="bg-popover border border-border rounded-lg p-3 shadow-lg">
                <p className="text-xs text-muted-foreground mb-2">
                    {new Date(label).toLocaleDateString()}
                    {chartType === 'heikinashi' && <span className="ml-2 text-primary">(Heikin-Ashi)</span>}
                </p>
                {(chartType === 'candlestick' || chartType === 'heikinashi') && data.open ? (
                    <div className="space-y-1 text-xs">
                        <div className="flex justify-between gap-4">
                            <span className="text-muted-foreground">Open:</span>
                            <span className="font-medium">${data.open.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between gap-4">
                            <span className="text-muted-foreground">High:</span>
                            <span className="font-medium text-success">${data.high.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between gap-4">
                            <span className="text-muted-foreground">Low:</span>
                            <span className="font-medium text-destructive">${data.low.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between gap-4">
                            <span className="text-muted-foreground">Close:</span>
                            <span className={`font-medium ${isGreen ? 'text-success' : 'text-destructive'}`}>
                                ${data.close.toFixed(2)}
                            </span>
                        </div>
                        <div className="flex justify-between gap-4 pt-1 border-t border-border">
                            <span className="text-muted-foreground">Change:</span>
                            <span className={`font-medium ${isGreen ? 'text-success' : 'text-destructive'}`}>
                                {isGreen ? '+' : ''}{((data.close - data.open) / data.open * 100).toFixed(2)}%
                            </span>
                        </div>
                    </div>
                ) : (
                    <div className="space-y-1 text-xs">
                        <div className="flex justify-between gap-4">
                            <span className="text-muted-foreground">Price:</span>
                            <span className="font-medium">${data.price?.toFixed(2) || data.close?.toFixed(2)}</span>
                        </div>
                        {showIndicators.SMA && data.sma && (
                            <div className="flex justify-between gap-4">
                                <span className="text-muted-foreground">SMA:</span>
                                <span className="font-medium text-yellow-500">${data.sma.toFixed(2)}</span>
                            </div>
                        )}
                        {showIndicators.EMA && data.ema && (
                            <div className="flex justify-between gap-4">
                                <span className="text-muted-foreground">EMA:</span>
                                <span className="font-medium text-blue-500">${data.ema.toFixed(2)}</span>
                            </div>
                        )}
                    </div>
                )}
            </div>
        );
    };

    const handleChartClick = (e) => {
        if (!e || (!e.activeTooltipIndex && e.activeTooltipIndex !== 0)) return;
        if (!processedData.length) return;

        const dataLength = processedData.length;
        let focusIndex = e.activeTooltipIndex;

        // If already zoomed, map relative index to absolute index
        if (zoomDomain) {
            focusIndex = zoomDomain.startIndex + e.activeTooltipIndex;
        }

        // Calculate current visible range
        const currentStart = zoomDomain ? zoomDomain.startIndex : 0;
        const currentEnd = zoomDomain ? zoomDomain.endIndex : dataLength - 1;
        const currentRange = currentEnd - currentStart;

        // Zoom in: Show 40% of the current view (drilling down)
        // Ensure we don't zoom in past 10 candles
        let newRange = Math.floor(currentRange * 0.4);
        if (newRange < 10) newRange = 10;

        // If we are already at max zoom (approx), reset to full view?
        // Or just stay centered. Let's reset if range is small to allow quick toggle behavior if desired,
        // but the user asked to "zoom in", so let's prioritize zooming.
        // If the user clicks and nothing changes (already max zoom), we can reset.
        if (currentRange <= 10) {
            setZoomDomain(null);
            return;
        }

        const halfWindow = Math.floor(newRange / 2);
        let newStart = Math.max(0, focusIndex - halfWindow);
        let newEnd = Math.min(dataLength - 1, newStart + newRange);

        // Adjust if hitting boundaries
        if (newEnd === dataLength - 1) {
            newStart = Math.max(0, newEnd - newRange);
        }
        if (newStart === 0) {
            newEnd = Math.min(dataLength - 1, newRange);
        }

        setZoomDomain({ startIndex: newStart, endIndex: newEnd });
    };

    const chartContainerRef = useRef(null);

    useEffect(() => {
        const container = chartContainerRef.current;
        if (!container) return;

        const onWheel = (e) => {
            e.preventDefault();
            e.stopPropagation();

            const currentStart = zoomDomain?.startIndex ?? 0;
            const currentEnd = zoomDomain?.endIndex ?? processedData.length - 1;
            const currentRange = currentEnd - currentStart;

            // Zoom factor
            const ZOOM_SPEED = 0.05;
            const delta = Math.sign(e.deltaY);

            if (delta === 0) return;

            const rangeChange = Math.max(2, Math.floor(currentRange * ZOOM_SPEED));
            let newRange = delta < 0 ? currentRange - rangeChange * 2 : currentRange + rangeChange * 2;

            const MIN_RANGE = 10;
            const MAX_RANGE = processedData.length;

            if (newRange < MIN_RANGE) newRange = MIN_RANGE;
            if (newRange > MAX_RANGE) newRange = MAX_RANGE;

            const center = currentStart + currentRange / 2;
            let newStart = Math.floor(center - newRange / 2);
            let newEnd = Math.floor(center + newRange / 2);

            if (newStart < 0) {
                newStart = 0;
                newEnd = Math.min(MAX_RANGE - 1, newRange);
            }
            if (newEnd >= processedData.length) {
                newEnd = processedData.length - 1;
                newStart = Math.max(0, processedData.length - 1 - newRange);
            }

            if (newStart !== currentStart || newEnd !== currentEnd) {
                setZoomDomain({ startIndex: newStart, endIndex: newEnd });
            }
        };

        container.addEventListener('wheel', onWheel, { passive: false });

        return () => {
            container.removeEventListener('wheel', onWheel);
        };
    }, [zoomDomain, processedData]);

    const renderChart = () => {
        const CommonAxisProps = {
            stroke: isOverlay ? 'rgba(255,255,255,0.7)' : 'hsl(var(--muted-foreground))',
            fontSize: 12,
            tickLine: false,
            axisLine: false
        };

        const chartColor = isOverlay ? '#ffffff' : 'hsl(var(--primary))';
        const gridColor = isOverlay ? 'rgba(255,255,255,0.1)' : 'hsl(var(--border))';

        const ChartComponent = chartType === 'area' ? AreaChart : ComposedChart;

        // Calculate dimensions for layout
        const chartHeight = isOverlay ? 400 : 420;


        return (
            <div
                ref={chartContainerRef}
                className="w-full h-full select-none relative group"
            >
                {/* Aggressive Style Override for Recharts Focus */}
                <style>{`
                    .recharts-wrapper { outline: none !important; border: none !important; }
                    .recharts-surface { outline: none !important; border: none !important; }
                    .recharts-cartesian-grid-horizontal line, .recharts-cartesian-grid-vertical line { shape-rendering: crispEdges; }
                `}</style>

                <ResponsiveContainer width="100%" height="100%">
                    <ChartComponent
                        data={visibleData}
                        margin={{ top: 10, right: 0, left: 0, bottom: 0 }}
                        onClick={handleChartClick}
                        style={{ cursor: 'crosshair', outline: 'none' }}
                    >
                        <defs>
                            <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor={chartColor} stopOpacity={0.3} />
                                <stop offset="95%" stopColor={chartColor} stopOpacity={0} />
                            </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                        <XAxis
                            dataKey="date"
                            tickFormatter={(date) => new Date(date).toLocaleDateString()}
                            minTickGap={50}
                            {...CommonAxisProps}
                        />
                        <YAxis
                            domain={['auto', 'auto']}
                            tickFormatter={(val) => `$${val}`}
                            width={60}
                            {...CommonAxisProps}
                        />

                        {/* Custom Tooltip */}
                        <RechartsTooltip
                            content={<CustomTooltip />}
                            cursor={{ stroke: '#ffffff', strokeWidth: 1, strokeDasharray: '3 3', opacity: 0.5 }}
                        />

                        {chartType === 'area' && (
                            <Area
                                type="monotone"
                                dataKey="close"
                                stroke={chartColor}
                                fillOpacity={1}
                                fill="url(#colorPrice)"
                                strokeWidth={2}
                            />
                        )}

                        {(chartType === 'line') && (
                            <Line
                                type="monotone"
                                dataKey="close"
                                stroke={chartColor}
                                strokeWidth={2}
                                dot={false}
                            />
                        )}

                        {(chartType === 'candlestick' || chartType === 'heikinashi') && (
                            <Bar
                                dataKey="close"
                                shape={<Candlestick isOverlay={isOverlay} />}
                                isAnimationActive={false}
                            />
                        )}

                        {showIndicators.SMA && (
                            <Line type="monotone" dataKey="sma" stroke="#fbbf24" strokeWidth={2} dot={false} name="SMA (20)" />
                        )}
                        {showIndicators.EMA && (
                            <Line type="monotone" dataKey="ema" stroke="#f472b6" strokeWidth={2} dot={false} name="EMA (12)" />
                        )}
                        {showIndicators.BB && (
                            <>
                                <Area type="monotone" dataKey="bbUpper" stroke="none" fill="#8884d8" fillOpacity={0.1} />
                                <Area type="monotone" dataKey="bbLower" stroke="none" fill="#8884d8" fillOpacity={0.1} />
                                <Line type="monotone" dataKey="bbUpper" stroke="#8884d8" strokeWidth={1} dot={false} strokeOpacity={0.5} name="BB Upper" />
                                <Line type="monotone" dataKey="bbLower" stroke="#8884d8" strokeWidth={1} dot={false} strokeOpacity={0.5} name="BB Lower" />
                                <Line type="monotone" dataKey="bbMiddle" stroke="#8884d8" strokeWidth={1} strokeDasharray="3 3" dot={false} name="BB Middle" />
                            </>
                        )}
                    </ChartComponent>
                </ResponsiveContainer>
            </div>
        );
    };

    return (
        <div className="space-y-4">
            {/* Controls - Show if not overlay OR if controls enabled */}
            {(!isOverlay || enableControls) && (
                <div className="flex flex-wrap items-center justify-between gap-4">
                    {/* Timeframe Selection */}
                    <div className={clsx(
                        "flex items-center gap-2 p-1 rounded-lg",
                        isOverlay ? "bg-white/20" : "bg-secondary/50"
                    )}>
                        {TIMEFRAMES.map((tf) => (
                            <button
                                key={tf}
                                onClick={() => handleTimeframeChange(tf)}
                                className={clsx(
                                    "px-3 py-1.5 text-xs font-medium rounded-md transition-all",
                                    timeframe === tf
                                        ? (isOverlay ? "bg-white text-black shadow-sm" : "bg-background shadow-sm text-foreground")
                                        : (isOverlay ? "text-white/80 hover:bg-white/20 hover:text-white" : "text-muted-foreground hover:text-foreground hover:bg-background/50")
                                )}
                            >
                                {tf}
                            </button>
                        ))}
                    </div>

                    <div className="flex items-center gap-2">
                        {CHART_TYPES.map((type) => {
                            const Icon = type.icon;
                            const isActive = chartType === type.id;
                            return (
                                <UiTooltip key={type.id} content={type.label}>
                                    <button
                                        onClick={() => setChartType(type.id)}
                                        className={clsx(
                                            "flex items-center gap-2 p-1.5 rounded-md transition-all",
                                            isActive
                                                ? (isOverlay ? "bg-white text-black shadow-sm" : "bg-background shadow-sm text-primary")
                                                : (isOverlay ? "text-white/80 hover:bg-white/20 hover:text-white" : "text-muted-foreground hover:text-foreground hover:bg-background/50")
                                        )}
                                    >
                                        <Icon className="w-4 h-4" />
                                        {isActive && (
                                            <span className="text-xs font-medium animate-in fade-in slide-in-from-left-1 duration-200">
                                                {type.label}
                                            </span>
                                        )}
                                    </button>
                                </UiTooltip>
                            );
                        })}
                    </div>

                    <div className={clsx(
                        "flex items-center gap-1 p-1 rounded-lg",
                        isOverlay ? "bg-white/20" : "bg-secondary/50"
                    )}>
                        {INDICATORS.map((ind) => (
                            <UiTooltip key={ind} content={ind}>
                                <button
                                    onClick={() => toggleIndicator(ind)}
                                    className={clsx(
                                        "px-2 py-1.5 text-xs font-medium rounded-md transition-all",
                                        showIndicators[ind]
                                            ? (isOverlay ? "bg-white/30 text-white font-bold" : "bg-primary/10 text-primary")
                                            : (isOverlay ? "text-white/80 hover:bg-white/20 hover:text-white" : "text-muted-foreground hover:text-foreground hover:bg-background/50")
                                    )}
                                >
                                    {ind}
                                </button>
                            </UiTooltip>
                        ))}
                    </div>

                    <UiTooltip content="Reset Zoom">
                        <Button
                            variant={isOverlay ? "ghost" : "outline"}
                            size="icon"
                            onClick={handleResetZoom}
                            className={isOverlay ? "text-white hover:bg-white/20" : ""}
                        >
                            <RotateCcw className="w-4 h-4" />
                        </Button>
                    </UiTooltip>
                </div>
            )}


            {/* Chart Area */}
            {
                isOverlay ? (
                    <div ref={chartRef} className="h-[400px] w-full">
                        {renderChart()}
                    </div>
                ) : (
                    <Card className="h-[500px]">
                        <CardHeader className="pb-2">
                            <div className="flex justify-between items-center">
                                <CardTitle className="text-sm font-medium text-muted-foreground">
                                    {symbol} Price Chart
                                </CardTitle>
                                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                    <span className="flex items-center gap-1">
                                        <div className="w-2 h-2 rounded-full bg-primary" /> Price
                                    </span>
                                    {showIndicators.SMA && (
                                        <span className="flex items-center gap-1">
                                            <div className="w-2 h-2 rounded-full bg-yellow-400" /> SMA
                                        </span>
                                    )}
                                    {showIndicators.EMA && (
                                        <span className="flex items-center gap-1">
                                            <div className="w-2 h-2 rounded-full bg-pink-400" /> EMA
                                        </span>
                                    )}
                                </div>
                            </div>
                        </CardHeader>
                        <CardContent ref={chartRef} className="h-[420px] p-0 pb-4">
                            {renderChart()}
                        </CardContent>
                    </Card>
                )
            }

            {/* RSI Chart - Only show if not overlay and RSI enabled */}
            {
                !isOverlay && showIndicators.RSI && (
                    <Card className="h-[200px]">
                        <CardHeader className="py-2">
                            <CardTitle className="text-sm font-medium text-muted-foreground">RSI (14)</CardTitle>
                        </CardHeader>
                        <CardContent className="h-[150px]">
                            <ResponsiveContainer width="100%" height="100%">
                                <LineChart data={processedData}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                                    <XAxis dataKey="date" hide />
                                    <YAxis
                                        domain={[0, 100]}
                                        ticks={[30, 70]}
                                        stroke="hsl(var(--muted-foreground))"
                                        fontSize={10}
                                        tickLine={false}
                                        axisLine={false}
                                    />
                                    <RechartsTooltip
                                        contentStyle={{
                                            backgroundColor: 'hsl(var(--popover))',
                                            borderColor: 'hsl(var(--border))',
                                            borderRadius: 'var(--radius)',
                                            color: 'hsl(var(--popover-foreground))'
                                        }}
                                        itemStyle={{ color: 'hsl(var(--foreground))' }}
                                    />
                                    <Line type="monotone" dataKey="rsi" stroke="#8b5cf6" strokeWidth={2} dot={false} />
                                    <Line type="monotone" dataKey={() => 70} stroke="hsl(var(--muted-foreground))" strokeDasharray="3 3" strokeWidth={1} dot={false} />
                                    <Line type="monotone" dataKey={() => 30} stroke="hsl(var(--muted-foreground))" strokeDasharray="3 3" strokeWidth={1} dot={false} />
                                </LineChart>
                            </ResponsiveContainer>
                        </CardContent>
                    </Card>
                )
            }

            {/* Stochastic RSI Chart */}
            {
                !isOverlay && showIndicators.StochRSI && (
                    <Card className="h-[200px]">
                        <CardHeader className="py-2">
                            <CardTitle className="text-sm font-medium text-muted-foreground">Stoch RSI (14, 3, 3)</CardTitle>
                        </CardHeader>
                        <CardContent className="h-[150px]">
                            <ResponsiveContainer width="100%" height="100%">
                                <LineChart data={processedData}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                                    <XAxis dataKey="date" hide />
                                    <YAxis
                                        domain={[0, 100]}
                                        ticks={[20, 80]}
                                        stroke="hsl(var(--muted-foreground))"
                                        fontSize={10}
                                        tickLine={false}
                                        axisLine={false}
                                    />
                                    <RechartsTooltip
                                        contentStyle={{
                                            backgroundColor: 'hsl(var(--popover))',
                                            borderColor: 'hsl(var(--border))',
                                            borderRadius: 'var(--radius)',
                                            color: 'hsl(var(--popover-foreground))'
                                        }}
                                        itemStyle={{ color: 'hsl(var(--foreground))' }}
                                    />
                                    <Line type="monotone" dataKey="stochK" stroke="#3b82f6" strokeWidth={2} dot={false} name="%K" />
                                    <Line type="monotone" dataKey="stochD" stroke="#f97316" strokeWidth={2} dot={false} name="%D" />
                                    <Line type="monotone" dataKey={() => 80} stroke="hsl(var(--muted-foreground))" strokeDasharray="3 3" strokeWidth={1} dot={false} />
                                    <Line type="monotone" dataKey={() => 20} stroke="hsl(var(--muted-foreground))" strokeDasharray="3 3" strokeWidth={1} dot={false} />
                                </LineChart>
                            </ResponsiveContainer>
                        </CardContent>
                    </Card>
                )
            }

            {/* MACD Chart */}
            {
                !isOverlay && showIndicators.MACD && (
                    <Card className="h-[200px]">
                        <CardHeader className="py-2">
                            <CardTitle className="text-sm font-medium text-muted-foreground">MACD (12, 26, 9)</CardTitle>
                        </CardHeader>
                        <CardContent className="h-[150px]">
                            <ResponsiveContainer width="100%" height="100%">
                                <ComposedChart data={processedData}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                                    <XAxis dataKey="date" hide />
                                    <YAxis
                                        domain={['auto', 'auto']}
                                        stroke="hsl(var(--muted-foreground))"
                                        fontSize={10}
                                        tickLine={false}
                                        axisLine={false}
                                    />
                                    <RechartsTooltip
                                        contentStyle={{
                                            backgroundColor: 'hsl(var(--popover))',
                                            borderColor: 'hsl(var(--border))',
                                            borderRadius: 'var(--radius)',
                                            color: 'hsl(var(--popover-foreground))'
                                        }}
                                        itemStyle={{ color: 'hsl(var(--foreground))' }}
                                    />
                                    <Bar dataKey="histogram" fill="#ef4444" opacity={0.5} name="Histogram" />
                                    <Line type="monotone" dataKey="macd" stroke="#3b82f6" strokeWidth={2} dot={false} name="MACD" />
                                    <Line type="monotone" dataKey="signal" stroke="#f97316" strokeWidth={2} dot={false} name="Signal" />
                                </ComposedChart>
                            </ResponsiveContainer>
                        </CardContent>
                    </Card>
                )
            }
        </div >
    );
};

export default StockChart;
