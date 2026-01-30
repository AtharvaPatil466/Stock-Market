import { useMarket } from '../../context/MarketContextDefinition';
import Card, { CardHeader, CardTitle, CardContent } from '../ui/Card';
import Badge from '../ui/Badge';
import { ArrowUpRight, ArrowDownRight, Clock } from 'lucide-react';

const OrderHistory = () => {
    const { orders } = useMarket();

    return (
        <Card>
            <CardHeader>
                <CardTitle>Order History</CardTitle>
            </CardHeader>
            <CardContent>
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead>
                            <tr className="border-b border-border text-left text-sm text-muted-foreground">
                                <th className="pb-3 font-medium">Date</th>
                                <th className="pb-3 font-medium">Symbol</th>
                                <th className="pb-3 font-medium">Type</th>
                                <th className="pb-3 font-medium text-right">Qty</th>
                                <th className="pb-3 font-medium text-right">Price</th>
                                <th className="pb-3 font-medium text-right">Total</th>
                                <th className="pb-3 font-medium text-right">Status</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-border">
                            {orders.map((order) => (
                                <tr key={order.id} className="group hover:bg-accent/30 transition-colors">
                                    <td className="py-4 text-sm text-muted-foreground">
                                        {new Date(order.date).toLocaleString()}
                                    </td>
                                    <td className="py-4 font-bold">{order.symbol}</td>
                                    <td className="py-4">
                                        <Badge
                                            variant={
                                                order.type === 'BUY' || order.type === 'COVER' ? 'success' : 'destructive'
                                            }
                                            className="text-[10px]"
                                        >
                                            {order.type}
                                        </Badge>
                                    </td>
                                    <td className="py-4 text-right font-mono">{order.quantity}</td>
                                    <td className="py-4 text-right font-mono">${order.price.toFixed(2)}</td>
                                    <td className="py-4 text-right font-mono">${(order.quantity * order.price).toFixed(2)}</td>
                                    <td className="py-4 text-right">
                                        <Badge variant="outline" className="text-[10px] bg-secondary/50">FILLED</Badge>
                                    </td>
                                </tr>
                            ))}
                            {orders.length === 0 && (
                                <tr>
                                    <td colSpan="7" className="py-8 text-center text-muted-foreground">
                                        No orders found.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </CardContent>
        </Card>
    );
};

export default OrderHistory;
