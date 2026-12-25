import { useState } from 'react';
import { Download, Share, PlusSquare, X, Smartphone, CheckCircle2, ShieldCheck } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

export function PWAInstallButton({ compact = false }: { compact?: boolean }) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);
  const [justInstalled, setJustInstalled] = useState(false);

  if (isInstalled) {
    return null;
  }

  const handleClick = async () => {
    // Directly launch the native browser Install dialog whenever available
    const result = await install();
    if (result === 'accepted') {
      setJustInstalled(true);
      return;
    }
    if (result === 'dismissed') {
      return;
    }
    // Only show short helper sheet when browser doesn't expose beforeinstallprompt (e.g., iOS Safari or iframe)
    setShowGuide(true);
  };

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        aria-label="نصب برنامه"
        data-testid="pwa-install-btn"
        className={`inline-flex min-h-[44px] shrink-0 items-center justify-center gap-1.5 rounded-[16px] border border-[#d6ccff] bg-[#eee9ff] text-xs font-bold text-[#5b3fd6] transition-colors hover:bg-[#e1d7ff] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5b3fd6] dark:border-[#3e347a] dark:bg-[#261f4e] dark:text-[#d7ccff] dark:hover:bg-[#322965] ${
          compact ? 'px-2.5 sm:px-3.5' : 'px-3 sm:px-3.5'
        }`}
      >
        {justInstalled ? (
          <CheckCircle2 className="h-4 w-4 text-[#189b6b] dark:text-[#34d399]" aria-hidden="true" />
        ) : (
          <Download className="h-4 w-4" aria-hidden="true" />
        )}
        <span className="whitespace-nowrap">نصب برنامه</span>
      </button>

      {showGuide && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="pwa-guide-title"
          className="animate-fade-in fixed inset-0 z-50 flex items-end justify-center bg-[#1b2a4e]/45 p-0 backdrop-blur-[2px] sm:items-center sm:p-5 dark:bg-black/65"
          onClick={() => setShowGuide(false)}
        >
          <div
            className="animate-sheet-up w-full max-w-[420px] rounded-t-[32px] bg-white p-5 pb-7 text-right shadow-[0_18px_48px_rgba(27,42,78,0.18)] sm:rounded-[32px] sm:p-6 dark:border dark:border-[#2a385c] dark:bg-[#18213a]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="grid h-11 w-11 place-items-center rounded-[14px] bg-[#eee9ff] text-[#5b3fd6] dark:bg-[#261f4e] dark:text-[#c8bbff]">
                  <Smartphone className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <h2 id="pwa-guide-title" className="m-0 text-lg font-extrabold text-[#1b2a4e] dark:text-[#f0f3ff]">
                    نصب مستقیم وب‌اپ مارک
                  </h2>
                  <p className="m-0 text-xs text-[#646b84] dark:text-[#93a0bf]">
                    نصب رسمی وب‌اپ (بدون فایل APK ناشناس)
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                aria-label="بستن راهنمای نصب"
                className="grid h-10 w-10 place-items-center rounded-full bg-[#f4f5fa] text-[#1b2a4e] hover:bg-[#e6e9f2] dark:bg-[#212c4b] dark:text-[#f0f3ff]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {isIOS ? (
              <div className="space-y-3 rounded-[22px] bg-[#f4f5fa] p-4 text-sm leading-7 text-[#454c66] dark:bg-[#212c4b] dark:text-[#c5cde3]">
                <div className="flex items-start gap-2.5">
                  <Share className="mt-1 h-4 w-4 shrink-0 text-[#5b3fd6] dark:text-[#c8bbff]" aria-hidden="true" />
                  <span>
                    ۱. در نوار پایین مرورگر سافاری دکمه <strong className="text-[#1b2a4e] dark:text-[#f0f3ff]">Share</strong> را بزنید.
                  </span>
                </div>
                <div className="flex items-start gap-2.5">
                  <PlusSquare className="mt-1 h-4 w-4 shrink-0 text-[#5b3fd6] dark:text-[#c8bbff]" aria-hidden="true" />
                  <span>
                    ۲. گزینه <strong className="text-[#1b2a4e] dark:text-[#f0f3ff]">Add to Home Screen</strong> را انتخاب کنید.
                  </span>
                </div>
              </div>
            ) : (
              <div className="space-y-3 rounded-[22px] bg-[#f4f5fa] p-4 text-sm leading-7 text-[#454c66] dark:bg-[#212c4b] dark:text-[#c5cde3]">
                <p className="m-0">
                  روی گوشی‌های اندروید، وقتی صفحه را مستقیماً در مرورگر <strong className="text-[#1b2a4e] dark:text-[#f0f3ff]">Chrome</strong> باز کنید، دکمه «نصب برنامه» بلافاصله پنجره <strong className="text-[#1b2a4e] dark:text-[#f0f3ff]">Install</strong> مرورگر را باز می‌کند.
                </p>
                <p className="m-0 text-xs text-[#646b84] dark:text-[#93a0bf]">
                  اگر این پنجره باز نشد، از منوی سه‌نقطه مرورگر گزینه «Install app / نصب برنامه» را انتخاب کنید.
                </p>
              </div>
            )}

            <div className="mt-3 flex items-start gap-2 rounded-[18px] bg-[#e3f5ec] p-3 text-xs leading-6 text-[#167a55] dark:bg-[#103329] dark:text-[#6ee7b7]">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>
                در برخی گوشی‌های اندروید هنگام نصب وب‌اپ از کروم، اسکن کوتاه Google Play Protect فقط یک بررسی امنیتی خودکار سیستم‌عامل است و پس از تأیید، برنامه با امنیت روی صفحه اصلی نصب می‌شود.
              </span>
            </div>

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="mt-4 min-h-[50px] w-full rounded-[16px] bg-[#5b3fd6] text-sm font-extrabold text-white transition-colors hover:bg-[#4a2fb8] dark:bg-[#745bff] dark:hover:bg-[#6348ee]"
            >
              متوجه شدم
            </button>
          </div>
        </div>
      )}
    </>
  );
}
