import { useState } from 'react';
import { ShieldCheck, Sparkles, Layers, Trophy, Loader2 } from 'lucide-react';
import { BrandMark } from './PlayingCardArt';
import { ThemeToggle } from './ThemeToggle';
import { PWAInstallButton } from './PWAInstallButton';

interface LoginViewProps {
  isDark: boolean;
  loading: boolean;
  error: string | null;
  onToggleTheme: () => void;
  onGoogleLogin: () => void;
}

function GoogleIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.5 12.27c0-.85-.08-1.68-.22-2.48H12v4.69h6.45c-.28 1.5-1.12 2.77-2.38 3.62v3h3.85c2.25-2.07 3.58-5.13 3.58-8.83z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.07 7.93-2.9l-3.85-3c-1.07.72-2.45 1.15-4.08 1.15-3.14 0-5.8-2.12-6.75-4.97H1.28v3.11A12 12 0 0 0 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.25 14.28A7.22 7.22 0 0 1 4.87 12c0-.79.14-1.56.38-2.28V6.61H1.28A12 12 0 0 0 0 12c0 1.94.46 3.77 1.28 5.39l3.97-3.11z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.44-3.44C17.95 1.18 15.24 0 12 0A12 12 0 0 0 1.28 6.61l3.97 3.11c.95-2.85 3.61-4.97 6.75-4.97z"
      />
    </svg>
  );
}

/**
 * Login screen closely matching magasapp.ir layout:
 * Centered white 32px-radius card on #f4f5fa canvas, top segmented control,
 * warm Persian headline, big violet primary action button, concise legal note.
 */
