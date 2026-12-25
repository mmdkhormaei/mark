import { useState, useMemo } from 'react';
import {
  Play,
  Minus,
  Plus,
  Trophy,
  WifiOff,
  CheckCircle2,
  XCircle,
  Sparkles,
  Calculator,
  ArrowLeft,
} from 'lucide-react';
import {
  MIN_BID,
  MAX_BID,
  ROUND_TOTAL_POINTS,
  evaluateRound,
  formatScoreAsHands,
  toPersianDigits,
} from '../utils/markRules';

interface OnboardingLandingProps {
  onEnter: () => void;
}

const FEATURES = [
  {
    icon: Play,
    title: 'اول تعهد، بعد امتیاز',
    description:
      'ابتدا تیم حاکم، خال حکم و تعهد (مضرب ۵) را ثبت و دور را شروع می‌کنید؛ پایان راند فقط امتیاز گرفته‌شده را وارد کنید.',
    accent: 'bg-[#2a2559] text-[#c8bbff]',
  },
  {
    icon: Trophy,
    title: 'نمایش دست و قانون ۳۳۰',
    description:
      'امتیاز هر تیم به‌صورت تعداد دست (هر دست = ۱۶۵ امتیاز) و خورده نشان داده می‌شود و ۱۶۵ موفق، ۳۳۰ امتیاز می‌گیرد.',
    accent: 'bg-[#362b17] text-[#ffc86b]',
  },
  {
    icon: Sparkles,
    title: 'جشن برد و افکت صوتی',
    description:
      'با رسیدن هر تیم به ۱۰۰٪ سقف توافقی، تبریک تمام‌صفحه با کاغذهای رنگی و صدای پیروزی روی میز پخش می‌شود.',
    accent: 'bg-[#12332c] text-[#34d399]',
  },
  {
    icon: WifiOff,
    title: 'آفلاین و ذخیره روی گوشی',
    description:
      'بدون نیاز به اینترنت یا حساب کاربری؛ تمام بازی‌ها امن روی همین گوشی می‌مانند و برنامه مستقیم نصب می‌شود.',
    accent: 'bg-[#1d2d52] text-[#93c5fd]',
  },
];

