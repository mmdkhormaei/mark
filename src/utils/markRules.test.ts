import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DECK_CARD_POINTS,
  TRICKS_TOTAL_POINTS,
  ROUND_TOTAL_POINTS,
  MIN_BID,
  MAX_BID,
  DOUBLE_165_REWARD,
  DEFAULT_MATCH_TARGET,
  formatScoreAsHands,
  validateBid,
  calculateCardCountPoints,
  validateRoundRawScores,
  evaluateRound,
  computeMatchSummary,
  getMatchWinner,
  parseIntegerInput,
  toPersianDigits,
  type MatchRecord,
} from './markRules';

test('constants strictly match Mark game rules', () => {
  assert.equal(DECK_CARD_POINTS, 100);
  assert.equal(TRICKS_TOTAL_POINTS, 65);
  assert.equal(ROUND_TOTAL_POINTS, 165);
  assert.equal(DOUBLE_165_REWARD, 330);
  assert.equal(DEFAULT_MATCH_TARGET, 1100);
  assert.equal(MIN_BID, 85);
  assert.equal(MAX_BID, 165);
});

test('formatScoreAsHands converts points into 165-point hands and remainder', () => {
  assert.deepEqual(formatScoreAsHands(0), {
    hands: 0,
    remainder: 0,
    label: '۰ امتیاز',
    compact: '۰ امتیاز',
  });
  assert.deepEqual(formatScoreAsHands(110), {
    hands: 0,
    remainder: 110,
    label: '۱۱۰ امتیاز',
    compact: '۱۱۰ امتیاز',
  });
  assert.deepEqual(formatScoreAsHands(330), {
    hands: 2,
    remainder: 0,
    label: '۲ دست کامل',
    compact: '۲ دست',
  });
  assert.deepEqual(formatScoreAsHands(460), {
    hands: 2,
    remainder: 130,
    label: '۲ دست و ۱۳۰ امتیاز',
    compact: '۲ دست و ۱۳۰',
  });
  assert.deepEqual(formatScoreAsHands(1100), {
    hands: 6,
    remainder: 110,
    label: '۶ دست و ۱۱۰ امتیاز',
    compact: '۶ دست و ۱۱۰',
  });
});

test('validateBid enforces minimum 85, max 165, strictly increasing, and multiples of 5', () => {
  assert.equal(validateBid(84).valid, false);
  assert.equal(validateBid(85).valid, true);
  assert.equal(validateBid(86).valid, false);
  assert.equal(validateBid(93).valid, false);
  assert.equal(validateBid(95, 90).valid, true);
  assert.equal(validateBid(95, 95).valid, false);
  assert.equal(validateBid(90, 95).valid, false);
  assert.equal(validateBid(165, 160).valid, true);
  assert.equal(validateBid(166).valid, false);
  assert.equal(validateBid(null).valid, false);
  assert.equal(validateBid(95.5).valid, false);
});

test('calculateCardCountPoints computes exact card and trick points and enforces deck limits', () => {
  const fullDeck = calculateCardCountPoints({ aces: 4, tens: 4, fives: 4, tricks: 13 });
  assert.equal(fullDeck.valid, true);
  assert.equal(fullDeck.cardPoints, 100);
  assert.equal(fullDeck.trickPoints, 65);
  assert.equal(fullDeck.totalPoints, 165);
  assert.equal(fullDeck.opponentPoints, 0);

  const partial = calculateCardCountPoints({ aces: 2, tens: 3, fives: 2, tricks: 8 });
  assert.equal(partial.valid, true);
  assert.equal(partial.cardPoints, 60);
  assert.equal(partial.trickPoints, 40);
  assert.equal(partial.totalPoints, 100);
  assert.equal(partial.opponentPoints, 65);
  assert.deepEqual(partial.remaining, { aces: 2, tens: 1, fives: 2, tricks: 5 });

  const invalid = calculateCardCountPoints({ aces: 5, tens: 0, fives: 0, tricks: 0 });
  assert.equal(invalid.valid, false);
});

test('validateRoundRawScores requires non-negative multiples of 5 summing to 165', () => {
  assert.equal(validateRoundRawScores(100, 65).valid, true);
  assert.equal(validateRoundRawScores(0, 165).valid, true);
  assert.equal(validateRoundRawScores(93, 72).valid, false);
  assert.equal(validateRoundRawScores(100, 60).valid, false);
  assert.equal(validateRoundRawScores(-5, 170).valid, false);
  assert.equal(validateRoundRawScores(null, 165).valid, false);
});

