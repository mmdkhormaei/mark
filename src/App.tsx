import { useState, useEffect, useMemo, useCallback } from 'react';
import {
  DEFAULT_MATCH_TARGET,
  computeMatchSummary,
  formatScoreAsHands,
  toPersianDigits,
  type MatchRecord,
  type RoundRecord,
  type TeamKey,
} from './utils/markRules';
import {
  loadAppState,
  saveAppState,
  loadLocalProfile,
  saveLocalProfile,
  createSeedState,
  generateId,
  type AppState,
  type LocalProfile,
} from './utils/storage';
import { playVictorySound } from './utils/soundEffects';
import { SplashScreen } from './components/SplashScreen';
import { OfflineIndicator } from './components/OfflineIndicator';
import { BottomNav, type NavTab } from './components/BottomNav';
import { HomeView } from './components/HomeView';
import { MatchesView } from './components/MatchesView';
import { MatchDetailView } from './components/MatchDetailView';
import { RulesView } from './components/RulesView';
import { ProfileView } from './components/ProfileView';
import { MatchModal } from './components/MatchModal';
import { RoundModal } from './components/RoundModal';
import { ConfirmDialog } from './components/ConfirmDialog';
import { CelebrationOverlay, type CelebrationEvent } from './components/CelebrationOverlay';
import { VictoryOverlay } from './components/VictoryOverlay';

const THEME_STORAGE_KEY = 'mark_theme_v1';
const SOUND_STORAGE_KEY = 'mark_sound_v1';

type ConfirmAction =
  | { kind: 'delete-round'; matchId: string; round: RoundRecord }
  | { kind: 'reset-rounds'; matchId: string; matchTitle: string }
  | { kind: 'delete-match'; matchId: string; matchTitle: string }
  | { kind: 'restore-demo' }
  | { kind: 'clear-all' };

function getInitialTheme(): boolean {
  try {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'dark') return true;
    if (saved === 'light') return false;
    return window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false;
  } catch {
    return false;
  }
}

