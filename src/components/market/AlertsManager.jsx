import { useState } from 'react';
import { useMarket } from '../../context/MarketContextDefinition';
import Card, { CardHeader, CardTitle, CardContent } from '../ui/Card';
import Button from '../ui/Button';
import Input from '../ui/Input';
import SearchableSelect from '../ui/SearchableSelect';
import { Bell, Trash2, BellRing } from 'lucide-react';
import clsx from 'clsx';

const AlertsManager = () => {
    const { stocks, alerts, addAlert, removeAlert } = useMarket();
    const [symbol, setSymbol] = useState(stocks[0].symbol);
    const [price, setPrice] = useState('');
    const [condition, setCondition] = useState('ABOVE');

    const handleSubmit = (e) => {
        e.preventDefault();
        if (price) {
            addAlert(symbol, Number(price), condition);
            setPrice('');
        }
    };

    return (
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <Bell className="w-5 h-5 text-primary" />
                    Price Alerts
                </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <label className="text-sm font-medium">Symbol</label>
                            <SearchableSelect
                                options={stocks.map(s => ({ value: s.symbol, label: `${s.symbol} - ${s.name}` }))}
                                value={symbol}
                                onChange={setSymbol}
                                placeholder="Select stock..."
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-medium">Condition</label>
                            <select
                                className="w-full h-10 rounded-md border border-input bg-background px-3 py-2 text-sm"
                                value={condition}
                                onChange={(e) => setCondition(e.target.value)}
                            >
                                <option value="ABOVE">Above</option>
                                <option value="BELOW">Below</option>
                            </select>
                        </div>
                    </div>
                    <div className="space-y-2">
                        <label className="text-sm font-medium">Target Price</label>
                        <Input
                            type="number"
                            step="0.01"
                            placeholder="0.00"
                            value={price}
                            onChange={(e) => setPrice(e.target.value)}
                        />
                    </div>
                    <Button type="submit" className="w-full">Set Alert</Button>
                </form>

                <div className="space-y-2">
                    <h4 className="text-sm font-semibold text-muted-foreground">Active Alerts</h4>
                    {alerts.length === 0 && <p className="text-xs text-muted-foreground">No active alerts</p>}
                    <div className="space-y-2">
                        {alerts.map(alert => (
                            <div key={alert.id} className={clsx(
                                "flex items-center justify-between p-3 rounded-lg border transition-colors",
                                alert.triggered ? "bg-secondary/50 border-transparent opacity-50" : "bg-card border-border"
                            )}>
                                <div className="flex items-center gap-3">
                                    {alert.triggered ? <BellRing className="w-4 h-4 text-muted-foreground" /> : <Bell className="w-4 h-4 text-primary" />}
                                    <div>
                                        <div className="font-bold text-sm">{alert.symbol}</div>
                                        <div className="text-xs text-muted-foreground">
                                            {alert.condition === 'ABOVE' ? 'Above' : 'Below'} ${alert.price}
                                        </div>
                                    </div>
                                </div>
                                <Button variant="ghost" size="icon" onClick={() => removeAlert(alert.id)} className="h-8 w-8 text-destructive hover:text-destructive">
                                    <Trash2 className="w-4 h-4" />
                                </Button>
                            </div>
                        ))}
                    </div>
                </div>
            </CardContent>
        </Card>
    );
};

export default AlertsManager;
