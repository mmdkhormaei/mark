import { Info, RotateCcw, Trash2, Trophy, Volume2, VolumeX } from 'lucide-react';
import { ThemeToggle } from './ThemeToggle';
import { DEFAULT_MATCH_TARGET, formatScoreAsHands, toPersianDigits } from '../utils/markRules';

interface RulesViewProps {
  isDark: boolean;
  soundEnabled: boolean;
  onToggleTheme: () => void;
  onToggleSound: () => void;
  onRestoreDemo: () => void;
  onClearAll: () => void;
}

const CARD_POINTS_TABLE = [
  { name: 'آس (A)', value: '۱۰', count: '۴ کارت', total: '۴۰' },
  { name: 'ده (10)', value: '۱۰', count: '۴ کارت', total: '۴۰' },
  { name: 'پنج (5)', value: '۵', count: '۴ کارت', total: '۲۰' },
  { name: 'سایر کارت‌ها', value: '۰', count: '۴۰ کارت', total: '۰' },
];

export function RulesView({
  isDark,
  soundEnabled,
  onToggleTheme,
  onToggleSound,
  onRestoreDemo,
  onClearAll,
}: RulesViewProps) {
  const defaultTargetInfo = formatScoreAsHands(DEFAULT_MATCH_TARGET);

  return (
    <div className="space-y-4">
      <header className="flex items-center justify-between gap-3">
        <div>
          <h1 className="m-0 text-xl font-extrabold text-[#1b2a4e] sm:text-2xl dark:text-[#f0f3ff]">
            قوانین شمارش بازی مارک
          </h1>
          <p className="m-0 mt-1 text-xs text-[#646b84] dark:text-[#93a0bf]">
            مرجع سریع امتیازدهی کارت‌ها، تریک‌ها، قانون ۳۳۰ و نمایش بر حسب دست
          </p>
        </div>
        <ThemeToggle isDark={isDark} onToggle={onToggleTheme} />
      </header>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:items-start">
        <div className="space-y-4 lg:col-span-8">
          {/* Rule 1: Card values */}
          <section className="rounded-[28px] bg-white p-4 shadow-[0_1px_3px_rgba(27,42,78,0.06)] sm:p-5 dark:border dark:border-[#2a385c] dark:bg-[#18213a]">
            <h2 className="m-0 mb-3 text-lg font-extrabold text-[#1b2a4e] dark:text-[#f0f3ff]">
              ۱. ارزش امتیازی کارت‌ها
            </h2>
            <div className="overflow-x-auto rounded-[20px] border border-[#eceef5] dark:border-[#2a385c]">
              <table className="w-full min-w-[300px] border-collapse text-right text-sm">
                <thead className="bg-[#f4f5fa] text-xs font-bold text-[#646b84] dark:bg-[#212c4b] dark:text-[#93a0bf]">
                  <tr>
                    <th className="px-4 py-3">کارت</th>
                    <th className="px-4 py-3">امتیاز</th>
                    <th className="px-4 py-3">تعداد در دسته</th>
                    <th className="px-4 py-3">مجموع</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#eceef5] dark:divide-[#233050]">
                  {CARD_POINTS_TABLE.map((row) => (
                    <tr key={row.name}>
                      <td className="px-4 py-3 font-bold text-[#1b2a4e] dark:text-[#f0f3ff]">{row.name}</td>
                      <td className="px-4 py-3 font-extrabold text-[#5b3fd6] tabular-nums dark:text-[#c8bbff]">
                        {row.value}
                      </td>
                      <td className="px-4 py-3 text-[#646b84] tabular-nums dark:text-[#93a0bf]">{row.count}</td>
                      <td className="px-4 py-3 font-bold text-[#1b2a4e] tabular-nums dark:text-[#f0f3ff]">
                        {row.total}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Rule 2 & 3: Tricks and Total Points */}
          <div className="grid grid-cols-1 items-stretch gap-4 sm:grid-cols-2">
            <section className="flex flex-col justify-center rounded-[28px] bg-white p-5 shadow-[0_1px_3px_rgba(27,42,78,0.06)] dark:border dark:border-[#2a385c] dark:bg-[#18213a]">
              <h2 className="m-0 mb-2.5 text-lg font-extrabold text-[#1b2a4e] dark:text-[#f0f3ff]">
                ۲. امتیاز هر دست (تریک)
              </h2>
              <ul className="m-0 list-disc space-y-1.5 pr-5 text-sm leading-7 text-[#454c66] dark:text-[#c5cde3]">
                <li>بازی در مجموع ۱۳ تریک دارد.</li>
                <li>هر تریک ۵ امتیاز دارد.</li>
                <li>مجموع امتیاز تریک‌ها برابر ۶۵ است.</li>
              </ul>
            </section>

            <section className="flex flex-col justify-center rounded-[28px] bg-[#1b2a4e] p-5 text-white dark:border dark:border-[#2a385c] dark:bg-[#121a30]">
              <h2 className="m-0 mb-2 text-lg font-extrabold">۳. مجموع امتیازات هر دور</h2>
              <p className="m-0 text-xs leading-6 text-[#c3cbe3]">
                هر دست برابر ۱۶۵ امتیاز است (۱۰۰ کارت + ۶۵ تریک)
              </p>
              <div className="mt-3 rounded-[20px] bg-[#273b6b] p-4 text-center dark:bg-[#1d2847]">
                <div className="persian-num text-3xl font-extrabold text-[#bbabff]">۱۶۵ امتیاز</div>
                <div className="mt-1.5 text-sm font-bold text-[#e4dcff] tabular-nums" dir="ltr">
                  100 + (13 × 5) = 165
                </div>
              </div>
            </section>
          </div>

          {/* Rule 4 & 5 */}
          <div className="grid grid-cols-1 items-stretch gap-4 sm:grid-cols-2">
            <section className="rounded-[28px] bg-white p-5 shadow-[0_1px_3px_rgba(27,42,78,0.06)] dark:border dark:border-[#2a385c] dark:bg-[#18213a]">
              <h2 className="m-0 mb-2.5 text-lg font-extrabold text-[#1b2a4e] dark:text-[#f0f3ff]">
                ۴. شمارش نتیجه تعهد و قانون ۳۳۰
              </h2>
              <ul className="m-0 list-disc space-y-1.5 pr-5 text-sm leading-7 text-[#454c66] dark:text-[#c5cde3]">
                <li>تیم حاکم باید به امتیاز پیشنهادشده برسد.</li>
                <li>
                  اگر تیم حاکم شکست بخورد، تمام{' '}
                  <strong className="text-[#c4323a] dark:text-[#ff7b82]">۱۶۵ امتیاز</strong> به تیم مقابل تعلق می‌گیرد.
                </li>
                <li>اگر تیم حاکم موفق شود، امتیازات واقعی ثبت می‌شود.</li>
                <li>
                  اگر تیمی پیشنهاد <strong className="text-[#5b3fd6] dark:text-[#c8bbff]">۱۶۵</strong> بخواند و تمام امتیاز را بگیرد،{' '}
                  <strong className="text-[#167a55] dark:text-[#34d399]">۳۳۰ امتیاز (۲ دست کامل)</strong> می‌گیرد.
                </li>
              </ul>
            </section>

            <section className="rounded-[28px] bg-white p-5 shadow-[0_1px_3px_rgba(27,42,78,0.06)] dark:border dark:border-[#2a385c] dark:bg-[#18213a]">
              <h2 className="m-0 mb-2.5 text-lg font-extrabold text-[#1b2a4e] dark:text-[#f0f3ff]">
                ۵. قانون پیشنهاد و سقف مسابقه
              </h2>
              <ul className="m-0 list-disc space-y-1.5 pr-5 text-sm leading-7 text-[#454c66] dark:text-[#c5cde3]">
                <li>
                  حداقل پیشنهاد: <strong className="text-[#5b3fd6] dark:text-[#c8bbff]">۸۵ امتیاز</strong>.
                </li>
                <li>پیشنهاد بعدی باید اکیداً از پیشنهاد قبلی بیشتر باشد.</li>
                <li>افزایش پیشنهاد محدود به مضرب ۵ نیست.</li>
                <li>
                  سقف پیش‌فرض مسابقه:{' '}
                  <strong className="text-[#1b2a4e] dark:text-[#f0f3ff]">
                    {toPersianDigits(DEFAULT_MATCH_TARGET)} امتیاز ({defaultTargetInfo.label})
                  </strong>
                  .
                </li>
              </ul>
            </section>
          </div>
        </div>

        {/* Side Column */}
        <div className="space-y-4 lg:col-span-4">
          <section className="rounded-[28px] bg-[#e4dcff] p-5 dark:bg-[#231d47]">
            <div className="mb-2 flex items-center gap-2 text-[#5b3fd6] dark:text-[#c8bbff]">
              <Trophy className="h-5 w-5 shrink-0" aria-hidden="true" />
              <h2 className="m-0 text-base font-extrabold text-[#1b2a4e] dark:text-[#f0f3ff]">
                نحوه نمایش امتیاز
              </h2>
            </div>
            <p className="m-0 text-sm leading-7 text-[#454c66] dark:text-[#c5cde3]">
              امتیاز کل هر تیم بر اساس <strong className="text-[#1b2a4e] dark:text-[#f0f3ff]">دست (هر دست = ۱۶۵ امتیاز)</strong> و خورده باقی‌مانده نمایش داده می‌شود؛ مثلاً ۴۶۰ امتیاز به صورت «۲ دست و ۱۳۰ امتیاز» نشان داده می‌شود.
            </p>
          </section>

          <section className="rounded-[28px] bg-[#fff3dc] p-5 dark:bg-[#382911]">
            <div className="mb-2 flex items-center gap-2 text-[#8a5700] dark:text-[#ffc86b]">
              <Info className="h-5 w-5 shrink-0" aria-hidden="true" />
              <h2 className="m-0 text-base font-extrabold">نکته</h2>
            </div>
            <p className="m-0 text-sm leading-7 text-[#6b4800] dark:text-[#ffe2a8]">
              اگر تیمی ۱۶۵ بخواند اما به آن نرسد، فعلاً طبق قاعده پایه تمام ۱۶۵ امتیاز به حریف می‌رسد (جریمه دوبرابر در صورت شکست هنوز نهایی نشده است).
            </p>
          </section>

          <section className="space-y-2.5 rounded-[28px] bg-white p-5 shadow-[0_1px_3px_rgba(27,42,78,0.06)] dark:border dark:border-[#2a385c] dark:bg-[#18213a]">
            <h2 className="m-0 text-base font-extrabold text-[#1b2a4e] dark:text-[#f0f3ff]">تنظیمات و داده‌ها</h2>
            <p className="m-0 pb-1 text-xs leading-6 text-[#646b84] dark:text-[#93a0bf]">
              تمام بازی‌ها، تنظیمات صدا و پروفایل بدون نیاز به ورود، فقط روی همین گوشی ذخیره می‌شوند.
            </p>
            <ThemeToggle isDark={isDark} onToggle={onToggleTheme} showLabel />
            <button
              type="button"
              onClick={onToggleSound}
              aria-pressed={soundEnabled}
              className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-[16px] border border-[#dde1ec] bg-white px-4 text-sm font-bold text-[#1b2a4e] transition-colors hover:bg-[#f9fafd] dark:border-[#2a385c] dark:bg-[#212c4b] dark:text-[#f0f3ff] dark:hover:bg-[#2a385c]"
            >
              {soundEnabled ? (
                <>
                  <Volume2 className="h-4 w-4 text-[#5b3fd6] dark:text-[#c8bbff]" aria-hidden="true" />
                  افکت صوتی برد: روشن
                </>
              ) : (
                <>
                  <VolumeX className="h-4 w-4 text-[#646b84] dark:text-[#93a0bf]" aria-hidden="true" />
                  افکت صوتی برد: خاموش
                </>
              )}
            </button>
            <button
              type="button"
              onClick={onRestoreDemo}
              className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-[16px] border border-[#dde1ec] bg-white px-4 text-sm font-bold text-[#1b2a4e] transition-colors hover:bg-[#f9fafd] dark:border-[#2a385c] dark:bg-[#212c4b] dark:text-[#f0f3ff] dark:hover:bg-[#2a385c]"
            >
              <RotateCcw className="h-4 w-4 text-[#5b3fd6] dark:text-[#c8bbff]" aria-hidden="true" />
              افزودن بازی‌های نمونه
            </button>
            <button
              type="button"
              onClick={onClearAll}
              className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-[16px] bg-[#fde8e9] px-4 text-sm font-bold text-[#c4323a] transition-colors hover:bg-[#fbd5d7] dark:bg-[#3d1922] dark:text-[#ff7b82] dark:hover:bg-[#52212d]"
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
              پاک کردن تمام بازی‌ها
            </button>
          </section>
        </div>
      </div>
    </div>
  );
}