export function LoginView({
  isDark,
  loading,
  error,
  onToggleTheme,
  onGoogleLogin,
}: LoginViewProps) {
  const [segment, setSegment] = useState<'login' | 'about'>('login');

  return (
    <div
      dir="rtl"
      className="flex min-h-[100dvh] flex-col bg-[#f4f5fa] px-4 py-5 text-[#1b2a4e] transition-colors sm:px-6 dark:bg-[#0f1526] dark:text-[#f0f3ff]"
    >
      {/* Top minimal utility bar */}
      <header className="mx-auto flex w-full max-w-[460px] items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <BrandMark size={36} />
          <span className="text-base font-extrabold text-[#1b2a4e] dark:text-[#f0f3ff]">
            مارک
          </span>
        </div>
        <div className="flex items-center gap-2">
          <PWAInstallButton compact />
          <ThemeToggle isDark={isDark} onToggle={onToggleTheme} />
        </div>
      </header>

      {/* Centered Magas-style Auth Card */}
      <main className="mx-auto flex w-full max-w-[420px] flex-1 flex-col items-center justify-center py-6">
        <div className="animate-sheet-up w-full rounded-[32px] bg-white p-6 shadow-[0_12px_36px_rgba(27,42,78,0.06)] sm:p-7 dark:border dark:border-[#2a385c] dark:bg-[#18213a] dark:shadow-[0_18px_48px_rgba(0,0,0,0.35)]">
          {/* Segmented Control (matching Magas login screenshot) */}
          <div
            role="tablist"
            aria-label="بخش‌های صفحه ورود"
            className="mb-6 grid grid-cols-2 gap-1 rounded-[18px] bg-[#eceef5] p-1 dark:bg-[#212c4b]"
          >
            <button
              type="button"
              role="tab"
              aria-selected={segment === 'login'}
              onClick={() => setSegment('login')}
              className={`min-h-[44px] rounded-[14px] text-sm font-extrabold transition-colors ${
                segment === 'login'
                  ? 'bg-white text-[#1b2a4e] shadow-[0_1px_4px_rgba(27,42,78,0.08)] dark:bg-[#2a385c] dark:text-[#f0f3ff]'
                  : 'text-[#646b84] hover:text-[#1b2a4e] dark:text-[#93a0bf] dark:hover:text-[#f0f3ff]'
              }`}
            >
              ورود با جیمیل
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={segment === 'about'}
              onClick={() => setSegment('about')}
              className={`min-h-[44px] rounded-[14px] text-sm font-extrabold transition-colors ${
                segment === 'about'
                  ? 'bg-white text-[#1b2a4e] shadow-[0_1px_4px_rgba(27,42,78,0.08)] dark:bg-[#2a385c] dark:text-[#f0f3ff]'
                  : 'text-[#646b84] hover:text-[#1b2a4e] dark:text-[#93a0bf] dark:hover:text-[#f0f3ff]'
              }`}
            >
              معرفی مارک
            </button>
          </div>

          {segment === 'login' ? (
            <div className="text-right">
              <h1 className="m-0 text-[26px] leading-snug font-black text-[#1b2a4e] dark:text-[#f0f3ff]">
                به مارک خوش اومدی
              </h1>
              <p className="mt-2 mb-6 text-sm leading-7 text-[#646b84] dark:text-[#a8b4d0]">
                با حساب جیمیل خودت وارد شو تا تمام بازی‌ها، دورها و آمارت همیشه فقط برای خودت ذخیره و در دسترس باشن!
              </p>

              {/* Soft lavender highlight strip */}
              <div className="mb-5 flex items-center gap-3 rounded-[20px] bg-[#f4f1ff] p-3.5 text-xs font-bold text-[#4b2fc9] dark:bg-[#231d47] dark:text-[#c8bbff]">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-[12px] bg-white text-[#5b3fd6] shadow-[0_1px_2px_rgba(27,42,78,0.06)] dark:bg-[#2f2661] dark:text-[#ffb648]">
                  <ShieldCheck className="h-5 w-5" aria-hidden="true" />
                </span>
                <span className="leading-6">
                  هر کاربر فقط تاریخچه و امتیازهای حساب خودش را می‌بیند و اطلاعات روی همه دستگاه‌ها همگام می‌شود.
                </span>
              </div>

              {error && (
                <p
                  role="alert"
                  className="mb-4 rounded-[16px] bg-[#fde8e9] px-4 py-3 text-xs leading-6 font-bold text-[#c4323a] dark:bg-[#3d1922] dark:text-[#ff7b82]"
                >
                  {error}
                </p>
              )}

              <button
                type="button"
                onClick={onGoogleLogin}
                disabled={loading}
                data-testid="google-login-btn"
                className="flex min-h-[56px] w-full items-center justify-center gap-3 rounded-[18px] bg-[#5b3fd6] px-5 text-[15px] font-extrabold text-white shadow-[0_8px_20px_rgba(91,63,214,0.28)] transition-all hover:bg-[#4a2fb8] active:scale-[0.99] disabled:opacity-70 dark:bg-[#745bff] dark:hover:bg-[#6348ee]"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
                    <span>در حال اتصال به جیمیل...</span>
                  </>
                ) : (
                  <>
                    <span className="grid h-8 w-8 place-items-center rounded-[10px] bg-white shadow-sm">
                      <GoogleIcon />
                    </span>
                    <span>ادامه با حساب گوگل (جیمیل)</span>
                  </>
                )}
              </button>

              <p className="mt-5 mb-0 text-center text-[11px] leading-6 text-[#646b84] dark:text-[#93a0bf]">
                با ورود به سامانه، اطلاعات بازی‌های تو با امنیت کامل در حساب اختصاصی خودت نگهداری می‌شود.
              </p>
            </div>
          ) : (
            <div className="space-y-3 text-right">
              <h2 className="m-0 text-xl font-black text-[#1b2a4e] dark:text-[#f0f3ff]">
                قوانین سریع بازی مارک
              </h2>
              <p className="m-0 text-xs leading-6 text-[#646b84] dark:text-[#93a0bf]">
                سامانه شمارش هوشمند با نمایش امتیاز بر حسب دست و خورده
              </p>

              <div className="space-y-2.5 pt-1">
                <div className="flex items-start gap-3 rounded-[18px] bg-[#f4f5fa] p-3.5 dark:bg-[#212c4b]">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-[12px] bg-[#eee9ff] text-[#5b3fd6] dark:bg-[#261f4e] dark:text-[#c8bbff]">
                    <Layers className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div className="text-xs leading-6">
                    <strong className="block text-[#1b2a4e] dark:text-[#f0f3ff]">مجموع هر دست: ۱۶۵ امتیاز</strong>
                    <span className="text-[#646b84] dark:text-[#93a0bf]">
                      آس و ده = ۱۰، پنج = ۵ (مجموع کارت ۱۰۰) و ۱۳ تریک × ۵ = ۶۵ امتیاز.
                    </span>
                  </div>
                </div>

                <div className="flex items-start gap-3 rounded-[18px] bg-[#f4f5fa] p-3.5 dark:bg-[#212c4b]">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-[12px] bg-[#fff3dc] text-[#8a5700] dark:bg-[#382911] dark:text-[#ffc86b]">
                    <Sparkles className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div className="text-xs leading-6">
                    <strong className="block text-[#1b2a4e] dark:text-[#f0f3ff]">پیشنهاد ۱۶۵ دوبرابر (۳۳۰)</strong>
                    <span className="text-[#646b84] dark:text-[#93a0bf]">
                      اگر تیمی ۱۶۵ بخواند و کامل بگیرد، ۳۳۰ امتیاز (۲ دست) می‌گیرد.
                    </span>
                  </div>
                </div>

                <div className="flex items-start gap-3 rounded-[18px] bg-[#f4f5fa] p-3.5 dark:bg-[#212c4b]">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-[12px] bg-[#e3f5ec] text-[#167a55] dark:bg-[#103329] dark:text-[#34d399]">
                    <Trophy className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div className="text-xs leading-6">
                    <strong className="block text-[#1b2a4e] dark:text-[#f0f3ff]">جشن برد تمام‌صفحه</strong>
                    <span className="text-[#646b84] dark:text-[#93a0bf]">
                      رسیدن به سقف توافقی (پیش‌فرض ۱۱۰۰ = ۶ دست و ۱۱۰ امتیاز) با تبریک و افکت صوتی.
                    </span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setSegment('login')}
                className="mt-2 min-h-[50px] w-full rounded-[16px] bg-[#5b3fd6] text-sm font-extrabold text-white transition-colors hover:bg-[#4a2fb8] dark:bg-[#745bff]"
              >
                بازگشت به ورود با جیمیل
              </button>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
