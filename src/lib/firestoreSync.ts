import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  type Unsubscribe,
} from 'firebase/firestore';
import type { User } from 'firebase/auth';
import { db, handleFirestoreError, OperationType } from './firebase';
import type { MatchRecord, RoundRecord } from '../utils/markRules';

export interface UserProfileDoc {
  uid: string;
  displayName: string;
  email: string;
  photoURL: string | null;
  soundEnabled: boolean;
  activeMatchId: string | null;
  createdAtIso: string;
  updatedAtIso: string;
}

const MAX_TITLE_LEN = 100;
const MAX_TEAM_NAME_LEN = 60;
const MAX_EMOJI_LEN = 16;
const MAX_DISPLAY_NAME_LEN = 100;
const MAX_EMAIL_LEN = 200;
const MAX_PHOTO_URL_LEN = 500;
const MAX_ROUNDS = 150;

function tsToIso(value: unknown, fallback?: string): string {
  if (value instanceof Timestamp) {
    return value.toDate().toISOString();
  }
  if (typeof value === 'string' && value.length > 0) {
    return value;
  }
  return fallback ?? new Date().toISOString();
}

function sanitizeRounds(rounds: RoundRecord[]): RoundRecord[] {
  return rounds.slice(0, MAX_ROUNDS).map((r, idx) => {
    const clean: RoundRecord = {
      id: r.id,
      roundNumber: idx + 1,
      hakem: r.hakem,
      bid: Math.round(r.bid),
      trump: r.trump,
      hakemRaw: Math.round(r.hakemRaw),
      opponentRaw: Math.round(r.opponentRaw),
      hakemFinal: Math.round(r.hakemFinal),
      opponentFinal: Math.round(r.opponentFinal),
      status: r.status,
      inputMode: r.inputMode,
      createdAt: typeof r.createdAt === 'string' ? r.createdAt : new Date().toISOString(),
    };
    if (r.cardCount) {
      clean.cardCount = {
        aces: Math.round(r.cardCount.aces),
        tens: Math.round(r.cardCount.tens),
        fives: Math.round(r.cardCount.fives),
        tricks: Math.round(r.cardCount.tricks),
      };
    }
    if (r.note && r.note.trim().length > 0) {
      clean.note = r.note.trim().slice(0, 200);
    }
    return clean;
  });
}

function sanitizeTarget(target: number | null | undefined): number | null {
  if (target === null || target === undefined || !Number.isFinite(target)) {
    return null;
  }
  const rounded = Math.round(target);
  if (rounded < 165) return 165;
  if (rounded > 100000) return 100000;
  return rounded;
}

