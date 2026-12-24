import { useState, useEffect } from 'react';
import { X, Info } from 'lucide-react';
import type { MatchRecord } from '../utils/markRules';
import { parseIntegerInput, toPersianDigits } from '../utils/markRules';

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
  const [targetInput, setTargetInput] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    if (editingMatch) {
      setTitle(editingMatch.title);
      setTeamAName(editingMatch.teamA.name);
      setTeamAEmoji(editingMatch.teamA.emoji);
      setTeamBName(editingMatch.teamB.name);
      setTeamBEmoji(editingMatch.teamB.emoji);
      setTargetInput(editingMatch.optionalTarget ? String(editingMatch.optionalTarget) : '');
    } else {
      setTitle('');
      setTeamAName('تیم الف');
      setTeamAEmoji('♠️');
      setTeamBName('تیم ب');
      setTeamBEmoji('♥️');
      setTargetInput('');
    }
    setError('');
  }, [open, editingMatch]);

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
      if (val === null || val < 165) {
        setError(`سقف اختیاری مسابقه باید حداقل ${toPersianDigits(165)} امتیاز باشد یا خالی بماند.`);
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
      className="animate-fade-in fixed inset-0 z-50 flex items-end justify-center bg-[#1b2a4e]/45 p-0 backdrop-blur-[2px] sm:items-center sm:p-5"
      onClick={onClose}
    >
      <div
        className="animate-sheet-up max-h-[92dvh] w-full max-w-[540px] overflow-y-auto rounded-t-[32px] bg-[#f4f5fa] p-5 sm:rounded-[32px]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 id="match-modal-title" className="m-0 text-xl font-extrabold text-[#1b2a4e]">
            {editingMatch ? 'ویرایش مشخصات بازی' : 'ساخت بازی جدید'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="بستن پنجره بازی"
            className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-white text-[#1b2a4e] shadow-[0_1px_3px_rgba(27,42,78,0.08)] transition-colors hover:bg-[#eee9ff]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3" noValidate>
          <div className="rounded-[28px] bg-white p-4 shadow-[0_1px_3px_rgba(27,42,78,0.06)]">
            <label htmlFor="match-title-input" className="mb-2 block text-sm font-bold text-[#1b2a4e]">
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
              className="min-h-[48px] w-full rounded-[16px] border border-[#dde1ec] bg-[#f9fafd] px-4 text-sm font-medium text-[#1b2a4e] outline-none transition-colors focus:border-[#5b3fd6] focus:bg-white"
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {/* Team A */}
            <div className="rounded-[28px] bg-white p-4 shadow-[0_1px_3px_rgba(27,42,78,0.06)]">
              <label htmlFor="team-a-name" className="mb-2 block text-sm font-bold text-[#1b2a4e]">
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
                className="mb-3 min-h-[44px] w-full rounded-[14px] border border-[#dde1ec] bg-[#f9fafd] px-3.5 text-sm font-medium text-[#1b2a4e] outline-none focus:border-[#5b3fd6] focus:bg-white"
              />
              <div className="grid grid-cols-4 gap-1.5" role="group" aria-label="آیکون تیم اول">
                {EMOJI_OPTIONS.map((em) => (
                  <button
                    key={`a-${em}`}
                    type="button"
                    onClick={() => setTeamAEmoji(em)}
                    className={`grid h-10 place-items-center rounded-xl text-lg transition-colors ${
                      teamAEmoji === em
                        ? 'bg-[#eee9ff] ring-2 ring-[#5b3fd6]'
                        : 'bg-[#f4f5fa] hover:bg-[#e6e9f2]'
                    }`}
                    aria-label={`انتخاب نماد ${em} برای تیم اول`}
                  >
                    {em}
                  </button>
                ))}
              </div>
            </div>

            {/* Team B */}
            <div className="rounded-[28px] bg-white p-4 shadow-[0_1px_3px_rgba(27,42,78,0.06)]">
              <label htmlFor="team-b-name" className="mb-2 block text-sm font-bold text-[#1b2a4e]">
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
                className="mb-3 min-h-[44px] w-full rounded-[14px] border border-[#dde1ec] bg-[#f9fafd] px-3.5 text-sm font-medium text-[#1b2a4e] outline-none focus:border-[#5b3fd6] focus:bg-white"
              />
              <div className="grid grid-cols-4 gap-1.5" role="group" aria-label="آیکون تیم دوم">
                {EMOJI_OPTIONS.map((em) => (
                  <button
                    key={`b-${em}`}
                    type="button"
                    onClick={() => setTeamBEmoji(em)}
                    className={`grid h-10 place-items-center rounded-xl text-lg transition-colors ${
                      teamBEmoji === em
                        ? 'bg-[#eee9ff] ring-2 ring-[#5b3fd6]'
                        : 'bg-[#f4f5fa] hover:bg-[#e6e9f2]'
                    }`}
                    aria-label={`انتخاب نماد ${em} برای تیم دوم`}
                  >
                    {em}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="rounded-[28px] bg-white p-4 shadow-[0_1px_3px_rgba(27,42,78,0.06)]">
            <label htmlFor="optional-target" className="mb-1.5 block text-sm font-bold text-[#1b2a4e]">
              سقف امتیاز توافقی <span className="font-normal text-[#646b84]">(اختیاری)</span>
            </label>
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
              placeholder="بدون محدودیت"
              className="min-h-[46px] w-full rounded-[14px] border border-[#dde1ec] bg-[#f9fafd] px-3.5 text-center text-sm font-bold text-[#1b2a4e] tabular-nums outline-none focus:border-[#5b3fd6] focus:bg-white"
            />
            <div className="mt-2.5 flex items-start gap-2 rounded-[14px] bg-[#eee9ff] p-3 text-xs leading-6 text-[#454c66]">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#5b3fd6]" aria-hidden="true" />
              <span>
                شرط رسمی پایان مسابقه هنوز نهایی نشده است؛ اگر این فیلد را خالی بگذارید بازی بدون سقف ادامه می‌یابد.
              </span>
            </div>
          </div>

          {error && (
            <p
              role="alert"
              className="m-0 rounded-[16px] bg-[#fde8e9] px-4 py-3 text-sm font-bold text-[#c4323a]"
            >
              {error}
            </p>
          )}

          <button
            type="submit"
            className="min-h-[54px] w-full rounded-[18px] bg-[#5b3fd6] px-6 text-[15px] font-extrabold text-white transition-colors hover:bg-[#4a2fb8]"
          >
            {editingMatch ? 'ذخیره تغییرات بازی' : 'شروع بازی'}
          </button>
        </form>
      </div>
    </div>
  );
}
