import Card, { CardHeader, CardTitle, CardContent } from '../ui/Card';
import { useMarket } from '../../context/MarketContextDefinition';
import { ArrowUpRight, ArrowDownLeft } from 'lucide-react';
import clsx from 'clsx';

const RecentActivity = () => {
    const { orders } = useMarket();

    // Get last 5 orders
    const recentOrders = [...orders].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 5);

    return (
        <Card>
            <CardHeader>
                <CardTitle>Recent Activity</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
                {recentOrders.length === 0 ? (
                    <p className="text-muted-foreground text-sm">No recent activity.</p>
                ) : (
                    recentOrders.map(order => {
                        const isBuy = order.type === 'BUY';
                        return (
                            <div key={order.id} className="flex items-center justify-between p-3 hover:bg-accent/50 rounded-lg transition-colors">
                                <div className="flex items-center gap-3">
                                    <div className={clsx(
                                        "w-10 h-10 rounded-full flex items-center justify-center",
                                        isBuy ? "bg-success/10 text-success" : "bg-destructive/10 text-destructive"
                                    )}>
                                        {isBuy ? <ArrowDownLeft className="w-5 h-5" /> : <ArrowUpRight className="w-5 h-5" />}
                                    </div>
                                    <div>
                                        <p className="font-semibold">{order.symbol}</p>
                                        <p className="text-xs text-muted-foreground">
                                            {new Date(order.date).toLocaleDateString()} • {order.type}
                                        </p>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <p className="font-medium">
                                        {isBuy ? "-" : "+"}${(order.price * order.quantity).toLocaleString()}
                                    </p>
                                    <p className="text-xs text-muted-foreground">
                                        {order.quantity} shares @ ${order.price}
                                    </p>
                                </div>
                            </div>
                        );
                    })
                )}
            </CardContent>
        </Card>
    );
};

export default RecentActivity;
