import { useState } from 'react';
import { useMarket } from '../context/MarketContextDefinition';
import Card, { CardHeader, CardTitle, CardContent } from '../components/ui/Card';
import Button from '../components/ui/Button';
import SearchableSelect from '../components/ui/SearchableSelect';
import { ArrowRightLeft, Check } from 'lucide-react';
import clsx from 'clsx';

const Compare = () => {
    const { stocks } = useMarket();
    const [stock1, setStock1] = useState(stocks[0]);
    const [stock2, setStock2] = useState(stocks[1]);

    const metrics = [
        { label: 'Price', key: 'price', format: (v) => `$${v.toFixed(2)}` },
        { label: 'Change', key: 'changePercent', format: (v) => `${v > 0 ? '+' : ''}${v}%`, color: true },
        { label: 'Market Cap', key: 'marketCap' },
        { label: 'Volume', key: 'volume' },
        { label: 'P/E Ratio', key: 'pe', getValue: () => "24.5" }, // Mock data
        { label: 'Div Yield', key: 'yield', getValue: () => "0.5%" }, // Mock data
    ];

    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold flex items-center gap-3">
                <ArrowRightLeft className="w-8 h-8 text-primary" />
                Compare Stocks
            </h1>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Stock 1 Selector */}
                <Card>
                    <CardHeader>
                        <CardTitle>Stock A</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <SearchableSelect
                            options={stocks.map(s => ({ value: s.symbol, label: `${s.symbol} - ${s.name}` }))}
                            value={stock1.symbol}
                            onChange={(val) => setStock1(stocks.find(s => s.symbol === val))}
                            placeholder="Select Stock A..."
                        />
                    </CardContent>
                </Card>

                {/* Stock 2 Selector */}
                <Card>
                    <CardHeader>
                        <CardTitle>Stock B</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <SearchableSelect
                            options={stocks.map(s => ({ value: s.symbol, label: `${s.symbol} - ${s.name}` }))}
                            value={stock2.symbol}
                            onChange={(val) => setStock2(stocks.find(s => s.symbol === val))}
                            placeholder="Select Stock B..."
                        />
                    </CardContent>
                </Card>
            </div>

            {/* Comparison Table */}
            <Card>
                <CardContent className="p-0">
                    <table className="w-full">
                        <thead>
                            <tr className="bg-secondary/30">
                                <th className="p-4 text-left w-1/3 text-muted-foreground font-medium">Metric</th>
                                <th className="p-4 text-center w-1/3 font-bold text-xl">{stock1.symbol}</th>
                                <th className="p-4 text-center w-1/3 font-bold text-xl">{stock2.symbol}</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-border">
                            {metrics.map((metric) => {
                                const val1 = metric.getValue ? metric.getValue(stock1) : stock1[metric.key];
                                const val2 = metric.getValue ? metric.getValue(stock2) : stock2[metric.key];

                                // Determine winner for color coding (simplified)
                                const num1 = parseFloat(String(val1).replace(/[^0-9.-]+/g, ""));
                                const num2 = parseFloat(String(val2).replace(/[^0-9.-]+/g, ""));
                                const win1 = num1 > num2;
                                const win2 = num2 > num1;

                                return (
                                    <tr key={metric.label} className="hover:bg-accent/10">
                                        <td className="p-4 font-medium text-muted-foreground">{metric.label}</td>
                                        <td className={clsx("p-4 text-center font-mono text-lg",
                                            metric.color && (parseFloat(val1) >= 0 ? "text-success" : "text-destructive"),
                                            win1 && !metric.color && "text-primary font-bold"
                                        )}>
                                            {metric.format ? metric.format(val1) : val1}
                                            {win1 && !metric.color && <Check className="inline w-4 h-4 ml-2" />}
                                        </td>
                                        <td className={clsx("p-4 text-center font-mono text-lg",
                                            metric.color && (parseFloat(val2) >= 0 ? "text-success" : "text-destructive"),
                                            win2 && !metric.color && "text-primary font-bold"
                                        )}>
                                            {metric.format ? metric.format(val2) : val2}
                                            {win2 && !metric.color && <Check className="inline w-4 h-4 ml-2" />}
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </CardContent>
            </Card>
        </div>
    );
};

export default Compare;
