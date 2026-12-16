import { Component, type ReactNode, type ErrorInfo } from 'react';

interface Props {
    children: ReactNode;
    fallback: ReactNode;
}

interface State {
    hasError: boolean;
    errorMessage?: Error;
}

export class ErrorBoundary extends Component<Props, State> {
    state: State = { hasError: false};

    static getDerivedStateFromError(error: Error): State {
        return { hasError: true, errorMessage: error };
    }

    componentDidCatch(error: Error, info: ErrorInfo) {
        console.error('Ошибка поймана в ErrorBoundary:', error, info);
    }

    render() {
        if (this.state.hasError) {
        return this.props.fallback;
        }
        return this.props.children;
        }
    }