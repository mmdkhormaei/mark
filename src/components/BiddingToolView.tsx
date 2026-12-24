import { useState, useMemo } from 'react';
import { Undo2, RotateCcw, Plus, Minus, Info, ArrowLeft } from 'lucide-react';
import type { MatchRecord, TeamKey, CardCountInput } from '../utils/markRules';
import {
  MIN_BID,
  MAX_BID,
  MAX_ACES,
  MAX_TENS,
  MAX_FIVES,
  TOTAL_TRICKS,
  ROUND_TOTAL_POINTS,
  validateBid,
  calculateCardCountPoints,
  parseIntegerInput,
  toPersianDigits,
} from '../utils/markRules';

interface BidStep {
  id: string;
  team: TeamKey;
  amount: number;
}

interface BiddingToolViewProps {
  activeMatch: MatchRecord | null;
  onUseWinningBid: (hakem: TeamKey, bid: number) => void;
}

export function BiddingToolView({ activeMatch, onUseWinningBid }: BiddingToolViewProps) {
  const teamAName = activeMatch?.teamA.name ?? 'تیم الف';
  const teamAEmoji = activeMatch?.teamA.emoji ?? '♠️';
  const teamBName = activeMatch?.teamB.name ?? 'تیم ب';
  const teamBEmoji = activeMatch?.teamB.emoji ?? '♥️';

  const [bids, setBids] = useState<BidStep[]>([]);
  const [selectedTeam, setSelectedTeam] = useState<TeamKey>('teamA');
  const [bidInput, setBidInput] = useState(String(MIN_BID));
  const [bidError, setBidError] = useState('');

  // Quick Card & Trick Scratch Calculator
  const [calcCounts, setCalcCounts] = useState<CardCountInput>({
    aces: 2,
    tens: 2,
    fives: 2,
    tricks: 7,
  });

  const lastBid = bids.length > 0 ? bids[bids.length - 1] : null;
  const highestBidAmount = lastBid?.amount ?? null;
  const calcResult = useMemo(() => calculateCardCountPoints(calcCounts), [calcCounts]);

  const placeBid = (amountOverride?: number) => {
    const candidate = amountOverride ?? parseIntegerInput(bidInput);
    const check = validateBid(candidate, highestBidAmount);
    if (!check.valid || candidate === null) {
      setBidError(check.error ?? 'مقدار پیشنهاد نامعتبر است.');
      return;
    }

    const nextBids: BidStep[] = [
      ...bids,
      { id: `${Date.now()}-${Math.random()}`, team: selectedTeam, amount: candidate },
    ];
    setBids(nextBids);
    setBidError('');
    setSelectedTeam((prev) => (prev === 'teamA' ? 'teamB' : 'teamA'));
    setBidInput(String(Math.min(MAX_BID, candidate + 1)));
  };

  const handleQuickAdd = (delta: number) => {
    const base = highestBidAmount === null ? MIN_BID - delta : highestBidAmount;
    const next = Math.min(MAX_BID, Math.max(MIN_BID, base + delta));
    placeBid(next);
  };

  const undoLastBid = () => {
    if (bids.length === 0) return;
    const trimmed = bids.slice(0, -1);
    const prevTop = trimmed[trimmed.length - 1] ?? null;
    setBids(trimmed);
    setBidError('');
    setSelectedTeam(bids[bids.length - 1].team);
    setBidInput(String(prevTop ? Math.min(MAX_BID, prevTop.amount + 1) : MIN_BID));
  };

  const resetAuction = () => {
    setBids([]);
    setSelectedTeam('teamA');
    setBidInput(String(MIN_BID));
    setBidError('');
  };

  const updateCalc = (key: keyof CardCountInput, delta: number, max: number) => {
    setCalcCounts((prev) => ({
      ...prev,
      [key]: Math.max(0, Math.min(max, prev[key] + delta)),
    }));
  };

  return (
    <div className="space-y-4">
      <header>
        <h1 className="m-0 text-2xl font-extrabold text-[#1b2a4e]">ابزار مزایده و محاسبه</h1>
        <p className="m-0 mt-1 text-xs leading-6 text-[#646b84]">
          شروع از {toPersianDigits(MIN_BID)} · هر پیشنهاد باید اکیداً بیشتر از قبلی باشد (بدون محدودیت مضرب ۵)
        </p>
      </header>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:items-start">
        {/* Auction Tracker */}
        <section className="space-y-4 lg:col-span-7">
          {/* Top Current Bid Hero */}
          <div className="rounded-[32px] bg-[#1b2a4e] p-5 text-white">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold text-[#c3cbe3]">بالاترین پیشنهاد فعلی</span>
              {lastBid && (
                <span className="text-xs font-bold text-[#ffb648]">
                  حاکم موقت: {lastBid.team === 'teamA' ? teamAName : teamBName}
                </span>
              )}
            </div>
            <div className="mt-2 flex items-baseline justify-between gap-3">
              <strong className="persian-num text-5xl leading-none font-extrabold text-[#bbabff]">
                {lastBid ? toPersianDigits(lastBid.amount) : '—'}
              </strong>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={undoLastBid}
                  disabled={bids.length === 0}
                  aria-label="لغو آخرین پیشنهاد"
                  className="inline-flex min-h-[42px] items-center gap-1.5 rounded-[14px] bg-[#273b6b] px-3 text-xs font-bold text-white transition-colors hover:bg-[#324a84]"
                >
                  <Undo2 className="h-4 w-4" aria-hidden="true" />
                  برگشت
                </button>
                <button
                  type="button"
                  onClick={resetAuction}
                  disabled={bids.length === 0}
                  aria-label="شروع مجدد مزایده"
                  className="inline-flex min-h-[42px] items-center gap-1.5 rounded-[14px] bg-[#273b6b] px-3 text-xs font-bold text-white transition-colors hover:bg-[#324a84]"
                >
                  <RotateCcw className="h-4 w-4" aria-hidden="true" />
                  شروع نو
                </button>
              </div>
            </div>

            {highestBidAmount === MAX_BID && (
              <div className="mt-3 flex items-start gap-2 rounded-[14px] bg-[#273b6b] p-3 text-xs leading-6 text-[#ffe4b5]">
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#ffb648]" aria-hidden="true" />
                <span>
                  پیشنهاد ۱۶۵ ثبت شد. جزئیات امتیازدهی ویژه ۱۶۵ و دوبرابر شدن هنوز نهایی نشده است.
                </span>
              </div>
            )}
          </div>

          {/* Bid Entry Form Card */}
          <div className="rounded-[28px] bg-white p-5 shadow-[0_1px_3px_rgba(27,42,78,0.06)]">
            <span className="mb-2 block text-sm font-bold text-[#1b2a4e]">نوبت پیشنهاد</span>
            <div className="mb-4 grid grid-cols-2 gap-1 rounded-[16px] bg-[#e9ecf4] p-1" role="group" aria-label="انتخاب تیم پیشنهاددهنده">
              {[
                { key: 'teamA' as const, name: teamAName, emoji: teamAEmoji },
                { key: 'teamB' as const, name: teamBName, emoji: teamBEmoji },
              ].map((t) => {
                const active = selectedTeam === t.key;
                return (
                  <button
                    key={t.key}
                    type="button"
                    onClick={() => setSelectedTeam(t.key)}
                    aria-pressed={active}
                    className={`flex min-h-[46px] items-center justify-center gap-2 rounded-[13px] px-3 text-sm font-bold transition-colors ${
                      active
                        ? 'bg-white text-[#1b2a4e] shadow-[0_1px_3px_rgba(27,42,78,0.1)]'
                        : 'text-[#646b84] hover:text-[#1b2a4e]'
                    }`}
                  >
                    <span aria-hidden="true">{t.emoji}</span>
                    <span className="truncate">{t.name}</span>
                  </button>
                );
              })}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                placeBid();
              }}
              className="space-y-3"
              noValidate
            >
              <label htmlFor="auction-bid-input" className="block text-sm font-bold text-[#1b2a4e]">
                مقدار پیشنهاد جدید
              </label>
              <div className="flex gap-2">
                <input
                  id="auction-bid-input"
                  type="text"
                  inputMode="numeric"
                  dir="ltr"
                  value={bidInput}
                  onChange={(e) => {
                    setBidInput(e.target.value);
                    setBidError('');
                  }}
                  aria-invalid={Boolean(bidError)}
                  placeholder="۸۵ تا ۱۶۵"
                  className={`min-h-[52px] w-full rounded-[16px] border bg-[#f9fafd] px-4 text-center text-2xl font-extrabold tabular-nums outline-none focus:bg-white ${
                    bidError
                      ? 'border-[#c4323a] text-[#c4323a]'
                      : 'border-[#dde1ec] text-[#1b2a4e] focus:border-[#5b3fd6]'
                  }`}
                />
                <button
                  type="submit"
                  disabled={highestBidAmount === MAX_BID}
                  className="min-h-[52px] shrink-0 rounded-[16px] bg-[#5b3fd6] px-6 text-sm font-extrabold text-white transition-colors hover:bg-[#4a2fb8]"
                >
                  ثبت
                </button>
              </div>

              {bidError && (
                <p role="alert" className="m-0 rounded-[14px] bg-[#fde8e9] px-3.5 py-2.5 text-xs font-bold text-[#c4323a]">
                  {bidError}
                </p>
              )}

              <div>
                <span className="mb-1.5 block text-xs text-[#646b84]">افزایش سریع (مجاز به هر عدد صحیح):</span>
                <div className="flex flex-wrap gap-2">
                  {[1, 2, 3, 5, 10].map((step) => (
                    <button
                      key={step}
                      type="button"
                      disabled={highestBidAmount === MAX_BID}
                      onClick={() => handleQuickAdd(step)}
                      className="min-h-[42px] rounded-[14px] bg-[#f4f5fa] px-4 text-sm font-bold text-[#1b2a4e] tabular-nums transition-colors hover:bg-[#eee9ff] hover:text-[#5b3fd6]"
                    >
                      {highestBidAmount === null && step === 1
                        ? toPersianDigits(MIN_BID)
                        : `+${toPersianDigits(step)}`}
                    </button>
                  ))}
                  {highestBidAmount !== MAX_BID && (
                    <button
                      type="button"
                      onClick={() => placeBid(MAX_BID)}
                      className="min-h-[42px] rounded-[14px] bg-[#fff3dc] px-4 text-sm font-bold text-[#8a5700] tabular-nums transition-colors hover:bg-[#ffe8bd]"
                    >
                      ۱۶۵
                    </button>
                  )}
                </div>
              </div>
            </form>

            {lastBid && activeMatch && (
              <button
                type="button"
                onClick={() => onUseWinningBid(lastBid.team, lastBid.amount)}
                className="mt-4 flex min-h-[52px] w-full items-center justify-center gap-2 rounded-[18px] bg-[#e4dcff] px-5 text-sm font-extrabold text-[#1b2a4e] transition-colors hover:bg-[#d7cbfd]"
              >
                <span>
                  ثبت تعهد {toPersianDigits(lastBid.amount)} در «{activeMatch.title}»
                </span>
                <ArrowLeft className="h-4 w-4 text-[#5b3fd6]" aria-hidden="true" />
              </button>
            )}
          </div>

          {/* Bid History */}
          <div className="rounded-[28px] bg-white p-5 shadow-[0_1px_3px_rgba(27,42,78,0.06)]">
            <h2 className="m-0 mb-3 text-base font-extrabold text-[#1b2a4e]">تاریخچه پیشنهادها</h2>
            {bids.length === 0 ? (
              <p className="m-0 py-3 text-sm text-[#646b84]">
                هنوز پیشنهادی ثبت نشده است. با حداقل {toPersianDigits(MIN_BID)} شروع کنید.
              </p>
            ) : (
              <div className="divide-y divide-[#eceef5]">
                {[...bids].reverse().map((step, idx) => {
                  const isTop = idx === 0;
                  return (
                    <div key={step.id} className="flex items-center justify-between py-2.5 text-sm">
                      <div className="flex items-center gap-2">
                        <span className="text-base" aria-hidden="true">
                          {step.team === 'teamA' ? teamAEmoji : teamBEmoji}
                        </span>
                        <span className="font-bold text-[#1b2a4e]">
                          {step.team === 'teamA' ? teamAName : teamBName}
                        </span>
                        {isTop && (
                          <span className="text-xs font-bold text-[#5b3fd6]">· بالاترین</span>
                        )}
                      </div>
                      <strong className="text-base font-extrabold text-[#1b2a4e] tabular-nums">
                        {toPersianDigits(step.amount)}
                      </strong>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </section>

        {/* Quick Card & Trick Calculator */}
        <section className="rounded-[28px] bg-white p-5 shadow-[0_1px_3px_rgba(27,42,78,0.06)] lg:col-span-5">
          <div className="mb-3 flex items-center justify-between gap-2">
            <div>
              <h2 className="m-0 text-lg font-extrabold text-[#1b2a4e]">ماشین‌حساب کارت و تریک</h2>
              <p className="m-0 mt-0.5 text-xs text-[#646b84]">
                محاسبه سریع امتیاز یک دست مستقل از بازی
              </p>
            </div>
            <button
              type="button"
              onClick={() => setCalcCounts({ aces: 0, tens: 0, fives: 0, tricks: 0 })}
              className="min-h-[38px] rounded-[12px] bg-[#f4f5fa] px-3 text-xs font-bold text-[#454c66] hover:bg-[#e6e9f2]"
            >
              صفر
            </button>
          </div>

          <div className="space-y-2.5">
            {[
              { key: 'aces' as const, label: 'آس (A)', unit: '۱۰', max: MAX_ACES, val: calcCounts.aces },
              { key: 'tens' as const, label: 'ده (10)', unit: '۱۰', max: MAX_TENS, val: calcCounts.tens },
              { key: 'fives' as const, label: 'پنج (5)', unit: '۵', max: MAX_FIVES, val: calcCounts.fives },
              { key: 'tricks' as const, label: 'دست (تریک)', unit: '۵', max: TOTAL_TRICKS, val: calcCounts.tricks },
            ].map((row) => (
              <div
                key={row.key}
                className="flex items-center justify-between gap-3 rounded-[18px] bg-[#f4f5fa] px-3.5 py-3"
              >
                <div>
                  <div className="text-sm font-bold text-[#1b2a4e]">{row.label}</div>
                  <div className="text-xs text-[#646b84] tabular-nums">هر عدد {row.unit} امتیاز</div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => updateCalc(row.key, -1, row.max)}
                    disabled={row.val <= 0}
                    aria-label={`کاهش ${row.label} در ماشین‌حساب`}
                    className="grid h-10 w-10 place-items-center rounded-[12px] bg-white text-[#1b2a4e] shadow-[0_1px_2px_rgba(27,42,78,0.08)]"
                  >
                    <Minus className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <span className="w-7 text-center text-base font-extrabold text-[#1b2a4e] tabular-nums">
                    {toPersianDigits(row.val)}
                  </span>
                  <button
                    type="button"
                    onClick={() => updateCalc(row.key, 1, row.max)}
                    disabled={row.val >= row.max}
                    aria-label={`افزایش ${row.label} در ماشین‌حساب`}
                    className="grid h-10 w-10 place-items-center rounded-[12px] bg-[#5b3fd6] text-white"
                  >
                    <Plus className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-4 rounded-[22px] bg-[#eee9ff] p-4">
            <div className="flex items-center justify-between text-xs text-[#454c66] tabular-nums">
              <span>کارت‌ها: {toPersianDigits(calcResult.cardPoints)}</span>
              <span>تریک‌ها: {toPersianDigits(calcResult.trickPoints)}</span>
              <span>مانده برای حریف: {toPersianDigits(calcResult.opponentPoints)}</span>
            </div>
            <div className="mt-2 flex items-baseline justify-between gap-2">
              <span className="text-sm font-bold text-[#1b2a4e]">مجموع امتیاز محاسبه‌شده</span>
              <strong className="persian-num text-2xl font-extrabold text-[#5b3fd6]">
                {toPersianDigits(calcResult.totalPoints)}{' '}
                <span className="text-sm font-bold text-[#646b84]">
                  از {toPersianDigits(ROUND_TOTAL_POINTS)}
                </span>
              </strong>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
