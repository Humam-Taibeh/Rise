import React from 'react';
import { AlertCircle } from 'lucide-react';

/**
 * Catches render errors anywhere below it and shows a recovery screen.
 */
class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { error: null, componentStack: null };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('ErrorBoundary caught an error:', error, errorInfo);
    this.setState({ componentStack: errorInfo?.componentStack });
  }

  render() {
    if (!this.state.error) return this.props.children;

    return (
      <div className="min-h-screen bg-black flex items-center justify-center p-4">
        <div
          role="alert"
          className="bg-red-500/10 border border-red-500/30 rounded-3xl p-8 max-w-md text-center"
        >
          <AlertCircle
            className="w-12 h-12 text-red-500 mx-auto mb-4"
            aria-hidden="true"
          />
          <h2 className="text-2xl font-bold text-white mb-2">
            Something went wrong
          </h2>
          <p className="text-red-200 mb-6 text-sm">
            {this.state.error.message || 'An unexpected error occurred.'}
          </p>
          {import.meta.env.DEV && this.state.componentStack && (
            <details className="text-left mb-6 text-xs text-red-100 bg-black/30 p-3 rounded-2xl">
              <summary className="cursor-pointer font-semibold mb-2">
                Error details
              </summary>
              <pre className="overflow-auto max-h-32">
                {this.state.componentStack}
              </pre>
            </details>
          )}
          <button
            onClick={() => window.location.reload()}
            className="w-full py-2 px-4 bg-red-600 hover:bg-red-700 text-white rounded-3xl font-medium transition-colors"
          >
            Reload Page
          </button>
        </div>
      </div>
    );
  }
}

export default ErrorBoundary;
