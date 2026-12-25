import { Plus, Play, Calculator, X, Check } from 'lucide-react';
import { toPersianDigits } from '../utils/markRules';

interface StepGuideProps {
  currentStep: 1 | 2 | 3;
  onDismiss: () => void;
  onCreateMatch: () => void;
  onStartRound: () => void;
  onFinishRound: () => void;
}

const STEPS = [
  {
    step: 1 as const,
    title: 'ساخت اولین میز',
    shortLabel: 'ساخت میز',
    shortDesc: 'نام تیم‌ها و سقف توافقی بازی را مشخص کنید.',
    actionLabel: 'ساخت بازی جدید',
    icon: Plus,
  },
  {
    step: 2 as const,
    title: 'تعهد و شروع دور',
    shortLabel: 'ثبت تعهد',
    shortDesc: 'تیم حاکم، خال حکم و پیشنهاد (مضرب ۵) را انتخاب و دور را شروع کنید.',
    actionLabel: 'شروع دور ۱',
    icon: Play,
  },
  {
    step: 3 as const,
    title: 'پایان دور و محاسبه',
    shortLabel: 'ثبت امتیاز',
    shortDesc: 'پس از تمام‌شدن دست، امتیاز گرفته‌شده حاکم را وارد کنید تا نتیجه ثبت شود.',
    actionLabel: 'وارد کردن امتیاز',
    icon: Calculator,
  },
];

export function StepGuide({
  currentStep,
  onDismiss,
  onCreateMatch,
  onStartRound,
  onFinishRound,
}: StepGuideProps) {
  const activeMeta = STEPS[currentStep - 1];
  const ActiveIcon = activeMeta.icon;

  const handleAction = () => {
    if (currentStep === 1) onCreateMatch();
    else if (currentStep === 2) onStartRound();
    else onFinishRound();
  };

  return (
    <section
      aria-label="راهنمای مرحله‌به‌مرحله شروع بازی"
      data-testid={`step-guide-${currentStep}`}
      className="rounded-[24px] border border-[#d6ccff] bg-[#eee9ff] p-4 dark:border-[#3c3178] dark:bg-[#231d47]"
    >
      <div className="mb-3 flex items-start justify-between gap-2">
        <div>
          <span className="text-[11px] font-extrabold text-[#5b3fd6] dark:text-[#c8bbff]">
            راهنمای شروع · مرحله {toPersianDigits(currentStep)} از ۳
          </span>
          <h2 className="m-0 mt-0.5 text-base font-extrabold text-[#1b2a4e] dark:text-[#f0f3ff]">
            {activeMeta.title}
          </h2>
        </div>
        <button
          type="button"
          onClick={onDismiss}
          aria-label="بستن راهنمای شروع"
          className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-white/80 text-[#646b84] transition-colors hover:bg-white hover:text-[#1b2a4e] dark:bg-[#2f2661] dark:text-[#c5cde3] dark:hover:text-white"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      {/* 3-step compact progress rail */}
      <div className="mb-3 grid grid-cols-3 gap-1.5">
        {STEPS.map((item) => {
          const done = item.step < currentStep;
          const active = item.step === currentStep;
          return (
            <div
              key={item.step}
              className={`flex items-center gap-1.5 rounded-[12px] px-2 py-1.5 text-[11px] font-bold ${
                done
                  ? 'bg-[#e3f5ec] text-[#167a55] dark:bg-[#103329] dark:text-[#34d399]'
                  : active
                    ? 'bg-white text-[#5b3fd6] shadow-[0_1px_2px_rgba(27,42,78,0.08)] dark:bg-[#312868] dark:text-[#e4dcff]'
                    : 'bg-white/45 text-[#646b84] dark:bg-[#1a1636] dark:text-[#8692b2]'
              }`}
            >
              <span
                className={`grid h-4 w-4 shrink-0 place-items-center rounded-full text-[10px] font-black ${
                  done
                    ? 'bg-[#189b6b] text-white'
                    : active
                      ? 'bg-[#5b3fd6] text-white dark:bg-[#745bff]'
                      : 'bg-[#d8dcef] text-[#646b84] dark:bg-[#2d3859] dark:text-[#93a0bf]'
                }`}
              >
                {done ? <Check className="h-2.5 w-2.5" aria-hidden="true" /> : toPersianDigits(item.step)}
              </span>
              <span className="truncate">{item.shortLabel}</span>
            </div>
          );
        })}
      </div>

      <p className="m-0 mb-3 text-xs leading-6 text-[#454c66] dark:text-[#c5cde3]">
        {activeMeta.shortDesc}
      </p>

      <button
        type="button"
        onClick={handleAction}
        className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-[14px] bg-[#5b3fd6] px-4 text-xs font-extrabold text-white transition-colors hover:bg-[#4a2fb8] dark:bg-[#745bff] dark:hover:bg-[#6348ee]"
      >
        <ActiveIcon className="h-4 w-4" aria-hidden="true" />
        {activeMeta.actionLabel}
      </button>
    </section>
  );
}
