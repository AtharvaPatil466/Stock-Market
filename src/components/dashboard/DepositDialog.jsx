import { useState } from 'react';
import Card, { CardHeader, CardTitle, CardContent } from '../ui/Card';
import Button from '../ui/Button';
import Input from '../ui/Input';
import { X } from 'lucide-react';
import { useMarket } from '../../context/MarketContextDefinition';

const DepositDialog = ({ isOpen, onClose }) => {
    const { depositFunds } = useMarket();
    const [amount, setAmount] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');

    if (!isOpen) return null;

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        const value = parseFloat(amount);

        if (isNaN(value) || value <= 0) {
            setError('Please enter a valid positive amount');
            return;
        }

        setIsLoading(true);
        try {
            await depositFunds(value);
            setAmount('');
            onClose();
        } catch (err) {
            setError('Deposit failed. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm animate-fade-in">
            <Card className="w-full max-w-md mx-4 relative animate-scale-in">
                <button
                    onClick={onClose}
                    className="absolute right-4 top-4 text-muted-foreground hover:text-foreground"
                >
                    <X className="w-5 h-5" />
                </button>
                <CardHeader>
                    <CardTitle>Deposit Funds</CardTitle>
                </CardHeader>
                <CardContent>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <label className="text-sm font-medium mb-1 block">Amount ($)</label>
                            <Input
                                type="number"
                                placeholder="Enter amount (e.g. 1000)"
                                value={amount}
                                onChange={(e) => setAmount(e.target.value)}
                                min="0.01"
                                step="0.01"
                                autoFocus
                            />
                        </div>

                        {error && (
                            <div className="text-sm text-destructive bg-destructive/10 p-2 rounded">
                                {error}
                            </div>
                        )}

                        <div className="flex justify-end gap-3 pt-2">
                            <Button type="button" variant="outline" onClick={onClose} disabled={isLoading}>
                                Cancel
                            </Button>
                            <Button type="submit" variant="success" disabled={isLoading || !amount}>
                                {isLoading ? 'Processing...' : 'Deposit Funds'}
                            </Button>
                        </div>
                    </form>
                </CardContent>
            </Card>
        </div>
    );
};

export default DepositDialog;
