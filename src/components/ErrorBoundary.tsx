import { Component, ErrorInfo, ReactNode } from 'react';
import { getTranslations } from '../i18n/translations';
import { Language } from '../types';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<Props, State> {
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

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Application ErrorBoundary caught:', error, errorInfo);
  }

  private handleReload = () => {
    this.setState({ hasError: false, message: '' });
    window.location.reload();
  };

  public render() {
    if (this.state.hasError) {
      const lang: Language =
        typeof window !== 'undefined' && localStorage.getItem('touchline_lang') === 'am'
          ? 'am'
          : 'en';
      const t = getTranslations(lang);

      let friendly = t.errorBoundary.defaultMessage;
      try {
        const parsed = JSON.parse(this.state.message);
        if (parsed && typeof parsed.error === 'string') {
          friendly = `Database access error (${parsed.operationType || 'request'}): ${parsed.error}`;
        }
      } catch {
        // Keep plain message
      }

      return (
        <div className="min-h-screen bg-[#F7F8F7] text-[#111815] flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-white border border-[#DCE2DE] rounded-xl p-8 space-y-5">
            <h1 className="font-display text-2xl font-semibold tracking-tight">
              {t.errorBoundary.title}
            </h1>
            <p className="text-sm text-[#526058] leading-relaxed">{friendly}</p>
            <button
              type="button"
              onClick={this.handleReload}
              className="px-5 py-2.5 text-sm font-medium bg-[#15803D] text-white rounded-lg hover:bg-[#166534] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {t.errorBoundary.reload}
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
