import { useState, useEffect, useMemo } from 'react';
import {
  X,
  CheckCircle2,
  XCircle,
  Minus,
  Plus,
  Trophy,
  Trash2,
  Play,
  Calculator,
  Pencil,
} from 'lucide-react';
import type {
  MatchRecord,
  PendingRound,
  RoundRecord,
  TeamKey,
  TrumpSuit,
} from '../utils/markRules';
import {
  MIN_BID,
  MAX_BID,
  ROUND_TOTAL_POINTS,
  TRUMP_LABELS,
  validateBid,
  validateRoundRawScores,
  evaluateRound,
  formatScoreAsHands,
  parseIntegerInput,
  toPersianDigits,
} from '../utils/markRules';

export type RoundModalMode = 'start' | 'finish' | 'edit';

interface RoundModalProps {
  open: boolean;
  mode: RoundModalMode;
  match: MatchRecord;
  pendingRound?: PendingRound | null;
  editingRound?: RoundRecord | null;
  prefillHakem?: TeamKey;
  prefillBid?: number;
  onClose: () => void;
  onStartRound: (payload: {
    hakem: TeamKey;
    bid: number;
    trump: Exclude<TrumpSuit, 'none'>;
  }) => void;
  onSaveRound: (
    roundData: Omit<RoundRecord, 'id' | 'roundNumber' | 'createdAt'>,
    editingId?: string,
    meta?: { isDouble165: boolean }
  ) => void;
  onSwitchToEditBid?: () => void;
  onCancelPendingRound?: () => void;
  onDelete?: (round: RoundRecord) => void;
}

const SCORE_PRESETS = [85, 95, 100, 120, 140, 165];
const BID_OPTIONS = Array.from(
  { length: (MAX_BID - MIN_BID) / 5 + 1 },
  (_, idx) => MIN_BID + idx * 5
);
const SUIT_KEYS: Array<Exclude<TrumpSuit, 'none'>> = ['spades', 'hearts', 'diamonds', 'clubs'];

function snapToMultipleOfFive(val: number, min: number, max: number): number {
  const clamped = Math.max(min, Math.min(max, val));
  return Math.max(min, Math.min(max, Math.round(clamped / 5) * 5));
}

