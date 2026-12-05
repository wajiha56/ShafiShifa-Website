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
      // A calm recovery card (AUDIT-34): no stack trace up front, a reload, and the emergency number.
      return (
        <div role="alert" className="min-h-dvh bg-[#F6F1E7] text-stone-900 flex items-center justify-center p-6">
          <div className="max-w-lg w-full rounded-2xl border border-stone-300 bg-white p-6 space-y-4 shadow-sm text-center">
            <h1 className="font-gazette text-xl font-bold text-stone-900">
              Shafi Shifa · <span className="font-urdu" lang="ur">شافی شفا</span>
            </h1>
            <p className="text-sm text-stone-700">
              Something interrupted this screen. Reload to carry on; nothing you saved is lost.
            </p>
            <p className="font-urdu text-sm text-stone-700" lang="ur" dir="rtl">
              اسکرین میں عارضی خلل آیا ہے۔ دوبارہ لوڈ کریں، آپ کا محفوظ کیا ہوا کچھ ضائع نہیں ہوا۔
            </p>
            <div className="flex flex-col gap-2.5">
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="min-h-12 px-4 py-2.5 rounded-xl bg-emerald-800 text-white font-semibold text-sm hover:bg-emerald-900 transition-colors"
              >
                Reload Shafi Shifa · <span className="font-urdu" lang="ur">دوبارہ لوڈ کریں</span>
              </button>
              <a
                href="tel:1122"
                className="min-h-11 flex items-center justify-center rounded-xl border border-red-800/40 bg-red-50 px-4 py-2.5 text-sm font-semibold text-red-900"
              >
                Emergency? Rescue 1122 · <span className="font-urdu ms-1" lang="ur">ایمرجنسی: ریسکیو 1122</span>
              </a>
            </div>
            {this.state.message && (
              <details className="text-start">
                <summary className="cursor-pointer text-xs text-stone-500">Technical details</summary>
                <pre className="mt-2 text-xs bg-stone-100 border border-stone-200 p-3 rounded-lg overflow-auto text-stone-700 max-h-40">
                  {this.state.message}
                </pre>
              </details>
            )}
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
