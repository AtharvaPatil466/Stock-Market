/**
 * Calculates the Simple Moving Average (SMA)
 * @param {Array<number>} data - Array of price values
 * @param {number} period - The period for the SMA (e.g., 14)
 * @returns {Array<number|null>} - Array of SMA values, with nulls for the initial period
 */
export const calculateSMA = (data, period) => {
    const sma = [];
    for (let i = 0; i < data.length; i++) {
        if (i < period - 1) {
            sma.push(null);
            continue;
        }
        const slice = data.slice(i - period + 1, i + 1);
        const sum = slice.reduce((a, b) => a + b, 0);
        sma.push(sum / period);
    }
    return sma;
};

/**
 * Calculates the Exponential Moving Average (EMA)
 * @param {Array<number>} data - Array of price values
 * @param {number} period - The period for the EMA (e.g., 12)
 * @returns {Array<number|null>} - Array of EMA values
 */
export const calculateEMA = (data, period) => {
    const ema = [];
    const k = 2 / (period + 1);

    // Start with SMA for the first value
    let initialSMA = 0;
    for (let i = 0; i < period; i++) {
        initialSMA += data[i];
    }
    initialSMA /= period;

    for (let i = 0; i < data.length; i++) {
        if (i < period - 1) {
            ema.push(null);
        } else if (i === period - 1) {
            ema.push(initialSMA);
        } else {
            const prevEMA = ema[i - 1];
            const currentEMA = (data[i] - prevEMA) * k + prevEMA;
            ema.push(currentEMA);
        }
    }
    return ema;
};

/**
 * Calculates the Relative Strength Index (RSI)
 * @param {Array<number>} data - Array of price values
 * @param {number} period - The period for the RSI (default 14)
 * @returns {Array<number|null>} - Array of RSI values
 */
export const calculateRSI = (data, period = 14) => {
    const rsi = [];
    const gains = [];
    const losses = [];

    // Calculate initial changes
    for (let i = 1; i < data.length; i++) {
        const change = data[i] - data[i - 1];
        gains.push(change > 0 ? change : 0);
        losses.push(change < 0 ? Math.abs(change) : 0);
    }

    // Calculate initial averages
    let avgGain = gains.slice(0, period).reduce((a, b) => a + b, 0) / period;
    let avgLoss = losses.slice(0, period).reduce((a, b) => a + b, 0) / period;

    // Fill initial nulls
    for (let i = 0; i < period; i++) {
        rsi.push(null);
    }

    // First RSI
    let rs = avgGain / avgLoss;
    rsi.push(100 - (100 / (1 + rs)));

    // Subsequent RSIs
    for (let i = period + 1; i < data.length; i++) {
        const currentGain = gains[i - 1];
        const currentLoss = losses[i - 1];

        avgGain = ((avgGain * (period - 1)) + currentGain) / period;
        avgLoss = ((avgLoss * (period - 1)) + currentLoss) / period;

        if (avgLoss === 0) {
            rsi.push(100);
        } else {
            rs = avgGain / avgLoss;
            rsi.push(100 - (100 / (1 + rs)));
        }
    }

    return rsi;
};

/**
 * Calculates the Stochastic RSI
 * @param {Array<number>} data - Array of price values
 * @param {number} period - The RSI period (default 14)
 * @param {number} smoothK - The smoothing period for %K (default 3)
 * @param {number} smoothD - The smoothing period for %D (default 3)
 * @returns {Object} - Object containing { k: Array<number|null>, d: Array<number|null> }
 */
