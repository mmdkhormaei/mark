import { Info, RotateCcw, Trash2 } from 'lucide-react';

interface RulesViewProps {
  onRestoreDemo: () => void;
  onClearAll: () => void;
}

const CARD_POINTS_TABLE = [
  { name: 'آس (A)', value: '۱۰', count: '۴ کارت', total: '۴۰' },
  { name: 'ده (10)', value: '۱۰', count: '۴ کارت', total: '۴۰' },
  { name: 'پنج (5)', value: '۵', count: '۴ کارت', total: '۲۰' },
  { name: 'سایر کارت‌ها', value: '۰', count: '۴۰ کارت', total: '۰' },
];

export function RulesView({ onRestoreDemo, onClearAll }: RulesViewProps) {
  return (
    <div className="space-y-4">
      <header>
        <h1 className="m-0 text-2xl font-extrabold text-[#1b2a4e]">قوانین شمارش بازی مارک</h1>
        <p className="m-0 mt-1 text-xs text-[#646b84]">
          مرجع سریع امتیازدهی کارت‌ها، تریک‌ها، نتیجه تعهد و قانون پیشنهاد
        </p>
      </header>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:items-start">
        <div className="space-y-4 lg:col-span-8">
          {/* Rule 1: Card values */}
          <section className="rounded-[28px] bg-white p-5 shadow-[0_1px_3px_rgba(27,42,78,0.06)]">
            <h2 className="m-0 mb-3 text-lg font-extrabold text-[#1b2a4e]">۱. ارزش امتیازی کارت‌ها</h2>
            <div className="overflow-hidden rounded-[20px] border border-[#eceef5]">
              <table className="w-full border-collapse text-right text-sm">
                <thead className="bg-[#f4f5fa] text-xs font-bold text-[#646b84]">
                  <tr>
                    <th className="px-4 py-3">کارت</th>
                    <th className="px-4 py-3">امتیاز</th>
                    <th className="px-4 py-3">تعداد در دسته</th>
                    <th className="px-4 py-3">مجموع</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#eceef5]">
                  {CARD_POINTS_TABLE.map((row) => (
                    <tr key={row.name}>
                      <td className="px-4 py-3 font-bold text-[#1b2a4e]">{row.name}</td>
                      <td className="px-4 py-3 font-extrabold text-[#5b3fd6] tabular-nums">{row.value}</td>
                      <td className="px-4 py-3 text-[#646b84] tabular-nums">{row.count}</td>
                      <td className="px-4 py-3 font-bold text-[#1b2a4e] tabular-nums">{row.total}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Rule 2 & 3: Tricks and Total Points */}
          <div className="grid grid-cols-1 items-stretch gap-4 sm:grid-cols-2">
            <section className="flex flex-col justify-center rounded-[28px] bg-white p-5 shadow-[0_1px_3px_rgba(27,42,78,0.06)]">
              <h2 className="m-0 mb-2.5 text-lg font-extrabold text-[#1b2a4e]">۲. امتیاز هر دست (تریک)</h2>
              <ul className="m-0 list-disc space-y-1.5 pr-5 text-sm leading-7 text-[#454c66]">
                <li>بازی در مجموع ۱۳ تریک دارد.</li>
                <li>هر تریک ۵ امتیاز دارد.</li>
                <li>مجموع امتیاز تریک‌ها برابر ۶۵ است.</li>
              </ul>
            </section>

            <section className="flex flex-col justify-center rounded-[28px] bg-[#1b2a4e] p-5 text-white">
              <h2 className="m-0 mb-2 text-lg font-extrabold">۳. مجموع امتیازات هر دور</h2>
              <p className="m-0 text-xs leading-6 text-[#c3cbe3]">
                مجموع کارت‌های ۵۲تایی: ۱۰۰ · مجموع ۱۳ تریک: ۶۵
              </p>
              <div className="mt-3 rounded-[20px] bg-[#273b6b] p-4 text-center">
                <div className="persian-num text-3xl font-extrabold text-[#bbabff]">۱۶۵ امتیاز</div>
                <div className="mt-1.5 text-sm font-bold text-[#e4dcff] tabular-nums" dir="ltr">
                  100 + (13 × 5) = 165
                </div>
              </div>
            </section>
          </div>

          {/* Rule 4 & 5 */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <section className="rounded-[28px] bg-white p-5 shadow-[0_1px_3px_rgba(27,42,78,0.06)]">
              <h2 className="m-0 mb-2.5 text-lg font-extrabold text-[#1b2a4e]">۴. شمارش نتیجه تعهد</h2>
              <ul className="m-0 list-disc space-y-1.5 pr-5 text-sm leading-7 text-[#454c66]">
                <li>تیم حاکم باید به امتیاز پیشنهادشده برسد.</li>
                <li>
                  اگر تیم حاکم موفق به انجام تعهد نشود، تمام <strong className="text-[#c4323a]">۱۶۵ امتیاز</strong> به تیم مقابل تعلق می‌گیرد.
                </li>
                <li>
                  اگر تیم حاکم موفق شود، امتیازات طبق نتیجه واقعی بازی محاسبه می‌شوند.
                </li>
              </ul>
            </section>

            <section className="rounded-[28px] bg-white p-5 shadow-[0_1px_3px_rgba(27,42,78,0.06)]">
              <h2 className="m-0 mb-2.5 text-lg font-extrabold text-[#1b2a4e]">۵. قانون پیشنهاد</h2>
              <ul className="m-0 list-disc space-y-1.5 pr-5 text-sm leading-7 text-[#454c66]">
                <li>حداقل پیشنهاد: <strong className="text-[#5b3fd6] tabular-nums">۸۵ امتیاز</strong>.</li>
                <li>پیشنهاد بعدی باید از پیشنهاد قبلی بیشتر باشد.</li>
                <li>افزایش پیشنهاد محدود به مضرب ۵ نیست.</li>
              </ul>
            </section>
          </div>
        </div>

        {/* Side Column: Pending Notice & Local Data Management */}
        <div className="space-y-4 lg:col-span-4">
          <section className="rounded-[28px] bg-[#fff3dc] p-5">
            <div className="mb-2 flex items-center gap-2 text-[#8a5700]">
              <Info className="h-5 w-5 shrink-0" aria-hidden="true" />
              <h2 className="m-0 text-base font-extrabold">نکته مهم قوانین</h2>
            </div>
            <p className="m-0 text-sm leading-7 text-[#6b4800]">
              جزئیات امتیازدهی پیشنهاد ۱۶۵، دوبرابر شدن امتیاز و شرط پایان مسابقه هنوز نهایی نشده‌اند. به همین دلیل سامانه فعلاً امتیاز را بر اساس قاعده پایه (موفقیت: امتیاز واقعی، شکست: ۰ در برابر ۱۶۵) محاسبه می‌کند و پایان بازی را خودکار تحمیل نمی‌کند.
            </p>
          </section>

          <section className="rounded-[28px] bg-white p-5 shadow-[0_1px_3px_rgba(27,42,78,0.06)]">
            <h2 className="m-0 mb-1.5 text-base font-extrabold text-[#1b2a4e]">مدیریت داده‌ها</h2>
            <p className="m-0 mb-4 text-xs leading-6 text-[#646b84]">
              تمام بازی‌ها و دورها به‌صورت خودکار در حافظه همین مرورگر ذخیره می‌شوند.
            </p>
            <div className="space-y-2.5">
              <button
                type="button"
                onClick={onRestoreDemo}
                className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-[16px] border border-[#dde1ec] bg-white px-4 text-sm font-bold text-[#1b2a4e] transition-colors hover:bg-[#f9fafd]"
              >
                <RotateCcw className="h-4 w-4 text-[#5b3fd6]" aria-hidden="true" />
                بازگردانی بازی‌های نمونه
              </button>
              <button
                type="button"
                onClick={onClearAll}
                className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-[16px] bg-[#fde8e9] px-4 text-sm font-bold text-[#c4323a] transition-colors hover:bg-[#fbd5d7]"
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
                پاک کردن تمام بازی‌ها
              </button>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