test('evaluateRound awards real scores when contract is made and 0/165 when failed', () => {
  const madeExact = evaluateRound(95, 95);
  assert.equal(madeExact.status, 'made');
  assert.equal(madeExact.hakemFinal, 95);
  assert.equal(madeExact.opponentFinal, 70);
  assert.equal(madeExact.margin, 0);
  assert.equal(madeExact.isSpecialBid165, false);

  const failed = evaluateRound(95, 90);
  assert.equal(failed.status, 'failed');
  assert.equal(failed.hakemFinal, 0);
  assert.equal(failed.opponentFinal, 165);
  assert.equal(failed.margin, -5);

  const special165 = evaluateRound(165, 165);
  assert.equal(special165.status, 'made');
  assert.equal(special165.hakemFinal, 330);
  assert.equal(special165.opponentFinal, 0);
  assert.equal(special165.isSpecialBid165, true);
  assert.equal(special165.isDouble165, true);

  const failed165 = evaluateRound(165, 160);
  assert.equal(failed165.status, 'failed');
  assert.equal(failed165.hakemFinal, 0);
  assert.equal(failed165.opponentFinal, 165);
  assert.equal(failed165.isSpecialBid165, true);
  assert.equal(failed165.isDouble165, false);
});

test('computeMatchSummary aggregates scores, win rates, and leader correctly', () => {
  const match: MatchRecord = {
    id: 'm1',
    title: 'تست',
    teamA: { name: 'الف', emoji: 'A' },
    teamB: { name: 'ب', emoji: 'B' },
    status: 'active',
    optionalTarget: null,
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
    rounds: [
      {
        id: 'r1',
        roundNumber: 1,
        hakem: 'teamA',
        bid: 95,
        trump: 'spades',
        hakemRaw: 100,
        opponentRaw: 65,
        hakemFinal: 100,
        opponentFinal: 65,
        status: 'made',
        inputMode: 'quick',
        createdAt: '2026-01-01T00:00:00.000Z',
      },
      {
        id: 'r2',
        roundNumber: 2,
        hakem: 'teamB',
        bid: 105,
        trump: 'hearts',
        hakemRaw: 90,
        opponentRaw: 75,
        hakemFinal: 0,
        opponentFinal: 165,
        status: 'failed',
        inputMode: 'quick',
        createdAt: '2026-01-01T00:10:00.000Z',
      },
    ],
  };

  const summary = computeMatchSummary(match);
  assert.equal(summary.teamA.totalScore, 265);
  assert.equal(summary.teamB.totalScore, 65);
  assert.equal(summary.leader, 'teamA');
  assert.equal(summary.leadDiff, 200);
  assert.equal(summary.totalMade, 1);
  assert.equal(summary.totalFailed, 1);
  assert.equal(summary.overallSuccessRate, 50);
  assert.equal(summary.highestBid, 105);
  assert.equal(summary.targetReachedBy, null);
});

test('getMatchWinner resolves single winner, both-reached higher score, and exact tie', () => {
  const baseMatch: MatchRecord = {
    id: 'mw',
    title: 'مسابقه فینال',
    teamA: { name: 'الف', emoji: '♠️' },
    teamB: { name: 'ب', emoji: '♥️' },
    status: 'active',
    optionalTarget: 1100,
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
    rounds: [],
  };

  assert.equal(getMatchWinner(computeMatchSummary(baseMatch)), null);

  const aWins: MatchRecord = {
    ...baseMatch,
    optionalTarget: 165,
    rounds: [
      {
        id: 'rw1',
        roundNumber: 1,
        hakem: 'teamA',
        bid: 165,
        trump: 'spades',
        hakemRaw: 165,
        opponentRaw: 0,
        hakemFinal: 330,
        opponentFinal: 0,
        status: 'made',
        inputMode: 'quick',
        createdAt: '2026-01-01T00:00:00.000Z',
      },
    ],
  };
  assert.equal(getMatchWinner(computeMatchSummary(aWins)), 'teamA');

  const bothReachedTie: MatchRecord = {
    ...baseMatch,
    optionalTarget: 165,
    rounds: [
      {
        id: 'rw2',
        roundNumber: 1,
        hakem: 'teamA',
        bid: 165,
        trump: 'spades',
        hakemRaw: 165,
        opponentRaw: 0,
        hakemFinal: 165,
        opponentFinal: 0,
        status: 'made',
        inputMode: 'quick',
        createdAt: '2026-01-01T00:00:00.000Z',
      },
      {
        id: 'rw3',
        roundNumber: 2,
        hakem: 'teamB',
        bid: 165,
        trump: 'hearts',
        hakemRaw: 165,
        opponentRaw: 0,
        hakemFinal: 165,
        opponentFinal: 0,
        status: 'made',
        inputMode: 'quick',
        createdAt: '2026-01-01T00:05:00.000Z',
      },
    ],
  };
  assert.equal(getMatchWinner(computeMatchSummary(bothReachedTie)), 'tie');
});

test('digit conversion parses Persian, Arabic, and Latin digits cleanly', () => {
  assert.equal(parseIntegerInput('۹۳'), 93);
  assert.equal(parseIntegerInput('١٦٥'), 165);
  assert.equal(parseIntegerInput('85'), 85);
  assert.equal(parseIntegerInput(''), null);
  assert.equal(toPersianDigits(165), '۱۶۵');
});
