import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, ErrorBoundaryState> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error.message || 'An unexpected error occurred.',
    };
  }

  componentDidCatch(error: Error) {
    console.error('Application ErrorBoundary caught:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#F4F0E8] text-[#252522] flex items-center justify-center p-6">
          <div className="max-w-lg w-full bg-white border border-[#252522]/15 rounded-xl p-8">
            <h1 className="font-display text-3xl font-semibold text-[#252522] mb-3">
              Something went wrong
            </h1>
            <p className="text-sm text-[#252522]/75 leading-relaxed mb-6">
              We encountered an error while loading this view. Please reload the page or return to the homepage.
            </p>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="px-5 py-2.5 bg-[#252522] text-[#F4F0E8] text-sm font-medium rounded-lg hover:bg-[#76563B] transition-colors cursor-pointer"
              >
                Reload Page
              </button>
              <a
                href="/"
                className="px-5 py-2.5 border border-[#252522]/20 text-[#252522] text-sm font-medium rounded-lg hover:bg-[#F4F0E8] transition-colors"
              >
                Go Home
              </a>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
