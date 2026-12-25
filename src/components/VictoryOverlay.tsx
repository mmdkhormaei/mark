import { Trophy, Volume2, VolumeX, Plus, Check, Play } from 'lucide-react';
import type { MatchRecord } from '../utils/markRules';
import {
  computeMatchSummary,
  formatScoreAsHands,
  getMatchWinner,
  toPersianDigits,
} from '../utils/markRules';

interface VictoryOverlayProps {
  match: MatchRecord | null;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onReplaySound: () => void;
  onFinishMatch: () => void;
  onContinueMatch: () => void;
  onStartNewMatch: () => void;
}

const CONFETTI_ITEMS = [
  { sym: '♠', left: '6%', color: '#745bff', drift: '28px', spin: '420deg', dur: '3.1s', delay: '0ms' },
  { sym: '♥', left: '14%', color: '#e1483d', drift: '-22px', spin: '-360deg', dur: '3.4s', delay: '180ms' },
  { sym: '★', left: '22%', color: '#ffb648', drift: '36px', spin: '520deg', dur: '2.9s', delay: '80ms' },
  { sym: '♦', left: '30%', color: '#ffb648', drift: '-18px', spin: '480deg', dur: '3.3s', delay: '260ms' },
  { sym: '♣', left: '38%', color: '#189b6b', drift: '24px', spin: '-460deg', dur: '3.0s', delay: '120ms' },
  { sym: '★', left: '46%', color: '#c8bbff', drift: '-30px', spin: '600deg', dur: '3.6s', delay: '40ms' },
  { sym: '♠', left: '54%', color: '#5b3fd6', drift: '34px', spin: '-510deg', dur: '3.2s', delay: '210ms' },
  { sym: '♥', left: '62%', color: '#ff7b82', drift: '-26px', spin: '390deg', dur: '2.8s', delay: '150ms' },
  { sym: '♦', left: '70%', color: '#ffb648', drift: '20px', spin: '-420deg', dur: '3.5s', delay: '60ms' },
  { sym: '♣', left: '78%', color: '#34d399', drift: '-35px', spin: '540deg', dur: '3.1s', delay: '290ms' },
  { sym: '★', left: '86%', color: '#ffb648', drift: '18px', spin: '-490deg', dur: '3.3s', delay: '100ms' },
  { sym: '♠', left: '93%', color: '#745bff', drift: '-24px', spin: '460deg', dur: '2.95s', delay: '220ms' },
  { sym: '♥', left: '10%', color: '#ff6b72', drift: '42px', spin: '510deg', dur: '3.7s', delay: '420ms' },
  { sym: '★', left: '26%', color: '#ffc86b', drift: '-32px', spin: '-580deg', dur: '3.4s', delay: '480ms' },
  { sym: '♣', left: '42%', color: '#34d399', drift: '26px', spin: '440deg', dur: '3.2s', delay: '540ms' },
  { sym: '♦', left: '58%', color: '#c8bbff', drift: '-22px', spin: '-410deg', dur: '3.5s', delay: '460ms' },
  { sym: '★', left: '74%', color: '#ffb648', drift: '30px', spin: '620deg', dur: '3.0s', delay: '520ms' },
  { sym: '♠', left: '89%', color: '#bbabff', drift: '-36px', spin: '-500deg', dur: '3.6s', delay: '400ms' },
];

