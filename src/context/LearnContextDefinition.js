import { createContext, useContext } from 'react';

export const LearnContext = createContext();

export const useLearn = () => {
    const context = useContext(LearnContext);
    if (!context) {
        throw new Error('useLearn must be used within a LearnProvider');
    }
    return context;
};
