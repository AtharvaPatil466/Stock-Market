import { useState, useEffect } from 'react';
import { MarketContext } from './MarketContextDefinition';
import { useAuth } from './AuthContextDefinition';
import { api } from '../services/api';
import { ALL_STOCKS, STOCK_COUNT } from '../data/stockDatabase';

export const MarketProvider = ({ children }) => {
    const { user } = useAuth();
    const [stocks, setStocks] = useState(ALL_STOCKS);

    // User-specific state
    const [watchlist, setWatchlist] = useState([]);
    const [portfolio, setPortfolio] = useState([]);
    const [orders, setOrders] = useState([]);
    const [alerts, setAlerts] = useState([]);
    const [balance, setBalance] = useState(0);

    // Stock database loaded on mount
    useEffect(() => {
        // Stocks initialized from ALL_STOCKS
    }, []);

    // Load user data when user changes
    useEffect(() => {
        const loadMarketData = async () => {
            if (user) {
                try {
                    const data = await api.market.getPortfolio();
                    setPortfolio(data.portfolio);
                    setBalance(data.balance);
                    setWatchlist(data.watchlist);
                } catch (error) {
                    // Failed to load market data
                }
            } else {
                setWatchlist([]);
                setPortfolio([]);
                setOrders([]);
                setAlerts([]);
                setBalance(0);
            }
        };
        loadMarketData();
    }, [user]);

    // Save user data when it changes - REMOVED (Handled by API now)
    // useEffect(() => { ... }, [...]);

    // Simulate real-time price updates
    useEffect(() => {
        const interval = setInterval(() => {
            setStocks(currentStocks =>
                currentStocks.map(stock => {
                    const volatility = 0.002; // 0.2% max change per tick
                    const change = stock.price * (Math.random() * volatility * 2 - volatility);
                    const newPrice = stock.price + change;

                    // Check alerts
                    alerts.forEach(alert => {
                        if (alert.symbol === stock.symbol && !alert.triggered) {
                            if ((alert.condition === 'ABOVE' && newPrice >= alert.price) ||
                                (alert.condition === 'BELOW' && newPrice <= alert.price)) {
                                alert.triggered = true;
                            }
                        }
                    });

                    return {
                        ...stock,
                        price: Number(newPrice.toFixed(2)),
                        change: Number((stock.change + change).toFixed(2)),
                        changePercent: Number(((stock.change + change) / (stock.price - stock.change) * 100).toFixed(2))
                    };
                })
            );
        }, 3000);

        return () => clearInterval(interval);
    }, [alerts]);

    const toggleWatchlist = async (symbol) => {
        // Optimistic update
        const isAdded = !watchlist.includes(symbol);
        setWatchlist(prev => isAdded ? [...prev, symbol] : prev.filter(s => s !== symbol));

        try {
            await api.market.toggleWatchlist(symbol);
        } catch (error) {
            // Revert on error
            setWatchlist(prev => isAdded ? prev.filter(s => s !== symbol) : [...prev, symbol]);
        }
    };

    const executeOrder = async (order) => {
        try {
            await api.market.trade(order.symbol, order.type, order.quantity, order.price);

            // Refresh data to ensure sync
            const data = await api.market.getPortfolio();
            setPortfolio(data.portfolio);
            setBalance(data.balance);

            // Add to local orders log (mock for now as we don't fetch history yet)
            const newOrder = {
                id: Date.now(),
                symbol: order.symbol,
                type: order.type,
                quantity: order.quantity,
                price: order.price,
                date: new Date().toISOString()
            };
            setOrders(prev => [newOrder, ...prev]);
        } catch (error) {
            throw error;
        }
    };

    const addAlert = (symbol, price, condition) => {
        setAlerts(prev => [...prev, { id: Date.now(), symbol, price, condition, triggered: false }]);
    };

    const removeAlert = (id) => {
        setAlerts(prev => prev.filter(a => a.id !== id));
    };

    const searchStock = async (query) => {
        const upperQuery = query.toUpperCase();
        const existing = stocks.find(s =>
            s.symbol === upperQuery ||
            s.name.toUpperCase().includes(upperQuery)
        );

        if (existing) return existing;

        // Try to fetch real data from Yahoo Finance API
        try {
            const quote = await api.market.getMarketData(upperQuery);

            const newStock = {
                symbol: quote.symbol,
                name: quote.name || `${upperQuery} Corp.`,
                price: quote.price,
                change: quote.change,
                changePercent: quote.changePercent,
                volume: quote.volume ? `${(quote.volume / 1000000).toFixed(1)}M` : 'N/A',
                marketCap: quote.marketCap ? formatMarketCap(quote.marketCap) : 'N/A',
                sector: 'Other'
            };

            setStocks(prev => [...prev, newStock]);
            return newStock;
        } catch (error) {

            // Fallback: Generate deterministic mock data based on symbol
            let hash = 0;
            for (let i = 0; i < upperQuery.length; i++) {
                hash = upperQuery.charCodeAt(i) + ((hash << 5) - hash);
            }

            const basePrice = Math.abs(hash % 990) + 10;

            const newStock = {
                symbol: upperQuery,
                name: `${upperQuery} Corp.`,
                price: basePrice,
                change: Number((Math.random() * 10 - 5).toFixed(2)),
                changePercent: Number((Math.random() * 5 - 2.5).toFixed(2)),
                volume: `${(Math.abs(hash) % 100 + 1).toFixed(1)}M`,
                marketCap: `${(Math.abs(hash) % 20 / 10 + 0.1).toFixed(1)}T`,
                sector: 'Other'
            };

            setStocks(prev => [...prev, newStock]);
            return newStock;
        }
    };

    // Helper function to format market cap
    const formatMarketCap = (marketCap) => {
        if (marketCap >= 1e12) {
            return `${(marketCap / 1e12).toFixed(1)}T`;
        } else if (marketCap >= 1e9) {
            return `${(marketCap / 1e9).toFixed(0)}B`;
        } else if (marketCap >= 1e6) {
            return `${(marketCap / 1e6).toFixed(0)}M`;
        }
        return 'N/A';
    };

    const depositFunds = async (amount) => {
        try {
            const { balance } = await api.market.deposit(amount);
            setBalance(balance);
        } catch (error) {
            throw error;
        }
    };

    return (
        <MarketContext.Provider value={{ stocks, watchlist, toggleWatchlist, portfolio, balance, executeOrder, orders, alerts, addAlert, removeAlert, searchStock, depositFunds }}>
            {children}
        </MarketContext.Provider>
    );
};