export default function App() {
  const [showSplash, setShowSplash] = useState(true);
  const [state, setState] = useState<AppState>(() => loadAppState());
  const [profile, setProfile] = useState<LocalProfile>(() => loadLocalProfile());
  const [isDark, setIsDark] = useState<boolean>(() => getInitialTheme());
  const [activeTab, setActiveTab] = useState<NavTab>('home');
  const [selectedMatchDetailId, setSelectedMatchDetailId] = useState<string | null>(null);

  const [matchModalOpen, setMatchModalOpen] = useState(false);
  const [editingMatch, setEditingMatch] = useState<MatchRecord | null>(null);

  const [roundModalOpen, setRoundModalOpen] = useState(false);
  const [roundTargetMatchId, setRoundTargetMatchId] = useState<string | null>(null);
  const [editingRound, setEditingRound] = useState<RoundRecord | null>(null);
  const [prefillBid, setPrefillBid] = useState<number | undefined>(undefined);
  const [prefillHakem, setPrefillHakem] = useState<TeamKey | undefined>(undefined);

  const [confirmAction, setConfirmAction] = useState<ConfirmAction | null>(null);

  const [celebration, setCelebration] = useState<CelebrationEvent | null>(null);
  const [scoreBumpKey, setScoreBumpKey] = useState(0);
  const [victoryMatchId, setVictoryMatchId] = useState<string | null>(null);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(() => {
    try {
      const saved = window.localStorage.getItem(SOUND_STORAGE_KEY);
      return saved === null ? true : saved === 'on';
    } catch {
      return true;
    }
  });

  useEffect(() => {
    saveAppState(state);
  }, [state]);

  useEffect(() => {
    saveLocalProfile(profile);
  }, [profile]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', isDark ? '#0f1526' : '#5b3fd6');
    }
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, isDark ? 'dark' : 'light');
    } catch {
      // Ignore storage errors.
    }
  }, [isDark]);

  const toggleTheme = useCallback(() => {
    setIsDark((prev) => !prev);
  }, []);

  const toggleSound = useCallback(() => {
    setSoundEnabled((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem(SOUND_STORAGE_KEY, next ? 'on' : 'off');
      } catch {
        // Ignore storage errors.
      }
      return next;
    });
  }, []);

  const handleUpdateProfile = useCallback(
    (patch: Partial<Pick<LocalProfile, 'displayName' | 'avatarEmoji'>>) => {
      setProfile((prev) => ({ ...prev, ...patch }));
    },
    []
  );

  const dismissCelebration = useCallback(() => {
    setCelebration(null);
  }, []);

  const activeMatch = useMemo(() => {
    if (!state.activeMatchId) return state.matches[0] ?? null;
    return state.matches.find((m) => m.id === state.activeMatchId) ?? state.matches[0] ?? null;
  }, [state.matches, state.activeMatchId]);

  const detailMatch = useMemo(() => {
    if (!selectedMatchDetailId) return null;
    return state.matches.find((m) => m.id === selectedMatchDetailId) ?? null;
  }, [state.matches, selectedMatchDetailId]);

  const roundModalMatch = useMemo(() => {
    if (roundTargetMatchId) {
      return state.matches.find((m) => m.id === roundTargetMatchId) ?? activeMatch;
    }
    return activeMatch;
  }, [roundTargetMatchId, state.matches, activeMatch]);

  const handleNavSelect = (tab: NavTab) => {
    setActiveTab(tab);
    if (tab !== 'matches') {
      setSelectedMatchDetailId(null);
    }
  };

  const openCreateMatch = () => {
    setEditingMatch(null);
    setMatchModalOpen(true);
  };

  const openEditMatch = (match: MatchRecord) => {
    setEditingMatch(match);
    setMatchModalOpen(true);
  };

  const handleSaveMatch = (payload: {
    title: string;
    teamAName: string;
    teamAEmoji: string;
    teamBName: string;
    teamBEmoji: string;
    optionalTarget: number | null;
  }) => {
    const nowIso = new Date().toISOString();
    if (editingMatch) {
      setState((prev) => ({
        ...prev,
        matches: prev.matches.map((m) =>
          m.id === editingMatch.id
            ? {
                ...m,
                title: payload.title,
                teamA: { name: payload.teamAName, emoji: payload.teamAEmoji },
                teamB: { name: payload.teamBName, emoji: payload.teamBEmoji },
                optionalTarget: payload.optionalTarget,
                updatedAt: nowIso,
              }
            : m
        ),
      }));
    } else {
      const newMatch: MatchRecord = {
        id: generateId('match'),
        title: payload.title,
        teamA: { name: payload.teamAName, emoji: payload.teamAEmoji },
        teamB: { name: payload.teamBName, emoji: payload.teamBEmoji },
        rounds: [],
        status: 'active',
        optionalTarget: payload.optionalTarget ?? DEFAULT_MATCH_TARGET,
        createdAt: nowIso,
        updatedAt: nowIso,
      };
      setState((prev) => ({
        matches: [newMatch, ...prev.matches],
        activeMatchId: newMatch.id,
      }));
      setActiveTab('home');
      setSelectedMatchDetailId(null);
    }
    setMatchModalOpen(false);
    setEditingMatch(null);
  };

  const openAddRound = (matchId: string, hakem?: TeamKey, bid?: number) => {
    setRoundTargetMatchId(matchId);
    setEditingRound(null);
    setPrefillHakem(hakem);
    setPrefillBid(bid);
    setRoundModalOpen(true);
  };

  const openEditRound = (matchId: string, round: RoundRecord) => {
    setRoundTargetMatchId(matchId);
    setEditingRound(round);
    setPrefillHakem(undefined);
    setPrefillBid(undefined);
    setRoundModalOpen(true);
  };

  const handleSaveRound = (
    roundData: Omit<RoundRecord, 'id' | 'roundNumber' | 'createdAt'>,
    editingId?: string,
    meta?: { isDouble165: boolean }
  ) => {
    const targetMatch = roundModalMatch;
    if (!targetMatch) return;
    const targetId = targetMatch.id;
    const nowIso = new Date().toISOString();

    const prevSummary = computeMatchSummary(targetMatch);
    const updatedRounds = editingId
      ? targetMatch.rounds.map((r) => (r.id === editingId ? { ...r, ...roundData } : r))
      : [
          ...targetMatch.rounds,
          {
            id: generateId('round'),
            roundNumber: targetMatch.rounds.length + 1,
            createdAt: nowIso,
            ...roundData,
          },
        ];
    const nextMatchSnapshot: MatchRecord = {
      ...targetMatch,
      updatedAt: nowIso,
      rounds: updatedRounds,
    };
    const nextSummary = computeMatchSummary(nextMatchSnapshot);

    setState((prev) => ({
      ...prev,
      matches: prev.matches.map((m) => (m.id === targetId ? nextMatchSnapshot : m)),
    }));

    setRoundModalOpen(false);
    setEditingRound(null);
    setScoreBumpKey((k) => k + 1);

    const crossedTarget =
      prevSummary.targetReachedBy === null && nextSummary.targetReachedBy !== null;

    if (crossedTarget) {
      setCelebration(null);
      setVictoryMatchId(targetId);
      if (soundEnabled) {
        playVictorySound();
      }
      return;
    }

    const hakemName =
      roundData.hakem === 'teamA' ? targetMatch.teamA.name : targetMatch.teamB.name;
    const oppName =
      roundData.hakem === 'teamA' ? targetMatch.teamB.name : targetMatch.teamA.name;

    if (meta?.isDouble165) {
      setCelebration({
        id: Date.now(),
        kind: 'double165',
        title: `مارک کامل! ۳۳۰ امتیاز برای ${hakemName}`,
        subtitle: `پیشنهاد ۱۶۵ با موفقیت انجام شد (${formatScoreAsHands(330).label})`,
      });
    } else if (roundData.status === 'made') {
      setCelebration({
        id: Date.now(),
        kind: 'made',
        title: 'دور با موفقیت ثبت شد!',
        subtitle: `${hakemName} تعهد ${toPersianDigits(roundData.bid)} را گرفت (${formatScoreAsHands(roundData.hakemFinal).compact})`,
      });
    } else {
      setCelebration({
        id: Date.now(),
        kind: 'failed',
        title: `شکست تعهد · ۱۶۵ امتیاز برای ${oppName}`,
        subtitle: `${hakemName} به تعهد ${toPersianDigits(roundData.bid)} نرسید`,
      });
    }
  };

  const handleToggleFinish = (matchId: string) => {
    const nowIso = new Date().toISOString();
    setState((prev) => ({
      ...prev,
      matches: prev.matches.map((m) =>
        m.id === matchId
          ? {
              ...m,
              status: m.status === 'active' ? 'finished' : 'active',
              updatedAt: nowIso,
            }
          : m
      ),
    }));
  };

  const handleExecuteConfirm = () => {
    if (!confirmAction) return;
    const nowIso = new Date().toISOString();

    if (confirmAction.kind === 'delete-round') {
      setState((prev) => ({
        ...prev,
        matches: prev.matches.map((m) => {
          if (m.id !== confirmAction.matchId) return m;
          const remaining = m.rounds
            .filter((r) => r.id !== confirmAction.round.id)
            .map((r, idx) => ({ ...r, roundNumber: idx + 1 }));
          return { ...m, rounds: remaining, updatedAt: nowIso };
        }),
      }));
      setRoundModalOpen(false);
      setEditingRound(null);
    } else if (confirmAction.kind === 'reset-rounds') {
      setState((prev) => ({
        ...prev,
        matches: prev.matches.map((m) =>
          m.id === confirmAction.matchId ? { ...m, rounds: [], updatedAt: nowIso } : m
        ),
      }));
    } else if (confirmAction.kind === 'delete-match') {
      setState((prev) => {
        const remaining = prev.matches.filter((m) => m.id !== confirmAction.matchId);
        return {
          matches: remaining,
          activeMatchId:
            prev.activeMatchId === confirmAction.matchId
              ? remaining[0]?.id ?? null
              : prev.activeMatchId,
        };
      });
      setSelectedMatchDetailId(null);
    } else if (confirmAction.kind === 'restore-demo') {
      setState(createSeedState());
      setSelectedMatchDetailId(null);
      setActiveTab('home');
    } else if (confirmAction.kind === 'clear-all') {
      setState({ matches: [], activeMatchId: null });
      setSelectedMatchDetailId(null);
      setActiveTab('home');
    }

    setConfirmAction(null);
  };

  const getConfirmMeta = () => {
    if (!confirmAction) return null;
    switch (confirmAction.kind) {
      case 'delete-round':
        return {
          title: `حذف دور ${toPersianDigits(confirmAction.round.roundNumber)}`,
          description: 'امتیاز این دور از مجموع بازی کم می‌شود و شماره دورهای بعدی دوباره مرتب می‌گردد.',
          confirmLabel: 'حذف دور',
          danger: true,
        };
      case 'reset-rounds':
        return {
          title: 'صفر کردن دورهای بازی',
          description: `تمام دورهای ثبت‌شده در «${confirmAction.matchTitle}» پاک می‌شوند و امتیاز هر دو تیم صفر می‌شود.`,
          confirmLabel: 'صفر کردن',
          danger: true,
        };
      case 'delete-match':
        return {
          title: 'حذف کامل بازی',
          description: `بازی «${confirmAction.matchTitle}» و تمام تاریخچه دورهای آن برای همیشه حذف می‌شود.`,
          confirmLabel: 'حذف بازی',
          danger: true,
        };
      case 'restore-demo':
        return {
          title: 'بازگردانی بازی‌های نمونه',
          description: 'داده‌های فعلی با دو بازی نمونه برای تست سریع سامانه جایگزین می‌شوند.',
          confirmLabel: 'بازگردانی',
          danger: false,
        };
      case 'clear-all':
        return {
          title: 'پاک کردن تمام بازی‌ها',
          description: 'تمام بازی‌ها و دورهای ذخیره‌شده روی این گوشی حذف خواهند شد.',
          confirmLabel: 'پاک کردن همه',
          danger: true,
        };
    }
  };

  const confirmMeta = getConfirmMeta();

  return (
    <>
      {showSplash && <SplashScreen onDone={() => setShowSplash(false)} />}
      <OfflineIndicator />

      <div
        dir="rtl"
        className="min-h-[100dvh] bg-[#f4f5fa] text-[#1b2a4e] transition-colors duration-200 dark:bg-[#0f1526] dark:text-[#f0f3ff]"
      >
        <CelebrationOverlay event={celebration} onDismiss={dismissCelebration} />

        <main className="mx-auto w-full max-w-[1160px] px-4 pt-5 pb-28 sm:px-6 sm:pt-7 lg:px-8">
          {activeTab === 'home' && (
            <HomeView
              activeMatch={activeMatch}
              totalMatches={state.matches.length}
              isDark={isDark}
              scoreBumpKey={scoreBumpKey}
              onToggleTheme={toggleTheme}
              onAddRound={() => activeMatch && openAddRound(activeMatch.id)}
              onCreateMatch={openCreateMatch}
              onOpenMatchDetail={(id) => {
                setSelectedMatchDetailId(id);
                setActiveTab('matches');
              }}
              onEditRound={(round) => activeMatch && openEditRound(activeMatch.id, round)}
              onGoToMatches={() => {
                setSelectedMatchDetailId(null);
                setActiveTab('matches');
              }}
            />
          )}

          {activeTab === 'matches' && !detailMatch && (
            <MatchesView
              matches={state.matches}
              activeMatchId={activeMatch?.id ?? null}
              isDark={isDark}
              onToggleTheme={toggleTheme}
              onCreateMatch={openCreateMatch}
              onOpenMatch={(id) => setSelectedMatchDetailId(id)}
              onSetActiveMatch={(id) => {
                setState((prev) => ({ ...prev, activeMatchId: id }));
                setActiveTab('home');
              }}
            />
          )}

          {activeTab === 'matches' && detailMatch && (
            <MatchDetailView
              match={detailMatch}
              onBack={() => setSelectedMatchDetailId(null)}
              onAddRound={(hakem, bid) => openAddRound(detailMatch.id, hakem, bid)}
              onEditRound={(round) => openEditRound(detailMatch.id, round)}
              onDeleteRound={(round) =>
                setConfirmAction({ kind: 'delete-round', matchId: detailMatch.id, round })
              }
              onEditMatch={() => openEditMatch(detailMatch)}
              onToggleFinish={() => handleToggleFinish(detailMatch.id)}
              onResetRounds={() =>
                setConfirmAction({
                  kind: 'reset-rounds',
                  matchId: detailMatch.id,
                  matchTitle: detailMatch.title,
                })
              }
              onDeleteMatch={() =>
                setConfirmAction({
                  kind: 'delete-match',
                  matchId: detailMatch.id,
                  matchTitle: detailMatch.title,
                })
              }
            />
          )}

          {activeTab === 'rules' && (
            <RulesView
              isDark={isDark}
              soundEnabled={soundEnabled}
              onToggleTheme={toggleTheme}
              onToggleSound={toggleSound}
              onRestoreDemo={() => setConfirmAction({ kind: 'restore-demo' })}
              onClearAll={() => setConfirmAction({ kind: 'clear-all' })}
            />
          )}

          {activeTab === 'profile' && (
            <ProfileView
              profile={profile}
              matches={state.matches}
              isDark={isDark}
              soundEnabled={soundEnabled}
              onToggleTheme={toggleTheme}
              onToggleSound={toggleSound}
              onUpdateProfile={handleUpdateProfile}
              onCreateMatch={openCreateMatch}
              onRestoreDemo={() => setConfirmAction({ kind: 'restore-demo' })}
              onClearAll={() => setConfirmAction({ kind: 'clear-all' })}
            />
          )}
        </main>

        <BottomNav activeTab={activeTab} onSelect={handleNavSelect} />

        <MatchModal
          open={matchModalOpen}
          editingMatch={editingMatch}
          onClose={() => {
            setMatchModalOpen(false);
            setEditingMatch(null);
          }}
          onSave={handleSaveMatch}
        />

        {roundModalMatch && (
          <RoundModal
            open={roundModalOpen}
            match={roundModalMatch}
            editingRound={editingRound}
            prefillHakem={prefillHakem}
            prefillBid={prefillBid}
            onClose={() => {
              setRoundModalOpen(false);
              setEditingRound(null);
            }}
            onSave={handleSaveRound}
            onDelete={(round) =>
              setConfirmAction({
                kind: 'delete-round',
                matchId: roundModalMatch.id,
                round,
              })
            }
          />
        )}

        <VictoryOverlay
          match={
            victoryMatchId ? state.matches.find((m) => m.id === victoryMatchId) ?? null : null
          }
          soundEnabled={soundEnabled}
          onToggleSound={toggleSound}
          onReplaySound={() => playVictorySound()}
          onFinishMatch={() => {
            if (victoryMatchId) {
              const nowIso = new Date().toISOString();
              setState((prev) => ({
                ...prev,
                matches: prev.matches.map((m) =>
                  m.id === victoryMatchId ? { ...m, status: 'finished', updatedAt: nowIso } : m
                ),
              }));
            }
            setVictoryMatchId(null);
          }}
          onContinueMatch={() => setVictoryMatchId(null)}
          onStartNewMatch={() => {
            setVictoryMatchId(null);
            openCreateMatch();
          }}
        />

        {confirmMeta && (
          <ConfirmDialog
            open={Boolean(confirmAction)}
            title={confirmMeta.title}
            description={confirmMeta.description}
            confirmLabel={confirmMeta.confirmLabel}
            danger={confirmMeta.danger}
            onConfirm={handleExecuteConfirm}
            onCancel={() => setConfirmAction(null)}
          />
        )}
      </div>
    </>
  );
}
