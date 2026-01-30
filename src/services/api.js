const API_URL = 'http://localhost:3000/api';

const getHeaders = () => {
    const token = localStorage.getItem('token');
    return {
        'Content-Type': 'application/json',
        ...(token ? { 'Authorization': `Bearer ${token}` } : {})
    };
};

export const api = {
    auth: {
        login: async (email, password) => {
            try {
                const res = await fetch(`${API_URL}/auth/login`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ email, password })
                });
                if (!res.ok) {
                    const err = await res.json();
                    throw new Error(err.message);
                }
                const data = await res.json();
                return data;
            } catch (error) {
                throw error;
            }
        },
        signup: async (name, email, password) => {
            const res = await fetch(`${API_URL}/auth/signup`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name, email, password })
            });
            if (!res.ok) throw new Error((await res.json()).message);
            return res.json();
        },
        me: async () => {
            const res = await fetch(`${API_URL}/auth/me`, {
                headers: getHeaders()
            });
            if (!res.ok) throw new Error('Failed to fetch user');
            return res.json();
        }
    },
    market: {
        getPortfolio: async () => {
            const res = await fetch(`${API_URL}/market/portfolio`, {
                headers: getHeaders()
            });
            if (!res.ok) throw new Error('Failed to fetch portfolio');
            return res.json();
        },
        trade: async (symbol, type, quantity, price) => {
            const res = await fetch(`${API_URL}/market/trade`, {
                method: 'POST',
                headers: getHeaders(),
                body: JSON.stringify({ symbol, type, quantity, price })
            });
            if (!res.ok) throw new Error((await res.json()).message);
            return res.json();
        },
        deposit: async (amount) => {
            const res = await fetch(`${API_URL}/market/deposit`, {
                method: 'POST',
                headers: getHeaders(),
                body: JSON.stringify({ amount })
            });
            if (!res.ok) throw new Error('Deposit failed');
            return res.json();
        },
        toggleWatchlist: async (symbol) => {
            const res = await fetch(`${API_URL}/market/watchlist`, {
                method: 'POST',
                headers: getHeaders(),
                body: JSON.stringify({ symbol })
            });
            if (!res.ok) throw new Error('Watchlist update failed');
            return res.json();
        },
        getTransactions: async () => {
            const res = await fetch(`${API_URL}/market/transactions`, {
                headers: getHeaders()
            });
            if (!res.ok) throw new Error('Failed to fetch transactions');
            return res.json();
        },
        getQuote: async (symbol) => {
            const res = await fetch(`${API_URL}/market/quote/${symbol}`, {
                headers: getHeaders()
            });
            if (!res.ok) throw new Error('Failed to fetch quote');
            return res.json();
        },
        getHistory: async (symbol, range = '1mo') => {
            const res = await fetch(`${API_URL}/market/history/${symbol}?range=${range}`, {
                headers: getHeaders()
            });
            if (!res.ok) throw new Error('Failed to fetch history');
            return res.json();
        },
        getNews: async (symbol) => {
            const res = await fetch(`${API_URL}/market/news/${symbol}`, {
                headers: getHeaders()
            });
            if (!res.ok) throw new Error('Failed to fetch news');
            return res.json();
        },
        placeLimitOrder: async (symbol, type, quantity, limitPrice, stopPrice) => {
            const res = await fetch(`${API_URL}/market/order/limit`, {
                method: 'POST',
                headers: getHeaders(),
                body: JSON.stringify({ symbol, type, quantity, limitPrice, stopPrice })
            });
            if (!res.ok) throw new Error((await res.json()).message);
            return res.json();
        },
        cancelLimitOrder: async (orderId) => {
            const res = await fetch(`${API_URL}/market/order/cancel/${orderId}`, {
                method: 'POST',
                headers: getHeaders()
            });
            if (!res.ok) throw new Error('Failed to cancel order');
            return res.json();
        },
        getOrders: async () => {
            const res = await fetch(`${API_URL}/market/orders`, {
                headers: getHeaders()
            });
            if (!res.ok) throw new Error('Failed to fetch orders');
            return res.json();
        }
    },
    rl: {
        getAllocation: async (isPublic = false) => {
            const endpoint = isPublic ? '/rl/allocation/public' : '/rl/allocation';
            const res = await fetch(`${API_URL}${endpoint}`, {
                headers: getHeaders()
            });
            if (!res.ok) throw new Error('Failed to fetch RL allocation');
            return res.json();
        },
        ask: async (question) => {
            const res = await fetch(`${API_URL}/rl/ask`, {
                method: 'POST',
                headers: getHeaders(),
                body: JSON.stringify({ question })
            });
            if (!res.ok) throw new Error('AI failed to respond');
            return res.json();
        },
        analyze: async (symbol) => {
            const res = await fetch(`${API_URL}/rl/analyze/${symbol}`, {
                headers: getHeaders()
            });
            if (!res.ok) throw new Error('Failed to analyze stock');
            return res.json();
        }
    }
};
