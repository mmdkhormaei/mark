import { useState, useMemo } from 'react';
import {
  Smartphone,
  Check,
  Pencil,
  Sun,
  Moon,
  Volume2,
  VolumeX,
  Plus,
  Trophy,
  Sparkles,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import type { LocalProfile } from '../utils/storage';
import type { MatchRecord } from '../utils/markRules';
import {
  computeMatchSummary,
  formatScoreAsHands,
  formatPersianDate,
  toPersianDigits,
} from '../utils/markRules';
import { ThemeToggle } from './ThemeToggle';
import { PWAInstallButton } from './PWAInstallButton';

interface ProfileViewProps {
  profile: LocalProfile;
  matches: MatchRecord[];
  isDark: boolean;
  soundEnabled: boolean;
  onToggleTheme: () => void;
  onToggleSound: () => void;
  onUpdateProfile: (patch: Partial<Pick<LocalProfile, 'displayName' | 'avatarEmoji'>>) => void;
  onCreateMatch: () => void;
  onRestoreDemo: () => void;
  onClearAll: () => void;
}

const AVATAR_EMOJIS = ['♠️', '♥️', '♦️', '♣️', '🃏', '👑', '🎯', '🔥'];

export function ProfileView({
  profile,
  matches,
  isDark,
  soundEnabled,
  onToggleTheme,
  onToggleSound,
  onUpdateProfile,
  onCreateMatch,
  onRestoreDemo,
  onClearAll,
}: ProfileViewProps) {
  const [editingName, setEditingName] = useState(false);
  const [draftName, setDraftName] = useState(profile.displayName);
  const [savedFeedback, setSavedFeedback] = useState(false);

  const stats = useMemo(() => {
    let activeCount = 0;
    let finishedCount = 0;
    let totalRounds = 0;
    let totalMade = 0;
    let highestBid = 0;
    let totalScoreRecorded = 0;

    for (const match of matches) {
      if (match.status === 'active') activeCount += 1;
      else finishedCount += 1;

      const summary = computeMatchSummary(match);
      totalRounds += summary.totalRounds;
      totalMade += summary.totalMade;
      if (summary.highestBid > highestBid) highestBid = summary.highestBid;
      totalScoreRecorded += summary.teamA.totalScore + summary.teamB.totalScore;
    }

    const successRate = totalRounds > 0 ? Math.round((totalMade / totalRounds) * 100) : 0;
    return {
      totalMatches: matches.length,
      activeCount,
      finishedCount,
      totalRounds,
      successRate,
      highestBid,
      totalHandsRecorded: formatScoreAsHands(totalScoreRecorded),
    };
  }, [matches]);

  const handleSaveName = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = draftName.trim();
    if (!cleaned) return;
    onUpdateProfile({ displayName: cleaned });
    setEditingName(false);
    setSavedFeedback(true);
    window.setTimeout(() => setSavedFeedback(false), 2000);
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <header className="flex min-h-[56px] items-center justify-between gap-2.5">
        <div>
          <h1 className="m-0 text-xl font-extrabold text-[#1b2a4e] sm:text-2xl dark:text-[#f0f3ff]">
            پروفایل کاربری
          </h1>
          <p className="m-0 text-xs text-[#646b84] dark:text-[#93a0bf]">
            آمار شخصی، آواتار و تنظیمات ذخیره روی گوشی
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <PWAInstallButton compact />
          <ThemeToggle isDark={isDark} onToggle={onToggleTheme} />
        </div>
      </header>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-12 md:items-start">
        {/* Left/Primary Column */}
        <div className="space-y-4 md:col-span-6">
          {/* Magas Lavender Profile Hero Card */}
          <section className="rounded-[28px] bg-[#e4dcff] p-5 text-center sm:rounded-[32px] sm:p-6 dark:border dark:border-[#382f6e] dark:bg-[#231d47]">
            <div className="relative mx-auto mb-3.5 h-20 w-20">
              <div className="grid h-20 w-20 place-items-center rounded-[26px] bg-white text-4xl shadow-[0_8px_20px_rgba(27,42,78,0.14)] ring-4 ring-white dark:bg-[#2f2661] dark:ring-[#3a2f78]">
                <span aria-hidden="true">{profile.avatarEmoji}</span>
              </div>
              <span
                title="ذخیره‌سازی محلی روی گوشی"
                className="absolute -bottom-1 -left-1 grid h-7 w-7 place-items-center rounded-full bg-[#189b6b] text-white ring-2 ring-[#e4dcff] dark:ring-[#231d47]"
              >
                <Smartphone className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
            </div>

            {editingName ? (
              <form onSubmit={handleSaveName} className="mx-auto max-w-[300px] space-y-2.5">
                <input
                  type="text"
                  value={draftName}
                  onChange={(e) => setDraftName(e.target.value)}
                  maxLength={60}
                  aria-label="نام نمایشی جدید"
                  autoFocus
                  className="min-h-[46px] w-full rounded-[14px] border border-[#b9abff] bg-white px-3.5 text-center text-base font-extrabold text-[#1b2a4e] outline-none focus:border-[#5b3fd6] dark:border-[#4b3e96] dark:bg-[#18213a] dark:text-[#f0f3ff]"
                />
                <div className="flex items-center justify-center gap-2">
                  <button
                    type="submit"
                    disabled={!draftName.trim()}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-[12px] bg-[#5b3fd6] px-4 text-xs font-extrabold text-white hover:bg-[#4a2fb8] dark:bg-[#745bff]"
                  >
                    <Check className="h-4 w-4" aria-hidden="true" />
                    ذخیره نام
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setDraftName(profile.displayName);
                      setEditingName(false);
                    }}
                    className="min-h-[40px] rounded-[12px] bg-white px-4 text-xs font-bold text-[#454c66] hover:bg-[#f4f5fa] dark:bg-[#18213a] dark:text-[#c5cde3]"
                  >
                    انصراف
                  </button>
                </div>
              </form>
            ) : (
              <div>
                <div className="inline-flex items-center gap-2">
                  <h2 className="m-0 text-xl font-black text-[#1b2a4e] sm:text-2xl dark:text-[#f0f3ff]">
                    {profile.displayName}
                  </h2>
                  <button
                    type="button"
                    onClick={() => {
                      setDraftName(profile.displayName);
                      setEditingName(true);
                    }}
                    aria-label="ویرایش نام نمایشی"
                    className="grid h-8 w-8 place-items-center rounded-full bg-white/80 text-[#5b3fd6] transition-colors hover:bg-white dark:bg-[#2e2660] dark:text-[#d7ccff]"
                  >
                    <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
                {savedFeedback && (
                  <p className="mt-1 mb-0 text-xs font-bold text-[#167a55] dark:text-[#34d399]">
                    نام نمایشی روی این دستگاه ذخیره شد.
                  </p>
                )}
              </div>
            )}

            {/* Avatar emoji picker */}
            <div className="mt-3.5 flex flex-wrap items-center justify-center gap-1.5" role="group" aria-label="انتخاب آواتار">
              {AVATAR_EMOJIS.map((emoji) => {
                const selected = profile.avatarEmoji === emoji;
                return (
                  <button
                    key={emoji}
                    type="button"
                    onClick={() => onUpdateProfile({ avatarEmoji: emoji })}
                    aria-pressed={selected}
                    aria-label={`انتخاب آواتار ${emoji}`}
                    className={`grid h-9 w-9 place-items-center rounded-[12px] text-lg transition-transform active:scale-95 ${
                      selected
                        ? 'bg-white ring-2 ring-[#5b3fd6] dark:bg-[#493b94] dark:ring-[#c8bbff]'
                        : 'bg-white/55 hover:bg-white dark:bg-[#31295c] dark:hover:bg-[#3d3373]'
                    }`}
                  >
                    {emoji}
                  </button>
                );
              })}
            </div>

            <p className="mt-3 mb-0 text-[11px] font-bold text-[#5b3fd6] dark:text-[#c8bbff]">
              ذخیره محلی روی همین گوشی · شروع از {formatPersianDate(profile.createdAtIso)}
            </p>
          </section>

          {/* Deep Navy Personal Stats Card matching Magas */}
          <section className="rounded-[28px] bg-[#1b2a4e] p-5 text-white dark:border dark:border-[#2a385c] dark:bg-[#121a30]">
            <div className="mb-3 flex items-center justify-between gap-2">
              <h2 className="m-0 flex items-center gap-2 text-base font-extrabold">
                <Trophy className="h-4 w-4 text-[#ffb648]" aria-hidden="true" />
                آمار بازی‌های این گوشی
              </h2>
              <span className="text-xs font-bold text-[#c3cbe3]">
                {toPersianDigits(stats.activeCount)} فعال · {toPersianDigits(stats.finishedCount)} پایان‌یافته
              </span>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <div className="flex min-h-[96px] flex-col justify-between rounded-[20px] bg-[#273b6b] p-3.5 dark:bg-[#1d2847]">
                <span className="text-xs text-[#c3cbe3]">کل بازی‌های من</span>
                <strong className="persian-num text-[28px] leading-tight font-extrabold text-[#bbabff]">
                  {toPersianDigits(stats.totalMatches)}
                </strong>
                <small className="text-[11px] text-[#c3cbe3]">
                  {toPersianDigits(stats.totalRounds)} دور ثبت‌شده
                </small>
              </div>
              <div className="flex min-h-[96px] flex-col justify-between rounded-[20px] bg-[#273b6b] p-3.5 dark:bg-[#1d2847]">
                <span className="text-xs text-[#c3cbe3]">نرخ موفقیت تعهدها</span>
                <strong className="persian-num text-[28px] leading-tight font-extrabold text-[#bbabff]">
                  {toPersianDigits(stats.successRate)}٪
                </strong>
                <small className="text-[11px] text-[#c3cbe3]">
                  بالاترین پیشنهاد: {stats.highestBid > 0 ? toPersianDigits(stats.highestBid) : '—'}
                </small>
              </div>
            </div>
            <div className="mt-2.5 flex items-center justify-between gap-2 rounded-[18px] bg-[#273b6b]/80 px-4 py-3 text-xs dark:bg-[#1d2847]">
              <span className="inline-flex items-center gap-1.5 text-[#c3cbe3]">
                <Sparkles className="h-3.5 w-3.5 text-[#ffb648]" aria-hidden="true" />
                مجموع دست‌های ثبت‌شده
              </span>
              <strong className="persian-num font-extrabold text-white">
                {stats.totalHandsRecorded.label}
              </strong>
            </div>
          </section>
        </div>

        {/* Right/Settings Column */}
        <div className="space-y-4 md:col-span-6">
          <section className="rounded-[28px] bg-white p-5 shadow-[0_1px_3px_rgba(27,42,78,0.06)] dark:border dark:border-[#2a385c] dark:bg-[#18213a]">
            <h2 className="m-0 mb-3 text-base font-extrabold text-[#1b2a4e] dark:text-[#f0f3ff]">
              تنظیمات و امکانات برنامه
            </h2>

            <div className="divide-y divide-[#eceef5] dark:divide-[#233050]">
              <div className="flex items-center justify-between gap-3 py-3.5">
                <div className="flex items-center gap-3">
                  <span className="grid h-10 w-10 place-items-center rounded-[14px] bg-[#f4f5fa] text-[#5b3fd6] dark:bg-[#212c4b] dark:text-[#c8bbff]">
                    {isDark ? <Moon className="h-5 w-5" aria-hidden="true" /> : <Sun className="h-5 w-5" aria-hidden="true" />}
                  </span>
                  <div>
                    <div className="text-sm font-bold text-[#1b2a4e] dark:text-[#f0f3ff]">ظاهر برنامه</div>
                    <div className="text-xs text-[#646b84] dark:text-[#93a0bf]">
                      {isDark ? 'تم تاریک فعال است' : 'تم روشن فعال است'}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={onToggleTheme}
                  className="min-h-[40px] rounded-[12px] bg-[#f4f5fa] px-3.5 text-xs font-bold text-[#1b2a4e] transition-colors hover:bg-[#eee9ff] hover:text-[#5b3fd6] dark:bg-[#212c4b] dark:text-[#f0f3ff]"
                >
                  {isDark ? 'حالت روشن' : 'حالت تاریک'}
                </button>
              </div>

              <div className="flex items-center justify-between gap-3 py-3.5">
                <div className="flex items-center gap-3">
                  <span className="grid h-10 w-10 place-items-center rounded-[14px] bg-[#f4f5fa] text-[#5b3fd6] dark:bg-[#212c4b] dark:text-[#c8bbff]">
                    {soundEnabled ? (
                      <Volume2 className="h-5 w-5" aria-hidden="true" />
                    ) : (
                      <VolumeX className="h-5 w-5" aria-hidden="true" />
                    )}
                  </span>
                  <div>
                    <div className="text-sm font-bold text-[#1b2a4e] dark:text-[#f0f3ff]">افکت صوتی برد</div>
                    <div className="text-xs text-[#646b84] dark:text-[#93a0bf]">
                      پخش صدای تبریک در ۱۰۰٪ سقف توافقی
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={onToggleSound}
                  className="min-h-[40px] rounded-[12px] bg-[#f4f5fa] px-3.5 text-xs font-bold text-[#1b2a4e] transition-colors hover:bg-[#eee9ff] hover:text-[#5b3fd6] dark:bg-[#212c4b] dark:text-[#f0f3ff]"
                >
                  {soundEnabled ? 'روشن' : 'خاموش'}
                </button>
              </div>

              <div className="flex items-center justify-between gap-3 py-3.5">
                <div>
                  <div className="text-sm font-bold text-[#1b2a4e] dark:text-[#f0f3ff]">شروع سریع</div>
                  <div className="text-xs text-[#646b84] dark:text-[#93a0bf]">
                    یک میز جدید روی این گوشی بساز
                  </div>
                </div>
                <button
                  type="button"
                  onClick={onCreateMatch}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-[12px] bg-[#5b3fd6] px-3.5 text-xs font-extrabold text-white transition-colors hover:bg-[#4a2fb8] dark:bg-[#745bff]"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  بازی جدید
                </button>
              </div>
            </div>
          </section>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <button
              type="button"
              onClick={onRestoreDemo}
              className="flex min-h-[50px] items-center justify-center gap-2 rounded-[18px] border border-[#dde1ec] bg-white px-4 text-xs font-bold text-[#1b2a4e] transition-colors hover:bg-[#f9fafd] dark:border-[#2a385c] dark:bg-[#18213a] dark:text-[#f0f3ff]"
            >
              <RotateCcw className="h-4 w-4 text-[#5b3fd6] dark:text-[#c8bbff]" aria-hidden="true" />
              بازگردانی بازی‌های نمونه
            </button>
            <button
              type="button"
              onClick={onClearAll}
              className="flex min-h-[50px] items-center justify-center gap-2 rounded-[18px] bg-[#fde8e9] px-4 text-xs font-extrabold text-[#c4323a] transition-colors hover:bg-[#fbd4d6] dark:bg-[#3d1922] dark:text-[#ff7b82]"
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
              پاک کردن همه بازی‌ها
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
