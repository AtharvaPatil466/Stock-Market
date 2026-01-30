import { useState, useEffect } from 'react';
import { api } from '../services/api';
import Card, { CardHeader, CardTitle, CardContent } from '../components/ui/Card';
import Badge from '../components/ui/Badge';
import { ArrowDownLeft, ArrowUpRight, DollarSign, RefreshCw } from 'lucide-react';

const TransactionHistory = () => {
    const [transactions, setTransactions] = useState([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchTransactions = async () => {
            try {
                const data = await api.market.getTransactions();
                setTransactions(data);
            } catch (error) {
                // Failed to fetch transactions
            } finally {
                setIsLoading(false);
            }
        };
        fetchTransactions();
    }, []);

    const getIcon = (type) => {
        switch (type) {
            case 'DEPOSIT':
            case 'SELL':
                return <ArrowDownLeft className="w-4 h-4 text-success" />;
            case 'BUY':
                return <ArrowUpRight className="w-4 h-4 text-destructive" />;
            default:
                return <RefreshCw className="w-4 h-4 text-muted-foreground" />;
        }
    };

    const getBadgeVariant = (type) => {
        switch (type) {
            case 'DEPOSIT':
                return 'success';
            case 'SELL':
                return 'success';
            case 'BUY':
                return 'destructive';
            default:
                return 'secondary';
        }
    };

    return (
        <div className="space-y-6 animate-fade-in">
            <div className="flex items-center justify-between">
                <h1 className="text-2xl font-bold">Transaction History</h1>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Recent Activity</CardTitle>
                </CardHeader>
                <CardContent>
                    {isLoading ? (
                        <div className="text-center py-8 text-muted-foreground">Loading transactions...</div>
                    ) : transactions.length === 0 ? (
                        <div className="text-center py-8 text-muted-foreground">No transactions found.</div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead>
                                    <tr className="border-b border-border text-left text-sm text-muted-foreground">
                                        <th className="pb-3 font-medium">Date</th>
                                        <th className="pb-3 font-medium">Type</th>
                                        <th className="pb-3 font-medium">Symbol</th>
                                        <th className="pb-3 font-medium text-right">Quantity</th>
                                        <th className="pb-3 font-medium text-right">Price</th>
                                        <th className="pb-3 font-medium text-right">Total</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-border">
                                    {transactions.map((tx) => (
                                        <tr key={tx.id} className="group hover:bg-accent/30 transition-colors">
                                            <td className="py-4 text-sm text-muted-foreground">
                                                {new Date(tx.date).toLocaleString()}
                                            </td>
                                            <td className="py-4">
                                                <Badge variant={getBadgeVariant(tx.type)} className="gap-1">
                                                    {getIcon(tx.type)}
                                                    {tx.type}
                                                </Badge>
                                            </td>
                                            <td className="py-4 font-bold">{tx.symbol}</td>
                                            <td className="py-4 text-right font-mono">
                                                {tx.type === 'DEPOSIT' ? '-' : tx.quantity}
                                            </td>
                                            <td className="py-4 text-right font-mono">
                                                ${tx.price.toFixed(2)}
                                            </td>
                                            <td className="py-4 text-right font-bold">
                                                ${(tx.price * tx.quantity).toFixed(2)}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    );
};

export default TransactionHistory;
