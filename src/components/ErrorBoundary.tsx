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
      message: error?.message || 'Ein unerwarteter Fehler ist aufgetreten.',
    };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo): void {
    console.error('Application ErrorBoundary caught:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#FAF8F5] dark:bg-[#141210] text-[#1A1816] dark:text-[#F5F1EB] flex items-center justify-center p-6">
          <div className="max-w-lg w-full bg-white dark:bg-[#1D1A17] border border-[#E4DDD3] dark:border-[#332D27] rounded-xl p-8 space-y-4">
            <p className="text-xs uppercase tracking-widest text-[#9E1B24] dark:text-[#E0525C] font-semibold">
              FA Fra Filip Grabovac
            </p>
            <h1 className="font-serif text-3xl font-semibold text-[#1A1816] dark:text-[#F5F1EB]">
              Hinweis / Obavijest / Notice
            </h1>
            <p className="text-sm text-[#5C554E] dark:text-[#B5ACA3] leading-relaxed">
              Beim Laden der Daten ist ein Fehler aufgetreten. Bitte lade die Seite neu oder versuche es in einem Moment erneut.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-5 py-2.5 bg-[#9E1B24] text-white text-sm font-medium rounded-lg hover:bg-[#82151D] transition-colors"
            >
              Seite neu laden
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
