export type TeamKey = 'teamA' | 'teamB';

export type TrumpSuit = 'spades' | 'hearts' | 'diamonds' | 'clubs' | 'none';

export interface CardCountInput {
  aces: number;
  tens: number;
  fives: number;
  tricks: number;
}

export interface RoundRecord {
  id: string;
  roundNumber: number;
  hakem: TeamKey;
  bid: number;
  trump: TrumpSuit;
  hakemRaw: number;
  opponentRaw: number;
  hakemFinal: number;
  opponentFinal: number;
  status: 'made' | 'failed';
  inputMode: 'quick' | 'cards';
  cardCount?: CardCountInput;
  note?: string;
  createdAt: string;
}

export interface TeamInfo {
  name: string;
  emoji: string;
}

export interface PendingRound {
  hakem: TeamKey;
  bid: number;
  trump: Exclude<TrumpSuit, 'none'>;
  startedAt: string;
}

export interface MatchRecord {
  id: string;
  title: string;
  teamA: TeamInfo;
  teamB: TeamInfo;
  rounds: RoundRecord[];
  /** In-progress round started after bidding, awaiting final score entry. */
  pendingRound?: PendingRound | null;
  status: 'active' | 'finished';
  /** Optional agreed house limit (null = unlimited since official end rule is not finalized). */
  optionalTarget: number | null;
  createdAt: string;
  updatedAt: string;
}

export const CARD_VALUES = {
  ace: 10,
  ten: 10,
  five: 5,
  other: 0,
} as const;

export const MAX_ACES = 4;
export const MAX_TENS = 4;
export const MAX_FIVES = 4;
export const TOTAL_TRICKS = 13;
export const TRICK_VALUE = 5;

export const DECK_CARD_POINTS =
  MAX_ACES * CARD_VALUES.ace +
  MAX_TENS * CARD_VALUES.ten +
  MAX_FIVES * CARD_VALUES.five; // 100

export const TRICKS_TOTAL_POINTS = TOTAL_TRICKS * TRICK_VALUE; // 65
export const ROUND_TOTAL_POINTS = DECK_CARD_POINTS + TRICKS_TOTAL_POINTS; // 165

export const MIN_BID = 85;
export const MAX_BID = ROUND_TOTAL_POINTS; // 165
export const DOUBLE_165_REWARD = ROUND_TOTAL_POINTS * 2; // 330
export const DEFAULT_MATCH_TARGET = 1100; // 6 hands (990) + 110 remainder

export interface HandScoreBreakdown {
  hands: number;
  remainder: number;
  /** Full Persian label, e.g. "۲ دست و ۱۳۰ امتیاز" or "۶ دست" */
  label: string;
  /** Compact Persian label for tight cards, e.g. "۲ دست و ۱۳۰" */
  compact: string;
}

/**
 * Converts a raw point total into hands (165 pts each) + remainder (< 165).
 */
export function formatScoreAsHands(score: number): HandScoreBreakdown {
  const safe = Math.max(0, Math.round(score));
  const hands = Math.floor(safe / ROUND_TOTAL_POINTS);
  const remainder = safe % ROUND_TOTAL_POINTS;

  if (hands === 0 && remainder === 0) {
    return { hands: 0, remainder: 0, label: '۰ امتیاز', compact: '۰ امتیاز' };
  }
  if (hands === 0) {
    const rText = toPersianDigits(remainder);
    return { hands: 0, remainder, label: `${rText} امتیاز`, compact: `${rText} امتیاز` };
  }
  if (remainder === 0) {
    const hText = toPersianDigits(hands);
    return { hands, remainder: 0, label: `${hText} دست کامل`, compact: `${hText} دست` };
  }
  const hText = toPersianDigits(hands);
  const rText = toPersianDigits(remainder);
  return {
    hands,
    remainder,
    label: `${hText} دست و ${rText} امتیاز`,
    compact: `${hText} دست و ${rText}`,
  };
}

export const TRUMP_LABELS: Record<TrumpSuit, { label: string; symbol: string; isRed: boolean }> = {
  spades: { label: 'پیک', symbol: '♠', isRed: false },
  hearts: { label: 'دل', symbol: '♥', isRed: true },
  diamonds: { label: 'خشت', symbol: '♦', isRed: true },
  clubs: { label: 'گشنیز', symbol: '♣', isRed: false },
  none: { label: 'نامشخص', symbol: '—', isRed: false },
};

