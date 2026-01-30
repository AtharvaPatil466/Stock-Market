import { useState } from 'react';
import { LearnContext } from './LearnContextDefinition';

export const LearnProvider = ({ children }) => {
    const [isLearnMode, setIsLearnMode] = useState(false);

    const toggleLearnMode = () => setIsLearnMode(prev => !prev);

    return (
        <LearnContext.Provider value={{ isLearnMode, toggleLearnMode }}>
            {children}
        </LearnContext.Provider>
    );
};
