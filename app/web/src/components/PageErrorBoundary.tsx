import { Component, type ErrorInfo, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { AppShell } from './AppShell';

interface PageErrorBoundaryProps {
  resetKey?: string;
  title?: string;
  withShell?: boolean;
  compact?: boolean;
  children: ReactNode;
}

interface PageErrorBoundaryState {
  error: Error | null;
}

export class PageErrorBoundary extends Component<
  PageErrorBoundaryProps,
  PageErrorBoundaryState
> {
  state: PageErrorBoundaryState = { error: null };

  static getDerivedStateFromError(error: Error): PageErrorBoundaryState {
    return { error };
  }

  componentDidUpdate(prevProps: PageErrorBoundaryProps) {
    if (prevProps.resetKey !== this.props.resetKey && this.state.error) {
      this.setState({ error: null });
    }
  }

  componentDidCatch(_error: Error, _info: ErrorInfo) {
    // Error is captured in state for display.
  }

  private handleReset = () => {
    this.setState({ error: null });
  };

  render() {
    const { error } = this.state;
    if (!error) {
      return this.props.children;
    }

    const message = error.message || 'Unexpected rendering error.';

    if (this.props.compact) {
      return (
        <div className="error-banner row-between" role="alert">
          <span>{message}</span>
          <button type="button" className="btn btn-sm" onClick={this.handleReset}>
            Try again
          </button>
        </div>
      );
    }

    const content = (
      <div className="panel stack-md" role="alert">
        <h2 className="section-heading">
          {this.props.title || 'This view could not render'}
        </h2>
        <div className="error-banner">{message}</div>
        <div className="row">
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={this.handleReset}
          >
            Try again
          </button>
          <Link to="/" className="btn btn-sm">
            Back to Today
          </Link>
        </div>
      </div>
    );

    if (this.props.withShell) {
      return (
        <AppShell>
          <div className="page">{content}</div>
        </AppShell>
      );
    }

    return content;
  }
}