const PERSIAN_DIGITS = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];

export function toPersianDigits(value: number | string): string {
  return String(value).replace(/\d/g, (digit) => PERSIAN_DIGITS[Number(digit)] ?? digit);
}

export function normalizeDigits(input: string): string {
  return input
    .replace(/[۰-۹]/g, (ch) => String(ch.charCodeAt(0) - 0x06f0))
    .replace(/[٠-٩]/g, (ch) => String(ch.charCodeAt(0) - 0x0660))
    .replace(/[^\d-]/g, '');
}

export function parseIntegerInput(input: string): number | null {
  const normalized = normalizeDigits(input.trim());
  if (!normalized || normalized === '-') return null;
  const parsed = Number(normalized);
  if (!Number.isInteger(parsed)) return null;
  return parsed;
}

export interface ValidationResult {
  valid: boolean;
  error?: string;
}

/**
 * Validates a bid according to Mark rules:
 * - Integer between 85 and 165 inclusive
 * - Strictly a multiple of 5
 * - If previousBid exists, must be strictly greater than previousBid
 */
export function validateBid(bid: number | null, previousBid?: number | null): ValidationResult {
  if (bid === null || !Number.isInteger(bid)) {
    return { valid: false, error: 'مقدار پیشنهاد را به صورت عدد صحیح وارد کنید.' };
  }
  if (bid < MIN_BID) {
    return {
      valid: false,
      error: `حداقل پیشنهاد ${toPersianDigits(MIN_BID)} امتیاز است.`,
    };
  }
  if (bid > MAX_BID) {
    return {
      valid: false,
      error: `حداکثر پیشنهاد ${toPersianDigits(MAX_BID)} امتیاز است.`,
    };
  }
  if (bid % 5 !== 0) {
    return {
      valid: false,
      error: 'مقدار پیشنهاد باید مضرب ۵ باشد (مثلاً ۸۵، ۹۰، ۹۵).',
    };
  }
  if (previousBid !== null && previousBid !== undefined && bid <= previousBid) {
    return {
      valid: false,
      error: `پیشنهاد جدید باید از ${toPersianDigits(previousBid)} بیشتر باشد.`,
    };
  }
  return { valid: true };
}

export interface CardCountBreakdown {
  valid: boolean;
  error?: string;
  cardPoints: number;
  trickPoints: number;
  totalPoints: number;
  opponentPoints: number;
  remaining: {
    aces: number;
    tens: number;
    fives: number;
    tricks: number;
  };
}

export function calculateCardCountPoints(counts: CardCountInput): CardCountBreakdown {
  const { aces, tens, fives, tricks } = counts;

  const outOfRange =
    !Number.isInteger(aces) ||
    !Number.isInteger(tens) ||
    !Number.isInteger(fives) ||
    !Number.isInteger(tricks) ||
    aces < 0 ||
    aces > MAX_ACES ||
    tens < 0 ||
    tens > MAX_TENS ||
    fives < 0 ||
    fives > MAX_FIVES ||
    tricks < 0 ||
    tricks > TOTAL_TRICKS;

  const safeCardPoints =
    aces * CARD_VALUES.ace + tens * CARD_VALUES.ten + fives * CARD_VALUES.five;
  const safeTrickPoints = tricks * TRICK_VALUE;
  const totalPoints = safeCardPoints + safeTrickPoints;

  if (outOfRange) {
    return {
      valid: false,
      error: 'تعداد کارت‌ها یا دست‌ها خارج از بازه مجاز است (حداکثر ۴ آس، ۴ ده، ۴ پنج و ۱۳ تریک).',
      cardPoints: safeCardPoints,
      trickPoints: safeTrickPoints,
      totalPoints,
      opponentPoints: Math.max(0, ROUND_TOTAL_POINTS - totalPoints),
      remaining: {
        aces: Math.max(0, MAX_ACES - aces),
        tens: Math.max(0, MAX_TENS - tens),
        fives: Math.max(0, MAX_FIVES - fives),
        tricks: Math.max(0, TOTAL_TRICKS - tricks),
      },
    };
  }

  return {
    valid: true,
    cardPoints: safeCardPoints,
    trickPoints: safeTrickPoints,
    totalPoints,
    opponentPoints: ROUND_TOTAL_POINTS - totalPoints,
    remaining: {
      aces: MAX_ACES - aces,
      tens: MAX_TENS - tens,
      fives: MAX_FIVES - fives,
      tricks: TOTAL_TRICKS - tricks,
    },
  };
}

