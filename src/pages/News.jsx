import Card, { CardHeader, CardTitle, CardContent } from '../components/ui/Card';
import Badge from '../components/ui/Badge';
import { Newspaper, Clock, ExternalLink, TrendingUp, TrendingDown } from 'lucide-react';

const News = () => {
    const newsItems = [
        {
            id: 1,
            title: "Fed Signals Potential Rate Cuts in Late 2024",
            source: "Financial Times",
            time: "2 hours ago",
            category: "Economy",
            sentiment: "positive",
            summary: "Federal Reserve officials have indicated that inflation data is moving in the right direction, opening the door for potential interest rate cuts later this year."
        },
        {
            id: 2,
            title: "Tech Giants Report Mixed Earnings as AI Spending Surges",
            source: "Bloomberg",
            time: "4 hours ago",
            category: "Technology",
            sentiment: "neutral",
            summary: "While revenue growth remains strong, increased capital expenditure on AI infrastructure is weighing on short-term margins for major tech companies."
        },
        {
            id: 3,
            title: "Oil Prices Dip Below $80 Amid Demand Concerns",
            source: "Reuters",
            time: "5 hours ago",
            category: "Energy",
            sentiment: "negative",
            summary: "Global economic slowdown fears continue to pressure oil markets, with crude prices falling to their lowest level in three months."
        },
        {
            id: 4,
            title: "Tesla Announces New Battery Technology Breakthrough",
            source: "TechCrunch",
            time: "6 hours ago",
            category: "Automotive",
            sentiment: "positive",
            summary: "Tesla's new battery cell design promises 20% more range and faster charging times, potentially revolutionizing the EV market."
        },
        {
            id: 5,
            title: "Regulatory Scrutiny Increases for Crypto Exchanges",
            source: "CNBC",
            time: "8 hours ago",
            category: "Crypto",
            sentiment: "negative",
            summary: "New regulations proposed by the SEC could impose stricter compliance requirements on cryptocurrency exchanges operating in the US."
        }
    ];

    return (
        <div className="space-y-6">
            <div className="flex items-center gap-3">
                <div className="p-3 rounded-xl bg-gradient-to-br from-primary to-blue-600 shadow-lg shadow-primary/20">
                    <Newspaper className="w-8 h-8 text-white" />
                </div>
                <div>
                    <h1 className="text-3xl font-bold">Market News</h1>
                    <p className="text-muted-foreground">Latest updates from the financial world</p>
                </div>
            </div>

            <div className="grid grid-cols-1 gap-4">
                {newsItems.map((item) => (
                    <Card key={item.id} className="hover:bg-accent/5 transition-colors group">
                        <CardContent className="p-6">
                            <div className="flex flex-col md:flex-row gap-4 justify-between">
                                <div className="space-y-2 flex-1">
                                    <div className="flex items-center gap-2 text-xs text-muted-foreground mb-1">
                                        <Badge variant="outline" className="text-xs font-normal">{item.source}</Badge>
                                        <span>•</span>
                                        <span className="flex items-center gap-1">
                                            <Clock className="w-3 h-3" />
                                            {item.time}
                                        </span>
                                        <span>•</span>
                                        <Badge variant="secondary" className="text-xs">{item.category}</Badge>
                                    </div>

                                    <h3 className="text-xl font-semibold group-hover:text-primary transition-colors">
                                        {item.title}
                                    </h3>

                                    <p className="text-muted-foreground text-sm leading-relaxed">
                                        {item.summary}
                                    </p>
                                </div>

                                <div className="flex flex-col justify-between items-end gap-4 min-w-[100px]">
                                    {item.sentiment === 'positive' && <TrendingUp className="w-5 h-5 text-success" />}
                                    {item.sentiment === 'negative' && <TrendingDown className="w-5 h-5 text-destructive" />}
                                    {item.sentiment === 'neutral' && <div className="w-5 h-5" />}

                                    <button className="text-sm font-medium text-primary flex items-center gap-1 hover:underline">
                                        Read more <ExternalLink className="w-3 h-3" />
                                    </button>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </div>
        </div>
    );
};

export default News;
