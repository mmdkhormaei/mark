import { useState, useEffect, useMemo, useCallback } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import { auth, googleProvider } from './lib/firebase';
import {
  createMatchDoc,
  deleteMatchDoc,
  ensureUserProfile,
  subscribeUserMatches,
  updateMatchMetadataDoc,
  updateMatchRoundsDoc,
  updateMatchStatusDoc,
  updateUserProfileFields,
  type UserProfileDoc,
} from './lib/firestoreSync';
import {
  DEFAULT_MATCH_TARGET,
  computeMatchSummary,
  formatScoreAsHands,
  toPersianDigits,
  type MatchRecord,
  type RoundRecord,
  type TeamKey,
} from './utils/markRules';
import { createSeedState, generateId } from './utils/storage';
import { playVictorySound } from './utils/soundEffects';
import { SplashScreen } from './components/SplashScreen';
import { LoginView } from './components/LoginView';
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
  | { kind: 'clear-all' }
  | { kind: 'logout' };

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

function mapAuthError(err: unknown): string {
  const code =
    typeof err === 'object' && err !== null && 'code' in err
      ? String((err as { code?: unknown }).code ?? '')
      : '';
  if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
    return 'پنجره ورود با گوگل بسته شد. لطفاً دوباره تلاش کنید.';
  }
  if (code === 'auth/popup-blocked') {
    return 'مرورگر پنجره ورود را مسدود کرد. لطفاً اجازه باز شدن پنجره را فعال کنید.';
  }
  if (code === 'auth/network-request-failed') {
    return 'ارتباط اینترنت برقرار نیست. لطفاً اتصال خود را بررسی کنید.';
  }
  return 'ورود با حساب گوگل ناموفق بود. لطفاً دوباره امتحان کنید.';
}

