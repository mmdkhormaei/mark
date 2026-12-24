import { useState, useEffect, useMemo } from 'react';
import { X, CheckCircle2, XCircle, Minus, Plus, Info, Trash2 } from 'lucide-react';
import type {
  MatchRecord,
  RoundRecord,
  TeamKey,
  TrumpSuit,
  CardCountInput,
} from '../utils/markRules';
import {
  MIN_BID,
  MAX_BID,
  MAX_ACES,
  MAX_TENS,
  MAX_FIVES,
  TOTAL_TRICKS,
  ROUND_TOTAL_POINTS,
  TRUMP_LABELS,
  validateBid,
  validateRoundRawScores,
  calculateCardCountPoints,
  evaluateRound,
  parseIntegerInput,
  toPersianDigits,
} from '../utils/markRules';

interface RoundModalProps {
  open: boolean;
  match: MatchRecord;
  editingRound?: RoundRecord | null;
  prefillHakem?: TeamKey;
  prefillBid?: number;
  onClose: () => void;
  onSave: (roundData: Omit<RoundRecord, 'id' | 'roundNumber' | 'createdAt'>, editingId?: string) => void;
  onDelete?: (round: RoundRecord) => void;
}

const QUICK_PRESETS = [85, 95, 100, 120, 140, 165];
const SUIT_KEYS: TrumpSuit[] = ['spades', 'hearts', 'diamonds', 'clubs', 'none'];

