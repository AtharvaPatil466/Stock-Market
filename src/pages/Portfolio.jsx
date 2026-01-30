import { useState, useMemo } from 'react';
import { useMarket } from '../context/MarketContextDefinition';
import Card, { CardContent, CardHeader, CardTitle } from '../components/ui/Card';
import Badge from '../components/ui/Badge';
import Input from '../components/ui/Input';
import OrderHistory from '../components/trading/OrderHistory';
import PortfolioOptimizer from '../components/trading/PortfolioOptimizer';
import PortfolioBreakdown from '../components/portfolio/PortfolioBreakdown';
import Sparkline from '../components/ui/Sparkline';
import { calculatePortfolioBeta, calculateSharpeRatio, calculateVolatility, calculateRiskScore, generateSparklineData } from '../utils/analytics';
import { PieChart, Wallet, TrendingUp, TrendingDown, Search, ArrowUpDown, ArrowUp, ArrowDown, Activity, Zap, BarChart2 } from 'lucide-react';
import clsx from 'clsx';

const Portfolio = () => {
    const { portfolio, stocks, balance } = useMarket();
    const [searchTerm, setSearchTerm] = useState('');
    const [sortConfig, setSortConfig] = useState({ key: 'symbol', direction: 'asc' });

    // Calculate portfolio stats
    const portfolioValue = portfolio.reduce((acc, pos) => {
        const stock = stocks.find(s => s.symbol === pos.symbol);
        const currentPrice = stock ? stock.price : pos.avgPrice;
        return acc + (pos.quantity * currentPrice);
    }, 0);

    const totalValue = portfolioValue + balance;
    const totalInvested = portfolio.reduce((acc, pos) => acc + (pos.quantity * pos.avgPrice), 0);
    const totalPnL = portfolioValue - totalInvested;
    const totalPnLPercent = totalInvested > 0 ? (totalPnL / totalInvested) * 100 : 0;

    // Analytics Metrics
    const beta = useMemo(() => calculatePortfolioBeta(portfolio), [portfolio]);
    const sharpe = useMemo(() => calculateSharpeRatio(portfolio), [portfolio]);
    const volatility = useMemo(() => calculateVolatility(portfolio), [portfolio]);

    // Simulated Sparkline Data
    const balanceHistory = useMemo(() => generateSparklineData('up'), []);
    const pnlHistory = useMemo(() => generateSparklineData(totalPnL >= 0 ? 'up' : 'down'), [totalPnL]);

    // Cash % Calculation
    const cashPercent = totalValue > 0 ? (balance / totalValue) * 100 : 0;
    const investedPercent = 100 - cashPercent;

    // Process, Filter, and Sort Portfolio Data
    const processedPortfolio = useMemo(() => {
        let data = portfolio.map(pos => {
            const stock = stocks.find(s => s.symbol === pos.symbol);
            const currentPrice = stock ? stock.price : pos.avgPrice;
            const currentValue = pos.quantity * currentPrice;
            const costBasis = pos.quantity * pos.avgPrice;

            const pnl = pos.type === 'LONG'
                ? currentValue - costBasis
                : costBasis - currentValue;

            const pnlPercent = (pnl / costBasis) * 100;
            const riskScore = calculateRiskScore(pos.symbol);

            return {
                ...pos,
                name: stock ? stock.name : '',
                currentPrice,
                currentValue,
                pnl,
                pnlPercent,
                riskScore
            };
        });

        // Filter
        if (searchTerm) {
            const lowerTerm = searchTerm.toLowerCase();
            data = data.filter(item =>
                item.symbol.toLowerCase().includes(lowerTerm) ||
                item.name.toLowerCase().includes(lowerTerm)
            );
        }

        // Sort
        data.sort((a, b) => {
            if (a[sortConfig.key] < b[sortConfig.key]) {
                return sortConfig.direction === 'asc' ? -1 : 1;
            }
            if (a[sortConfig.key] > b[sortConfig.key]) {
                return sortConfig.direction === 'asc' ? 1 : -1;
            }
            return 0;
        });

        return data;
    }, [portfolio, stocks, searchTerm, sortConfig]);

    const handleSort = (key) => {
        let direction = 'asc';
        if (sortConfig.key === key && sortConfig.direction === 'asc') {
            direction = 'desc';
        }
        setSortConfig({ key, direction });
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <h1 className="text-2xl font-bold">Portfolio Analytics</h1>
                <div className="flex items-center gap-4 text-sm text-muted-foreground bg-card border border-border px-4 py-2 rounded-lg">
                    <div className="flex items-center gap-2">
                        <Activity className="w-4 h-4 text-primary" />
                        <span>Beta: <span className="font-mono font-medium text-foreground">{beta.toFixed(2)}</span></span>
                    </div>
                    <div className="w-px h-4 bg-border" />
                    <div className="flex items-center gap-2">
                        <Zap className="w-4 h-4 text-yellow-500" />
                        <span>Sharpe: <span className="font-mono font-medium text-foreground">{sharpe}</span></span>
                    </div>
                    <div className="w-px h-4 bg-border" />
                    <div className="flex items-center gap-2">
                        <BarChart2 className="w-4 h-4 text-blue-500" />
                        <span>Vol: <span className="font-mono font-medium text-foreground">{volatility}%</span></span>
                    </div>
                </div>
            </div>

            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Card className="bg-gradient-to-br from-card to-primary/5">
                    <CardContent className="pt-6">
                        <div className="flex items-center justify-between mb-2">
                            <span className="text-sm text-muted-foreground">Total Balance</span>
                            <Wallet className="w-5 h-5 text-primary" />
                        </div>
                        <div className="flex items-end justify-between">
                            <div>
                                <div className="text-2xl font-bold">${totalValue.toFixed(2)}</div>
                                <div className="text-sm text-muted-foreground">Cash: ${balance.toFixed(2)}</div>
                            </div>
                            <Sparkline data={balanceHistory} color="hsl(var(--primary))" />
                        </div>

                        {/* Cash Bar */}
                        <div className="mt-4 pt-4 border-t border-border/50">
                            <div className="flex justify-between text-xs mb-1">
                                <span className="text-muted-foreground">Cash Allocation</span>
                                <span className="font-medium">{cashPercent.toFixed(1)}%</span>
                            </div>
                            <div className="h-2 bg-secondary rounded-full overflow-hidden flex">
                                <div
                                    className="h-full bg-primary/50"
                                    style={{ width: `${cashPercent}%` }}
                                    title={`Cash: ${cashPercent.toFixed(1)}%`}
                                />
                                <div
                                    className="h-full bg-success/50"
                                    style={{ width: `${investedPercent}%` }}
                                    title={`Invested: ${investedPercent.toFixed(1)}%`}
                                />
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardContent className="pt-6">
                        <div className="flex items-center justify-between mb-2">
                            <span className="text-sm text-muted-foreground">Total P&L</span>
                            <TrendingUp className={clsx("w-5 h-5", totalPnL >= 0 ? "text-success" : "text-destructive")} />
                        </div>
                        <div className="flex items-end justify-between">
                            <div>
                                <div className={clsx("text-2xl font-bold", totalPnL >= 0 ? "text-success" : "text-destructive")}>
                                    {totalPnL >= 0 ? "+" : ""}{totalPnL.toFixed(2)}
                                </div>
                                <div className={clsx("text-sm", totalPnL >= 0 ? "text-success" : "text-destructive")}>
                                    {totalPnL >= 0 ? "+" : ""}{totalPnLPercent.toFixed(2)}%
                                </div>
                            </div>
                            <Sparkline data={pnlHistory} color={totalPnL >= 0 ? "hsl(var(--success))" : "hsl(var(--destructive))"} />
                        </div>
                        <div className="mt-4 pt-4 border-t border-border/50">
                            <div className="flex justify-between text-xs">
                                <span className="text-muted-foreground">Daily P&L</span>
                                <span className={clsx("font-medium", totalPnL >= 0 ? "text-success" : "text-destructive")}>
                                    {/* Simulated Daily P&L for demo */}
                                    {totalPnL >= 0 ? "+" : ""}${(totalPnL * 0.1).toFixed(2)}
                                </span>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardContent className="pt-6">
                        <div className="flex items-center justify-between mb-2">
                            <span className="text-sm text-muted-foreground">Invested Value</span>
                            <PieChart className="w-5 h-5 text-blue-500" />
                        </div>
                        <div className="text-2xl font-bold">${portfolioValue.toFixed(2)}</div>
                        <div className="text-sm text-muted-foreground">{portfolio.length} Positions</div>

                        <div className="mt-6 grid grid-cols-2 gap-2 text-xs">
                            <div className="bg-secondary/50 p-2 rounded">
                                <div className="text-muted-foreground">Avg Risk</div>
                                <div className="font-bold text-orange-500">
                                    {(processedPortfolio.reduce((acc, p) => acc + p.riskScore, 0) / (processedPortfolio.length || 1)).toFixed(1)}/10
                                </div>
                            </div>
                            <div className="bg-secondary/50 p-2 rounded">
                                <div className="text-muted-foreground">Diversity</div>
                                <div className="font-bold text-blue-500">High</div>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Holdings Table & Breakdown */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2">
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between">
                            <CardTitle>Holdings</CardTitle>
                            <div className="relative w-64">
                                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                                <Input
                                    placeholder="Search holdings..."
                                    className="pl-9 h-9"
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                />
                            </div>
                        </CardHeader>
                        <CardContent>
                            <div className="overflow-x-auto">
                                <table className="w-full">
                                    <thead>
                                        <tr className="border-b border-border text-left text-sm text-muted-foreground">
                                            <th className="pb-3 font-medium cursor-pointer hover:text-foreground transition-colors" onClick={() => handleSort('symbol')}>
                                                <div className="flex items-center">Symbol <SortIcon column="symbol" sortConfig={sortConfig} /></div>
                                            </th>
                                            <th className="pb-3 font-medium cursor-pointer hover:text-foreground transition-colors" onClick={() => handleSort('type')}>
                                                <div className="flex items-center">Type <SortIcon column="type" sortConfig={sortConfig} /></div>
                                            </th>
                                            <th className="pb-3 font-medium text-right cursor-pointer hover:text-foreground transition-colors" onClick={() => handleSort('quantity')}>
                                                <div className="flex items-center justify-end">Qty <SortIcon column="quantity" sortConfig={sortConfig} /></div>
                                            </th>
                                            <th className="pb-3 font-medium text-right cursor-pointer hover:text-foreground transition-colors" onClick={() => handleSort('avgPrice')}>
                                                <div className="flex items-center justify-end">Avg Price <SortIcon column="avgPrice" sortConfig={sortConfig} /></div>
                                            </th>
                                            <th className="pb-3 font-medium text-right cursor-pointer hover:text-foreground transition-colors" onClick={() => handleSort('currentPrice')}>
                                                <div className="flex items-center justify-end">Current <SortIcon column="currentPrice" sortConfig={sortConfig} /></div>
                                            </th>
                                            <th className="pb-3 font-medium text-right cursor-pointer hover:text-foreground transition-colors" onClick={() => handleSort('currentValue')}>
                                                <div className="flex items-center justify-end">Value <SortIcon column="currentValue" sortConfig={sortConfig} /></div>
                                            </th>
                                            <th className="pb-3 font-medium text-right cursor-pointer hover:text-foreground transition-colors" onClick={() => handleSort('pnl')}>
                                                <div className="flex items-center justify-end">P&L <SortIcon column="pnl" sortConfig={sortConfig} /></div>
                                            </th>
                                            <th className="pb-3 font-medium text-right cursor-pointer hover:text-foreground transition-colors" onClick={() => handleSort('riskScore')}>
                                                <div className="flex items-center justify-end">Risk <SortIcon column="riskScore" sortConfig={sortConfig} /></div>
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-border">
                                        {processedPortfolio.map((pos) => {
                                            const isPositive = pos.pnl >= 0;

                                            return (
                                                <tr key={pos.symbol} className="group hover:bg-accent/30 transition-colors">
                                                    <td className="py-4 font-bold">{pos.symbol}</td>
                                                    <td className="py-4">
                                                        <Badge variant={pos.type === 'LONG' ? 'success' : 'destructive'} className="text-[10px]">
                                                            {pos.type}
                                                        </Badge>
                                                    </td>
                                                    <td className="py-4 text-right font-mono">{pos.quantity}</td>
                                                    <td className="py-4 text-right font-mono">${pos.avgPrice.toFixed(2)}</td>
                                                    <td className="py-4 text-right font-mono">${pos.currentPrice.toFixed(2)}</td>
                                                    <td className="py-4 text-right font-mono">${pos.currentValue.toFixed(2)}</td>
                                                    <td className="py-4 text-right">
                                                        <div className={clsx("font-bold", isPositive ? "text-success" : "text-destructive")}>
                                                            {isPositive ? "+" : ""}{pos.pnl.toFixed(2)}
                                                        </div>
                                                        <div className={clsx("text-xs", isPositive ? "text-success" : "text-destructive")}>
                                                            {isPositive ? "+" : ""}{pos.pnlPercent.toFixed(2)}%
                                                        </div>
                                                    </td>
                                                    <td className="py-4 text-right">
                                                        <Badge variant={pos.riskScore > 7 ? "destructive" : pos.riskScore > 4 ? "warning" : "success"} className="text-[10px]">
                                                            {pos.riskScore}/10
                                                        </Badge>
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                        {portfolio.length === 0 && (
                                            <tr>
                                                <td colSpan="7" className="py-8 text-center text-muted-foreground">
                                                    No open positions. Start trading to see your portfolio here.
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                <div>
                    <PortfolioBreakdown />
                </div>
            </div>

            <OrderHistory />
        </div>
    );
};

const SortIcon = ({ column, sortConfig }) => {
    if (sortConfig.key !== column) return <ArrowUpDown className="w-4 h-4 ml-1 text-muted-foreground/50" />;
    return sortConfig.direction === 'asc'
        ? <ArrowUp className="w-4 h-4 ml-1 text-primary" />
        : <ArrowDown className="w-4 h-4 ml-1 text-primary" />;
};

export default Portfolio;
