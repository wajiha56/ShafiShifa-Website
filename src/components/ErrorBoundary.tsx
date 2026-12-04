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
        // Calm, bilingual, and never a dead end: reload, or call Rescue 1122 straight away.
        <main role="alert" className="min-h-dvh bg-[#F6F1E7] text-stone-900 flex items-center justify-center p-6">
          <div className="max-w-lg w-full rounded-2xl border border-stone-300 bg-white p-6 space-y-4 shadow-sm">
            <h1 className="text-xl font-bold text-stone-900">
              Shafi Shifa · <span lang="ur" dir="rtl" className="font-urdu">شافی شفا</span>
            </h1>
            <p className="text-base text-stone-800">
              Something stopped this screen from loading. Reloading usually fixes it.
            </p>
            <p lang="ur" dir="rtl" className="font-urdu text-base text-stone-800">
              یہ صفحہ پوری طرح نہیں کھل سکا۔ دوبارہ لوڈ کرنے سے عام طور پر ٹھیک ہو جاتا ہے۔
            </p>
            <div className="grid gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="min-h-12 px-4 py-3 rounded-lg bg-emerald-800 text-white font-semibold hover:bg-emerald-900 transition-colors"
              >
                Reload · <span lang="ur" className="font-urdu">دوبارہ لوڈ کریں</span>
              </button>
              <a
                href="tel:1122"
                className="min-h-12 px-4 py-3 rounded-lg border-2 border-red-800 text-red-800 font-bold text-center hover:bg-red-50"
              >
                Emergency: Rescue 1122
              </a>
            </div>
            <details className="text-xs text-stone-700">
              <summary className="cursor-pointer">Details for support</summary>
              <pre className="mt-2 bg-stone-100 border border-stone-200 p-3 rounded-lg overflow-auto max-h-40 whitespace-pre-wrap">
                {this.state.message}
              </pre>
            </details>
          </div>
        </main>
      );
    }

    return this.props.children;
  }
}
