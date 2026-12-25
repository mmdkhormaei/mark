import { Component, type ErrorInfo, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('App ErrorBoundary caught:', error.message, info.componentStack);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          dir="rtl"
          className="flex min-h-[100dvh] flex-col items-center justify-center bg-[#f4f5fa] p-6 text-center text-[#1b2a4e] dark:bg-[#0f1526] dark:text-[#f0f3ff]"
        >
          <div className="w-full max-w-[400px] rounded-[32px] bg-white p-7 shadow-[0_8px_24px_rgba(27,42,78,0.08)] dark:border dark:border-[#2a385c] dark:bg-[#18213a]">
            <h1 className="m-0 text-xl font-extrabold">خطای غیرمنتظره رخ داد</h1>
            <p className="mt-2 mb-5 text-sm leading-7 text-[#646b84] dark:text-[#93a0bf]">
              مشکلی در نمایش اطلاعات یا ارتباط با پایگاه داده پیش آمد. لطفاً صفحه را دوباره بارگذاری کنید.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="min-h-[50px] w-full rounded-[16px] bg-[#5b3fd6] text-sm font-extrabold text-white transition-colors hover:bg-[#4a2fb8] dark:bg-[#745bff]"
            >
              بارگذاری مجدد
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