export function validateRoundRawScores(
  hakemRaw: number | null,
  opponentRaw: number | null
): ValidationResult {
  if (
    hakemRaw === null ||
    opponentRaw === null ||
    !Number.isInteger(hakemRaw) ||
    !Number.isInteger(opponentRaw)
  ) {
    return { valid: false, error: 'امتیاز هر دو تیم باید عدد صحیح باشد.' };
  }
  if (hakemRaw < 0 || opponentRaw < 0) {
    return { valid: false, error: 'امتیاز خام نمی‌تواند منفی باشد.' };
  }
  if (hakemRaw > ROUND_TOTAL_POINTS || opponentRaw > ROUND_TOTAL_POINTS) {
    return {
      valid: false,
      error: `امتیاز هر تیم نمی‌تواند از ${toPersianDigits(ROUND_TOTAL_POINTS)} بیشتر باشد.`,
    };
  }
  if (hakemRaw % 5 !== 0 || opponentRaw % 5 !== 0) {
    return {
      valid: false,
      error: 'امتیاز دریافت‌شده باید مضرب ۵ باشد (مثلاً ۸۵، ۹۰، ۹۵).',
    };
  }
  if (hakemRaw + opponentRaw !== ROUND_TOTAL_POINTS) {
    return {
      valid: false,
      error: `مجموع امتیاز خام دو تیم باید دقیقاً ${toPersianDigits(ROUND_TOTAL_POINTS)} باشد.`,
    };
  }
  return { valid: true };
}

export interface RoundEvaluation {
  hakemRaw: number;
  opponentRaw: number;
  hakemFinal: number;
  opponentFinal: number;
  status: 'made' | 'failed';
  margin: number;
  isSpecialBid165: boolean;
  isDouble165: boolean;
}

/**
 * Evaluates a round of Mark:
 * - If bid === 165 and hakemRaw === 165: double reward -> 330 for hakem, 0 for opponent.
 * - If hakemRaw >= bid: contract made, actual scores are awarded.
 * - If hakemRaw < bid: contract failed, all 165 points go to the opponent (0 / 165).
 */
export function evaluateRound(bid: number, hakemRaw: number): RoundEvaluation {
  const bidCheck = validateBid(bid);
  if (!bidCheck.valid) {
    throw new Error(bidCheck.error ?? 'پیشنهاد نامعتبر است.');
  }
  const opponentRaw = ROUND_TOTAL_POINTS - hakemRaw;
  const rawCheck = validateRoundRawScores(hakemRaw, opponentRaw);
  if (!rawCheck.valid) {
    throw new Error(rawCheck.error ?? 'امتیاز خام نامعتبر است.');
  }

  const made = hakemRaw >= bid;
  const isDouble165 = bid === ROUND_TOTAL_POINTS && hakemRaw === ROUND_TOTAL_POINTS;

  return {
    hakemRaw,
    opponentRaw,
    hakemFinal: isDouble165 ? DOUBLE_165_REWARD : made ? hakemRaw : 0,
    opponentFinal: made ? opponentRaw : ROUND_TOTAL_POINTS,
    status: made ? 'made' : 'failed',
    margin: hakemRaw - bid,
    isSpecialBid165: bid === ROUND_TOTAL_POINTS,
    isDouble165,
  };
}

export interface TeamMatchStats {
  totalScore: number;
  bidsWon: number;
  contractsMade: number;
  contractsFailed: number;
  highestBid: number;
  successRate: number;
}

export interface MatchSummary {
  teamA: TeamMatchStats;
  teamB: TeamMatchStats;
  totalRounds: number;
  leader: TeamKey | 'tie';
  leadDiff: number;
  averageBid: number;
  highestBid: number;
  totalMade: number;
  totalFailed: number;
  overallSuccessRate: number;
  targetReachedBy: TeamKey | 'both' | null;
}

