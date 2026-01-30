import { useState, useEffect, useRef, useCallback } from 'react';
import { Mic, MicOff, Command, X } from 'lucide-react';
import { useMarket } from '../../context/MarketContextDefinition';
import Button from '../ui/Button';
import clsx from 'clsx';

const VoiceCommandCenter = () => {
    const [isListening, setIsListening] = useState(false);
    const [feedback, setFeedback] = useState('');
    const [isSupported, setIsSupported] = useState(false);
    const { executeOrder } = useMarket();
    const recognitionRef = useRef(null);

    const processCommand = useCallback((text) => {
        const lowerText = text.toLowerCase();

        // Regex for "Buy/Sell X shares of Y"
        const tradeMatch = lowerText.match(/(buy|sell|short)\s+(\d+)\s+(?:shares\s+of\s+)?([a-z]+)/i);

        if (tradeMatch) {
            const [_, type, quantity, symbol] = tradeMatch;
            const orderType = type.toUpperCase();
            const qty = parseInt(quantity);
            const stockSymbol = symbol.toUpperCase();

            // Mock execution
            executeOrder({
                symbol: stockSymbol,
                type: orderType,
                quantity: qty,
                price: 150.00 // Mock price since we don't have real-time lookup here easily
            });

            setFeedback({
                type: 'success',
                message: `Executed: ${orderType} ${qty} ${stockSymbol}`
            });
        } else if (lowerText.includes('portfolio')) {
            window.location.href = '/portfolio';
            setFeedback({ type: 'success', message: 'Navigating to Portfolio...' });
        } else if (lowerText.includes('dashboard')) {
            window.location.href = '/';
            setFeedback({ type: 'success', message: 'Navigating to Dashboard...' });
        } else {
            setFeedback({ type: 'error', message: 'Command not recognized.' });
        }
    }, [executeOrder]);

    useEffect(() => {
        if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
            setTimeout(() => setIsSupported(true), 0);
            const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
            recognitionRef.current = new SpeechRecognition();
            recognitionRef.current.continuous = false;
            recognitionRef.current.interimResults = false;

            recognitionRef.current.onresult = (event) => {
                const text = event.results[0][0].transcript;
                processCommand(text);
                setIsListening(false);
            };

            recognitionRef.current.onerror = (event) => {
                console.error('Speech recognition error', event.error);
                setIsListening(false);
                setFeedback({ type: 'error', message: 'Could not hear you. Try again.' });
            };

            recognitionRef.current.onend = () => {
                setIsListening(false);
            };
        }
    }, [processCommand]);

    const toggleListening = () => {
        if (isListening) {
            recognitionRef.current?.stop();
            setIsListening(false);
        } else {
            setFeedback('');
            try {
                recognitionRef.current?.start();
                setIsListening(true);
            } catch (e) {
                console.error("Error starting recognition:", e);
                setIsListening(false);
            }
        }
    };

    if (!isSupported) return null;

    return (
        <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-4">
            {/* Feedback Toast */}
            {feedback && (
                <div className={clsx(
                    "p-4 rounded-lg shadow-lg border animate-fade-in flex items-center gap-3",
                    feedback.type === 'success' ? "bg-card border-success/50 text-success" : "bg-card border-destructive/50 text-destructive"
                )}>
                    {feedback.type === 'success' ? <Command className="w-4 h-4" /> : <X className="w-4 h-4" />}
                    <span className="font-medium">{feedback.message}</span>
                </div>
            )}

            {/* Transcript Bubble */}
            {isListening && (
                <div className="p-3 bg-primary text-primary-foreground rounded-lg shadow-lg animate-pulse">
                    Listening...
                </div>
            )}

            {/* Mic Button */}
            <Button // Button component is not defined in the provided context
                size="icon"
                onClick={toggleListening}
                className={clsx(
                    "h-14 w-14 rounded-full shadow-xl transition-all duration-300",
                    isListening ? "bg-destructive hover:bg-destructive/90 scale-110" : "bg-primary hover:bg-primary/90"
                )}
            >
                {isListening ? <MicOff className="w-6 h-6" /> : <Mic className="w-6 h-6" />}
            </Button>
        </div>
    );
};

export default VoiceCommandCenter;
