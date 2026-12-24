import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DECK_CARD_POINTS,
  TRICKS_TOTAL_POINTS,
  ROUND_TOTAL_POINTS,
  MIN_BID,
  MAX_BID,
  validateBid,
  calculateCardCountPoints,
  validateRoundRawScores,
  evaluateRound,
  computeMatchSummary,
  parseIntegerInput,
  toPersianDigits,
  type MatchRecord,
} from './markRules';

test('constants strictly match Mark game rules', () => {
  assert.equal(DECK_CARD_POINTS, 100);
  assert.equal(TRICKS_TOTAL_POINTS, 65);
  assert.equal(ROUND_TOTAL_POINTS, 165);
  assert.equal(MIN_BID, 85);
  assert.equal(MAX_BID, 165);
});

test('validateBid enforces minimum 85, max 165, strictly increasing, and allows non-multiples of 5', () => {
  assert.equal(validateBid(84).valid, false);
  assert.equal(validateBid(85).valid, true);
  assert.equal(validateBid(86).valid, true);
  assert.equal(validateBid(93, 92).valid, true);
  assert.equal(validateBid(93, 93).valid, false);
  assert.equal(validateBid(90, 93).valid, false);
  assert.equal(validateBid(165, 164).valid, true);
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

test('validateRoundRawScores requires non-negative integers summing to 165', () => {
  assert.equal(validateRoundRawScores(100, 65).valid, true);
  assert.equal(validateRoundRawScores(0, 165).valid, true);
  assert.equal(validateRoundRawScores(100, 60).valid, false);
  assert.equal(validateRoundRawScores(-5, 170).valid, false);
  assert.equal(validateRoundRawScores(null, 165).valid, false);
});

test('evaluateRound awards real scores when contract is made and 0/165 when failed', () => {
  const madeExact = evaluateRound(93, 93);
  assert.equal(madeExact.status, 'made');
  assert.equal(madeExact.hakemFinal, 93);
  assert.equal(madeExact.opponentFinal, 72);
  assert.equal(madeExact.margin, 0);
  assert.equal(madeExact.isSpecialBid165, false);

  const failed = evaluateRound(93, 92);
  assert.equal(failed.status, 'failed');
  assert.equal(failed.hakemFinal, 0);
  assert.equal(failed.opponentFinal, 165);
  assert.equal(failed.margin, -1);

  const special165 = evaluateRound(165, 165);
  assert.equal(special165.status, 'made');
  assert.equal(special165.hakemFinal, 165);
  assert.equal(special165.opponentFinal, 0);
  assert.equal(special165.isSpecialBid165, true);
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
        bid: 101,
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
  assert.equal(summary.highestBid, 101);
  assert.equal(summary.targetReachedBy, null);
});

test('digit conversion parses Persian, Arabic, and Latin digits cleanly', () => {
  assert.equal(parseIntegerInput('۹۳'), 93);
  assert.equal(parseIntegerInput('١٦٥'), 165);
  assert.equal(parseIntegerInput('85'), 85);
  assert.equal(parseIntegerInput(''), null);
  assert.equal(toPersianDigits(165), '۱۶۵');
});
