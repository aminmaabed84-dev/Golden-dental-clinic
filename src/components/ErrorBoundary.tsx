import { Component, type ErrorInfo, type ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('UI ErrorBoundary caught:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-[#FAF9F6] p-6 text-center text-[#141311] dark:bg-[#0A0A0B] dark:text-[#F5F2EB]">
          <div className="max-w-md rounded-xl border border-[#E4DED2] bg-white p-8 dark:border-[#24211B] dark:bg-[#111114]">
            <h1 className="font-brand text-2xl font-bold">Golden Dental Clinic</h1>
            <p className="mt-3 text-sm text-[#57534E] dark:text-[#B5B0A3]">
              حدث خطأ غير متوقع أثناء تحميل الصفحة. يرجى تحديث الصفحة والمحاولة مرة أخرى.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-6 h-10 rounded-md bg-[#141311] px-5 text-xs font-semibold text-[#FAF9F6] dark:bg-[#C9A44C] dark:text-[#0A0A0B]"
            >
              إعادة التحميل / Recharger
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