export function OnboardingLanding({ onEnter }: OnboardingLandingProps) {
  const [demoBid, setDemoBid] = useState(105);
  const [demoRaw, setDemoRaw] = useState(110);

  const demoResult = useMemo(() => {
    try {
      return evaluateRound(demoBid, demoRaw);
    } catch {
      return null;
    }
  }, [demoBid, demoRaw]);

  const adjustDemoBid = (delta: number) => {
    setDemoBid((prev) => Math.max(MIN_BID, Math.min(MAX_BID, prev + delta)));
  };

  const adjustDemoRaw = (delta: number) => {
    setDemoRaw((prev) => Math.max(0, Math.min(ROUND_TOTAL_POINTS, prev + delta)));
  };

  return (
    <div
      dir="rtl"
      className="min-h-[100dvh] overflow-x-hidden bg-[#0f1a33] text-white"
    >
      {/* Top minimal bar */}
      <header className="mx-auto flex max-w-[1040px] items-center justify-between px-5 pt-5 pb-2">
        <div className="flex items-center gap-2.5">
          <div className="grid h-10 w-10 place-items-center rounded-[14px] bg-[#5b3fd6] text-lg font-black text-white shadow-[0_8px_20px_rgba(91,63,214,0.45)]">
            ♠
          </div>
          <span className="text-base font-extrabold tracking-tight text-white">مارک</span>
        </div>
        <button
          type="button"
          onClick={onEnter}
          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-[14px] border border-[#2c3d69] bg-[#182442] px-4 text-xs font-bold text-[#d7ccff] transition-colors hover:bg-[#233258]"
        >
          ورود به برنامه
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </header>

      {/* Spotlight Stage Hero inspired by joghd */}
      <section className="relative mx-auto flex max-w-[820px] flex-col items-center px-5 pt-6 pb-14 text-center sm:pt-10 sm:pb-20">
        {/* Dramatic conic spotlight beam */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-1/2 h-[380px] w-[min(100vw,560px)] -translate-x-1/2 opacity-90"
          style={{
            background:
              'conic-gradient(from 180deg at 50% 0%, transparent 152deg, rgba(139,116,255,0.22) 174deg, rgba(228,220,255,0.28) 180deg, rgba(139,116,255,0.22) 186deg, transparent 208deg)',
            filter: 'blur(6px)',
          }}
        />
        {/* Radial ambient glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-14 left-1/2 h-64 w-64 -translate-x-1/2 rounded-full bg-[#5b3fd6]/30 blur-3xl"
        />

        {/* Animated Mark Ace-card emblem on glowing podium */}
        <div className="relative z-10 mt-6 mb-7 flex flex-col items-center">
          <div className="animate-landing-float relative">
            <svg
              width="124"
              height="156"
              viewBox="0 0 124 156"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
              className="drop-shadow-[0_22px_36px_rgba(91,63,214,0.55)]"
            >
              <rect
                x="6"
                y="6"
                width="112"
                height="144"
                rx="24"
                fill="#FFFFFF"
                stroke="#E4DCFF"
                strokeWidth="4"
              />
              <rect x="16" y="16" width="92" height="124" rx="16" fill="#F4F2FF" />
              <text
                x="30"
                y="41"
                direction="ltr"
                textAnchor="middle"
                fill="#5B3FD6"
                fontSize="20"
                fontWeight="900"
                fontFamily="system-ui, sans-serif"
              >
                A
              </text>
              <path
                d="M62 46C62 46 37 69 37 86C37 96.5 45.2 103 54 103C58 103 60.8 100.8 62 98.2C63.2 100.8 66 103 70 103C78.8 103 87 96.5 87 86C87 69 62 46 62 46Z"
                fill="#5B3FD6"
              />
              <path d="M58 97L53 116H71L66 97H58Z" fill="#5B3FD6" />
              <text
                x="94"
                y="129"
                direction="ltr"
                textAnchor="middle"
                fill="#1B2A4E"
                fontSize="20"
                fontWeight="900"
                fontFamily="system-ui, sans-serif"
              >
                A
              </text>
            </svg>
          </div>
          {/* Glowing stage podium */}
          <div
            aria-hidden="true"
            className="mt-1 h-5 w-44 rounded-full bg-gradient-to-r from-[#5b3fd6]/10 via-[#bbabff]/55 to-[#5b3fd6]/10 blur-[2px]"
          />
          <div
            aria-hidden="true"
            className="h-3 w-32 rounded-full bg-[#745bff]/40 blur-md"
          />
        </div>

        <h1 className="relative z-10 m-0 text-3xl leading-tight font-black tracking-tight text-white sm:text-5xl">
          شمارنده حرفه‌ای بازی مارک
        </h1>
        <p className="relative z-10 mt-4 mb-0 max-w-[460px] text-sm leading-8 text-[#c3cbe3] sm:text-base">
          دیگه وسط دور حساب‌کتاب با کاغذ و قلم نمی‌خواد! پیشنهاد رو بزن، بازی رو شروع کن و آخر راند با دو لمس نتیجه دقیق رو روی گوشی داشته باش.
        </p>

        <div className="relative z-10 mt-8 flex w-full max-w-[360px] flex-col gap-3 sm:flex-row sm:justify-center">
          <button
            type="button"
            onClick={onEnter}
            data-testid="onboarding-enter-btn"
            className="inline-flex min-h-[56px] w-full items-center justify-center gap-2 rounded-[18px] bg-[#745bff] px-7 text-[15px] font-extrabold text-white shadow-[0_12px_30px_rgba(116,91,255,0.45)] transition-transform duration-150 hover:bg-[#6348ee] active:scale-[0.98]"
          >
            <Play className="h-5 w-5 fill-current" aria-hidden="true" />
            شروع بازی و ورود به برنامه
          </button>
        </div>

        <p className="relative z-10 mt-3 mb-0 text-xs text-[#8e9bb9]">
          کاملاً رایگان · بدون ثبت‌نام · ذخیره امن روی همین دستگاه
        </p>
      </section>

      {/* Story Section */}
      <section className="mx-auto max-w-[960px] px-5 pb-14 sm:pb-20">
        <div className="mb-8 text-center">
          <h2 className="m-0 text-2xl font-black text-white sm:text-3xl">
            مارک چیکار می‌کنه؟
          </h2>
          <p className="mx-auto mt-2.5 mb-0 max-w-[480px] text-sm leading-7 text-[#b4bfd8]">
            همه چیز طوری چیده شده که دقیقاً مثل جریان واقعی دور بازی مارک، ساده، سریع و بی‌اشتباه کار کنه.
          </p>
        </div>

        {/* 4 Rounded-28px Feature Cards */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {FEATURES.map((item) => {
            const Icon = item.icon;
            return (
              <article
                key={item.title}
                className="rounded-[28px] border border-[#243254] bg-[#182442] p-5 sm:p-6"
              >
                <div
                  className={`mb-4 grid h-12 w-12 place-items-center rounded-[16px] ${item.accent}`}
                >
                  <Icon className="h-6 w-6" aria-hidden="true" />
                </div>
                <h3 className="m-0 text-lg font-extrabold text-white">{item.title}</h3>
                <p className="mt-2 mb-0 text-sm leading-7 text-[#b4bfd8]">
                  {item.description}
                </p>
              </article>
            );
          })}
        </div>
      </section>

      {/* Interactive Mini Calculator ("یه حساب سرانگشتی") */}
      <section className="mx-auto max-w-[780px] px-5 pb-16 sm:pb-20">
        <div className="rounded-[32px] border border-[#28385e] bg-[#182442] p-5 sm:p-7">
          <div className="mb-5 text-center">
            <div className="mx-auto mb-2.5 inline-flex items-center gap-1.5 rounded-full bg-[#261f4e] px-3.5 py-1.5 text-xs font-bold text-[#c8bbff]">
              <Calculator className="h-3.5 w-3.5" aria-hidden="true" />
              امتحان سریع محاسبه
            </div>
            <h2 className="m-0 text-xl font-black text-white sm:text-2xl">
              یه حساب سرانگشتی
            </h2>
            <p className="mt-1.5 mb-0 text-xs leading-6 text-[#b4bfd8] sm:text-sm">
              تعهد و امتیاز گرفته‌شده (مضرب ۵) رو بالا و پایین کن تا نتیجه واقعی دور رو ببینی.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {/* Bid adjuster */}
            <div className="rounded-[22px] bg-[#111b33] p-4">
              <div className="mb-2 text-center text-xs font-bold text-[#b4bfd8]">
                مقدار تعهد (۸۵ تا ۱۶۵)
              </div>
              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => adjustDemoBid(-5)}
                  disabled={demoBid <= MIN_BID}
                  aria-label="کاهش ۵ امتیاز تعهد"
                  className="grid h-11 w-11 shrink-0 place-items-center rounded-[14px] bg-[#203057] text-white transition-colors hover:bg-[#2a3f70]"
                >
                  <Minus className="h-5 w-5" aria-hidden="true" />
                </button>
                <strong
                  data-testid="landing-demo-bid"
                  className="persian-num text-3xl font-black text-[#c8bbff]"
                >
                  {toPersianDigits(demoBid)}
                </strong>
                <button
                  type="button"
                  onClick={() => adjustDemoBid(5)}
                  disabled={demoBid >= MAX_BID}
                  aria-label="افزایش ۵ امتیاز تعهد"
                  className="grid h-11 w-11 shrink-0 place-items-center rounded-[14px] bg-[#5b3fd6] text-white transition-colors hover:bg-[#745bff]"
                >
                  <Plus className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Raw score adjuster */}
            <div className="rounded-[22px] bg-[#111b33] p-4">
              <div className="mb-2 text-center text-xs font-bold text-[#b4bfd8]">
                امتیاز گرفته‌شده حاکم (۰ تا ۱۶۵)
              </div>
              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => adjustDemoRaw(-5)}
                  disabled={demoRaw <= 0}
                  aria-label="کاهش ۵ امتیاز گرفته‌شده"
                  className="grid h-11 w-11 shrink-0 place-items-center rounded-[14px] bg-[#203057] text-white transition-colors hover:bg-[#2a3f70]"
                >
                  <Minus className="h-5 w-5" aria-hidden="true" />
                </button>
                <strong
                  data-testid="landing-demo-raw"
                  className="persian-num text-3xl font-black text-white"
                >
                  {toPersianDigits(demoRaw)}
                </strong>
                <button
                  type="button"
                  onClick={() => adjustDemoRaw(5)}
                  disabled={demoRaw >= ROUND_TOTAL_POINTS}
                  aria-label="افزایش ۵ امتیاز گرفته‌شده"
                  className="grid h-11 w-11 shrink-0 place-items-center rounded-[14px] bg-[#5b3fd6] text-white transition-colors hover:bg-[#745bff]"
                >
                  <Plus className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>

          {/* Live Purple Result Card */}
          {demoResult && (
            <div
              data-testid="landing-demo-result"
              className={`mt-4 rounded-[24px] p-5 text-center transition-colors ${
                demoResult.isDouble165
                  ? 'bg-gradient-to-br from-[#5b3fd6] to-[#3f29a3] ring-2 ring-[#ffb648]'
                  : demoResult.status === 'made'
                    ? 'bg-gradient-to-br from-[#5b3fd6] to-[#432db0]'
                    : 'bg-gradient-to-br from-[#6b2638] to-[#4a1c2d]'
              }`}
            >
              <div className="inline-flex items-center gap-1.5 text-sm font-extrabold text-white">
                {demoResult.isDouble165 ? (
                  <>
                    <Trophy className="h-4 w-4 text-[#ffc86b]" aria-hidden="true" />
                    مارک کامل! ۳۳۰ امتیاز (دوبرابر)
                  </>
                ) : demoResult.status === 'made' ? (
                  <>
                    <CheckCircle2 className="h-4 w-4 text-[#6ee7b7]" aria-hidden="true" />
                    تعهد موفق
                  </>
                ) : (
                  <>
                    <XCircle className="h-4 w-4 text-[#ff9aa0]" aria-hidden="true" />
                    شکست تعهد
                  </>
                )}
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3">
                <div className="rounded-[18px] bg-white/12 p-3">
                  <div className="text-xs text-white/80">تیم حاکم</div>
                  <div className="persian-num mt-1 text-2xl font-black text-white sm:text-3xl">
                    {toPersianDigits(demoResult.hakemFinal)}
                  </div>
                  <div className="mt-0.5 text-[11px] text-white/75">
                    {formatScoreAsHands(demoResult.hakemFinal).compact}
                  </div>
                </div>
                <div className="rounded-[18px] bg-white/12 p-3">
                  <div className="text-xs text-white/80">تیم مقابل</div>
                  <div className="persian-num mt-1 text-2xl font-black text-white sm:text-3xl">
                    {toPersianDigits(demoResult.opponentFinal)}
                  </div>
                  <div className="mt-0.5 text-[11px] text-white/75">
                    {formatScoreAsHands(demoResult.opponentFinal).compact}
                  </div>
                </div>
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={onEnter}
            className="mt-5 inline-flex min-h-[52px] w-full items-center justify-center gap-2 rounded-[18px] bg-white px-6 text-sm font-extrabold text-[#1b2a4e] transition-transform hover:bg-[#f2efff] active:scale-[0.99]"
          >
            شروع اولین بازی
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </section>

      {/* Final CTA Card */}
      <section className="mx-auto max-w-[780px] px-5 pb-16">
        <div className="rounded-[32px] border border-[#3a2f78] bg-[#231d47] p-7 text-center sm:p-10">
          <h2 className="m-0 text-2xl font-black text-white sm:text-3xl">
            فقط یه کلیک تا شروع میز بعدی فاصله داری!
          </h2>
          <p className="mx-auto mt-3 mb-6 max-w-[420px] text-sm leading-7 text-[#d1c9f5]">
            بعد از ورود، راهنمای مرحله‌به‌مرحله همراهت هست تا اولین بازی و اولین دورت رو بدون دردسر ثبت کنی.
          </p>
          <button
            type="button"
            onClick={onEnter}
            className="inline-flex min-h-[54px] items-center justify-center gap-2 rounded-[18px] bg-[#745bff] px-8 text-[15px] font-extrabold text-white shadow-[0_10px_28px_rgba(116,91,255,0.45)] transition-colors hover:bg-[#6348ee]"
          >
            ورود به سامانه مارک
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </section>
    </div>
  );
}
