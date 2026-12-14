import { Component } from 'react';

export class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  handleReload = () => {
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="app-shell">
          <div className="planner-frame">
            <section className="card empty-card" role="alert">
              <div className="empty-state empty-state-error">
                <h1 className="empty-title">Something went wrong</h1>
                <p className="empty-text">
                  An unexpected error occurred while rendering the Loan &amp; EMI Planner.
                </p>
                <button type="button" className="btn btn-primary" onClick={this.handleReload}>
                  Reload Application
                </button>
              </div>
            </section>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
