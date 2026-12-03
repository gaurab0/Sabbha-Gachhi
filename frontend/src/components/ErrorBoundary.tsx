import { Component, type ErrorInfo, type ReactNode } from "react";
import { Link } from "react-router-dom";

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  public override state: State = {
    hasError: false,
    error: null,
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public override componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("ErrorBoundary caught an unhandled error:", error, errorInfo);
  }

  public override render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }
      return (
        <section className="page-section">
          <div className="column column--narrow">
            <p className="eyebrow eyebrow--left">Something went wrong</p>
            <h1 className="text-heading text-primary mb-4">An unexpected error occurred</h1>
            <div className="alert mb-8">
              <p className="text-body leading-relaxed">
                We encountered an issue displaying this page. Please try refreshing, or return home.
              </p>
            </div>
            <div className="flex flex-wrap gap-4">
              <button
                type="button"
                className="btn-primary"
                onClick={() => this.setState({ hasError: false, error: null })}
              >
                Try again
              </button>
              <Link to="/" className="btn-outline">
                Back home
              </Link>
            </div>
          </div>
        </section>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
