// Mock data generation and calculation utilities for portfolio analytics

export const calculatePortfolioBeta = (portfolio) => {
    // In a real app, this would be calculated against a benchmark (e.g., SPY)
    // Here we simulate it based on the asset mix
    if (!portfolio || portfolio.length === 0) return 1.0;

    const weightedBeta = portfolio.reduce((acc, pos) => {
        // Simulate beta based on symbol hash
        const hash = pos.symbol.split('').reduce((a, b) => a + b.charCodeAt(0), 0);
        const simulatedBeta = (hash % 150) / 100 + 0.5; // Range 0.5 - 2.0
        return acc + (simulatedBeta * (pos.quantity * pos.avgPrice)); // Weighted by cost basis for simplicity
    }, 0);

    const totalInvested = portfolio.reduce((acc, pos) => acc + (pos.quantity * pos.avgPrice), 0);
    return totalInvested > 0 ? weightedBeta / totalInvested : 1.0;
};

export const calculateSharpeRatio = (portfolio) => {
    // Simulate Sharpe Ratio: (Return - RiskFree) / Volatility
    // Range typically 0.5 - 3.0
    if (!portfolio || portfolio.length === 0) return 0;

    // Deterministic simulation based on portfolio composition
    const hash = portfolio.reduce((acc, pos) => acc + pos.symbol.charCodeAt(0), 0);
    return ((hash % 250) / 100 + 0.5).toFixed(2);
};

export const calculateVolatility = (portfolio) => {
    // Annualized volatility simulation
    // Range typically 10% - 50%
    if (!portfolio || portfolio.length === 0) return 0;

    const hash = portfolio.reduce((acc, pos) => acc + pos.symbol.charCodeAt(0), 0);
    return ((hash % 40) + 10).toFixed(1);
};

export const calculateRiskScore = (symbol) => {
    // 1-10 scale
    const hash = symbol.split('').reduce((a, b) => a + b.charCodeAt(0), 0);
    return (hash % 10) + 1;
};

export const generateSparklineData = (trend = 'neutral', points = 20) => {
    const data = [];
    let value = 100;

    for (let i = 0; i < points; i++) {
        const change = (Math.random() - 0.5) * 5;
        let trendBias = 0;

        if (trend === 'up') trendBias = 1;
        if (trend === 'down') trendBias = -1;

        value = value + change + trendBias;
        data.push({ value });
    }

    return data;
};
