import { useState } from 'react';
import Card, { CardContent } from '../ui/Card';
import { Plus, ArrowRightLeft, FileText, Sparkles } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import DepositDialog from './DepositDialog';

const QuickActions = () => {
    const navigate = useNavigate();
    const [isDepositOpen, setIsDepositOpen] = useState(false);

    const actions = [
        { label: 'Deposit', icon: <Plus className="w-5 h-5" />, color: 'bg-success/10 text-success', onClick: () => setIsDepositOpen(true) },
        { label: 'Trade', icon: <ArrowRightLeft className="w-5 h-5" />, color: 'bg-primary/10 text-primary', onClick: () => navigate('/market') },
        { label: 'Reports', icon: <FileText className="w-5 h-5" />, color: 'bg-orange-500/10 text-orange-500', onClick: () => navigate('/portfolio') },
        { label: 'AI Insights', icon: <Sparkles className="w-5 h-5" />, color: 'bg-purple-500/10 text-purple-500', onClick: () => navigate('/ai-insights') },
    ];

    return (
        <>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {actions.map((action, index) => (
                    <Card key={index} className="hover:shadow-md transition-all cursor-pointer hover:scale-[1.02]" onClick={action.onClick}>
                        <CardContent className="p-4 flex flex-col items-center justify-center gap-3 text-center">
                            <div className={`w-12 h-12 rounded-full flex items-center justify-center ${action.color}`}>
                                {action.icon}
                            </div>
                            <span className="font-medium text-sm">{action.label}</span>
                        </CardContent>
                    </Card>
                ))}
            </div>
            <DepositDialog isOpen={isDepositOpen} onClose={() => setIsDepositOpen(false)} />
        </>
    );
};

export default QuickActions;