export const calculateStochasticRSI = (data, period = 14, smoothK = 3, smoothD = 3) => {
    const rsi = calculateRSI(data, period);
    const stochRSI = [];
    const kLine = [];
    const dLine = [];

    // Calculate StochRSI
    for (let i = 0; i < rsi.length; i++) {
        if (i < period + period - 1) { // Need enough RSI data
            stochRSI.push(null);
            continue;
        }

        const rsiSlice = rsi.slice(i - period + 1, i + 1);
        const minRSI = Math.min(...rsiSlice);
        const maxRSI = Math.max(...rsiSlice);

        if (maxRSI === minRSI) {
            stochRSI.push(100);
        } else {
            stochRSI.push(((rsi[i] - minRSI) / (maxRSI - minRSI)) * 100);
        }
    }

    // Calculate %K (SMA of StochRSI)
    const kValues = calculateSMA(stochRSI.filter(v => v !== null), smoothK);
    // Pad initial nulls for K
    for (let i = 0; i < stochRSI.length - kValues.length; i++) {
        kLine.push(null);
    }
    kLine.push(...kValues);

    // Calculate %D (SMA of %K)
    const dValues = calculateSMA(kLine.filter(v => v !== null), smoothD);
    // Pad initial nulls for D
    for (let i = 0; i < kLine.length - dValues.length; i++) {
        dLine.push(null);
    }
    dLine.push(...dValues);

    // Align arrays to original data length
    // The above logic might result in slightly shorter arrays or misalignment if not careful with null padding.
    // Let's ensure we return arrays of the same length as input data, filled with nulls where undefined.

    const resultK = new Array(data.length).fill(null);
    const resultD = new Array(data.length).fill(null);

    // Fill from end backwards to ensure alignment
    for (let i = 0; i < kLine.length; i++) {
        const index = data.length - kLine.length + i;
        if (index >= 0) resultK[index] = kLine[i];
    }

    for (let i = 0; i < dLine.length; i++) {
        const index = data.length - dLine.length + i;
        if (index >= 0) resultD[index] = dLine[i];
    }

    return { k: resultK, d: resultD };
};

/**
 * Calculates the Moving Average Convergence Divergence (MACD)
 * @param {Array<number>} data - Array of price values
 * @param {number} fastPeriod - Fast EMA period (default 12)
 * @param {number} slowPeriod - Slow EMA period (default 26)
 * @param {number} signalPeriod - Signal EMA period (default 9)
 * @returns {Object} - Object containing { macd: Array<number|null>, signal: Array<number|null>, histogram: Array<number|null> }
 */
export const calculateMACD = (data, fastPeriod = 12, slowPeriod = 26, signalPeriod = 9) => {
    const fastEMA = calculateEMA(data, fastPeriod);
    const slowEMA = calculateEMA(data, slowPeriod);
    const macdLine = [];

    // Calculate MACD Line (Fast EMA - Slow EMA)
    for (let i = 0; i < data.length; i++) {
        if (fastEMA[i] === null || slowEMA[i] === null) {
            macdLine.push(null);
        } else {
            macdLine.push(fastEMA[i] - slowEMA[i]);
        }
    }

    // Calculate Signal Line (EMA of MACD Line)
    // Filter out initial nulls for calculation but keep track of index to align later
    const firstValidIndex = macdLine.findIndex(val => val !== null);
    if (firstValidIndex === -1) {
        return {
            macd: new Array(data.length).fill(null),
            signal: new Array(data.length).fill(null),
            histogram: new Array(data.length).fill(null)
        };
    }

    const validMacdValues = macdLine.slice(firstValidIndex);
    const signalValues = calculateEMA(validMacdValues, signalPeriod);

    // Reconstruct Signal Line with correct padding
    const signalLine = new Array(firstValidIndex).fill(null).concat(signalValues);

    // Calculate Histogram (MACD Line - Signal Line)
    const histogram = [];
    for (let i = 0; i < data.length; i++) {
        if (macdLine[i] === null || signalLine[i] === null) {
            histogram.push(null);
        } else {
            histogram.push(macdLine[i] - signalLine[i]);
        }
    }

    return { macd: macdLine, signal: signalLine, histogram };
};

/**
 * Calculates Bollinger Bands
 * @param {Array<number>} data - Array of price values
 * @param {number} period - SMA period (default 20)
 * @param {number} stdDev - Standard deviation multiplier (default 2)
 * @returns {Object} - Object containing { upper: Array<number|null>, middle: Array<number|null>, lower: Array<number|null> }
 */
export const calculateBollingerBands = (data, period = 20, stdDev = 2) => {
    const middle = calculateSMA(data, period);
    const upper = [];
    const lower = [];

    for (let i = 0; i < data.length; i++) {
        if (i < period - 1) {
            upper.push(null);
            lower.push(null);
            continue;
        }

        const slice = data.slice(i - period + 1, i + 1);
        const mean = middle[i];

        // Calculate Standard Deviation
        const squaredDiffs = slice.map(val => Math.pow(val - mean, 2));
        const variance = squaredDiffs.reduce((a, b) => a + b, 0) / period;
        const sd = Math.sqrt(variance);

        upper.push(mean + (sd * stdDev));
        lower.push(mean - (sd * stdDev));
    }

    return { upper, middle, lower };
};
