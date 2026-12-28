import React from 'react';

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  state: State = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error?.message || 'An unexpected rendering error occurred.',
    };
  }

  componentDidCatch(error: Error) {
    console.error('UI ErrorBoundary caught:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#06070B] text-[#F5F7FB] flex items-center justify-center p-6">
          <div className="max-w-md w-full border border-white/10 bg-[#0B1224] p-8">
            <h1 className="font-display text-2xl font-bold tracking-tight mb-3">
              Something went wrong
            </h1>
            <p className="text-sm text-slate-300 leading-relaxed mb-6 break-words">
              {this.state.message}
            </p>
            <button
              type="button"
              onClick={() => {
                this.setState({ hasError: false, message: '' });
                window.location.href = '/';
              }}
              className="px-5 py-2.5 bg-[#2E5BFF] hover:bg-[#4D74FF] text-white text-sm font-medium transition-colors"
            >
              Return to portfolio
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
