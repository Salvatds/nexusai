import { Component, type ReactNode } from 'react';
import { AlertCircle, RefreshCw } from 'lucide-react';
import { Button } from './Button';
import { t } from '@/config/i18n';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error?: Error;
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error('[ErrorBoundary]', error, info.componentStack);
  }

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) return this.props.fallback;

      return (
        <div className="flex flex-col items-center justify-center gap-4 p-8 text-center min-h-[200px]">
          <div className="w-12 h-12 rounded-full bg-[var(--accent-danger)]/10 flex items-center justify-center">
            <AlertCircle size={24} className="text-[var(--accent-danger)]" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-[var(--text-primary)]">
              {t('error.title')}
            </h3>
            <p className="text-sm text-[var(--text-secondary)] mt-1 max-w-sm">
              {this.state.error?.message ?? t('error.unknown')}
            </p>
          </div>
          <Button
            variant="secondary"
            size="sm"
            icon={<RefreshCw size={14} />}
            onClick={() => this.setState({ hasError: false })}
          >
            {t('error.retry')}
          </Button>
        </div>
      );
    }

    return this.props.children;
  }
}
