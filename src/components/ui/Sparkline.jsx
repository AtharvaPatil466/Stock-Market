import { LineChart, Line, ResponsiveContainer } from 'recharts';

const Sparkline = ({ data, color = "#8884d8" }) => {
    // Transform simple array to object array if needed
    const chartData = data.map(val => (typeof val === 'object' ? val : { value: val }));

    return (
        <div className="h-[40px] w-[100px]">
            <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData}>
                    <Line
                        type="monotone"
                        dataKey="value"
                        stroke={color}
                        strokeWidth={2}
                        dot={false}
                        isAnimationActive={false}
                    />
                </LineChart>
            </ResponsiveContainer>
        </div>
    );
};

export default Sparkline;
