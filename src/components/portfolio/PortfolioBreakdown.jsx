import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import Card, { CardHeader, CardTitle, CardContent } from '../ui/Card';
import { useMarket } from '../../context/MarketContextDefinition';

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8', '#82ca9d'];

const PortfolioBreakdown = () => {
    const { portfolio, stocks } = useMarket();

    const data = portfolio.map(pos => {
        const stock = stocks.find(s => s.symbol === pos.symbol);
        const currentPrice = stock ? stock.price : pos.avgPrice;
        return {
            name: pos.symbol,
            value: pos.quantity * currentPrice
        };
    }).filter(item => item.value > 0);

    return (
        <Card className="h-full">
            <CardHeader>
                <CardTitle>Allocation by Symbol</CardTitle>
            </CardHeader>
            <CardContent className="h-[300px]">
                {data.length > 0 ? (
                    <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                            <Pie
                                data={data}
                                cx="50%"
                                cy="50%"
                                innerRadius={60}
                                outerRadius={80}
                                fill="#8884d8"
                                paddingAngle={5}
                                dataKey="value"
                                nameKey="name"
                                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                            >
                                {data.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                ))}
                            </Pie>
                            <Tooltip
                                formatter={(value) => `$${value.toFixed(2)}`}
                                contentStyle={{ backgroundColor: '#1f2937', borderColor: '#374151', color: '#f3f4f6' }}
                                itemStyle={{ color: '#f3f4f6' }}
                            />
                            <Legend />
                        </PieChart>
                    </ResponsiveContainer>
                ) : (
                    <div className="h-full flex items-center justify-center text-muted-foreground">
                        No positions to display
                    </div>
                )}
            </CardContent>
        </Card>
    );
};

export default PortfolioBreakdown;
