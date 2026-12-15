import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error.message || 'An unexpected application error occurred.',
    };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#F9FBF9] flex items-center justify-center p-6">
          <div className="max-w-lg w-full rounded-2xl bg-white border border-[#0B462E]/20 p-8 space-y-4 shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#C59B43]">
              SAMATI AGRO GROUP
            </p>
            <h1 className="font-editorial text-3xl font-bold text-[#073B26]">
              Application Recovery Required
            </h1>
            <p className="text-sm text-[#4A6357] break-words">{this.state.message}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="rounded-lg bg-[#0B462E] text-white text-sm font-semibold px-5 py-2.5 cursor-pointer"
            >
              Reload Application
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
