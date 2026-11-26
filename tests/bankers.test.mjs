import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeNeed,
  computeAvailable,
  safetyAlgorithm,
  resourceRequest,
  LECTURE_EXAMPLE,
} from '../assets/js/bankers.js';

test('Lecture 8 Slide 29-30: computes Need = Max - Allocation accurately', () => {
  const need = computeNeed(LECTURE_EXAMPLE.max, LECTURE_EXAMPLE.allocation);
  assert.deepEqual(need, [
    [7, 4, 3], // P0: [7,5,3] - [0,1,0]
    [1, 2, 2], // P1: [3,2,2] - [2,0,0]
    [6, 0, 0], // P2: [9,0,2] - [3,0,2]
    [0, 1, 1], // P3: [2,2,2] - [2,1,1]
    [4, 3, 1], // P4: [4,3,3] - [0,0,2]
  ]);
});

test('Lecture 8 Slide 29: computes Available from Total (10,5,7) minus sum(Allocation)', () => {
  const avail = computeAvailable(LECTURE_EXAMPLE.total, LECTURE_EXAMPLE.allocation);
  assert.deepEqual(avail, [3, 3, 2]);
});

test('Lecture 8 Slide 30: safetyAlgorithm returns exact safe sequence <P1, P3, P4, P0, P2> and Work trace', () => {
  const result = safetyAlgorithm({
    available: [3, 3, 2],
    max: LECTURE_EXAMPLE.max,
    allocation: LECTURE_EXAMPLE.allocation,
  });

  assert.equal(result.safe, true);
  assert.deepEqual(result.sequence, [1, 3, 4, 0, 2]);
  assert.deepEqual(
    result.trace.filter((s) => s.granted).map((s) => s.workAfter),
    [
      [5, 3, 2],
      [7, 4, 3],
      [7, 4, 5],
      [7, 5, 5],
      [10, 5, 7],
    ]
  );
});

test('safetyAlgorithm detects an unsafe state when remaining Need exceeds Work for all unfinished processes', () => {
  const unsafeResult = safetyAlgorithm({
    available: [0, 2, 0],
    max: LECTURE_EXAMPLE.max,
    allocation: [
      [3, 2, 2], // P0 took [3,1,2] extra -> remaining avail [0,2,0]
      [2, 0, 0],
      [3, 0, 2],
      [2, 1, 1],
      [0, 0, 2],
    ],
  });
  assert.equal(unsafeResult.safe, false);
  assert.ok(unsafeResult.sequence.length < 5);
});

test('resourceRequest grants safe request (P1 requests 1,0,2) and rejects unsafe or invalid requests', () => {
  const safeReq = resourceRequest({
    available: [3, 3, 2],
    max: LECTURE_EXAMPLE.max,
    allocation: LECTURE_EXAMPLE.allocation,
    processIndex: 1,
    request: [1, 0, 2],
  });
  assert.equal(safeReq.granted, true);
  assert.equal(safeReq.reason, 'safe');
  assert.deepEqual(safeReq.safety.sequence, [1, 3, 4, 0, 2]);

  const overNeed = resourceRequest({
    available: [3, 3, 2],
    max: LECTURE_EXAMPLE.max,
    allocation: LECTURE_EXAMPLE.allocation,
    processIndex: 1,
    request: [2, 0, 0], // P1 Need is [1,2,2]
  });
  assert.equal(overNeed.granted, false);
  assert.equal(overNeed.reason, 'exceeds_need');

  const overAvail = resourceRequest({
    available: [3, 3, 2],
    max: LECTURE_EXAMPLE.max,
    allocation: LECTURE_EXAMPLE.allocation,
    processIndex: 0,
    request: [4, 0, 0], // Available A is 3
  });
  assert.equal(overAvail.granted, false);
  assert.equal(overAvail.reason, 'exceeds_available');

  const unsafeReq = resourceRequest({
    available: [3, 3, 2],
    max: LECTURE_EXAMPLE.max,
    allocation: LECTURE_EXAMPLE.allocation,
    processIndex: 0,
    request: [3, 3, 2], // Leaves [0,0,0]; P3 needs [0,1,1] so nobody can proceed!
  });
  assert.equal(unsafeReq.granted, false);
  assert.equal(unsafeReq.reason, 'unsafe_state');
});
