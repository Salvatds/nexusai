import { Component, type ReactNode } from 'react';
import { AlertCircle } from 'lucide-react';
import { Button } from './Button';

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

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) return this.props.fallback;

      return (
        <div className="flex flex-col items-center justify-center gap-4 p-8 text-center">
          <AlertCircle size={32} className="text-[var(--accent-danger)]" />
          <div>
            <h3 className="text-base font-semibold">Algo salió mal</h3>
            <p className="text-sm text-[var(--text-secondary)] mt-1">
              {this.state.error?.message ?? 'Error desconocido'}
            </p>
          </div>
          <Button variant="secondary" onClick={() => this.setState({ hasError: false })}>
            Reintentar
          </Button>
        </div>
      );
    }

    return this.props.children;
  }
}
