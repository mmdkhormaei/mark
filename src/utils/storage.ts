import type { MatchRecord, RoundRecord, TeamKey, TrumpSuit, CardCountInput } from './markRules';
import { DEFAULT_MATCH_TARGET, evaluateRound } from './markRules';

const STORAGE_KEY = 'mark_scorekeeper_state_v1';
const LOCAL_PROFILE_KEY = 'mark_local_profile_v1';

export interface AppState {
  matches: MatchRecord[];
  activeMatchId: string | null;
}

export interface LocalProfile {
  displayName: string;
  avatarEmoji: string;
  createdAtIso: string;
}

export function loadLocalProfile(): LocalProfile {
  const fallback: LocalProfile = {
    displayName: 'بازیکن مارک',
    avatarEmoji: '♠️',
    createdAtIso: new Date().toISOString(),
  };
  try {
    const raw = window.localStorage.getItem(LOCAL_PROFILE_KEY);
    if (!raw) {
      saveLocalProfile(fallback);
      return fallback;
    }
    const parsed = JSON.parse(raw) as Partial<LocalProfile>;
    return {
      displayName:
        typeof parsed.displayName === 'string' && parsed.displayName.trim().length > 0
          ? parsed.displayName.trim().slice(0, 60)
          : fallback.displayName,
      avatarEmoji:
        typeof parsed.avatarEmoji === 'string' && parsed.avatarEmoji.length > 0
          ? parsed.avatarEmoji
          : fallback.avatarEmoji,
      createdAtIso:
        typeof parsed.createdAtIso === 'string' && parsed.createdAtIso.length > 0
          ? parsed.createdAtIso
          : fallback.createdAtIso,
    };
  } catch {
    return fallback;
  }
}

export function saveLocalProfile(profile: LocalProfile): void {
  try {
    window.localStorage.setItem(LOCAL_PROFILE_KEY, JSON.stringify(profile));
  } catch {
    // Ignore storage quota errors.
  }
}

function buildDemoRound(
  id: string,
  roundNumber: number,
  hakem: TeamKey,
  bid: number,
  trump: TrumpSuit,
  hakemRaw: number,
  inputMode: 'quick' | 'cards',
  createdAt: string,
  cardCount?: CardCountInput,
  note?: string
): RoundRecord {
  const evaluated = evaluateRound(bid, hakemRaw);
  return {
    id,
    roundNumber,
    hakem,
    bid,
    trump,
    hakemRaw: evaluated.hakemRaw,
    opponentRaw: evaluated.opponentRaw,
    hakemFinal: evaluated.hakemFinal,
    opponentFinal: evaluated.opponentFinal,
    status: evaluated.status,
    inputMode,
    cardCount,
    note,
    createdAt,
  };
}

export function createSeedState(): AppState {
  const now = Date.now();
  const min = 60 * 1000;
  const hour = 60 * min;

  const match1: MatchRecord = {
    id: 'match-demo-1',
    title: 'دورهمی پنج‌شنبه شب',
    teamA: { name: 'تیم شمال', emoji: '♠️' },
    teamB: { name: 'تیم جنوب', emoji: '♥️' },
    status: 'active',
    optionalTarget: DEFAULT_MATCH_TARGET,
    createdAt: new Date(now - 2 * hour).toISOString(),
    updatedAt: new Date(now - 10 * min).toISOString(),
    rounds: [
      buildDemoRound(
        'r-demo-1',
        1,
        'teamA',
        95,
        'spades',
        105,
        'cards',
        new Date(now - 110 * min).toISOString(),
        { aces: 3, tens: 2, fives: 3, tricks: 8 },
        'شروع خوب با حکم پیک'
      ),
      buildDemoRound(
        'r-demo-2',
        2,
        'teamB',
        102,
        'hearts',
        95,
        'quick',
        new Date(now - 80 * min).toISOString(),
        undefined,
        'تیم حاکم ۷ امتیاز کم آورد'
      ),
      buildDemoRound(
        'r-demo-3',
        3,
        'teamA',
        118,
        'diamonds',
        125,
        'cards',
        new Date(now - 45 * min).toISOString(),
        { aces: 3, tens: 3, fives: 3, tricks: 10 },
        'دور سرنوشت‌ساز با خشت'
      ),
      buildDemoRound(
        'r-demo-4',
        4,
        'teamB',
        93,
        'clubs',
        100,
        'quick',
        new Date(now - 10 * min).toISOString(),
        undefined,
        'پیشنهاد غیراضرب ۵ و انجام موفق'
      ),
    ],
  };

  const match2: MatchRecord = {
    id: 'match-demo-2',
    title: 'مسابقه آخر هفته',
    teamA: { name: 'آریا و سینا', emoji: '🃏' },
    teamB: { name: 'رضا و امیر', emoji: '👑' },
    status: 'finished',
    optionalTarget: DEFAULT_MATCH_TARGET,
    createdAt: new Date(now - 36 * hour).toISOString(),
    updatedAt: new Date(now - 34 * hour).toISOString(),
    rounds: [
      buildDemoRound(
        'r-old-1',
        1,
        'teamA',
        88,
        'hearts',
        95,
        'quick',
        new Date(now - 35 * hour).toISOString()
      ),
      buildDemoRound(
        'r-old-2',
        2,
        'teamB',
        105,
        'spades',
        115,
        'quick',
        new Date(now - 34.5 * hour).toISOString()
      ),
    ],
  };

  return {
    matches: [match1, match2],
    activeMatchId: match1.id,
  };
}

export function loadAppState(): AppState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createSeedState();
    const parsed = JSON.parse(raw) as Partial<AppState>;
    if (!Array.isArray(parsed.matches)) return createSeedState();
    return {
      matches: parsed.matches,
      activeMatchId:
        typeof parsed.activeMatchId === 'string' &&
        parsed.matches.some((m) => m.id === parsed.activeMatchId)
          ? parsed.activeMatchId
          : parsed.matches[0]?.id ?? null,
    };
  } catch {
    return createSeedState();
  }
}

export function saveAppState(state: AppState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors in restricted browsing modes.
  }
}

export function generateId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}
