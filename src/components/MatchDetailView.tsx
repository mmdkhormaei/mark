import { useState } from 'react';
import {
  ChevronRight,
  Plus,
  Pencil,
  Trash2,
  RotateCcw,
  CheckCircle2,
  XCircle,
  Flag,
} from 'lucide-react';
import type { MatchRecord, RoundRecord, TeamKey } from '../utils/markRules';
import {
  TRUMP_LABELS,
  computeMatchSummary,
  getRoundScoresByTeam,
  getRoundRawScoresByTeam,
  toPersianDigits,
  formatPersianTime,
} from '../utils/markRules';

interface MatchDetailViewProps {
  match: MatchRecord;
  onBack: () => void;
  onAddRound: (prefillHakem?: TeamKey, prefillBid?: number) => void;
  onEditRound: (round: RoundRecord) => void;
  onDeleteRound: (round: RoundRecord) => void;
  onEditMatch: () => void;
  onToggleFinish: () => void;
  onResetRounds: () => void;
  onDeleteMatch: () => void;
}

export function MatchDetailView({
  match,
  onBack,
  onAddRound,
  onEditRound,
  onDeleteRound,
  onEditMatch,
  onToggleFinish,
  onResetRounds,
  onDeleteMatch,
}: MatchDetailViewProps) {
  const [activeTab, setActiveTab] = useState<'rounds' | 'stats' | 'actions'>('rounds');
  const summary = computeMatchSummary(match);
  const orderedRounds = [...match.rounds].reverse();

  return (
    <div className="space-y-4">
      {/* Header with circular back button matching Magas .mh-round-back */}
      <header className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            aria-label="بازگشت به فهرست بازی‌ها"
            className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-white text-[#1b2a4e] shadow-[0_1px_3px_rgba(27,42,78,0.08)] transition-colors hover:bg-[#eee9ff]"
          >
            <ChevronRight className="h-5 w-5" aria-hidden="true" />
          </button>
          <div className="min-w-0">
            <h1 className="m-0 truncate text-xl font-extrabold text-[#1b2a4e]">{match.title}</h1>
            <p className="m-0 text-xs text-[#646b84]">
              {match.status === 'active' ? 'در حال بازی' : 'پایان‌یافته'} ·{' '}
              {toPersianDigits(summary.totalRounds)} دور
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onEditMatch}
          aria-label="ویرایش مشخصات بازی"
          className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-white text-[#1b2a4e] shadow-[0_1px_3px_rgba(27,42,78,0.08)] transition-colors hover:bg-[#eee9ff]"
        >
          <Pencil className="h-4 w-4" aria-hidden="true" />
        </button>
      </header>

      {/* Match Balance Card matching Magas .mh-group-balance */}
      <section className="rounded-[28px] bg-white p-5 shadow-[0_1px_3px_rgba(27,42,78,0.06)]">
        <div className="grid grid-cols-2 gap-4">
          {[
            {
              key: 'teamA' as const,
              team: match.teamA,
              stats: summary.teamA,
              leading: summary.leader === 'teamA',
            },
            {
              key: 'teamB' as const,
              team: match.teamB,
              stats: summary.teamB,
              leading: summary.leader === 'teamB',
            },
          ].map(({ key, team, stats, leading }) => (
            <div key={key} className="rounded-[22px] bg-[#f4f5fa] p-4 text-center">
              <div className="flex items-center justify-center gap-1.5 text-sm font-bold text-[#1b2a4e]">
                <span aria-hidden="true">{team.emoji}</span>
                <span className="truncate">{team.name}</span>
              </div>
              <div
                className={`mt-2 text-3xl leading-none font-extrabold tabular-nums sm:text-4xl ${
                  leading ? 'text-[#5b3fd6]' : 'text-[#1b2a4e]'
                }`}
              >
                {toPersianDigits(stats.totalScore)}
              </div>
              <div className="mt-2 text-xs text-[#646b84] tabular-nums">
                {toPersianDigits(stats.contractsMade)} موفق · {toPersianDigits(stats.contractsFailed)} شکست
              </div>
            </div>
          ))}
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#eceef5] pt-3 text-xs text-[#454c66]">
          <span>
            اختلاف امتیاز:{' '}
            <strong className="font-extrabold text-[#1b2a4e] tabular-nums">
              {toPersianDigits(summary.leadDiff)}
            </strong>
          </span>
          {match.optionalTarget !== null ? (
            <span>
              سقف توافقی:{' '}
              <strong className="font-extrabold text-[#5b3fd6] tabular-nums">
                {toPersianDigits(match.optionalTarget)}
              </strong>
            </span>
          ) : (
            <span>سقف امتیاز: بدون محدودیت</span>
          )}
        </div>
      </section>

      {/* Primary Action FAB Bar */}
      <button
        type="button"
        onClick={() => onAddRound()}
        className="flex min-h-[58px] w-full items-center justify-between gap-3 rounded-[22px] bg-[#5b3fd6] p-[6px] pl-5 text-base font-extrabold text-white transition-colors hover:bg-[#4a2fb8]"
      >
        <div className="flex items-center gap-3.5">
          <span className="grid h-[46px] w-[46px] shrink-0 place-items-center rounded-[16px] bg-[#1b2a4e]">
            <Plus className="h-6 w-6 text-white" aria-hidden="true" />
          </span>
          <span>ثبت دور جدید</span>
        </div>
        <span className="text-xs font-bold text-[#e4dcff] tabular-nums">
          دور {toPersianDigits(summary.totalRounds + 1)}
        </span>
      </button>

      {/* 3-Tab Segmented Bar matching Magas .mh-group-tabs */}
      <div
        className="grid grid-cols-3 gap-1 rounded-[19px] bg-[#e6e9f2] p-1"
        role="tablist"
        aria-label="بخش‌های جزئیات بازی"
      >
        {[
          { id: 'rounds' as const, label: 'دورها' },
          { id: 'stats' as const, label: 'آمار' },
          { id: 'actions' as const, label: 'مدیریت' },
        ].map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveTab(tab.id)}
              className={`min-h-[44px] rounded-[15px] text-sm font-bold whitespace-nowrap transition-colors ${
                active
                  ? 'bg-white text-[#1b2a4e] shadow-[0_1px_3px_rgba(27,42,78,0.1)]'
                  : 'text-[#646b84] hover:text-[#1b2a4e]'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      {activeTab === 'rounds' && (
        <section className="rounded-[28px] bg-white p-5 shadow-[0_1px_3px_rgba(27,42,78,0.06)]">
          {orderedRounds.length === 0 ? (
            <div className="py-8 text-center">
              <p className="m-0 text-sm text-[#646b84]">
                هنوز هیچ دوری در این بازی ثبت نشده است.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-[#e9ecf4]">
              {orderedRounds.map((round) => {
                const finalScores = getRoundScoresByTeam(round);
                const rawScores = getRoundRawScoresByTeam(round);
                const hakemName =
                  round.hakem === 'teamA' ? match.teamA.name : match.teamB.name;
                const suit = TRUMP_LABELS[round.trump];

                return (
                  <div key={round.id} className="py-4 first:pt-1 last:pb-1">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="flex min-w-0 items-center gap-3">
                        <span
                          className={`grid h-11 w-11 shrink-0 place-items-center rounded-[15px] text-sm font-extrabold tabular-nums ${
                            round.status === 'made'
                              ? 'bg-[#e3f5ec] text-[#167a55]'
                              : 'bg-[#fde8e9] text-[#c4323a]'
                          }`}
                        >
                          {toPersianDigits(round.roundNumber)}
                        </span>
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-1.5 text-sm font-extrabold text-[#1b2a4e]">
                            <span>حاکم: {hakemName}</span>
                            <span className="text-[#9ea4b8]">·</span>
                            <span className="tabular-nums">تعهد {toPersianDigits(round.bid)}</span>
                            <span
                              className={suit.isRed ? 'text-[#c4323a]' : 'text-[#454c66]'}
                            >
                              {suit.symbol} {suit.label}
                            </span>
                          </div>
                          <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-[#646b84] tabular-nums">
                            {round.status === 'made' ? (
                              <span className="inline-flex items-center gap-1 font-bold text-[#167a55]">
                                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                                تعهد موفق
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 font-bold text-[#c4323a]">
                                <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                                شکست (۰ در برابر ۱۶۵)
                              </span>
                            )}
                            <span>·</span>
                            <span>
                              خام: {toPersianDigits(rawScores.teamA)} / {toPersianDigits(rawScores.teamB)}
                            </span>
                            <span>·</span>
                            <span>{formatPersianTime(round.createdAt)}</span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <div className="rounded-[14px] bg-[#f4f5fa] px-3 py-1.5 text-sm font-extrabold text-[#1b2a4e] tabular-nums">
                          {toPersianDigits(finalScores.teamA)} - {toPersianDigits(finalScores.teamB)}
                        </div>
                        <button
                          type="button"
                          onClick={() => onEditRound(round)}
                          aria-label={`ویرایش دور ${toPersianDigits(round.roundNumber)}`}
                          className="grid h-10 w-10 place-items-center rounded-[12px] bg-[#f4f5fa] text-[#1b2a4e] transition-colors hover:bg-[#eee9ff] hover:text-[#5b3fd6]"
                        >
                          <Pencil className="h-4 w-4" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteRound(round)}
                          aria-label={`حذف دور ${toPersianDigits(round.roundNumber)}`}
                          className="grid h-10 w-10 place-items-center rounded-[12px] bg-[#fde8e9] text-[#c4323a] transition-colors hover:bg-[#fbd5d7]"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                    </div>

                    {(round.note || round.cardCount) && (
                      <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 pr-14 text-xs text-[#646b84]">
                        {round.cardCount && (
                          <span className="tabular-nums">
                            کارت‌های حاکم: {toPersianDigits(round.cardCount.aces)} آس ·{' '}
                            {toPersianDigits(round.cardCount.tens)} ده ·{' '}
                            {toPersianDigits(round.cardCount.fives)} پنج ·{' '}
                            {toPersianDigits(round.cardCount.tricks)} تریک
                          </span>
                        )}
                        {round.note && <span>«{round.note}»</span>}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}

      {activeTab === 'stats' && (
        <div className="space-y-4">
          <section className="rounded-[28px] bg-[#1b2a4e] p-5 text-white">
            <h2 className="m-0 mb-3 text-base font-extrabold">آمار کلی مسابقه</h2>
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              <div className="rounded-[20px] bg-[#273b6b] p-3.5">
                <span className="text-xs text-[#c3cbe3]">تعداد دورها</span>
                <strong className="mt-1 block text-2xl font-extrabold text-[#bbabff] tabular-nums">
                  {toPersianDigits(summary.totalRounds)}
                </strong>
              </div>
              <div className="rounded-[20px] bg-[#273b6b] p-3.5">
                <span className="text-xs text-[#c3cbe3]">نرخ موفقیت</span>
                <strong className="mt-1 block text-2xl font-extrabold text-[#bbabff] tabular-nums">
                  {toPersianDigits(summary.overallSuccessRate)}٪
                </strong>
              </div>
              <div className="rounded-[20px] bg-[#273b6b] p-3.5">
                <span className="text-xs text-[#c3cbe3]">بالاترین تعهد</span>
                <strong className="mt-1 block text-2xl font-extrabold text-[#bbabff] tabular-nums">
                  {summary.highestBid > 0 ? toPersianDigits(summary.highestBid) : '—'}
                </strong>
              </div>
              <div className="rounded-[20px] bg-[#273b6b] p-3.5">
                <span className="text-xs text-[#c3cbe3]">میانگین تعهد</span>
                <strong className="mt-1 block text-2xl font-extrabold text-[#bbabff] tabular-nums">
                  {summary.averageBid > 0 ? toPersianDigits(summary.averageBid) : '—'}
                </strong>
              </div>
            </div>
          </section>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {[
              { team: match.teamA, stats: summary.teamA },
              { team: match.teamB, stats: summary.teamB },
            ].map(({ team, stats }) => (
              <section
                key={team.name}
                className="rounded-[28px] bg-white p-5 shadow-[0_1px_3px_rgba(27,42,78,0.06)]"
              >
                <div className="mb-3 flex items-center gap-2.5">
                  <span className="grid h-11 w-11 place-items-center rounded-[14px] bg-[#eee9ff] text-xl">
                    {team.emoji}
                  </span>
                  <h3 className="m-0 text-base font-extrabold text-[#1b2a4e]">{team.name}</h3>
                </div>
                <dl className="m-0 divide-y divide-[#eceef5] text-sm">
                  <div className="flex justify-between py-2.5">
                    <dt className="text-[#646b84]">امتیاز کل</dt>
                    <dd className="m-0 font-extrabold text-[#5b3fd6] tabular-nums">
                      {toPersianDigits(stats.totalScore)}
                    </dd>
                  </div>
                  <div className="flex justify-between py-2.5">
                    <dt className="text-[#646b84]">تعداد حاکم‌شدن</dt>
                    <dd className="m-0 font-bold text-[#1b2a4e] tabular-nums">
                      {toPersianDigits(stats.bidsWon)} دور
                    </dd>
                  </div>
                  <div className="flex justify-between py-2.5">
                    <dt className="text-[#646b84]">تعهد موفق / شکست</dt>
                    <dd className="m-0 font-bold text-[#1b2a4e] tabular-nums">
                      {toPersianDigits(stats.contractsMade)} / {toPersianDigits(stats.contractsFailed)}
                    </dd>
                  </div>
                  <div className="flex justify-between py-2.5">
                    <dt className="text-[#646b84]">درصد موفقیت</dt>
                    <dd className="m-0 font-bold text-[#167a55] tabular-nums">
                      {toPersianDigits(stats.successRate)}٪
                    </dd>
                  </div>
                  <div className="flex justify-between py-2.5">
                    <dt className="text-[#646b84]">بیشترین پیشنهاد</dt>
                    <dd className="m-0 font-bold text-[#1b2a4e] tabular-nums">
                      {stats.highestBid > 0 ? toPersianDigits(stats.highestBid) : '—'}
                    </dd>
                  </div>
                </dl>
              </section>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'actions' && (
        <section className="space-y-2.5 rounded-[28px] bg-white p-5 shadow-[0_1px_3px_rgba(27,42,78,0.06)]">
          <h2 className="m-0 mb-2 text-lg font-extrabold text-[#1b2a4e]">مدیریت بازی</h2>
          <button
            type="button"
            onClick={onEditMatch}
            className="flex min-h-[50px] w-full items-center justify-center gap-2 rounded-[16px] border border-[#dde1ec] bg-white px-4 text-sm font-bold text-[#1b2a4e] transition-colors hover:bg-[#f9fafd]"
          >
            <Pencil className="h-4 w-4" aria-hidden="true" />
            ویرایش نام بازی و تیم‌ها
          </button>
          <button
            type="button"
            onClick={onToggleFinish}
            className="flex min-h-[50px] w-full items-center justify-center gap-2 rounded-[16px] border border-[#dde1ec] bg-white px-4 text-sm font-bold text-[#1b2a4e] transition-colors hover:bg-[#f9fafd]"
          >
            <Flag className="h-4 w-4 text-[#5b3fd6]" aria-hidden="true" />
            {match.status === 'active' ? 'علامت‌گذاری به‌عنوان پایان‌یافته' : 'بازگشایی دوباره بازی'}
          </button>
          <button
            type="button"
            onClick={onResetRounds}
            disabled={match.rounds.length === 0}
            className="flex min-h-[50px] w-full items-center justify-center gap-2 rounded-[16px] bg-[#fff3dc] px-4 text-sm font-bold text-[#8a5700] transition-colors hover:bg-[#ffe8bd]"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            صفر کردن دورهای این بازی
          </button>
          <button
            type="button"
            onClick={onDeleteMatch}
            className="flex min-h-[50px] w-full items-center justify-center gap-2 rounded-[16px] bg-[#fde8e9] px-4 text-sm font-bold text-[#c4323a] transition-colors hover:bg-[#fbd5d7]"
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
            حذف کامل این بازی
          </button>
        </section>
      )}
    </div>
  );
}
