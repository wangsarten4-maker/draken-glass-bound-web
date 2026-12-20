import React from 'react';

interface Props {
  children: React.ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<Props, State> {
  public state: State = {
    hasError: false,
    message: '',
  };

  public static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error.message || 'An unexpected error occurred.',
    };
  }

  public componentDidCatch(error: Error, errorInfo: React.ErrorInfo): void {
    console.error('Application ErrorBoundary caught:', error, errorInfo);
  }

  public render(): React.ReactNode {
    if (this.state.hasError) {
      let friendly = this.state.message;
      try {
        const parsed = JSON.parse(this.state.message) as { error?: string; operationType?: string; path?: string };
        if (parsed.error) {
          friendly = `Permission or data error (${parsed.operationType ?? 'operation'} on ${parsed.path ?? 'store'}): ${parsed.error}`;
        }
      } catch {
        // non-JSON message
      }

      return (
        <div className="min-h-screen bg-neutral-950 text-neutral-100 flex items-center justify-center p-6">
          <div className="max-w-lg w-full border border-neutral-800 bg-neutral-900/80 p-8 space-y-4">
            <p className="text-xs uppercase tracking-[0.2em] text-neutral-400">System Notice</p>
            <h1 className="text-2xl font-semibold">Something went wrong</h1>
            <p className="text-sm text-neutral-300 leading-relaxed">{friendly}</p>
            <button
              type="button"
              onClick={() => {
                this.setState({ hasError: false, message: '' });
                window.location.hash = '#/';
              }}
              className="px-5 py-2.5 bg-white text-neutral-950 text-sm font-medium hover:bg-neutral-200 transition-colors"
            >
              Return to Entrance
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
