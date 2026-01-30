import { useState, useEffect } from 'react';
import { Newspaper, ExternalLink, Clock, AlertCircle } from 'lucide-react';
import Card, { CardHeader, CardTitle, CardContent } from '../ui/Card';
import Badge from '../ui/Badge';
import { api } from '../../services/api';

const NewsFeed = ({ symbol }) => {
    const [news, setNews] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchNews = async () => {
            if (!symbol) return;

            setIsLoading(true);
            setError(null);
            try {
                const data = await api.market.getNews(symbol);
                // Transform yahoo finance news format to our UI format if needed
                // Yahoo finance returns: { title, link, publisher, providerPublishTime, type, uuid }
                const formattedNews = data.map((item, index) => {
                    // Calculate relative time
                    const publishDate = new Date(item.providerPublishTime * 1000);
                    const now = new Date();
                    const diffInMinutes = Math.floor((now - publishDate) / 60000);

                    let timeStr;
                    if (diffInMinutes < 60) timeStr = `${diffInMinutes}m ago`;
                    else if (diffInMinutes < 1440) timeStr = `${Math.floor(diffInMinutes / 60)}h ago`;
                    else timeStr = `${Math.floor(diffInMinutes / 1440)}d ago`;

                    return {
                        id: item.uuid || index,
                        title: item.title,
                        source: item.publisher || 'Unknown',
                        time: timeStr,
                        link: item.link,
                        sentiment: 'neutral' // Yahoo doesn't provide sentiment, defaulting to neutral
                    };
                });
                setNews(formattedNews);
            } catch (err) {
                console.error("Failed to fetch news:", err);
                setError("Failed to load news");
            } finally {
                setIsLoading(false);
            }
        };

        fetchNews();
    }, [symbol]);

    if (isLoading) {
        return (
            <Card className="h-full">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Newspaper className="w-5 h-5 text-primary" />
                        News for {symbol}
                    </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    {[1, 2, 3].map((i) => (
                        <div key={i} className="animate-pulse flex flex-col gap-2 p-3">
                            <div className="h-4 bg-secondary rounded w-3/4"></div>
                            <div className="h-3 bg-secondary rounded w-1/2"></div>
                        </div>
                    ))}
                </CardContent>
            </Card>
        );
    }

    if (error) {
        return (
            <Card className="h-full">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Newspaper className="w-5 h-5 text-primary" />
                        News for {symbol}
                    </CardTitle>
                </CardHeader>
                <CardContent className="flex flex-col items-center justify-center py-8 text-muted-foreground">
                    <AlertCircle className="w-8 h-8 mb-2 opacity-50" />
                    <p>{error}</p>
                </CardContent>
            </Card>
        );
    }

    return (
        <Card className="h-full">
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <Newspaper className="w-5 h-5 text-primary" />
                    News for {symbol}
                </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
                {news.length === 0 ? (
                    <div className="text-center py-8 text-muted-foreground">
                        No recent news found for {symbol}
                    </div>
                ) : (
                    news.map((item) => (
                        <a
                            key={item.id}
                            href={item.link}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="group flex flex-col gap-1 p-3 rounded-lg hover:bg-secondary/50 transition-colors border border-transparent hover:border-border/50 cursor-pointer block"
                        >
                            <div className="flex justify-between items-start gap-2">
                                <h4 className="font-medium text-sm leading-snug group-hover:text-primary transition-colors line-clamp-2">
                                    {item.title}
                                </h4>
                            </div>
                            <div className="flex justify-between items-center mt-1">
                                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                    <span className="font-semibold text-foreground/80">{item.source}</span>
                                    <span>•</span>
                                    <span className="flex items-center gap-1">
                                        <Clock className="w-3 h-3" />
                                        {item.time}
                                    </span>
                                </div>
                                <ExternalLink className="w-3 h-3 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                            </div>
                        </a>
                    ))
                )}
            </CardContent>
        </Card>
    );
};

export default NewsFeed;
