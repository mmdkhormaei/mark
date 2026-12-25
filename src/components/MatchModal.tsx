import { useState, useEffect, useMemo } from 'react';
import { X, Calculator } from 'lucide-react';
import type { MatchRecord } from '../utils/markRules';
import {
  DEFAULT_MATCH_TARGET,
  ROUND_TOTAL_POINTS,
  formatScoreAsHands,
  parseIntegerInput,
  toPersianDigits,
} from '../utils/markRules';

interface MatchModalProps {
  open: boolean;
  editingMatch?: MatchRecord | null;
  onClose: () => void;
  onSave: (payload: {
    title: string;
    teamAName: string;
    teamAEmoji: string;
    teamBName: string;
    teamBEmoji: string;
    optionalTarget: number | null;
  }) => void;
}

const EMOJI_OPTIONS = ['♠️', '♥️', '♦️', '♣️', '🃏', '👑', '🔥', '⭐'];

export function MatchModal({ open, editingMatch, onClose, onSave }: MatchModalProps) {
  const [title, setTitle] = useState('');
  const [teamAName, setTeamAName] = useState('تیم الف');
  const [teamAEmoji, setTeamAEmoji] = useState('♠️');
  const [teamBName, setTeamBName] = useState('تیم ب');
  const [teamBEmoji, setTeamBEmoji] = useState('♥️');
  const [targetInput, setTargetInput] = useState(String(DEFAULT_MATCH_TARGET));
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    if (editingMatch) {
      setTitle(editingMatch.title);
      setTeamAName(editingMatch.teamA.name);
      setTeamAEmoji(editingMatch.teamA.emoji);
      setTeamBName(editingMatch.teamB.name);
      setTeamBEmoji(editingMatch.teamB.emoji);
      setTargetInput(
        editingMatch.optionalTarget !== null
          ? String(editingMatch.optionalTarget)
          : String(DEFAULT_MATCH_TARGET)
      );
    } else {
      setTitle('');
      setTeamAName('تیم الف');
      setTeamAEmoji('♠️');
      setTeamBName('تیم ب');
      setTeamBEmoji('♥️');
      setTargetInput(String(DEFAULT_MATCH_TARGET));
    }
    setError('');
  }, [open, editingMatch]);

  const parsedTargetPreview = useMemo(() => {
    if (targetInput.trim() === '') return null;
    const val = parseIntegerInput(targetInput);
    if (val === null || val < 1) return null;
    return {
      raw: val,
      handsInfo: formatScoreAsHands(val),
    };
  }, [targetInput]);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedTitle = title.trim();
    const trimmedA = teamAName.trim();
    const trimmedB = teamBName.trim();

    if (!trimmedTitle) {
      setError('لطفاً نام بازی یا دورهمی را وارد کنید.');
      return;
    }
    if (!trimmedA || !trimmedB) {
      setError('نام هر دو تیم الزامی است.');
      return;
    }

    let parsedTarget: number | null = null;
    if (targetInput.trim() !== '') {
      const val = parseIntegerInput(targetInput);
      if (val === null || val < ROUND_TOTAL_POINTS) {
        setError(
          `سقف امتیاز توافقی باید حداقل ${toPersianDigits(ROUND_TOTAL_POINTS)} (۱ دست) باشد یا خالی بماند.`
        );
        return;
      }
      parsedTarget = val;
    }

    onSave({
      title: trimmedTitle,
      teamAName: trimmedA,
      teamAEmoji,
      teamBName: trimmedB,
      teamBEmoji,
      optionalTarget: parsedTarget,
    });
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="match-modal-title"
      className="animate-fade-in fixed inset-0 z-50 flex items-end justify-center bg-[#1b2a4e]/45 p-0 backdrop-blur-[2px] sm:items-center sm:p-5 dark:bg-black/65"
      onClick={onClose}
    >
      <div
        className="animate-sheet-up max-h-[92dvh] w-full max-w-[560px] overflow-y-auto rounded-t-[32px] bg-[#f4f5fa] p-4 pb-6 sm:rounded-[32px] sm:p-5 dark:bg-[#0f1526]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-3.5 flex items-center justify-between gap-3">
          <h2 id="match-modal-title" className="m-0 text-xl font-extrabold text-[#1b2a4e] dark:text-[#f0f3ff]">
            {editingMatch ? 'ویرایش مشخصات بازی' : 'ساخت بازی جدید'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="بستن پنجره بازی"
            className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-white text-[#1b2a4e] shadow-[0_1px_3px_rgba(27,42,78,0.08)] transition-colors hover:bg-[#eee9ff] dark:bg-[#18213a] dark:text-[#f0f3ff] dark:hover:bg-[#222e4d]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3" noValidate>
          <div className="rounded-[24px] bg-white p-4 shadow-[0_1px_3px_rgba(27,42,78,0.06)] dark:border dark:border-[#2a385c] dark:bg-[#18213a]">
            <label htmlFor="match-title-input" className="mb-2 block text-sm font-bold text-[#1b2a4e] dark:text-[#f0f3ff]">
              نام بازی / دورهمی
            </label>
            <input
              id="match-title-input"
              type="text"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                setError('');
              }}
              placeholder="مثلاً: شب بازی دوستانه"
              className="min-h-[48px] w-full rounded-[16px] border border-[#dde1ec] bg-[#f9fafd] px-4 text-sm font-medium text-[#1b2a4e] outline-none transition-colors focus:border-[#5b3fd6] focus:bg-white dark:border-[#2a385c] dark:bg-[#0f1526] dark:text-[#f0f3ff] dark:focus:border-[#745bff]"
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {/* Team A */}
            <div className="rounded-[24px] bg-white p-4 shadow-[0_1px_3px_rgba(27,42,78,0.06)] dark:border dark:border-[#2a385c] dark:bg-[#18213a]">
              <label htmlFor="team-a-name" className="mb-2 block text-sm font-bold text-[#1b2a4e] dark:text-[#f0f3ff]">
                نام تیم اول
              </label>
              <input
                id="team-a-name"
                type="text"
                value={teamAName}
                onChange={(e) => {
                  setTeamAName(e.target.value);
                  setError('');
                }}
                placeholder="نام تیم اول"
                className="mb-3 min-h-[44px] w-full rounded-[14px] border border-[#dde1ec] bg-[#f9fafd] px-3.5 text-sm font-medium text-[#1b2a4e] outline-none focus:border-[#5b3fd6] focus:bg-white dark:border-[#2a385c] dark:bg-[#0f1526] dark:text-[#f0f3ff] dark:focus:border-[#745bff]"
              />
              <div className="grid grid-cols-4 gap-1.5" role="group" aria-label="آیکون تیم اول">
                {EMOJI_OPTIONS.map((em) => (
                  <button
                    key={`a-${em}`}
                    type="button"
                    onClick={() => setTeamAEmoji(em)}
                    className={`grid h-10 place-items-center rounded-xl text-lg transition-colors ${
                      teamAEmoji === em
                        ? 'bg-[#eee9ff] ring-2 ring-[#5b3fd6] dark:bg-[#261f4e] dark:ring-[#745bff]'
                        : 'bg-[#f4f5fa] hover:bg-[#e6e9f2] dark:bg-[#212c4b] dark:hover:bg-[#2a385c]'
                    }`}
                    aria-label={`انتخاب نماد ${em} برای تیم اول`}
                  >
                    {em}
                  </button>
                ))}
              </div>
            </div>

            {/* Team B */}
            <div className="rounded-[24px] bg-white p-4 shadow-[0_1px_3px_rgba(27,42,78,0.06)] dark:border dark:border-[#2a385c] dark:bg-[#18213a]">
              <label htmlFor="team-b-name" className="mb-2 block text-sm font-bold text-[#1b2a4e] dark:text-[#f0f3ff]">
                نام تیم دوم
              </label>
              <input
                id="team-b-name"
                type="text"
                value={teamBName}
                onChange={(e) => {
                  setTeamBName(e.target.value);
                  setError('');
                }}
                placeholder="نام تیم دوم"
                className="mb-3 min-h-[44px] w-full rounded-[14px] border border-[#dde1ec] bg-[#f9fafd] px-3.5 text-sm font-medium text-[#1b2a4e] outline-none focus:border-[#5b3fd6] focus:bg-white dark:border-[#2a385c] dark:bg-[#0f1526] dark:text-[#f0f3ff] dark:focus:border-[#745bff]"
              />
              <div className="grid grid-cols-4 gap-1.5" role="group" aria-label="آیکون تیم دوم">
                {EMOJI_OPTIONS.map((em) => (
                  <button
                    key={`b-${em}`}
                    type="button"
                    onClick={() => setTeamBEmoji(em)}
                    className={`grid h-10 place-items-center rounded-xl text-lg transition-colors ${
                      teamBEmoji === em
                        ? 'bg-[#eee9ff] ring-2 ring-[#5b3fd6] dark:bg-[#261f4e] dark:ring-[#745bff]'
                        : 'bg-[#f4f5fa] hover:bg-[#e6e9f2] dark:bg-[#212c4b] dark:hover:bg-[#2a385c]'
                    }`}
                    aria-label={`انتخاب نماد ${em} برای تیم دوم`}
                  >
                    {em}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="rounded-[24px] bg-white p-4 shadow-[0_1px_3px_rgba(27,42,78,0.06)] dark:border dark:border-[#2a385c] dark:bg-[#18213a]">
            <div className="mb-1.5 flex items-center justify-between gap-2">
              <label htmlFor="optional-target" className="text-sm font-bold text-[#1b2a4e] dark:text-[#f0f3ff]">
                سقف امتیاز توافقی
              </label>
              <button
                type="button"
                onClick={() => {
                  setTargetInput(String(DEFAULT_MATCH_TARGET));
                  setError('');
                }}
                className="text-xs font-bold text-[#5b3fd6] hover:underline dark:text-[#c8bbff]"
              >
                پیش‌فرض ({toPersianDigits(DEFAULT_MATCH_TARGET)})
              </button>
            </div>
            <input
              id="optional-target"
              type="text"
              inputMode="numeric"
              dir="ltr"
              value={targetInput}
              onChange={(e) => {
                setTargetInput(e.target.value);
                setError('');
              }}
              placeholder="مثلاً 1100"
              className="min-h-[48px] w-full rounded-[14px] border border-[#dde1ec] bg-[#f9fafd] px-3.5 text-center text-lg font-extrabold text-[#1b2a4e] tabular-nums outline-none focus:border-[#5b3fd6] focus:bg-white dark:border-[#2a385c] dark:bg-[#0f1526] dark:text-[#f0f3ff] dark:focus:border-[#745bff]"
            />

            {/* Live Hands + Remainder Calculation below target input */}
            <div
              data-testid="target-hands-preview"
              className="mt-2.5 flex items-start gap-2.5 rounded-[16px] bg-[#eee9ff] p-3 text-xs leading-6 text-[#1b2a4e] dark:bg-[#261f4e] dark:text-[#e4dcff]"
            >
              <Calculator className="mt-0.5 h-4 w-4 shrink-0 text-[#5b3fd6] dark:text-[#c8bbff]" aria-hidden="true" />
              {parsedTargetPreview ? (
                <span>
                  <strong className="persian-num font-extrabold">
                    {toPersianDigits(parsedTargetPreview.raw)} امتیاز
                  </strong>{' '}
                  معادل{' '}
                  <strong className="font-extrabold text-[#5b3fd6] dark:text-[#c8bbff]">
                    {parsedTargetPreview.handsInfo.label}
                  </strong>{' '}
                  است (هر دست = {toPersianDigits(ROUND_TOTAL_POINTS)} امتیاز).
                </span>
              ) : (
                <span className="text-[#454c66] dark:text-[#b6c2e0]">
                  اگر این فیلد خالی بماند، بازی بدون سقف امتیازی ادامه می‌یابد. مقدار پیش‌فرض{' '}
                  {toPersianDigits(DEFAULT_MATCH_TARGET)} امتیاز (۶ دست و ۱۱۰ امتیاز) است.
                </span>
              )}
            </div>
          </div>

          {error && (
            <p
              role="alert"
              className="m-0 rounded-[16px] bg-[#fde8e9] px-4 py-3 text-sm font-bold text-[#c4323a] dark:bg-[#3d1922] dark:text-[#ff7b82]"
            >
              {error}
            </p>
          )}

          <button
            type="submit"
            className="min-h-[54px] w-full rounded-[18px] bg-[#5b3fd6] px-6 text-[15px] font-extrabold text-white transition-colors hover:bg-[#4a2fb8] dark:bg-[#745bff] dark:hover:bg-[#6348ee]"
          >
            {editingMatch ? 'ذخیره تغییرات بازی' : 'شروع بازی'}
          </button>
        </form>
      </div>
    </div>
  );
}