export async function ensureUserProfile(user: User): Promise<UserProfileDoc> {
  const profilePath = `users/${user.uid}`;
  const ref = doc(db, 'users', user.uid);
  const email = (user.email ?? '').slice(0, MAX_EMAIL_LEN);
  const fallbackName = (user.displayName ?? email.split('@')[0] ?? 'بازیکن مارک').slice(
    0,
    MAX_DISPLAY_NAME_LEN
  );
  const photoURL = user.photoURL ? user.photoURL.slice(0, MAX_PHOTO_URL_LEN) : null;

  try {
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      await setDoc(ref, {
        uid: user.uid,
        displayName: fallbackName,
        email,
        photoURL,
        soundEnabled: true,
        activeMatchId: null,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      const nowIso = new Date().toISOString();
      return {
        uid: user.uid,
        displayName: fallbackName,
        email,
        photoURL,
        soundEnabled: true,
        activeMatchId: null,
        createdAtIso: nowIso,
        updatedAtIso: nowIso,
      };
    }

    const data = snap.data();
    return {
      uid: user.uid,
      displayName: typeof data.displayName === 'string' ? data.displayName : fallbackName,
      email: typeof data.email === 'string' ? data.email : email,
      photoURL: typeof data.photoURL === 'string' ? data.photoURL : photoURL,
      soundEnabled: typeof data.soundEnabled === 'boolean' ? data.soundEnabled : true,
      activeMatchId: typeof data.activeMatchId === 'string' ? data.activeMatchId : null,
      createdAtIso: tsToIso(data.createdAt),
      updatedAtIso: tsToIso(data.updatedAt),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, profilePath);
  }
}

export async function updateUserProfileFields(
  uid: string,
  patch: Partial<Pick<UserProfileDoc, 'displayName' | 'soundEnabled' | 'activeMatchId'>>
): Promise<void> {
  const path = `users/${uid}`;
  const ref = doc(db, 'users', uid);
  const payload: Record<string, unknown> = {
    updatedAt: serverTimestamp(),
  };
  if (patch.displayName !== undefined) {
    payload.displayName = patch.displayName.trim().slice(0, MAX_DISPLAY_NAME_LEN) || 'بازیکن مارک';
  }
  if (patch.soundEnabled !== undefined) {
    payload.soundEnabled = Boolean(patch.soundEnabled);
  }
  if (patch.activeMatchId !== undefined) {
    payload.activeMatchId = patch.activeMatchId ? patch.activeMatchId.slice(0, 128) : null;
  }

  try {
    await updateDoc(ref, payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export function subscribeUserMatches(
  uid: string,
  onMatches: (matches: MatchRecord[]) => void,
  onError: (err: Error) => void
): Unsubscribe {
  const colPath = `users/${uid}/matches`;
  const q = query(collection(db, colPath), where('ownerId', '==', uid), limit(50));

  return onSnapshot(
    q,
    (snapshot) => {
      const list: MatchRecord[] = snapshot.docs.map((docSnap) => {
        const d = docSnap.data();
        return {
          id: typeof d.id === 'string' ? d.id : docSnap.id,
          title: typeof d.title === 'string' ? d.title : 'بازی بدون عنوان',
          teamA: {
            name: typeof d.teamAName === 'string' ? d.teamAName : 'تیم الف',
            emoji: typeof d.teamAEmoji === 'string' ? d.teamAEmoji : '♠️',
          },
          teamB: {
            name: typeof d.teamBName === 'string' ? d.teamBName : 'تیم ب',
            emoji: typeof d.teamBEmoji === 'string' ? d.teamBEmoji : '♥️',
          },
          status: d.status === 'finished' ? 'finished' : 'active',
          optionalTarget: sanitizeTarget(d.optionalTarget as number | null | undefined),
          rounds: Array.isArray(d.rounds) ? (d.rounds as RoundRecord[]) : [],
          createdAt: tsToIso(d.createdAt),
          updatedAt: tsToIso(d.updatedAt),
        };
      });
      list.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
      onMatches(list);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, colPath);
      } catch (wrapped) {
        onError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    }
  );
}

export async function createMatchDoc(uid: string, match: MatchRecord): Promise<void> {
  const docPath = `users/${uid}/matches/${match.id}`;
  const ref = doc(db, 'users', uid, 'matches', match.id);
  try {
    await setDoc(ref, {
      id: match.id,
      ownerId: uid,
      title: match.title.trim().slice(0, MAX_TITLE_LEN) || 'بازی جدید',
      teamAName: match.teamA.name.trim().slice(0, MAX_TEAM_NAME_LEN) || 'تیم شمال',
      teamAEmoji: match.teamA.emoji.slice(0, MAX_EMOJI_LEN) || '♠️',
      teamBName: match.teamB.name.trim().slice(0, MAX_TEAM_NAME_LEN) || 'تیم جنوب',
      teamBEmoji: match.teamB.emoji.slice(0, MAX_EMOJI_LEN) || '♥️',
      status: match.status,
      optionalTarget: sanitizeTarget(match.optionalTarget),
      rounds: sanitizeRounds(match.rounds),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, docPath);
  }
}

export async function updateMatchMetadataDoc(
  uid: string,
  matchId: string,
  meta: {
    title: string;
    teamAName: string;
    teamAEmoji: string;
    teamBName: string;
    teamBEmoji: string;
    optionalTarget: number | null;
  }
): Promise<void> {
  const docPath = `users/${uid}/matches/${matchId}`;
  const ref = doc(db, 'users', uid, 'matches', matchId);
  try {
    await updateDoc(ref, {
      title: meta.title.trim().slice(0, MAX_TITLE_LEN) || 'بازی مارک',
      teamAName: meta.teamAName.trim().slice(0, MAX_TEAM_NAME_LEN) || 'تیم شمال',
      teamAEmoji: meta.teamAEmoji.slice(0, MAX_EMOJI_LEN) || '♠️',
      teamBName: meta.teamBName.trim().slice(0, MAX_TEAM_NAME_LEN) || 'تیم جنوب',
      teamBEmoji: meta.teamBEmoji.slice(0, MAX_EMOJI_LEN) || '♥️',
      optionalTarget: sanitizeTarget(meta.optionalTarget),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, docPath);
  }
}

export async function updateMatchRoundsDoc(
  uid: string,
  matchId: string,
  rounds: RoundRecord[],
  status?: 'active' | 'finished'
): Promise<void> {
  const docPath = `users/${uid}/matches/${matchId}`;
  const ref = doc(db, 'users', uid, 'matches', matchId);
  const payload: Record<string, unknown> = {
    rounds: sanitizeRounds(rounds),
    updatedAt: serverTimestamp(),
  };
  if (status) {
    payload.status = status;
  }
  try {
    await updateDoc(ref, payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, docPath);
  }
}

export async function updateMatchStatusDoc(
  uid: string,
  matchId: string,
  status: 'active' | 'finished'
): Promise<void> {
  const docPath = `users/${uid}/matches/${matchId}`;
  const ref = doc(db, 'users', uid, 'matches', matchId);
  try {
    await updateDoc(ref, {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, docPath);
  }
}

export async function deleteMatchDoc(uid: string, matchId: string): Promise<void> {
  const docPath = `users/${uid}/matches/${matchId}`;
  const ref = doc(db, 'users', uid, 'matches', matchId);
  try {
    await deleteDoc(ref);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, docPath);
  }
}