export function RoundModal({
  open,
  match,
  editingRound,
  prefillHakem,
  prefillBid,
  onClose,
  onSave,
  onDelete,
}: RoundModalProps) {
  const [hakem, setHakem] = useState<TeamKey>('teamA');
  const [trump, setTrump] = useState<TrumpSuit>('spades');
  const [bidText, setBidText] = useState('90');
  const [inputMode, setInputMode] = useState<'quick' | 'cards'>('quick');
  const [hakemRawText, setHakemRawText] = useState('95');
  const [cardCount, setCardCount] = useState<CardCountInput>({
    aces: 2,
    tens: 2,
    fives: 2,
    tricks: 9,
  });
  const [note, setNote] = useState('');
  const [submitError, setSubmitError] = useState('');

  useEffect(() => {
    if (!open) return;
    if (editingRound) {
      setHakem(editingRound.hakem);
      setTrump(editingRound.trump);
      setBidText(String(editingRound.bid));
      setInputMode(editingRound.inputMode);
      setHakemRawText(String(editingRound.hakemRaw));
      setCardCount(
        editingRound.cardCount ?? {
          aces: 2,
          tens: 2,
          fives: 2,
          tricks: 9,
        }
      );
      setNote(editingRound.note ?? '');
    } else {
      const initialBid = prefillBid ?? 90;
      setHakem(prefillHakem ?? 'teamA');
      setTrump('spades');
      setBidText(String(initialBid));
      setInputMode('quick');
      setHakemRawText(String(Math.min(ROUND_TOTAL_POINTS, initialBid + 5)));
      setCardCount({ aces: 2, tens: 2, fives: 2, tricks: 9 });
      setNote('');
    }
    setSubmitError('');
  }, [open, editingRound, prefillHakem, prefillBid]);

  const parsedBid = parseIntegerInput(bidText);
  const bidValidation = useMemo(() => validateBid(parsedBid), [parsedBid]);

  const cardBreakdown = useMemo(() => calculateCardCountPoints(cardCount), [cardCount]);

  const effectiveHakemRaw =
    inputMode === 'cards' ? cardBreakdown.totalPoints : parseIntegerInput(hakemRawText);

  const effectiveOpponentRaw =
    effectiveHakemRaw === null ? null : ROUND_TOTAL_POINTS - effectiveHakemRaw;

  const rawValidation = useMemo(
    () => validateRoundRawScores(effectiveHakemRaw, effectiveOpponentRaw),
    [effectiveHakemRaw, effectiveOpponentRaw]
  );

  const preview = useMemo(() => {
    if (!bidValidation.valid || !rawValidation.valid || parsedBid === null || effectiveHakemRaw === null) {
      return null;
    }
    try {
      return evaluateRound(parsedBid, effectiveHakemRaw);
    } catch {
      return null;
    }
  }, [bidValidation.valid, rawValidation.valid, parsedBid, effectiveHakemRaw]);

  if (!open) return null;

  const hakemTeam = hakem === 'teamA' ? match.teamA : match.teamB;
  const oppTeam = hakem === 'teamA' ? match.teamB : match.teamA;

  const adjustBid = (delta: number) => {
    const base = parsedBid ?? MIN_BID;
    const next = Math.max(MIN_BID, Math.min(MAX_BID, base + delta));
    setBidText(String(next));
    setSubmitError('');
  };

  const updateCardField = (key: keyof CardCountInput, delta: number, max: number) => {
    setCardCount((prev) => {
      const next = Math.max(0, Math.min(max, prev[key] + delta));
      return { ...prev, [key]: next };
    });
    setSubmitError('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!bidValidation.valid || parsedBid === null) {
      setSubmitError(bidValidation.error ?? 'پیشنهاد نامعتبر است.');
      return;
    }
    if (inputMode === 'cards' && !cardBreakdown.valid) {
      setSubmitError(cardBreakdown.error ?? 'تعداد کارت یا تریک نامعتبر است.');
      return;
    }
    if (!rawValidation.valid || effectiveHakemRaw === null) {
      setSubmitError(rawValidation.error ?? 'امتیاز خام نامعتبر است.');
      return;
    }

    const evaluation = evaluateRound(parsedBid, effectiveHakemRaw);
    onSave(
      {
        hakem,
        bid: parsedBid,
        trump,
        hakemRaw: evaluation.hakemRaw,
        opponentRaw: evaluation.opponentRaw,
        hakemFinal: evaluation.hakemFinal,
        opponentFinal: evaluation.opponentFinal,
        status: evaluation.status,
        inputMode,
        cardCount: inputMode === 'cards' ? cardCount : undefined,
        note: note.trim() || undefined,
      },
      editingRound?.id
    );
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="round-modal-title"
      className="animate-fade-in fixed inset-0 z-50 flex items-end justify-center bg-[#1b2a4e]/45 p-0 backdrop-blur-[2px] sm:items-center sm:p-5"
      onClick={onClose}
    >
      <div
        className="animate-sheet-up max-h-[95dvh] w-full max-w-[620px] overflow-y-auto rounded-t-[32px] bg-[#f4f5fa] p-4 pb-6 sm:rounded-[32px] sm:p-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-3 flex items-center justify-between gap-3">
          <div>
            <h2 id="round-modal-title" className="m-0 text-xl font-extrabold text-[#1b2a4e]">
              {editingRound
                ? `ویرایش دور ${toPersianDigits(editingRound.roundNumber)}`
                : `ثبت دور ${toPersianDigits(match.rounds.length + 1)}`}
            </h2>
            <p className="m-0 mt-0.5 text-xs text-[#646b84]">
              {match.title} · مجموع هر دور {toPersianDigits(ROUND_TOTAL_POINTS)} امتیاز
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="بستن فرم ثبت دور"
            className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-white text-[#1b2a4e] shadow-[0_1px_3px_rgba(27,42,78,0.08)] transition-colors hover:bg-[#eee9ff]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-2.5" noValidate>
          {/* Hakem & Trump */}
          <div className="rounded-[24px] bg-white p-3.5 shadow-[0_1px_3px_rgba(27,42,78,0.06)]">
            <span className="mb-2 block text-sm font-bold text-[#1b2a4e]">تیم حاکم (برنده مزایده)</span>
            <div className="grid grid-cols-2 gap-1 rounded-[16px] bg-[#e9ecf4] p-1" role="group" aria-label="انتخاب تیم حاکم">
              {(['teamA', 'teamB'] as TeamKey[]).map((key) => {
                const team = key === 'teamA' ? match.teamA : match.teamB;
                const active = hakem === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setHakem(key)}
                    aria-pressed={active}
                    className={`flex min-h-[46px] items-center justify-center gap-2 rounded-[13px] px-3 text-sm font-bold transition-colors ${
                      active
                        ? 'bg-white text-[#1b2a4e] shadow-[0_1px_3px_rgba(27,42,78,0.1)]'
                        : 'text-[#646b84] hover:text-[#1b2a4e]'
                    }`}
                  >
                    <span aria-hidden="true">{team.emoji}</span>
                    <span className="truncate">{team.name}</span>
                  </button>
                );
              })}
            </div>

            <div className="mt-4">
              <span className="mb-2 block text-sm font-bold text-[#1b2a4e]">خال حکم</span>
              <div className="grid grid-cols-5 gap-1.5" role="group" aria-label="انتخاب خال حکم">
                {SUIT_KEYS.map((suitKey) => {
                  const info = TRUMP_LABELS[suitKey];
                  const active = trump === suitKey;
                  return (
                    <button
                      key={suitKey}
                      type="button"
                      onClick={() => setTrump(suitKey)}
                      aria-pressed={active}
                      className={`flex min-h-[46px] flex-col items-center justify-center rounded-[14px] text-xs font-bold transition-colors ${
                        active
                          ? 'bg-[#eee9ff] text-[#5b3fd6] ring-2 ring-[#5b3fd6]'
                          : 'bg-[#f4f5fa] text-[#454c66] hover:bg-[#e6e9f2]'
                      }`}
                    >
                      <span
                        className={`text-base leading-none ${
                          info.isRed ? 'text-[#c4323a]' : active ? 'text-[#5b3fd6]' : 'text-[#1b2a4e]'
                        }`}
                        aria-hidden="true"
                      >
                        {info.symbol}
                      </span>
                      <span className="mt-1 whitespace-nowrap">{info.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Bid Input */}
          <div className="rounded-[24px] bg-white p-3.5 shadow-[0_1px_3px_rgba(27,42,78,0.06)]">
            <div className="mb-2 flex items-center justify-between gap-2">
              <label htmlFor="round-bid-input" className="text-sm font-bold text-[#1b2a4e]">
                مقدار پیشنهاد (تعهد)
              </label>
              <span className="text-xs text-[#646b84]">
                حداقل {toPersianDigits(MIN_BID)} · بدون محدودیت مضرب ۵
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => adjustBid(-1)}
                aria-label="کاهش ۱ امتیاز از پیشنهاد"
                className="grid h-12 w-12 shrink-0 place-items-center rounded-[16px] bg-[#f4f5fa] text-[#1b2a4e] transition-colors hover:bg-[#e6e9f2]"
              >
                <Minus className="h-5 w-5" aria-hidden="true" />
              </button>
              <input
                id="round-bid-input"
                type="text"
                inputMode="numeric"
                dir="ltr"
                value={bidText}
                onChange={(e) => {
                  setBidText(e.target.value);
                  setSubmitError('');
                }}
                aria-invalid={!bidValidation.valid}
                className={`min-h-[52px] w-full rounded-[16px] border bg-[#f9fafd] px-3 text-center text-2xl font-extrabold tabular-nums outline-none transition-colors focus:bg-white ${
                  bidValidation.valid
                    ? 'border-[#dde1ec] text-[#1b2a4e] focus:border-[#5b3fd6]'
                    : 'border-[#c4323a] text-[#c4323a]'
                }`}
              />
              <button
                type="button"
                onClick={() => adjustBid(1)}
                aria-label="افزایش ۱ امتیاز به پیشنهاد"
                className="grid h-12 w-12 shrink-0 place-items-center rounded-[16px] bg-[#f4f5fa] text-[#1b2a4e] transition-colors hover:bg-[#e6e9f2]"
              >
                <Plus className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {[-5, 1, 2, 5, 10].map((step) => (
                <button
                  key={step}
                  type="button"
                  onClick={() => adjustBid(step)}
                  className="min-h-[38px] rounded-[12px] bg-[#f4f5fa] px-3 text-xs font-bold text-[#1b2a4e] tabular-nums transition-colors hover:bg-[#eee9ff] hover:text-[#5b3fd6]"
                >
                  {step > 0 ? `+${toPersianDigits(step)}` : toPersianDigits(step)}
                </button>
              ))}
            </div>

            {!bidValidation.valid && (
              <p role="alert" className="mt-2 mb-0 text-xs font-bold text-[#c4323a]">
                {bidValidation.error}
              </p>
            )}

            {parsedBid === ROUND_TOTAL_POINTS && (
              <div className="mt-2.5 flex items-start gap-2 rounded-[14px] bg-[#fff3dc] p-3 text-xs leading-6 text-[#6b4800]">
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#c97e00]" aria-hidden="true" />
                <span>
                  جزئیات امتیازدهی ویژه پیشنهاد ۱۶۵ و دوبرابر شدن هنوز نهایی نشده؛ فعلاً طبق قاعده پایه محاسبه می‌شود (۱۶۵ در موفقیت، ۰ در شکست).
                </span>
              </div>
            )}
          </div>

          {/* Score Entry Mode */}
          <div className="rounded-[24px] bg-white p-3.5 shadow-[0_1px_3px_rgba(27,42,78,0.06)]">
            <div className="mb-3 grid grid-cols-2 gap-1 rounded-[16px] bg-[#e9ecf4] p-1" role="tablist" aria-label="روش محاسبه امتیاز دور">
              <button
                type="button"
                role="tab"
                aria-selected={inputMode === 'quick'}
                onClick={() => {
                  setInputMode('quick');
                  setHakemRawText(String(cardBreakdown.totalPoints));
                }}
                className={`min-h-[44px] rounded-[13px] text-sm font-bold transition-colors ${
                  inputMode === 'quick'
                    ? 'bg-white text-[#1b2a4e] shadow-[0_1px_3px_rgba(27,42,78,0.1)]'
                    : 'text-[#646b84] hover:text-[#1b2a4e]'
                }`}
              >
                ورود سریع امتیاز
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={inputMode === 'cards'}
                onClick={() => setInputMode('cards')}
                className={`min-h-[44px] rounded-[13px] text-sm font-bold transition-colors ${
                  inputMode === 'cards'
                    ? 'bg-white text-[#1b2a4e] shadow-[0_1px_3px_rgba(27,42,78,0.1)]'
                    : 'text-[#646b84] hover:text-[#1b2a4e]'
                }`}
              >
                شمارش کارت و تریک
              </button>
            </div>

            {inputMode === 'quick' ? (
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2 text-sm">
                  <label htmlFor="hakem-raw-input" className="font-bold text-[#1b2a4e]">
                    امتیاز خام {hakemTeam.name} (حاکم)
                  </label>
                  <span className="text-xs text-[#646b84] tabular-nums">
                    حریف ({oppTeam.name}):{' '}
                    <strong className="text-[#1b2a4e]">
                      {effectiveOpponentRaw !== null && rawValidation.valid
                        ? toPersianDigits(effectiveOpponentRaw)
                        : '—'}
                    </strong>
                  </span>
                </div>

                <input
                  id="hakem-raw-input"
                  type="text"
                  inputMode="numeric"
                  dir="ltr"
                  value={hakemRawText}
                  onChange={(e) => {
                    setHakemRawText(e.target.value);
                    setSubmitError('');
                  }}
                  aria-invalid={!rawValidation.valid}
                  className={`min-h-[52px] w-full rounded-[16px] border bg-[#f9fafd] px-4 text-center text-2xl font-extrabold tabular-nums outline-none focus:bg-white ${
                    rawValidation.valid
                      ? 'border-[#dde1ec] text-[#1b2a4e] focus:border-[#5b3fd6]'
                      : 'border-[#c4323a] text-[#c4323a]'
                  }`}
                />

                <div className="px-1" dir="ltr">
                  <input
                    type="range"
                    aria-label="اسلایدر امتیاز خام تیم حاکم"
                    min={0}
                    max={ROUND_TOTAL_POINTS}
                    step={5}
                    value={Math.max(0, Math.min(ROUND_TOTAL_POINTS, effectiveHakemRaw ?? 0))}
                    onChange={(e) => {
                      setHakemRawText(e.target.value);
                      setSubmitError('');
                    }}
                    className="mark-slider"
                  />
                  <div className="relative mt-1.5 h-4 text-[11px] font-medium text-[#646b84]">
                    <span className="absolute left-0">۰</span>
                    <span
                      className="absolute -translate-x-1/2"
                      style={{ left: `${(MIN_BID / ROUND_TOTAL_POINTS) * 100}%` }}
                    >
                      ۸۵
                    </span>
                    <span className="absolute right-0">۱۶۵</span>
                  </div>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {QUICK_PRESETS.map((val) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => {
                        setHakemRawText(String(val));
                        setSubmitError('');
                      }}
                      className={`min-h-[38px] rounded-[12px] px-3 text-xs font-bold tabular-nums transition-colors ${
                        effectiveHakemRaw === val
                          ? 'bg-[#5b3fd6] text-white'
                          : 'bg-[#f4f5fa] text-[#1b2a4e] hover:bg-[#eee9ff] hover:text-[#5b3fd6]'
                      }`}
                    >
                      {toPersianDigits(val)}
                    </button>
                  ))}
                </div>

                {!rawValidation.valid && (
                  <p role="alert" className="m-0 text-xs font-bold text-[#c4323a]">
                    {rawValidation.error}
                  </p>
                )}
              </div>
            ) : (
              <div className="space-y-2.5">
                <p className="m-0 text-xs leading-6 text-[#646b84]">
                  کارت‌ها و دست‌های جمع‌شده توسط <strong className="text-[#1b2a4e]">{hakemTeam.name}</strong> را وارد کنید؛ سهم حریف به‌صورت خودکار تا ۱۶۵ محاسبه می‌شود.
                </p>

                {[
                  {
                    key: 'aces' as const,
                    label: 'آس (A)',
                    unit: '۱۰ امتیاز',
                    max: MAX_ACES,
                    value: cardCount.aces,
                    points: cardCount.aces * 10,
                    rem: cardBreakdown.remaining.aces,
                  },
                  {
                    key: 'tens' as const,
                    label: 'ده (10)',
                    unit: '۱۰ امتیاز',
                    max: MAX_TENS,
                    value: cardCount.tens,
                    points: cardCount.tens * 10,
                    rem: cardBreakdown.remaining.tens,
                  },
                  {
                    key: 'fives' as const,
                    label: 'پنج (5)',
                    unit: '۵ امتیاز',
                    max: MAX_FIVES,
                    value: cardCount.fives,
                    points: cardCount.fives * 5,
                    rem: cardBreakdown.remaining.fives,
                  },
                  {
                    key: 'tricks' as const,
                    label: 'دست (تریک)',
                    unit: '۵ امتیاز',
                    max: TOTAL_TRICKS,
                    value: cardCount.tricks,
                    points: cardCount.tricks * 5,
                    rem: cardBreakdown.remaining.tricks,
                  },
                ].map((item) => (
                  <div
                    key={item.key}
                    className="flex items-center justify-between gap-3 rounded-[18px] bg-[#f4f5fa] px-3.5 py-2.5"
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-bold text-[#1b2a4e]">
                        {item.label} <span className="text-xs font-medium text-[#646b84]">({item.unit})</span>
                      </div>
                      <div className="mt-0.5 text-xs text-[#646b84] tabular-nums">
                        {toPersianDigits(item.points)} امتیاز · مانده برای حریف: {toPersianDigits(item.rem)}
                      </div>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <button
                        type="button"
                        onClick={() => updateCardField(item.key, -1, item.max)}
                        disabled={item.value <= 0}
                        aria-label={`کاهش تعداد ${item.label}`}
                        className="grid h-10 w-10 place-items-center rounded-[12px] bg-white text-[#1b2a4e] shadow-[0_1px_2px_rgba(27,42,78,0.08)]"
                      >
                        <Minus className="h-4 w-4" aria-hidden="true" />
                      </button>
                      <span className="w-7 text-center text-base font-extrabold text-[#1b2a4e] tabular-nums">
                        {toPersianDigits(item.value)}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateCardField(item.key, 1, item.max)}
                        disabled={item.value >= item.max}
                        aria-label={`افزایش تعداد ${item.label}`}
                        className="grid h-10 w-10 place-items-center rounded-[12px] bg-[#5b3fd6] text-white"
                      >
                        <Plus className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                ))}

                <div className="flex flex-wrap items-center justify-between gap-2 rounded-[16px] bg-[#eee9ff] px-3.5 py-2.5 text-xs font-bold text-[#1b2a4e] tabular-nums">
                  <span>کارت: {toPersianDigits(cardBreakdown.cardPoints)}</span>
                  <span>تریک: {toPersianDigits(cardBreakdown.trickPoints)}</span>
                  <span className="text-[#5b3fd6]">
                    جمع خام حاکم: {toPersianDigits(cardBreakdown.totalPoints)} از ۱۶۵
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Live Navy Result Preview */}
          {preview && (
            <div className="rounded-[28px] bg-[#1b2a4e] p-4 text-white">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <span className="text-sm font-bold text-[#c3cbe3]">پیش‌نمایش نتیجه دور</span>
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-extrabold ${
                    preview.status === 'made'
                      ? 'bg-[#e3f5ec] text-[#167a55]'
                      : 'bg-[#fde8e9] text-[#c4323a]'
                  }`}
                >
                  {preview.status === 'made' ? (
                    <>
                      <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                      تعهد موفق (+{toPersianDigits(preview.margin)})
                    </>
                  ) : (
                    <>
                      <XCircle className="h-4 w-4" aria-hidden="true" />
                      شکست تعهد ({toPersianDigits(Math.abs(preview.margin))} کم)
                    </>
                  )}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div className="rounded-[20px] bg-[#273b6b] p-3">
                  <div className="text-xs text-[#c3cbe3]">{hakemTeam.name} (حاکم)</div>
                  <div className="persian-num mt-1 text-3xl font-extrabold text-[#bbabff]">
                    {toPersianDigits(preview.hakemFinal)}
                  </div>
                  <div className="mt-0.5 text-[11px] text-[#c3cbe3]">
                    خام: {toPersianDigits(preview.hakemRaw)}
                  </div>
                </div>
                <div className="rounded-[20px] bg-[#273b6b] p-3">
                  <div className="text-xs text-[#c3cbe3]">{oppTeam.name} (حریف)</div>
                  <div className="persian-num mt-1 text-3xl font-extrabold text-white">
                    {toPersianDigits(preview.opponentFinal)}
                  </div>
                  <div className="mt-0.5 text-[11px] text-[#c3cbe3]">
                    خام: {toPersianDigits(preview.opponentRaw)}
                  </div>
                </div>
              </div>

              {preview.status === 'failed' && (
                <p className="mt-2.5 mb-0 text-xs leading-6 text-[#ffd3d6]">
                  چون تیم حاکم به پیشنهاد {toPersianDigits(parsedBid ?? 0)} نرسید، تمام ۱۶۵ امتیاز این دور به تیم مقابل تعلق می‌گیرد.
                </p>
              )}
            </div>
          )}

          {/* Optional note */}
          <div className="rounded-[28px] bg-white p-4 shadow-[0_1px_3px_rgba(27,42,78,0.06)]">
            <label htmlFor="round-note-input" className="mb-1.5 block text-sm font-bold text-[#1b2a4e]">
              یادداشت دور <span className="font-normal text-[#646b84]">(اختیاری)</span>
            </label>
            <input
              id="round-note-input"
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="مثلاً: کل بازی با بریدن آس تمام شد"
              className="min-h-[44px] w-full rounded-[14px] border border-[#dde1ec] bg-[#f9fafd] px-3.5 text-sm text-[#1b2a4e] outline-none focus:border-[#5b3fd6] focus:bg-white"
            />
          </div>

          {submitError && (
            <p
              role="alert"
              className="m-0 rounded-[16px] bg-[#fde8e9] px-4 py-3 text-sm font-bold text-[#c4323a]"
            >
              {submitError}
            </p>
          )}

          <div className="flex flex-col gap-2.5 pt-1">
            <button
              type="submit"
              className="min-h-[54px] w-full rounded-[18px] bg-[#5b3fd6] px-6 text-[15px] font-extrabold text-white transition-colors hover:bg-[#4a2fb8]"
            >
              {editingRound ? 'ذخیره تغییرات دور' : 'ثبت امتیاز این دور'}
            </button>

            {editingRound && onDelete && (
              <button
                type="button"
                onClick={() => onDelete(editingRound)}
                className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-[16px] bg-[#fde8e9] px-4 text-sm font-bold text-[#c4323a] transition-colors hover:bg-[#fbd5d7]"
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
                حذف این دور
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