export function VictoryOverlay({
  match,
  soundEnabled,
  onToggleSound,
  onReplaySound,
  onFinishMatch,
  onContinueMatch,
  onStartNewMatch,
}: VictoryOverlayProps) {
  if (!match) return null;

  const summary = computeMatchSummary(match);
  const winnerKey = getMatchWinner(summary);
  if (!winnerKey) return null;

  const isTie = winnerKey === 'tie';
  const winnerTeam =
    winnerKey === 'teamA' ? match.teamA : winnerKey === 'teamB' ? match.teamB : null;
  const targetHands =
    match.optionalTarget !== null ? formatScoreAsHands(match.optionalTarget) : null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="victory-title"
      data-testid="victory-overlay"
      className="animate-fade-in fixed inset-0 z-[70] flex items-center justify-center overflow-hidden bg-[#1b2a4e]/85 p-4 backdrop-blur-md dark:bg-[#080c17]/90"
    >
      {/* Full-Screen Confetti Shower */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden">
        {CONFETTI_ITEMS.map((item, idx) => (
          <span
            key={idx}
            className="animate-confetti-fall absolute -top-10 text-2xl font-extrabold select-none sm:text-3xl"
            style={
              {
                left: item.left,
                color: item.color,
                '--drift': item.drift,
                '--spin': item.spin,
                '--dur': item.dur,
                '--delay': item.delay,
              } as React.CSSProperties
            }
          >
            {item.sym}
          </span>
        ))}
      </div>

      {/* Main Victory Card */}
      <div className="animate-sheet-up relative z-10 w-full max-w-[520px] rounded-[32px] bg-[#1b2a4e] p-6 text-center text-white shadow-[0_24px_64px_rgba(0,0,0,0.45)] ring-2 ring-[#ffb648]/80 sm:p-8 dark:bg-[#161e36]">
        {/* Top sound controls */}
        <div className="mb-3 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={onToggleSound}
            aria-label={soundEnabled ? 'قطع افکت صوتی برد' : 'روشن کردن افکت صوتی برد'}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full bg-[#273b6b] px-3 text-xs font-bold text-[#e4dcff] transition-colors hover:bg-[#324a84]"
          >
            {soundEnabled ? (
              <>
                <Volume2 className="h-4 w-4 text-[#ffb648]" aria-hidden="true" />
                <span>صدا روشن</span>
              </>
            ) : (
              <>
                <VolumeX className="h-4 w-4 text-[#c3cbe3]" aria-hidden="true" />
                <span>صدا خاموش</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onReplaySound}
            aria-label="پخش دوباره صدای تبریک"
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full bg-[#273b6b] px-3 text-xs font-bold text-[#e4dcff] transition-colors hover:bg-[#324a84]"
          >
            <Play className="h-3.5 w-3.5 fill-current text-[#ffb648]" aria-hidden="true" />
            <span>پخش افکت</span>
          </button>
        </div>

        {/* Trophy emblem */}
        <div className="animate-trophy-bounce mx-auto mb-4 grid h-20 w-20 place-items-center rounded-[26px] bg-gradient-to-br from-[#ffb648] to-[#f29524] text-[#1b2a4e] shadow-[0_12px_28px_rgba(255,182,72,0.35)]">
          <Trophy className="h-10 w-10" strokeWidth={2.2} aria-hidden="true" />
        </div>

        <p className="m-0 text-xs font-bold text-[#ffb648]">
          {targetHands
            ? `رسیدن به ۱۰۰٪ سقف توافقی (${targetHands.label})`
            : 'پایان هیجان‌انگیز مسابقه'}
        </p>

        <h2
          id="victory-title"
          className="mt-2 mb-1.5 text-2xl leading-snug font-extrabold text-white sm:text-3xl"
        >
          {isTie
            ? 'تساوی! هر دو تیم به سقف رسیدند!'
            : `تبریک! ${winnerTeam?.name} برنده شد!`}
        </h2>

        <p className="m-0 mb-5 text-sm text-[#c3cbe3]">
          {isTie
            ? `هر دو تیم در «${match.title}» با امتیاز مساوی به خط پایان رسیدند.`
            : `${winnerTeam?.emoji} ${winnerTeam?.name} با اقتدار بازی «${match.title}» را فتح کرد.`}
        </p>

        {/* Scoreboard in Hands & Remainder */}
        <div className="mb-6 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {[
            { key: 'teamA' as const, team: match.teamA, stats: summary.teamA },
            { key: 'teamB' as const, team: match.teamB, stats: summary.teamB },
          ].map(({ key, team, stats }) => {
            const isWin = winnerKey === key;
            const hScore = formatScoreAsHands(stats.totalScore);
            return (
              <div
                key={key}
                className={`rounded-[22px] p-4 text-center ${
                  isWin
                    ? 'bg-[#2b2459] ring-2 ring-[#ffb648]'
                    : 'bg-[#273b6b]/85 dark:bg-[#1d2847]'
                }`}
              >
                <div className="flex items-center justify-center gap-1.5 text-sm font-bold text-white">
                  <span aria-hidden="true">{team.emoji}</span>
                  <span className="truncate">{team.name}</span>
                  {isWin && (
                    <span className="text-[11px] font-extrabold text-[#ffb648]">· برنده</span>
                  )}
                </div>
                <div
                  className={`persian-num mt-1.5 text-xl font-extrabold ${
                    isWin ? 'text-[#ffb648]' : 'text-[#bbabff]'
                  }`}
                >
                  {hScore.label}
                </div>
                <div className="mt-1 text-[11px] text-[#c3cbe3]">
                  مجموع: {toPersianDigits(stats.totalScore)} امتیاز
                </div>
              </div>
            );
          })}
        </div>

        {/* Actions */}
        <div className="space-y-2.5">
          <button
            type="button"
            onClick={onFinishMatch}
            data-testid="victory-finish-btn"
            className="flex min-h-[54px] w-full items-center justify-center gap-2 rounded-[18px] bg-[#5b3fd6] px-6 text-[15px] font-extrabold text-white transition-colors hover:bg-[#4a2fb8] dark:bg-[#745bff] dark:hover:bg-[#6348ee]"
          >
            <Check className="h-5 w-5" aria-hidden="true" />
            پایان بازی
          </button>

          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={onContinueMatch}
              className="min-h-[48px] rounded-[16px] bg-[#273b6b] px-3 text-sm font-bold text-white transition-colors hover:bg-[#324a84]"
            >
              ادامه بازی
            </button>
            <button
              type="button"
              onClick={onStartNewMatch}
              className="inline-flex min-h-[48px] items-center justify-center gap-1.5 rounded-[16px] bg-white px-3 text-sm font-bold text-[#1b2a4e] transition-colors hover:bg-[#f4f5fa]"
            >
              <Plus className="h-4 w-4 text-[#5b3fd6]" aria-hidden="true" />
              بازی جدید
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
