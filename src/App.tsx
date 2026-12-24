import { useState, useEffect, useMemo } from 'react';
import { toPersianDigits, type MatchRecord, type RoundRecord, type TeamKey } from './utils/markRules';
import {
  loadAppState,
  saveAppState,
  createSeedState,
  generateId,
  type AppState,
} from './utils/storage';
import { BottomNav, type NavTab } from './components/BottomNav';
import { HomeView } from './components/HomeView';
import { MatchesView } from './components/MatchesView';
import { MatchDetailView } from './components/MatchDetailView';
import { BiddingToolView } from './components/BiddingToolView';
import { RulesView } from './components/RulesView';
import { MatchModal } from './components/MatchModal';
import { RoundModal } from './components/RoundModal';
import { ConfirmDialog } from './components/ConfirmDialog';

type ConfirmAction =
  | { kind: 'delete-round'; matchId: string; round: RoundRecord }
  | { kind: 'reset-rounds'; matchId: string; matchTitle: string }
  | { kind: 'delete-match'; matchId: string; matchTitle: string }
  | { kind: 'restore-demo' }
  | { kind: 'clear-all' };

export default function App() {
  const [state, setState] = useState<AppState>(() => loadAppState());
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

  useEffect(() => {
    saveAppState(state);
  }, [state]);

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
        optionalTarget: payload.optionalTarget,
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
    editingId?: string
  ) => {
    const targetId = roundModalMatch?.id;
    if (!targetId) return;
    const nowIso = new Date().toISOString();

    setState((prev) => ({
      ...prev,
      matches: prev.matches.map((m) => {
        if (m.id !== targetId) return m;
        if (editingId) {
          return {
            ...m,
            updatedAt: nowIso,
            rounds: m.rounds.map((r) => (r.id === editingId ? { ...r, ...roundData } : r)),
          };
        }
        const newRound: RoundRecord = {
          id: generateId('round'),
          roundNumber: m.rounds.length + 1,
          createdAt: nowIso,
          ...roundData,
        };
        return {
          ...m,
          updatedAt: nowIso,
          rounds: [...m.rounds, newRound],
        };
      }),
    }));
    setRoundModalOpen(false);
    setEditingRound(null);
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
          description: 'تمام بازی‌ها و دورهای ذخیره‌شده روی این مرورگر حذف خواهند شد.',
          confirmLabel: 'پاک کردن همه',
          danger: true,
        };
    }
  };

  const confirmMeta = getConfirmMeta();

  return (
    <div dir="rtl" className="min-h-[100dvh] bg-[#f4f5fa] text-[#1b2a4e]">
      <main className="mx-auto w-full max-w-[1120px] px-4 pt-5 pb-28 sm:px-6 sm:pt-7">
        {activeTab === 'home' && (
          <HomeView
            activeMatch={activeMatch}
            totalMatches={state.matches.length}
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

        {activeTab === 'bidding' && (
          <BiddingToolView
            activeMatch={activeMatch}
            onUseWinningBid={(hakem, bid) => {
              if (!activeMatch) return;
              openAddRound(activeMatch.id, hakem, bid);
            }}
          />
        )}

        {activeTab === 'rules' && (
          <RulesView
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
  );
}
