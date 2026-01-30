import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Building2, Globe, Users, TrendingUp, TrendingDown, Activity } from 'lucide-react';
import { api } from '../services/api';
import StockChart from '../components/market/StockChart';
import NewsFeed from '../components/market/NewsFeed';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Card, { CardContent, CardHeader, CardTitle } from '../components/ui/Card';

const StockDetail = () => {
    const { symbol } = useParams();
    const navigate = useNavigate();

    const [stock, setStock] = useState(null);
    const [chartData, setChartData] = useState([]);
    const [timeframe, setTimeframe] = useState('1Y');
    const [isLoading, setIsLoading] = useState(true);
    const [activeOrders, setActiveOrders] = useState([]);

    // Trade State
    const [tradeType, setTradeType] = useState('BUY');
    const [orderType, setOrderType] = useState('MARKET');
    const [quantity, setQuantity] = useState('');
    const [limitPrice, setLimitPrice] = useState('');

    useEffect(() => {
        const fetchStockData = async () => {
            setIsLoading(true);
            try {
                const [quoteData, historyData, ordersData] = await Promise.all([
                    api.market.getQuote(symbol),
                    api.market.getHistory(symbol, timeframe),
                    api.market.getOrders()
                ]);

                setStock(quoteData);

                const formattedHistory = historyData.map(item => ({
                    time: new Date(item.date).toLocaleDateString(),
                    price: item.close,
                    ...item
                }));
                setChartData(formattedHistory);

                setActiveOrders(ordersData.filter(o => o.symbol === symbol));
            } catch (error) {
                // Error fetching stock data - silently handle or could add user notification
            } finally {
                setIsLoading(false);
            }
        };

        fetchStockData();
    }, [symbol, timeframe]);

    const handleTrade = async (e) => {
        e.preventDefault();
        if (!quantity || quantity <= 0) return;

        try {
            if (orderType === 'MARKET') {
                await api.market.trade(symbol, tradeType, parseInt(quantity));
                alert(`Successfully ${tradeType === 'BUY' ? 'bought' : 'sold'} ${quantity} shares of ${symbol}`);
            } else {
                if (!limitPrice || limitPrice <= 0) return alert('Invalid price');

                const priceParam = orderType === 'LIMIT' ? parseFloat(limitPrice) : null;
                const stopParam = orderType === 'STOP_LOSS' ? parseFloat(limitPrice) : null;

                await api.market.placeLimitOrder(
                    symbol,
                    orderType === 'STOP_LOSS' ? 'STOP_LOSS' : tradeType,
                    parseInt(quantity),
                    priceParam,
                    stopParam
                );

                alert(`${orderType === 'STOP_LOSS' ? 'Stop Loss' : 'Limit'} order placed`);

                const orders = await api.market.getOrders();
                setActiveOrders(orders.filter(o => o.symbol === symbol));
            }
            setQuantity('');
            setLimitPrice('');
        } catch (error) {
            alert(error.message);
        }
    };

    const handleCancelOrder = async (orderId) => {
        try {
            await api.market.cancelLimitOrder(orderId);
            setActiveOrders(activeOrders.filter(o => o.id !== orderId));
        } catch (error) {
            alert(error.message);
        }
    };

    if (isLoading) return <div className="p-8 text-center">Loading...</div>;
    if (!stock) return <div className="p-8 text-center">Stock not found</div>;

    const isPositive = stock.change >= 0;
    const bgColor = isPositive ? 'bg-[#1e8e3e]' : 'bg-[#d93025]';

    return (
        <div className="min-h-screen bg-background">
            {/* Top Colored Section */}
            <div className={`${bgColor} text-white transition-colors duration-500`}>
                <div className="container mx-auto px-4 py-6">
                    {/* Header Navigation */}
                    <div className="mb-6">
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => navigate(-1)}
                            className="text-white hover:bg-white/20 hover:text-white"
                        >
                            <ArrowLeft className="w-4 h-4 mr-2" /> Back to Market
                        </Button>
                    </div>

                    {/* Stock Header Info */}
                    <div className="flex flex-col md:flex-row items-start justify-between mb-8">
                        <div>
                            <div className="flex items-center gap-3 mb-2">
                                <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center text-lg font-bold">
                                    {stock.symbol[0]}
                                </div>
                                <div>
                                    <h1 className="text-2xl font-bold leading-none">
                                        {stock.name}
                                    </h1>
                                    <div className="flex items-center gap-2 text-sm opacity-80 mt-1">
                                        <span className="font-semibold">{stock.symbol}</span>
                                        <span>•</span>
                                        <span className="bg-white/20 px-1.5 py-0.5 rounded text-[10px] font-medium">NASDAQ</span>
                                    </div>
                                </div>
                            </div>

                            <div className="mt-6 flex items-baseline gap-3">
                                <span className="text-5xl font-bold tracking-tight">
                                    {stock.price.toFixed(2)}
                                </span>
                                <span className="text-xl opacity-90">USD</span>
                                <span className={`text-lg font-medium ${isPositive ? 'text-green-100' : 'text-red-100'}`}>
                                    {stock.change > 0 ? '+' : ''}{stock.change.toFixed(2)} ({stock.changePercent.toFixed(2)}%)
                                </span>
                            </div>
                            <div className="text-[10px] font-medium uppercase tracking-wider opacity-60 mt-1">
                                Market Open • {new Date().toUTCString()}
                            </div>
                        </div>

                        {/* Stats Row - Now part of header */}
                        <div className="mt-8 md:mt-0 flex gap-12">
                            <div>
                                <div className="text-2xl font-bold">{(stock.marketCap / 1e9).toFixed(2)}T</div>
                                <div className="text-[10px] uppercase tracking-wider opacity-70 mt-0.5">Market Cap</div>
                            </div>
                            <div>
                                <div className="text-2xl font-bold">{stock.eps ? stock.eps.toFixed(2) : 'N/A'}</div>
                                <div className="text-[10px] uppercase tracking-wider opacity-70 mt-0.5">EPS (TTM)</div>
                            </div>
                            <div>
                                <div className="text-2xl font-bold">{stock.peRatio ? stock.peRatio.toFixed(2) : 'N/A'}</div>
                                <div className="text-[10px] uppercase tracking-wider opacity-70 mt-0.5">P/E Ratio</div>
                            </div>
                            <div>
                                <div className="text-2xl font-bold">{stock.dividendYield ? stock.dividendYield.toFixed(2) : '0.00'}%</div>
                                <div className="text-[10px] uppercase tracking-wider opacity-70 mt-0.5">Div Yield</div>
                            </div>
                        </div>
                    </div>

                    {/* Chart Overlay */}
                    <div className="h-[450px] -mx-4 sm:mx-0 mb-6 border-t border-white/10 pt-6">
                        <StockChart
                            symbol={stock.symbol}
                            currentPrice={stock.price}
                            chartData={chartData}
                            isOverlay={true}
                            enableControls={true}
                            selectedTimeframe={timeframe}
                            onTimeframeChange={setTimeframe}
                        />
                    </div>

                    {/* Trade Form - Now Below Stats */}
                    <Card className="bg-background/95 backdrop-blur shadow-xl border-0">
                        <CardHeader>
                            <CardTitle>Trade {stock.symbol}</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <form onSubmit={handleTrade} className="space-y-4">
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                                    {/* Buy/Sell Buttons */}
                                    <div className="grid grid-cols-2 gap-2">
                                        <Button
                                            type="button"
                                            variant={tradeType === 'BUY' ? 'default' : 'outline'}
                                            className={tradeType === 'BUY' ? 'bg-green-600 hover:bg-green-700' : ''}
                                            onClick={() => setTradeType('BUY')}
                                        >
                                            Buy
                                        </Button>
                                        <Button
                                            type="button"
                                            variant={tradeType === 'SELL' ? 'default' : 'outline'}
                                            className={tradeType === 'SELL' ? 'bg-red-600 hover:bg-red-700' : ''}
                                            onClick={() => setTradeType('SELL')}
                                        >
                                            Sell
                                        </Button>
                                    </div>

                                    {/* Order Type */}
                                    <div className="flex gap-1 bg-secondary p-1 rounded-lg">
                                        {['MARKET', 'LIMIT', 'STOP_LOSS'].map((type) => (
                                            <button
                                                key={type}
                                                type="button"
                                                className={`flex-1 py-1.5 text-xs font-medium rounded-md transition-all ${orderType === type
                                                    ? 'bg-background shadow-sm text-foreground'
                                                    : 'text-muted-foreground hover:text-foreground'
                                                    }`}
                                                onClick={() => setOrderType(type)}
                                            >
                                                {type.replace('_', ' ')}
                                            </button>
                                        ))}
                                    </div>

                                    {/* Quantity */}
                                    <div>
                                        <label className="text-xs font-medium text-muted-foreground mb-1 block">Quantity</label>
                                        <Input
                                            type="number"
                                            placeholder="Shares"
                                            value={quantity}
                                            onChange={(e) => setQuantity(e.target.value)}
                                            min="1"
                                        />
                                    </div>

                                    {/* Price (if applicable) */}
                                    {(orderType === 'LIMIT' || orderType === 'STOP_LOSS') ? (
                                        <div>
                                            <label className="text-xs font-medium text-muted-foreground mb-1 block">
                                                {orderType === 'LIMIT' ? 'Limit Price' : 'Stop Price'}
                                            </label>
                                            <Input
                                                type="number"
                                                placeholder="Price"
                                                value={limitPrice}
                                                onChange={(e) => setLimitPrice(e.target.value)}
                                                step="0.01"
                                            />
                                        </div>
                                    ) : (
                                        <div>
                                            <label className="text-xs font-medium text-muted-foreground mb-1 block">Est. Cost</label>
                                            <div className="h-10 flex items-center px-3 bg-secondary rounded-md font-semibold">
                                                ${((parseInt(quantity) || 0) * stock.price).toFixed(2)}
                                            </div>
                                        </div>
                                    )}
                                </div>

                                {/* Place Order Button */}
                                <div className="flex items-center gap-4">
                                    {(orderType === 'LIMIT' || orderType === 'STOP_LOSS') && (
                                        <div className="flex-1 text-sm text-muted-foreground">
                                            Est. Cost: <span className="font-semibold text-foreground">
                                                ${((parseInt(quantity) || 0) * (parseFloat(limitPrice) || 0)).toFixed(2)}
                                            </span>
                                        </div>
                                    )}
                                    <Button className="px-8" type="submit" size="lg">
                                        Place Order
                                    </Button>
                                </div>
                            </form>
                        </CardContent>
                    </Card>

                    {/* Active Orders Preview */}
                    {activeOrders.length > 0 && (
                        <div className="mt-4">
                            <h3 className="text-sm font-medium text-white/80 mb-2 px-1">Active Orders</h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
                                {activeOrders.map(order => (
                                    <div key={order.id} className="bg-background/95 backdrop-blur p-3 rounded-lg shadow-sm flex items-center justify-between text-sm">
                                        <div>
                                            <div className="font-medium text-foreground">
                                                {order.type.replace('_', ' ')} {order.quantity}
                                            </div>
                                            <div className="text-xs text-muted-foreground">
                                                @ ${order.limitPrice || order.stopPrice}
                                            </div>
                                        </div>
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            className="h-8 text-red-500 hover:text-red-600 hover:bg-red-50"
                                            onClick={() => handleCancelOrder(order.id)}
                                        >
                                            Cancel
                                        </Button>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Bottom White Section */}
            <div className="container mx-auto px-4 py-8">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Main Content: Profile & News */}
                    <div className="lg:col-span-2 space-y-8">
                        {/* Company Profile */}
                        <section>
                            <h2 className="text-2xl font-bold mb-4">About {stock.name}</h2>
                            <div className="prose max-w-none text-muted-foreground">
                                <p className="mb-4">
                                    {stock.description || `${stock.name} is a leading company in the ${stock.sector} sector, focused on delivering innovative solutions in the ${stock.industry} industry. With a strong market presence and a commitment to growth, ${stock.symbol} continues to be a key player in the global market.`}
                                </p>
                                <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mt-6">
                                    <div className="flex items-center gap-2">
                                        <Building2 className="w-4 h-4 text-primary" />
                                        <div>
                                            <div className="text-xs font-medium text-foreground">Sector</div>
                                            <div className="text-sm">{stock.sector || 'Technology'}</div>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <Activity className="w-4 h-4 text-primary" />
                                        <div>
                                            <div className="text-xs font-medium text-foreground">Industry</div>
                                            <div className="text-sm">{stock.industry || 'Software'}</div>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <Users className="w-4 h-4 text-primary" />
                                        <div>
                                            <div className="text-xs font-medium text-foreground">Employees</div>
                                            <div className="text-sm">{stock.employees?.toLocaleString() || '10,000+'}</div>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <Globe className="w-4 h-4 text-primary" />
                                        <div>
                                            <div className="text-xs font-medium text-foreground">Website</div>
                                            <a href="#" className="text-sm text-primary hover:underline">Visit Site</a>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </section>

                        {/* News Feed */}
                        <section>
                            <h2 className="text-2xl font-bold mb-4">Latest News</h2>
                            <NewsFeed symbol={stock.symbol} />
                        </section>
                    </div>

                    {/* Sidebar: Additional Stats or Info can go here */}
                    <div className="lg:col-span-1 space-y-6">
                        {/* We could add more widgets here later */}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default StockDetail;
