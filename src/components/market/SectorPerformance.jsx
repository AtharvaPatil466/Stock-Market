import Card, { CardHeader, CardTitle, CardContent } from '../ui/Card';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';

const SECTORS = [
    { name: 'Technology', value: 2.5 },
    { name: 'Healthcare', value: 1.2 },
    { name: 'Finance', value: 0.8 },
    { name: 'Consumer', value: -0.5 },
    { name: 'Energy', value: -1.2 },
    { name: 'Utilities', value: 0.3 },
    { name: 'Real Estate', value: -0.8 },
];

const SectorPerformance = () => {
    return (
        <Card className="h-full">
            <CardHeader>
                <CardTitle>Sector Performance</CardTitle>
            </CardHeader>
            <CardContent className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={SECTORS} layout="vertical" margin={{ top: 5, right: 30, left: 40, bottom: 5 }}>
                        <XAxis type="number" hide />
                        <YAxis type="category" dataKey="name" width={100} tick={{ fontSize: 12 }} />
                        <Tooltip
                            contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))', color: 'hsl(var(--foreground))' }}
                            cursor={{ fill: 'hsl(var(--muted)/0.2)' }}
                        />
                        <Bar dataKey="value" radius={[0, 4, 4, 0]}>
                            {SECTORS.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={entry.value >= 0 ? '#10B981' : '#EF4444'} />
                            ))}
                        </Bar>
                    </BarChart>
                </ResponsiveContainer>
            </CardContent>
        </Card>
    );
};

export default SectorPerformance;