export function RoundModal({
  open,
  mode,
  match,
  pendingRound,
  editingRound,
  prefillHakem,
  prefillBid,
  onClose,
  onStartRound,
  onSaveRound,
  onSwitchToEditBid,
  onCancelPendingRound,
  onDelete,
}: RoundModalProps) {
  const [hakem, setHakem] = useState<TeamKey>('teamA');
  const [trump, setTrump] = useState<Exclude<TrumpSuit, 'none'>>('spades');
  const [bidText, setBidText] = useState('90');
  const [hakemRawText, setHakemRawText] = useState('95');
  const [submitError, setSubmitError] = useState('');

  useEffect(() => {
    if (!open) return;

    if (mode === 'finish' && pendingRound) {
      setHakem(pendingRound.hakem);
      setTrump(pendingRound.trump);
      setBidText(String(pendingRound.bid));
      setHakemRawText(String(snapToMultipleOfFive(pendingRound.bid, 0, ROUND_TOTAL_POINTS)));
    } else if (mode === 'edit' && editingRound) {
      setHakem(editingRound.hakem);
      setTrump(editingRound.trump === 'none' ? 'spades' : editingRound.trump);
      setBidText(String(editingRound.bid));
      setHakemRawText(String(editingRound.hakemRaw));
    } else {
      const baseBid = pendingRound
        ? pendingRound.bid
        : prefillBid !== undefined
          ? snapToMultipleOfFive(prefillBid, MIN_BID, MAX_BID)
          : 90;
      setHakem(pendingRound?.hakem ?? prefillHakem ?? 'teamA');
      setTrump(pendingRound?.trump ?? 'spades');
      setBidText(String(baseBid));
      setHakemRawText(String(snapToMultipleOfFive(baseBid, 0, ROUND_TOTAL_POINTS)));
    }
    setSubmitError('');
  }, [open, mode, pendingRound, editingRound, prefillHakem, prefillBid]);

  const parsedBid = parseIntegerInput(bidText);
  const bidValidation = useMemo(() => validateBid(parsedBid), [parsedBid]);

  const parsedHakemRaw = parseIntegerInput(hakemRawText);
  const opponentRaw =
    parsedHakemRaw === null ? null : ROUND_TOTAL_POINTS - parsedHakemRaw;
  const rawValidation = useMemo(
    () => validateRoundRawScores(parsedHakemRaw, opponentRaw),
    [parsedHakemRaw, opponentRaw]
  );

  const preview = useMemo(() => {
    if (
      mode === 'start' ||
      !bidValidation.valid ||
      !rawValidation.valid ||
      parsedBid === null ||
      parsedHakemRaw === null
    ) {
      return null;
    }
    try {
      return evaluateRound(parsedBid, parsedHakemRaw);
    } catch {
      return null;
    }
  }, [mode, bidValidation.valid, rawValidation.valid, parsedBid, parsedHakemRaw]);

  if (!open) return null;

  const hakemTeam = hakem === 'teamA' ? match.teamA : match.teamB;
  const oppTeam = hakem === 'teamA' ? match.teamB : match.teamA;
  const suitInfo = TRUMP_LABELS[trump];

  const adjustBid = (delta: number) => {
    setBidText((prev) => {
      const parsed = parseIntegerInput(prev);
      const base = parsed !== null ? snapToMultipleOfFive(parsed, MIN_BID, MAX_BID) : MIN_BID;
      return String(Math.max(MIN_BID, Math.min(MAX_BID, base + delta)));
    });
    setSubmitError('');
  };

  const adjustRaw = (delta: number) => {
    setHakemRawText((prev) => {
      const parsed = parseIntegerInput(prev);
      const base =
        parsed !== null ? snapToMultipleOfFive(parsed, 0, ROUND_TOTAL_POINTS) : 0;
      return String(Math.max(0, Math.min(ROUND_TOTAL_POINTS, base + delta)));
    });
    setSubmitError('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!bidValidation.valid || parsedBid === null) {
      setSubmitError(bidValidation.error ?? 'مقدار پیشنهاد نامعتبر است.');
      return;
    }

    if (mode === 'start') {
      onStartRound({ hakem, bid: parsedBid, trump });
      return;
    }

    if (!rawValidation.valid || parsedHakemRaw === null) {
      setSubmitError(rawValidation.error ?? 'امتیاز دریافت‌شده نامعتبر است.');
      return;
    }

    const evaluation = evaluateRound(parsedBid, parsedHakemRaw);
    onSaveRound(
      {
        hakem,
        bid: parsedBid,
        trump,
        hakemRaw: evaluation.hakemRaw,
        opponentRaw: evaluation.opponentRaw,
        hakemFinal: evaluation.hakemFinal,
        opponentFinal: evaluation.opponentFinal,
        status: evaluation.status,
        inputMode: 'quick',
      },
      mode === 'edit' ? editingRound?.id : undefined,
      { isDouble165: evaluation.isDouble165 }
    );
  };

  const roundNumber =
    mode === 'edit' && editingRound ? editingRound.roundNumber : match.rounds.length + 1;

  const modalTitle =
    mode === 'start'
      ? pendingRound
        ? `ویرایش تعهد دور ${toPersianDigits(roundNumber)}`
        : `شروع دور ${toPersianDigits(roundNumber)}`
      : mode === 'finish'
        ? `پایان دور ${toPersianDigits(roundNumber)} و محاسبه`
        : `ویرایش دور ${toPersianDigits(roundNumber)}`;

  const modalSubtitle =
    mode === 'start'
      ? 'اول تیم حاکم، خال حکم و تعهد (مضرب ۵) را مشخص کنید'
      : mode === 'finish'
        ? 'امتیاز گرفته‌شده توسط حاکم (مضرب ۵) را وارد کنید تا نتیجه محاسبه شود'
        : `${match.title} · تمام مقادیر مضرب ۵`;

  const showBidSection = mode === 'start' || mode === 'edit';
  const showScoreSection = mode === 'finish' || mode === 'edit';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="round-modal-title"
      className="animate-fade-in fixed inset-0 z-50 flex items-end justify-center bg-[#1b2a4e]/45 p-0 backdrop-blur-[2px] sm:items-center sm:p-5 dark:bg-black/65"
      onClick={onClose}
    >
      <div
        className="animate-sheet-up max-h-[94dvh] w-full max-w-[580px] overflow-y-auto rounded-t-[32px] bg-[#f4f5fa] p-4 pb-6 sm:rounded-[32px] sm:p-5 dark:bg-[#0f1526]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-3 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <h2
              id="round-modal-title"
              className="m-0 text-xl font-extrabold text-[#1b2a4e] dark:text-[#f0f3ff]"
            >
              {modalTitle}
            </h2>
            <p className="m-0 mt-0.5 text-xs text-[#646b84] dark:text-[#93a0bf]">
              {modalSubtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="بستن فرم دور"
            className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-white text-[#1b2a4e] shadow-[0_1px_3px_rgba(27,42,78,0.08)] transition-colors hover:bg-[#eee9ff] dark:bg-[#18213a] dark:text-[#f0f3ff] dark:hover:bg-[#222e4d]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3" noValidate>
          {/* Finish Mode: Locked active round summary */}
          {mode === 'finish' && pendingRound && (
            <section className="rounded-[24px] bg-[#e4dcff] p-4 dark:border dark:border-[#3c3178] dark:bg-[#231d47]">
              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-[11px] font-bold text-[#5b3fd6] dark:text-[#c8bbff]">
                    تعهد فعال دور {toPersianDigits(roundNumber)}
                  </div>
                  <div className="mt-1 flex flex-wrap items-center gap-2 text-sm font-extrabold text-[#1b2a4e] dark:text-[#f0f3ff]">
                    <span>
                      {hakemTeam.emoji} {hakemTeam.name}
                    </span>
                    <span className="text-[#7c74a8]">·</span>
                    <span
                      className={
                        suitInfo.isRed
                          ? 'text-[#c4323a] dark:text-[#ff7b82]'
                          : 'text-[#1b2a4e] dark:text-[#f0f3ff]'
                      }
                    >
                      {suitInfo.symbol} {suitInfo.label}
                    </span>
                    <span className="text-[#7c74a8]">·</span>
                    <span className="text-[#5b3fd6] dark:text-[#c8bbff]">
                      تعهد {toPersianDigits(pendingRound.bid)}
                    </span>
                  </div>
                </div>
                {onSwitchToEditBid && (
                  <button
                    type="button"
                    onClick={onSwitchToEditBid}
                    className="inline-flex min-h-[38px] shrink-0 items-center gap-1 rounded-[12px] bg-white px-3 text-xs font-bold text-[#5b3fd6] transition-colors hover:bg-[#f7f4ff] dark:bg-[#312868] dark:text-[#e4dcff]"
                  >
                    <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                    تغییر تعهد
                  </button>
                )}
              </div>
            </section>
          )}

          {/* Bid & Suit Section (Start & Edit modes) */}
          {showBidSection && (
            <>
              <div className="rounded-[24px] bg-white p-3.5 shadow-[0_1px_3px_rgba(27,42,78,0.06)] dark:border dark:border-[#2a385c] dark:bg-[#18213a]">
                <span className="mb-2 block text-sm font-bold text-[#1b2a4e] dark:text-[#f0f3ff]">
                  تیم حاکم
                </span>
                <div
                  className="grid grid-cols-2 gap-1 rounded-[16px] bg-[#e9ecf4] p-1 dark:bg-[#212c4b]"
                  role="group"
                  aria-label="انتخاب تیم حاکم"
                >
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
                            ? 'bg-white text-[#1b2a4e] shadow-[0_1px_3px_rgba(27,42,78,0.1)] dark:bg-[#2a385c] dark:text-[#f0f3ff]'
                            : 'text-[#646b84] hover:text-[#1b2a4e] dark:text-[#93a0bf] dark:hover:text-[#f0f3ff]'
                        }`}
                      >
                        <span aria-hidden="true">{team.emoji}</span>
                        <span className="truncate">{team.name}</span>
                      </button>
                    );
                  })}
                </div>

                <div className="mt-3">
                  <span className="mb-2 block text-sm font-bold text-[#1b2a4e] dark:text-[#f0f3ff]">
                    خال حکم
                  </span>
                  <div className="grid grid-cols-4 gap-2" role="group" aria-label="انتخاب خال حکم">
                    {SUIT_KEYS.map((suitKey) => {
                      const info = TRUMP_LABELS[suitKey];
                      const active = trump === suitKey;
                      return (
                        <button
                          key={suitKey}
                          type="button"
                          onClick={() => setTrump(suitKey)}
                          aria-pressed={active}
                          className={`flex min-h-[52px] flex-col items-center justify-center rounded-[14px] text-xs font-bold transition-colors ${
                            active
                              ? 'bg-[#eee9ff] text-[#5b3fd6] ring-2 ring-[#5b3fd6] dark:bg-[#261f4e] dark:text-[#c8bbff] dark:ring-[#745bff]'
                              : 'bg-[#f4f5fa] text-[#454c66] hover:bg-[#e6e9f2] dark:bg-[#212c4b] dark:text-[#c5cde3] dark:hover:bg-[#2a385c]'
                          }`}
                        >
                          <span
                            className={`text-lg leading-none ${
                              info.isRed
                                ? 'text-[#c4323a] dark:text-[#ff7b82]'
                                : active
                                  ? 'text-[#5b3fd6] dark:text-[#c8bbff]'
                                  : 'text-[#1b2a4e] dark:text-[#f0f3ff]'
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

              <div className="rounded-[24px] bg-white p-3.5 shadow-[0_1px_3px_rgba(27,42,78,0.06)] dark:border dark:border-[#2a385c] dark:bg-[#18213a]">
                <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                  <label
                    htmlFor="round-bid-input"
                    className="text-sm font-bold text-[#1b2a4e] dark:text-[#f0f3ff]"
                  >
                    مقدار پیشنهاد (تعهد)
                  </label>
                  <span className="text-xs text-[#646b84] dark:text-[#93a0bf]">
                    مضرب ۵ · از ۸۵ تا ۱۶۵
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => adjustBid(-5)}
                    aria-label="کاهش ۵ امتیاز از پیشنهاد"
                    data-testid="bid-minus-5"
                    className="flex h-12 shrink-0 items-center gap-1 rounded-[16px] bg-[#f4f5fa] px-3.5 text-sm font-extrabold text-[#1b2a4e] transition-colors hover:bg-[#e6e9f2] dark:bg-[#212c4b] dark:text-[#f0f3ff] dark:hover:bg-[#2a385c]"
                  >
                    <Minus className="h-4 w-4" aria-hidden="true" />
                    ۵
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
                    className={`min-h-[50px] w-full rounded-[16px] border bg-[#f9fafd] px-3 text-center text-2xl font-extrabold tabular-nums outline-none transition-colors focus:bg-white dark:bg-[#0f1526] dark:focus:bg-[#141c31] ${
                      bidValidation.valid
                        ? 'border-[#dde1ec] text-[#1b2a4e] focus:border-[#5b3fd6] dark:border-[#2a385c] dark:text-[#f0f3ff] dark:focus:border-[#745bff]'
                        : 'border-[#c4323a] text-[#c4323a] dark:border-[#ff7b82] dark:text-[#ff7b82]'
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => adjustBid(5)}
                    aria-label="افزایش ۵ امتیاز به پیشنهاد"
                    data-testid="bid-plus-5"
                    className="flex h-12 shrink-0 items-center gap-1 rounded-[16px] bg-[#5b3fd6] px-3.5 text-sm font-extrabold text-white transition-colors hover:bg-[#4a2fb8] dark:bg-[#745bff] dark:hover:bg-[#6348ee]"
                  >
                    <Plus className="h-4 w-4" aria-hidden="true" />
                    ۵
                  </button>
                </div>

                <div
                  className="mt-2.5 grid grid-cols-4 gap-1.5 sm:grid-cols-6"
                  role="group"
                  aria-label="انتخاب سریع مقدار تعهد از ۸۵ تا ۱۶۵"
                  data-testid="bid-options-grid"
                >
                  {BID_OPTIONS.map((val) => {
                    const isMax = val === MAX_BID;
                    const selected = parsedBid === val;
                    return (
                      <button
                        key={val}
                        type="button"
                        data-testid={`bid-option-${val}`}
                        aria-pressed={selected}
                        onClick={() => {
                          setBidText(String(val));
                          setSubmitError('');
                        }}
                        className={`min-h-[40px] rounded-[12px] px-2 text-xs font-bold whitespace-nowrap transition-colors ${
                          isMax ? 'col-span-4 sm:col-span-2' : ''
                        } ${
                          selected
                            ? 'bg-[#5b3fd6] text-white dark:bg-[#745bff]'
                            : isMax
                              ? 'bg-[#fff3dc] text-[#8a5700] hover:bg-[#ffe8bd] dark:bg-[#382911] dark:text-[#ffc86b]'
                              : 'bg-[#f4f5fa] text-[#1b2a4e] hover:bg-[#eee9ff] hover:text-[#5b3fd6] dark:bg-[#212c4b] dark:text-[#f0f3ff]'
                        }`}
                      >
                        {isMax ? '۱۶۵ (۳۳۰ دوبرابر)' : toPersianDigits(val)}
                      </button>
                    );
                  })}
                </div>

                {!bidValidation.valid && (
                  <p
                    role="alert"
                    className="mt-2 mb-0 text-xs font-bold text-[#c4323a] dark:text-[#ff7b82]"
                  >
                    {bidValidation.error}
                  </p>
                )}
              </div>
            </>
          )}

          {/* Raw Score Input (Finish & Edit modes) */}
          {showScoreSection && (
            <div className="space-y-3 rounded-[24px] bg-white p-4 shadow-[0_1px_3px_rgba(27,42,78,0.06)] dark:border dark:border-[#2a385c] dark:bg-[#18213a]">
              <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                <label
                  htmlFor="hakem-raw-input"
                  className="font-bold text-[#1b2a4e] dark:text-[#f0f3ff]"
                >
                  امتیاز گرفته‌شده {hakemTeam.name} (حاکم)
                </label>
                <span className="text-xs text-[#646b84] dark:text-[#93a0bf]">
                  سهم {oppTeam.name}:{' '}
                  <strong className="text-[#1b2a4e] dark:text-[#f0f3ff]">
                    {opponentRaw !== null && rawValidation.valid
                      ? toPersianDigits(opponentRaw)
                      : '—'}
                  </strong>
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => adjustRaw(-5)}
                  aria-label="کاهش ۵ امتیاز دریافت‌شده"
                  data-testid="raw-minus-5"
                  className="flex h-12 shrink-0 items-center gap-1 rounded-[16px] bg-[#f4f5fa] px-3.5 text-sm font-extrabold text-[#1b2a4e] transition-colors hover:bg-[#e6e9f2] dark:bg-[#212c4b] dark:text-[#f0f3ff] dark:hover:bg-[#2a385c]"
                >
                  <Minus className="h-4 w-4" aria-hidden="true" />
                  ۵
                </button>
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
                  className={`min-h-[50px] w-full rounded-[16px] border bg-[#f9fafd] px-4 text-center text-2xl font-extrabold tabular-nums outline-none focus:bg-white dark:bg-[#0f1526] dark:focus:bg-[#141c31] ${
                    rawValidation.valid
                      ? 'border-[#dde1ec] text-[#1b2a4e] focus:border-[#5b3fd6] dark:border-[#2a385c] dark:text-[#f0f3ff] dark:focus:border-[#745bff]'
                      : 'border-[#c4323a] text-[#c4323a] dark:border-[#ff7b82] dark:text-[#ff7b82]'
                  }`}
                />
                <button
                  type="button"
                  onClick={() => adjustRaw(5)}
                  aria-label="افزایش ۵ امتیاز دریافت‌شده"
                  data-testid="raw-plus-5"
                  className="flex h-12 shrink-0 items-center gap-1 rounded-[16px] bg-[#5b3fd6] px-3.5 text-sm font-extrabold text-white transition-colors hover:bg-[#4a2fb8] dark:bg-[#745bff] dark:hover:bg-[#6348ee]"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  ۵
                </button>
              </div>

              <div className="px-1" dir="ltr">
                <input
                  type="range"
                  aria-label="اسلایدر امتیاز خام تیم حاکم"
                  min={0}
                  max={ROUND_TOTAL_POINTS}
                  step={5}
                  value={Math.max(
                    0,
                    Math.min(
                      ROUND_TOTAL_POINTS,
                      parsedHakemRaw !== null
                        ? snapToMultipleOfFive(parsedHakemRaw, 0, ROUND_TOTAL_POINTS)
                        : 0
                    )
                  )}
                  onChange={(e) => {
                    setHakemRawText(e.target.value);
                    setSubmitError('');
                  }}
                  className="mark-slider"
                />
                <div
                  className="relative mt-1.5 h-4 text-[11px] font-medium text-[#646b84] dark:text-[#93a0bf]"
                  dir="ltr"
                >
                  <span className="absolute" style={{ left: 0 }}>۰</span>
                  <span
                    className="absolute"
                    style={{
                      left: `${(MIN_BID / ROUND_TOTAL_POINTS) * 100}%`,
                      transform: 'translateX(-50%)',
                    }}
                  >
                    ۸۵
                  </span>
                  <span className="absolute" style={{ right: 0 }}>۱۶۵</span>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-1.5">
                {SCORE_PRESETS.map((val) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => {
                      setHakemRawText(String(val));
                      setSubmitError('');
                    }}
                    className={`min-h-[40px] rounded-[12px] px-2 text-xs font-bold whitespace-nowrap transition-colors ${
                      parsedHakemRaw === val
                        ? 'bg-[#5b3fd6] text-white dark:bg-[#745bff]'
                        : 'bg-[#f4f5fa] text-[#1b2a4e] hover:bg-[#eee9ff] hover:text-[#5b3fd6] dark:bg-[#212c4b] dark:text-[#f0f3ff]'
                    }`}
                  >
                    {toPersianDigits(val)}
                  </button>
                ))}
              </div>

              {!rawValidation.valid && (
                <p
                  role="alert"
                  className="m-0 text-xs font-bold text-[#c4323a] dark:text-[#ff7b82]"
                >
                  {rawValidation.error}
                </p>
              )}
            </div>
          )}

          {/* Live Navy Result Preview (Finish & Edit modes) */}
          {preview && (
            <div
              className={`rounded-[26px] p-4 text-white transition-colors ${
                preview.isDouble165
                  ? 'bg-[#1b2a4e] ring-2 ring-[#ffb648] dark:bg-[#231d47]'
                  : 'bg-[#1b2a4e] dark:bg-[#121a30]'
              }`}
            >
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <span className="text-sm font-bold text-[#c3cbe3]">پیش‌نمایش نتیجه دور</span>
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-extrabold ${
                    preview.isDouble165
                      ? 'bg-[#fff3dc] text-[#8a5700]'
                      : preview.status === 'made'
                        ? 'bg-[#e3f5ec] text-[#167a55]'
                        : 'bg-[#fde8e9] text-[#c4323a]'
                  }`}
                >
                  {preview.isDouble165 ? (
                    <>
                      <Trophy className="h-4 w-4" aria-hidden="true" />
                      پیشنهاد ۱۶۵ موفق! دوبرابر (۳۳۰)
                    </>
                  ) : preview.status === 'made' ? (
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
                <div className="rounded-[20px] bg-[#273b6b] p-3 dark:bg-[#1d2847]">
                  <div className="truncate text-xs text-[#c3cbe3]">{hakemTeam.name} (حاکم)</div>
                  <div
                    className={`persian-num mt-1 text-3xl font-extrabold ${
                      preview.isDouble165 ? 'text-[#ffb648]' : 'text-[#bbabff]'
                    }`}
                  >
                    {toPersianDigits(preview.hakemFinal)}
                  </div>
                  <div className="mt-0.5 text-[11px] text-[#c3cbe3]">
                    {formatScoreAsHands(preview.hakemFinal).compact}
                  </div>
                </div>
                <div className="rounded-[20px] bg-[#273b6b] p-3 dark:bg-[#1d2847]">
                  <div className="truncate text-xs text-[#c3cbe3]">{oppTeam.name} (حریف)</div>
                  <div className="persian-num mt-1 text-3xl font-extrabold text-white">
                    {toPersianDigits(preview.opponentFinal)}
                  </div>
                  <div className="mt-0.5 text-[11px] text-[#c3cbe3]">
                    {formatScoreAsHands(preview.opponentFinal).compact}
                  </div>
                </div>
              </div>
            </div>
          )}

          {submitError && (
            <p
              role="alert"
              className="m-0 rounded-[16px] bg-[#fde8e9] px-4 py-3 text-sm font-bold text-[#c4323a] dark:bg-[#3d1922] dark:text-[#ff7b82]"
            >
              {submitError}
            </p>
          )}

          <div className="flex flex-col gap-2.5 pt-1">
            <button
              type="submit"
              data-testid="round-modal-submit"
              className="inline-flex min-h-[54px] w-full items-center justify-center gap-2 rounded-[18px] bg-[#5b3fd6] px-6 text-[15px] font-extrabold text-white transition-transform duration-150 hover:bg-[#4a2fb8] active:scale-[0.99] dark:bg-[#745bff] dark:hover:bg-[#6348ee]"
            >
              {mode === 'start' ? (
                <>
                  <Play className="h-5 w-5 fill-current" aria-hidden="true" />
                  {pendingRound
                    ? 'ذخیره تعهد جدید'
                    : `شروع دور ${toPersianDigits(roundNumber)}`}
                </>
              ) : mode === 'finish' ? (
                <>
                  <Calculator className="h-5 w-5" aria-hidden="true" />
                  محاسبه و ثبت امتیاز
                </>
              ) : (
                'ذخیره تغییرات دور'
              )}
            </button>

            {mode === 'finish' && onCancelPendingRound && (
              <button
                type="button"
                onClick={onCancelPendingRound}
                className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-[16px] bg-[#fde8e9] px-4 text-sm font-bold text-[#c4323a] transition-colors hover:bg-[#fbd5d7] dark:bg-[#3d1922] dark:text-[#ff7b82] dark:hover:bg-[#52212d]"
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
                لغو این دور
              </button>
            )}

            {mode === 'edit' && editingRound && onDelete && (
              <button
                type="button"
                onClick={() => onDelete(editingRound)}
                className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-[16px] bg-[#fde8e9] px-4 text-sm font-bold text-[#c4323a] transition-colors hover:bg-[#fbd5d7] dark:bg-[#3d1922] dark:text-[#ff7b82] dark:hover:bg-[#52212d]"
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