export function getRoundScoresByTeam(round: RoundRecord): { teamA: number; teamB: number } {
  if (round.hakem === 'teamA') {
    return { teamA: round.hakemFinal, teamB: round.opponentFinal };
  }
  return { teamA: round.opponentFinal, teamB: round.hakemFinal };
}

export function getRoundRawScoresByTeam(round: RoundRecord): { teamA: number; teamB: number } {
  if (round.hakem === 'teamA') {
    return { teamA: round.hakemRaw, teamB: round.opponentRaw };
  }
  return { teamA: round.opponentRaw, teamB: round.hakemRaw };
}

export function computeMatchSummary(match: MatchRecord): MatchSummary {
  const teamA: TeamMatchStats = {
    totalScore: 0,
    bidsWon: 0,
    contractsMade: 0,
    contractsFailed: 0,
    highestBid: 0,
    successRate: 0,
  };
  const teamB: TeamMatchStats = {
    totalScore: 0,
    bidsWon: 0,
    contractsMade: 0,
    contractsFailed: 0,
    highestBid: 0,
    successRate: 0,
  };

  let sumBids = 0;
  let highestBid = 0;

  for (const round of match.rounds) {
    const scores = getRoundScoresByTeam(round);
    teamA.totalScore += scores.teamA;
    teamB.totalScore += scores.teamB;
    sumBids += round.bid;
    if (round.bid > highestBid) highestBid = round.bid;

    const hakemStats = round.hakem === 'teamA' ? teamA : teamB;
    hakemStats.bidsWon += 1;
    if (round.bid > hakemStats.highestBid) hakemStats.highestBid = round.bid;
    if (round.status === 'made') {
      hakemStats.contractsMade += 1;
    } else {
      hakemStats.contractsFailed += 1;
    }
  }

  teamA.successRate = teamA.bidsWon > 0 ? Math.round((teamA.contractsMade / teamA.bidsWon) * 100) : 0;
  teamB.successRate = teamB.bidsWon > 0 ? Math.round((teamB.contractsMade / teamB.bidsWon) * 100) : 0;

  const totalRounds = match.rounds.length;
  const totalMade = teamA.contractsMade + teamB.contractsMade;
  const totalFailed = teamA.contractsFailed + teamB.contractsFailed;

  let leader: TeamKey | 'tie' = 'tie';
  if (teamA.totalScore > teamB.totalScore) leader = 'teamA';
  else if (teamB.totalScore > teamA.totalScore) leader = 'teamB';

  let targetReachedBy: TeamKey | 'both' | null = null;
  if (match.optionalTarget !== null && match.optionalTarget > 0) {
    const aReached = teamA.totalScore >= match.optionalTarget;
    const bReached = teamB.totalScore >= match.optionalTarget;
    if (aReached && bReached) targetReachedBy = 'both';
    else if (aReached) targetReachedBy = 'teamA';
    else if (bReached) targetReachedBy = 'teamB';
  }

  return {
    teamA,
    teamB,
    totalRounds,
    leader,
    leadDiff: Math.abs(teamA.totalScore - teamB.totalScore),
    averageBid: totalRounds > 0 ? Math.round(sumBids / totalRounds) : 0,
    highestBid,
    totalMade,
    totalFailed,
    overallSuccessRate: totalRounds > 0 ? Math.round((totalMade / totalRounds) * 100) : 0,
    targetReachedBy,
  };
}

export function getMatchWinner(summary: MatchSummary): TeamKey | 'tie' | null {
  if (summary.targetReachedBy === null) return null;
  if (summary.targetReachedBy === 'teamA' || summary.targetReachedBy === 'teamB') {
    return summary.targetReachedBy;
  }
  // Both crossed target -> higher total score wins; exact tie returns 'tie'
  if (summary.teamA.totalScore > summary.teamB.totalScore) return 'teamA';
  if (summary.teamB.totalScore > summary.teamA.totalScore) return 'teamB';
  return 'tie';
}

export function formatPersianDate(isoString: string): string {
  try {
    return new Intl.DateTimeFormat('fa-IR', {
      month: 'short',
      day: 'numeric',
    }).format(new Date(isoString));
  } catch {
    return '';
  }
}

export function formatPersianTime(isoString: string): string {
  try {
    return new Intl.DateTimeFormat('fa-IR', {
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(isoString));
  } catch {
    return '';
  }
}
