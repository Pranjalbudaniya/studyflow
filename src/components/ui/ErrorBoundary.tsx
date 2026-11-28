import React from 'react';
import { STUDYFLOW_STORAGE_KEY } from '../../lib/storage';
import { Button } from './Button';
import { Card } from './Card';
import { Icon } from './Icon';

interface ErrorBoundaryProps {
  scope?: string;
  onReset?: () => void;
  children: React.ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error.message || 'An unexpected rendering error occurred.',
    };
  }

  handleReload = () => {
    window.location.reload();
  };

  handleResetData = () => {
    try {
      window.localStorage.removeItem(STUDYFLOW_STORAGE_KEY);
    } catch {
      // Ignore blocked storage
    }
    this.props.onReset?.();
    this.setState({ hasError: false, message: '' });
  };

  render() {
    if (this.state.hasError) {
      return (
        <div style={{ padding: 24, maxWidth: 540, margin: '24px auto' }}>
          <Card variant="outlined">
            <div className="m3-empty-state">
              <span className="m3-empty-icon" style={{ backgroundColor: 'var(--md-sys-color-error-container)', color: 'var(--md-sys-color-on-error-container)' }}>
                <Icon name="error" size={28} />
              </span>
              <h2 className="t-title-large">
                Something went wrong{this.props.scope ? ` in ${this.props.scope}` : ''}
              </h2>
              <p className="t-body-medium" style={{ margin: 0 }}>
                {this.state.message}
              </p>
              <div className="sf-row" style={{ justifyContent: 'center', marginTop: 8 }}>
                <Button icon="refresh" onClick={this.handleReload}>
                  Reload
                </Button>
                <Button variant="outlined" icon="delete_forever" onClick={this.handleResetData}>
                  Reset data
                </Button>
              </div>
            </div>
          </Card>
        </div>
      );
    }
    return this.props.children;
  }
}