export default function App() {
  const [showSplash, setShowSplash] = useState(true);
  const [isDark, setIsDark] = useState<boolean>(() => getInitialTheme());

  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfileDoc | null>(null);
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [matches, setMatches] = useState<MatchRecord[]>([]);
  const [activeMatchId, setActiveMatchId] = useState<string | null>(null);
  const [dataLoading, setDataLoading] = useState(false);
  const [syncError, setSyncError] = useState<string | null>(null);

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

  // Theme class & mobile status bar sync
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

  // Firebase Auth listener
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setAuthReady(true);
      if (!firebaseUser) {
        setProfile(null);
        setMatches([]);
        setActiveMatchId(null);
        setSelectedMatchDetailId(null);
        setActiveTab('home');
        setSyncError(null);
      }
    });
    return unsub;
  }, []);

  // Load user profile first, then subscribe strictly to that user's matches
  const uid = user?.uid ?? null;
  useEffect(() => {
    if (!authReady || !user || !uid) return;

    let cancelled = false;
    let unsubMatches: (() => void) | null = null;
    setDataLoading(true);
    setSyncError(null);

    void (async () => {
      try {
        const userProfile = await ensureUserProfile(user);
        if (cancelled) return;
        setProfile(userProfile);
        setSoundEnabled(userProfile.soundEnabled);
        setActiveMatchId(userProfile.activeMatchId);

        unsubMatches = subscribeUserMatches(
          uid,
          (list) => {
            if (cancelled) return;
            setMatches(list);
            setActiveMatchId((prev) => {
              if (prev && list.some((m) => m.id === prev)) return prev;
              if (userProfile.activeMatchId && list.some((m) => m.id === userProfile.activeMatchId)) {
                return userProfile.activeMatchId;
              }
              return list[0]?.id ?? null;
            });
            setDataLoading(false);
          },
          () => {
            if (cancelled) return;
            setSyncError('خطا در همگام‌سازی بازی‌ها با حساب کاربری.');
            setDataLoading(false);
          }
        );
      } catch {
        if (!cancelled) {
          setSyncError('خطا در بارگذاری پروفایل کاربری.');
          setDataLoading(false);
        }
      }
    })();

    return () => {
      cancelled = true;
      if (unsubMatches) unsubMatches();
    };
  }, [authReady, user, uid]);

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
      if (uid) {
        void updateUserProfileFields(uid, { soundEnabled: next }).catch(() => {
          setSyncError('ذخیره تنظیم صدا در حساب ناموفق بود.');
        });
      }
      return next;
    });
  }, [uid]);

  const handleGoogleLogin = useCallback(async () => {
    setAuthLoading(true);
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      setAuthError(mapAuthError(err));
    } finally {
      setAuthLoading(false);
    }
  }, []);

  const handleUpdateDisplayName = useCallback(
    async (newName: string) => {
      if (!uid) return;
      const cleaned = newName.trim();
      await updateUserProfileFields(uid, { displayName: cleaned });
      setProfile((prev) => (prev ? { ...prev, displayName: cleaned } : prev));
    },
    [uid]
  );

  const dismissCelebration = useCallback(() => {
    setCelebration(null);
  }, []);

  const activeMatch = useMemo(() => {
    if (!activeMatchId) return matches[0] ?? null;
    return matches.find((m) => m.id === activeMatchId) ?? matches[0] ?? null;
  }, [matches, activeMatchId]);

  const detailMatch = useMemo(() => {
    if (!selectedMatchDetailId) return null;
    return matches.find((m) => m.id === selectedMatchDetailId) ?? null;
  }, [matches, selectedMatchDetailId]);

  const roundModalMatch = useMemo(() => {
    if (roundTargetMatchId) {
      return matches.find((m) => m.id === roundTargetMatchId) ?? activeMatch;
    }
    return activeMatch;
  }, [roundTargetMatchId, matches, activeMatch]);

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
    if (!uid) return;
    const nowIso = new Date().toISOString();

    if (editingMatch) {
      const targetId = editingMatch.id;
      setMatches((prev) =>
        prev.map((m) =>
          m.id === targetId
            ? {
                ...m,
                title: payload.title,
                teamA: { name: payload.teamAName, emoji: payload.teamAEmoji },
                teamB: { name: payload.teamBName, emoji: payload.teamBEmoji },
                optionalTarget: payload.optionalTarget,
                updatedAt: nowIso,
              }
            : m
        )
      );
      void updateMatchMetadataDoc(uid, targetId, payload).catch(() => {
        setSyncError('ذخیره تغییرات بازی در حساب ناموفق بود.');
      });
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
      setMatches((prev) => [newMatch, ...prev]);
      setActiveMatchId(newMatch.id);
      setActiveTab('home');
      setSelectedMatchDetailId(null);
      void Promise.all([
        createMatchDoc(uid, newMatch),
        updateUserProfileFields(uid, { activeMatchId: newMatch.id }),
      ]).catch(() => {
        setSyncError('ساخت بازی جدید در حساب ناموفق بود.');
      });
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
    if (!targetMatch || !uid) return;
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

    setMatches((prev) => prev.map((m) => (m.id === targetId ? nextMatchSnapshot : m)));
    void updateMatchRoundsDoc(uid, targetId, updatedRounds).catch(() => {
      setSyncError('ذخیره دور در حساب ناموفق بود.');
    });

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
    if (!uid) return;
    const current = matches.find((m) => m.id === matchId);
    if (!current) return;
    const nextStatus = current.status === 'active' ? 'finished' : 'active';
    const nowIso = new Date().toISOString();
    setMatches((prev) =>
      prev.map((m) => (m.id === matchId ? { ...m, status: nextStatus, updatedAt: nowIso } : m))
    );
    void updateMatchStatusDoc(uid, matchId, nextStatus).catch(() => {
      setSyncError('تغییر وضعیت بازی ناموفق بود.');
    });
  };

  const handleSetActiveMatch = (id: string) => {
    setActiveMatchId(id);
    setActiveTab('home');
    if (uid) {
      void updateUserProfileFields(uid, { activeMatchId: id }).catch(() => {
        setSyncError('ثبت بازی فعال در حساب ناموفق بود.');
      });
    }
  };

  const handleExecuteConfirm = () => {
    if (!confirmAction) return;
    const nowIso = new Date().toISOString();

    if (confirmAction.kind === 'logout') {
      setConfirmAction(null);
      void signOut(auth);
      return;
    }

    if (!uid) {
      setConfirmAction(null);
      return;
    }

    if (confirmAction.kind === 'delete-round') {
      const target = matches.find((m) => m.id === confirmAction.matchId);
      if (target) {
        const remaining = target.rounds
          .filter((r) => r.id !== confirmAction.round.id)
          .map((r, idx) => ({ ...r, roundNumber: idx + 1 }));
        setMatches((prev) =>
          prev.map((m) =>
            m.id === target.id ? { ...m, rounds: remaining, updatedAt: nowIso } : m
          )
        );
        void updateMatchRoundsDoc(uid, target.id, remaining).catch(() => {
          setSyncError('حذف دور ناموفق بود.');
        });
      }
      setRoundModalOpen(false);
      setEditingRound(null);
    } else if (confirmAction.kind === 'reset-rounds') {
      setMatches((prev) =>
        prev.map((m) =>
          m.id === confirmAction.matchId ? { ...m, rounds: [], updatedAt: nowIso } : m
        )
      );
      void updateMatchRoundsDoc(uid, confirmAction.matchId, []).catch(() => {
        setSyncError('صفر کردن دورها ناموفق بود.');
      });
    } else if (confirmAction.kind === 'delete-match') {
      const remaining = matches.filter((m) => m.id !== confirmAction.matchId);
      const nextActive =
        activeMatchId === confirmAction.matchId ? remaining[0]?.id ?? null : activeMatchId;
      setMatches(remaining);
      setActiveMatchId(nextActive);
      setSelectedMatchDetailId(null);
      void Promise.all([
        deleteMatchDoc(uid, confirmAction.matchId),
        updateUserProfileFields(uid, { activeMatchId: nextActive }),
      ]).catch(() => {
        setSyncError('حذف بازی ناموفق بود.');
      });
    } else if (confirmAction.kind === 'restore-demo') {
      const seed = createSeedState();
      const freshMatches = seed.matches.map((m) => ({
        ...m,
        id: generateId('match'),
      }));
      setMatches((prev) => [...freshMatches, ...prev]);
      const firstId = freshMatches[0]?.id ?? null;
      setActiveMatchId(firstId);
      setSelectedMatchDetailId(null);
      setActiveTab('home');
      void Promise.all([
        ...freshMatches.map((m) => createMatchDoc(uid, m)),
        updateUserProfileFields(uid, { activeMatchId: firstId }),
      ]).catch(() => {
        setSyncError('افزودن بازی‌های نمونه ناموفق بود.');
      });
    } else if (confirmAction.kind === 'clear-all') {
      const toDelete = matches.map((m) => m.id);
      setMatches([]);
      setActiveMatchId(null);
      setSelectedMatchDetailId(null);
      setActiveTab('home');
      void Promise.all([
        ...toDelete.map((id) => deleteMatchDoc(uid, id)),
        updateUserProfileFields(uid, { activeMatchId: null }),
      ]).catch(() => {
        setSyncError('پاک کردن بازی‌ها ناموفق بود.');
      });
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
          title: 'افزودن بازی‌های نمونه',
          description: 'دو بازی نمونه برای تست سریع سامانه به حساب شما اضافه می‌شود.',
          confirmLabel: 'افزودن نمونه',
          danger: false,
        };
      case 'clear-all':
        return {
          title: 'پاک کردن تمام بازی‌ها',
          description: 'تمام بازی‌ها و دورهای ذخیره‌شده در حساب کاربری شما حذف خواهند شد.',
          confirmLabel: 'پاک کردن همه',
          danger: true,
        };
      case 'logout':
        return {
          title: 'خروج از حساب کاربری',
          description: 'با خروج از حساب، بازی‌های تو در فضای ابری امن باقی می‌مانند و با ورود دوباره نمایش داده می‌شوند.',
          confirmLabel: 'خروج',
          danger: true,
        };
    }
  };

  const confirmMeta = getConfirmMeta();

  return (
    <>
      {showSplash && <SplashScreen onDone={() => setShowSplash(false)} />}
      <OfflineIndicator />

      {!authReady ? (
        <div
          dir="rtl"
          className="flex min-h-[100dvh] items-center justify-center bg-[#f4f5fa] text-sm font-bold text-[#646b84] dark:bg-[#0f1526] dark:text-[#93a0bf]"
        >
          در حال بررسی حساب کاربری...
        </div>
      ) : !user ? (
        <LoginView
          isDark={isDark}
          loading={authLoading}
          error={authError}
          onToggleTheme={toggleTheme}
          onGoogleLogin={handleGoogleLogin}
        />
      ) : (
        <div
          dir="rtl"
          className="min-h-[100dvh] bg-[#f4f5fa] text-[#1b2a4e] transition-colors duration-200 dark:bg-[#0f1526] dark:text-[#f0f3ff]"
        >
          <CelebrationOverlay event={celebration} onDismiss={dismissCelebration} />

          {syncError && (
            <div
              role="alert"
              className="mx-auto mt-3 flex w-[min(1160px,calc(100%-32px))] items-center justify-between gap-3 rounded-[16px] bg-[#fde8e9] px-4 py-2.5 text-xs font-bold text-[#c4323a] dark:bg-[#3d1922] dark:text-[#ff7b82]"
            >
              <span>{syncError}</span>
              <button
                type="button"
                onClick={() => setSyncError(null)}
                className="underline"
              >
                بستن
              </button>
            </div>
          )}

          <main className="mx-auto w-full max-w-[1160px] px-4 pt-5 pb-28 sm:px-6 sm:pt-7 lg:px-8">
            {dataLoading ? (
              <div className="flex min-h-[60dvh] flex-col items-center justify-center gap-3 text-center">
                <div className="h-10 w-10 animate-spin rounded-full border-4 border-[#e4dcff] border-t-[#5b3fd6]" />
                <p className="m-0 text-sm font-bold text-[#646b84] dark:text-[#93a0bf]">
                  در حال بارگذاری بازی‌های حساب شما...
                </p>
              </div>
            ) : (
              <>
                {activeTab === 'home' && (
                  <HomeView
                    activeMatch={activeMatch}
                    totalMatches={matches.length}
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
                    matches={matches}
                    activeMatchId={activeMatch?.id ?? null}
                    isDark={isDark}
                    onToggleTheme={toggleTheme}
                    onCreateMatch={openCreateMatch}
                    onOpenMatch={(id) => setSelectedMatchDetailId(id)}
                    onSetActiveMatch={handleSetActiveMatch}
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

                {activeTab === 'profile' && profile && (
                  <ProfileView
                    profile={profile}
                    matches={matches}
                    isDark={isDark}
                    soundEnabled={soundEnabled}
                    onToggleTheme={toggleTheme}
                    onToggleSound={toggleSound}
                    onUpdateDisplayName={handleUpdateDisplayName}
                    onCreateMatch={openCreateMatch}
                    onSignOut={() => setConfirmAction({ kind: 'logout' })}
                  />
                )}
              </>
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
              victoryMatchId ? matches.find((m) => m.id === victoryMatchId) ?? null : null
            }
            soundEnabled={soundEnabled}
            onToggleSound={toggleSound}
            onReplaySound={() => playVictorySound()}
            onFinishMatch={() => {
              if (victoryMatchId && uid) {
                const nowIso = new Date().toISOString();
                setMatches((prev) =>
                  prev.map((m) =>
                    m.id === victoryMatchId ? { ...m, status: 'finished', updatedAt: nowIso } : m
                  )
                );
                void updateMatchStatusDoc(uid, victoryMatchId, 'finished').catch(() => {
                  setSyncError('ثبت پایان بازی ناموفق بود.');
                });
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
      )}
    </>
  );
}
