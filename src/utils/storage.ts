import type { MatchRecord } from './markRules';

const STORAGE_KEY = 'mark_scorekeeper_state_v1';
const LOCAL_PROFILE_KEY = 'mark_local_profile_v1';
const ONBOARDING_KEY = 'mark_onboarding_done_v1';
const GUIDE_DISMISSED_KEY = 'mark_guide_dismissed_v1';

export interface AppState {
  matches: MatchRecord[];
  activeMatchId: string | null;
}

export interface LocalProfile {
  displayName: string;
  avatarEmoji: string;
  createdAtIso: string;
}

export function createEmptyState(): AppState {
  return {
    matches: [],
    activeMatchId: null,
  };
}

export function loadOnboardingDone(): boolean {
  try {
    return window.localStorage.getItem(ONBOARDING_KEY) === 'true';
  } catch {
    return false;
  }
}

export function saveOnboardingDone(done: boolean): void {
  try {
    window.localStorage.setItem(ONBOARDING_KEY, done ? 'true' : 'false');
  } catch {
    // Ignore storage errors.
  }
}

export function loadGuideDismissed(): boolean {
  try {
    return window.localStorage.getItem(GUIDE_DISMISSED_KEY) === 'true';
  } catch {
    return false;
  }
}

export function saveGuideDismissed(dismissed: boolean): void {
  try {
    window.localStorage.setItem(GUIDE_DISMISSED_KEY, dismissed ? 'true' : 'false');
  } catch {
    // Ignore storage errors.
  }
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

export function loadAppState(): AppState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createEmptyState();
    const parsed = JSON.parse(raw) as Partial<AppState>;
    if (!Array.isArray(parsed.matches)) return createEmptyState();
    return {
      matches: parsed.matches,
      activeMatchId:
        typeof parsed.activeMatchId === 'string' &&
        parsed.matches.some((m) => m.id === parsed.activeMatchId)
          ? parsed.activeMatchId
          : parsed.matches[0]?.id ?? null,
    };
  } catch {
    return createEmptyState();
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
