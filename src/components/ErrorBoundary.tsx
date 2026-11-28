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
      message: error?.message || 'An unexpected application error occurred.',
    };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    fetch('/api/log', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message: error.message,
        componentStack: info.componentStack,
      }),
    }).catch(() => {});
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#F6F1E7] text-stone-900 flex items-center justify-center p-6">
          <div className="max-w-lg w-full rounded-2xl border border-stone-300 bg-white p-6 space-y-4 shadow-sm">
            <h1 className="font-gazette text-xl font-bold text-stone-900">
              Shafi Shifa Recovery Screen
            </h1>
            <p className="text-sm text-stone-600">
              A rendering error was intercepted cleanly. You can reload to resume your session.
            </p>
            <pre className="text-xs bg-stone-100 border border-stone-200 p-3 rounded-lg overflow-auto text-red-700 max-h-40">
              {this.state.message}
            </pre>
            <button
              onClick={() => window.location.reload()}
              className="px-4 py-2 rounded-lg bg-emerald-800 text-white font-semibold text-sm hover:bg-emerald-900 transition-colors"
            >
              Reload Shafi Shifa
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
