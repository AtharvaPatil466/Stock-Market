import { useState } from 'react';
import { useLearn } from '../../context/LearnContextDefinition';
import { Info } from 'lucide-react';

const Term = ({ children, definition }) => {
    const { isLearnMode } = useLearn();
    const [showTooltip, setShowTooltip] = useState(false);

    if (!isLearnMode) return <>{children}</>;

    return (
        <span
            className="relative inline-flex items-center gap-1 cursor-help border-b border-dashed border-primary/50 hover:border-primary transition-colors"
            onMouseEnter={() => setShowTooltip(true)}
            onMouseLeave={() => setShowTooltip(false)}
        >
            {children}
            <Info className="w-3 h-3 text-primary/70" />

            {showTooltip && (
                <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-64 p-3 bg-popover border border-border rounded-lg shadow-xl z-50 animate-fade-in">
                    <div className="text-xs font-semibold text-primary mb-1">AI Explanation</div>
                    <p className="text-xs text-muted-foreground leading-relaxed">
                        {definition}
                    </p>
                    <div className="absolute bottom-[-5px] left-1/2 -translate-x-1/2 w-2 h-2 bg-popover border-b border-r border-border rotate-45"></div>
                </div>
            )}
        </span>
    );
};

export default Term;
