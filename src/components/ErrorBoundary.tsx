import { Component, type ErrorInfo, type ReactNode } from 'react';
import { APP_NAME } from '../constants';
import { Icon } from './Icon';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('Unexpected application error', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="app-shell">
          <main className="fatal-error">
            <span className="fatal-error-icon">
              <Icon name="warning" size={30} />
            </span>
            <h1>حدث خطأ غير متوقع</h1>
            <p>
              لم نتمكن من عرض {APP_NAME}. أعد تحميل الصفحة للمحاولة مرة
              أخرى؛ قصتك المحفوظة لن تُفقد.
            </p>
            <button
              type="button"
              className="button button--gold"
              onClick={() => window.location.reload()}
            >
              <Icon name="refresh" size={18} />
              إعادة تحميل التطبيق
            </button>
          </main>
        </div>
      );
    }

    return this.props.children;
  }
}
