import React from 'react';
import { AlertTriangle } from 'lucide-react';

class ErrorBoundary extends React.Component {
    constructor(props) {
        super(props);
        this.state = { hasError: false, error: null, errorInfo: null };
    }

    static getDerivedStateFromError(error) {
        return { hasError: true, error };
    }

    componentDidCatch(error, errorInfo) {
        console.error("ErrorBoundary caught an error", error, errorInfo);
        this.setState({ errorInfo });
    }

    render() {
        if (this.state.hasError) {
            return (
                <div className="p-6 border-2 border-red-500 rounded-lg bg-red-50/10 text-red-500 flex flex-col gap-2 min-h-[100px] justify-center">
                    <div className="flex items-center gap-2 font-bold text-lg">
                        <AlertTriangle className="w-5 h-5" />
                        <span>Something went wrong here.</span>
                    </div>
                    <details className="text-xs opacity-80 cursor-pointer">
                        <summary>Error Details</summary>
                        <pre className="mt-2 whitespace-pre-wrap">
                            {this.state.error && this.state.error.toString()}
                        </pre>
                    </details>
                </div>
            );
        }

        return this.props.children;
    }
}

export default ErrorBoundary;
