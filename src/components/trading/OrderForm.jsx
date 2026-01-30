import { useState } from 'react';
import { useMarket } from '../../context/MarketContextDefinition';
import Card, { CardHeader, CardTitle, CardContent } from '../ui/Card';
import Button from '../ui/Button';
import Input from '../ui/Input';
import clsx from 'clsx';

const OrderForm = ({ symbol, currentPrice }) => {
    const { executeOrder, balance, portfolio } = useMarket();
    const [type, setType] = useState('BUY'); // BUY, SELL, SHORT, COVER
    const [quantity, setQuantity] = useState(1);
    const [error, setError] = useState(null);
    const [success, setSuccess] = useState(null);

    const totalCost = quantity * currentPrice;

    // Check existing position
    const position = portfolio.find(p => p.symbol === symbol);
    const positionType = position ? position.type : null;
    const positionQty = position ? position.quantity : 0;

    const handleSubmit = (e) => {
        e.preventDefault();
        setError(null);
        setSuccess(null);

        try {
            executeOrder({ symbol, type, quantity: Number(quantity), price: currentPrice });
            setSuccess(`Successfully ${type === 'BUY' ? 'bought' : type === 'SELL' ? 'sold' : type === 'SHORT' ? 'shorted' : 'covered'} ${quantity} shares of ${symbol}`);
            setQuantity(1);
        } catch (err) {
            setError(err.message);
        }
    };

    return (
        <Card className="border-primary/20">
            <CardHeader>
                <CardTitle>Place Order</CardTitle>
            </CardHeader>
            <CardContent>
                <div className="flex gap-2 mb-4 p-1 bg-secondary/50 rounded-lg">
                    {['BUY', 'SELL', 'SHORT', 'COVER'].map((t) => (
                        <button
                            key={t}
                            onClick={() => setType(t)}
                            disabled={(t === 'SELL' && positionType !== 'LONG') || (t === 'COVER' && positionType !== 'SHORT')}
                            className={clsx(
                                "flex-1 py-2 text-xs font-bold rounded-md transition-all disabled:opacity-30 disabled:cursor-not-allowed",
                                type === t
                                    ? (t === 'BUY' || t === 'COVER' ? "bg-success text-success-foreground" : "bg-destructive text-destructive-foreground")
                                    : "hover:bg-background/50"
                            )}
                        >
                            {t}
                        </button>
                    ))}
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="space-y-2">
                        <div className="flex justify-between text-sm">
                            <span className="text-muted-foreground">Available Cash</span>
                            <span className="font-mono">${balance.toFixed(2)}</span>
                        </div>
                        {position && (
                            <div className="flex justify-between text-sm">
                                <span className="text-muted-foreground">Current Position</span>
                                <span className="font-mono">{positionQty} ({positionType})</span>
                            </div>
                        )}
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-medium">Quantity</label>
                        <Input
                            type="number"
                            min="1"
                            value={quantity}
                            onChange={(e) => setQuantity(e.target.value)}
                            className="font-mono"
                        />
                    </div>

                    <div className="p-3 bg-secondary/30 rounded-lg space-y-1">
                        <div className="flex justify-between text-sm">
                            <span className="text-muted-foreground">Price</span>
                            <span className="font-mono">${currentPrice.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between text-sm font-bold">
                            <span>Total</span>
                            <span className="font-mono">${totalCost.toFixed(2)}</span>
                        </div>
                    </div>

                    {error && (
                        <div className="text-xs text-destructive bg-destructive/10 p-2 rounded">
                            {error}
                        </div>
                    )}

                    {success && (
                        <div className="text-xs text-success bg-success/10 p-2 rounded">
                            {success}
                        </div>
                    )}

                    <Button
                        type="submit"
                        className="w-full"
                        variant={type === 'BUY' || type === 'COVER' ? 'success' : 'danger'}
                    >
                        {type} {symbol}
                    </Button>
                </form>
            </CardContent>
        </Card>
    );
};

export default OrderForm;
