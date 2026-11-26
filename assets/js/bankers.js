/**
 * Banker's Algorithm & Safety Algorithm Engine (Operating Systems - Chapter 7: Deadlocks)
 * Covers Lecture 8 Slides 26-30:
 *   - Need[i][j] = Max[i][j] - Allocation[i][j]
 *   - Safety Algorithm (Work, Finish vectors, step-by-step trace)
 *   - Resource-Request Algorithm (pretend allocation + safety verification)
 */

export const LECTURE_EXAMPLE = {
  processes: ['P0', 'P1', 'P2', 'P3', 'P4'],
  resources: ['A', 'B', 'C'],
  total: [10, 5, 7],
  available: [3, 3, 2],
  allocation: [
    [0, 1, 0], // P0
    [2, 0, 0], // P1
    [3, 0, 2], // P2
    [2, 1, 1], // P3
    [0, 0, 2], // P4
  ],
  max: [
    [7, 5, 3], // P0
    [3, 2, 2], // P1
    [9, 0, 2], // P2
    [2, 2, 2], // P3
    [4, 3, 3], // P4
  ],
};

export function vecLeq(a, b) {
  return a.every((val, idx) => val <= b[idx]);
}

export function vecAdd(a, b) {
  return a.map((val, idx) => val + b[idx]);
}

export function vecSub(a, b) {
  return a.map((val, idx) => val - b[idx]);
}

export function computeNeed(max, allocation) {
  return max.map((maxRow, i) =>
    maxRow.map((mVal, j) => mVal - allocation[i][j])
  );
}

export function computeAvailable(total, allocation) {
  const allocatedSums = total.map((_, j) =>
    allocation.reduce((acc, row) => acc + row[j], 0)
  );
  return vecSub(total, allocatedSums);
}

/**
 * Runs the textbook Safety Algorithm (Slide 28) scanning processes in pass order 0..n-1
 * so that the Lecture 8 Slide 30 snapshot produces the exact sequence <P1, P3, P4, P0, P2>
 * and Work progression: [3,3,2] -> [5,3,2] -> [7,4,3] -> [7,4,5] -> [7,5,5] -> [10,5,7].
 */
export function safetyAlgorithm({ available, max, allocation }) {
  const n = allocation.length;
  const need = computeNeed(max, allocation);
  let work = [...available];
  const finish = new Array(n).fill(false);
  const sequence = [];
  const trace = [];

  let progress = true;
  let pass = 1;
  while (progress && sequence.length < n) {
    progress = false;
    for (let i = 0; i < n; i++) {
      if (finish[i]) continue;
      const canRun = vecLeq(need[i], work);
      if (canRun) {
        const workBefore = [...work];
        work = vecAdd(work, allocation[i]);
        finish[i] = true;
        sequence.push(i);
        progress = true;
        trace.push({
          pass,
          processIndex: i,
          processName: `P${i}`,
          need: [...need[i]],
          allocation: [...allocation[i]],
          workBefore,
          workAfter: [...work],
          finishSnapshot: [...finish],
          granted: true,
        });
      } else {
        trace.push({
          pass,
          processIndex: i,
          processName: `P${i}`,
          need: [...need[i]],
          allocation: [...allocation[i]],
          workBefore: [...work],
          workAfter: [...work],
          finishSnapshot: [...finish],
          granted: false,
        });
      }
    }
    pass += 1;
  }

  const safe = finish.every(Boolean);
  return {
    safe,
    sequence,
    need,
    initialWork: [...available],
    finalWork: work,
    finish,
    trace,
  };
}

/**
 * Banker's Resource-Request Algorithm (Slide 26):
 * 1. Check Request_i <= Need_i
 * 2. Check Request_i <= Available
 * 3. Pretend to allocate & run safetyAlgorithm
 */
export function resourceRequest({
  available,
  max,
  allocation,
  processIndex,
  request,
}) {
  const need = computeNeed(max, allocation);

  if (request.some((v) => v < 0 || Number.isNaN(v))) {
    return {
      granted: false,
      reason: 'invalid_request',
      message: 'Request values must be non-negative integers.',
    };
  }

  if (!vecLeq(request, need[processIndex])) {
    return {
      granted: false,
      reason: 'exceeds_need',
      message: `Error: P${processIndex} requested [${request.join(', ')}], exceeding its declared remaining Need [${need[processIndex].join(', ')}].`,
    };
  }

  if (!vecLeq(request, available)) {
    return {
      granted: false,
      reason: 'exceeds_available',
      message: `P${processIndex} must wait: Request [${request.join(', ')}] exceeds currently Available [${available.join(', ')}].`,
    };
  }

  // Pretend to allocate
  const nextAvailable = vecSub(available, request);
  const nextAllocation = allocation.map((row, idx) =>
    idx === processIndex ? vecAdd(row, request) : [...row]
  );

  const safety = safetyAlgorithm({
    available: nextAvailable,
    max,
    allocation: nextAllocation,
  });

  if (safety.safe) {
    return {
      granted: true,
      reason: 'safe',
      message: `Granted! Pretend state is SAFE with sequence <${safety.sequence.map((i) => `P${i}`).join(', ')}>.`,
      nextAvailable,
      nextAllocation,
      safety,
    };
  }

  return {
    granted: false,
    reason: 'unsafe_state',
    message: `Denied (Must Wait): Granting [${request.join(', ')}] to P${processIndex} leaves Available = [${nextAvailable.join(', ')}], which is UNSAFE (risk of deadlock). State rolled back.`,
    nextAvailable,
    nextAllocation,
    safety,
  };
}

if (typeof window !== 'undefined') {
  window.BankersEngine = {
    LECTURE_EXAMPLE,
    vecLeq,
    vecAdd,
    vecSub,
    computeNeed,
    computeAvailable,
    safetyAlgorithm,
    resourceRequest,
  };
}
