/**
 * Lecture 8 Deadlocks — 10-Question Exam Self-Check Quiz
 * Covers Definitions, 4 Conditions, RAG Cycles, Prevention, Safe State, Claim Edges & Banker's
 */
(function () {
  'use strict';

  const QUESTIONS = [
    {
      q: '1. In the Bridge Crossing example (Slide 4), backing up one car to resolve a head-on deadlock corresponds to which OS mechanism?',
      opts: [
        'Mutual exclusion enforcement',
        'Resource preemption and process rollback',
        'Total ordering of bridge sections',
        'Claim edge conversion',
      ],
      ans: 1,
      exp: 'Slide 4 states directly: "If deadlock occurs, it can be resolved if one car backs up (preempt resources and rollback)."',
    },
    {
      q: '2. Which statement accurately describes the four conditions for deadlock (Slide 8)?',
      opts: [
        'Deadlock arises as soon as any ONE of the four conditions holds.',
        'Deadlock may arise only if ALL FOUR conditions hold simultaneously.',
        'Circular wait can exist without hold-and-wait.',
        'Preemption is one of the four necessary conditions for deadlock.',
      ],
      ans: 1,
      exp: 'Mutual exclusion, Hold and wait, No preemption, and Circular wait must ALL hold simultaneously for a deadlock to occur.',
    },
    {
      q: '3. In a Resource-Allocation Graph (Slides 10–11), what does a directed edge Rj → Pi represent?',
      opts: [
        'Process Pi is requesting an instance of Rj and waiting.',
        'Process Pi may request Rj in the future (claim edge).',
        'An instance of resource type Rj is currently allocated (assigned) to process Pi.',
        'Process Pi has just released resource Rj.',
      ],
      ans: 2,
      exp: 'Pi → Rj is a request edge; Rj → Pi is an assignment edge showing Pi holds an instance of Rj.',
    },
    {
      q: '4. Suppose a Resource-Allocation Graph contains a directed cycle, and several resource types in the cycle have 2 instances each (Slides 14–15). What can we conclude?',
      opts: [
        'The system is guaranteed to be deadlocked.',
        'The system is guaranteed to be free of deadlock.',
        'There is a possibility of deadlock, but a non-waiting process may release an instance and break the cycle.',
        'The graph is invalid because cycles only exist with single instances.',
      ],
      ans: 2,
      exp: 'Slide 15 Basic Facts: With single instances per resource type, cycle ⇒ deadlock. With several instances per resource type, cycle ⇒ possibility of deadlock.',
    },
    {
      q: '5. Which Deadlock Prevention rule breaks the Circular Wait condition (Slide 17)?',
      opts: [
        'Making printers sharable among simultaneous processes.',
        'Imposing a strict total ordering on resource types and requiring processes to request resources in increasing order.',
        'Forcing processes to release all resources before requesting any new one.',
        'Running the Safety Algorithm periodically.',
      ],
      ans: 1,
      exp: 'Slide 17: Circular wait is broken by imposing a total ordering (Resource A before B, etc.) and forcing requests in that order.',
    },
    {
      q: '6. What is the exact relationship between Safe states, Unsafe states, and Deadlock (Slide 20)?',
      opts: [
        'Every unsafe state is immediately a deadlocked state.',
        'Safe state ⇒ no deadlocks; Unsafe state ⇒ possibility of deadlock (Deadlock is a subset of Unsafe).',
        'A deadlocked system can still have a safe sequence.',
        'Avoidance allows entering unsafe states as long as recovery is enabled.',
      ],
      ans: 1,
      exp: 'Slide 20: Safe ⇒ no deadlocks; Unsafe ⇒ possibility of deadlock; Avoidance ensures the system never enters an unsafe state.',
    },
    {
      q: '7. When every resource type has ONLY ONE instance, which Deadlock Avoidance algorithm is used instead of the full Banker’s Algorithm (Slides 21–24)?',
      opts: [
        'Resource-Allocation Graph algorithm with dashed Claim Edges',
        'Round-Robin CPU Scheduler',
        'Mutex Spinlock Prevention',
        'Memory Paging Compaction',
      ],
      ans: 0,
      exp: 'Slide 21: Single instance of a resource type ⇒ Use a Resource-Allocation Graph with claim edges; Multiple instances ⇒ Use Banker’s Algorithm.',
    },
    {
      q: '8. In the Banker’s Algorithm (Slide 27), how is the Need matrix computed?',
      opts: [
        'Need[i,j] = Allocation[i,j] − Max[i,j]',
        'Need[i,j] = Max[i,j] + Allocation[i,j]',
        'Need[i,j] = Max[i,j] − Allocation[i,j]',
        'Need[i,j] = Available[j] − Allocation[i,j]',
      ],
      ans: 2,
      exp: 'Slide 27 equation: Need[i,j] = Max[i,j] − Allocation[i,j].',
    },
    {
      q: '9. In Slide 29–30’s Banker’s example, P0 has Allocation = (0,1,0) and Max = (7,5,3), while Available = (3,3,2). Why cannot P0 be the first process in the safe sequence?',
      opts: [
        'Because P0 holds zero instances of A.',
        'Because Need(P0) = (7,4,3), which is NOT ≤ Work (3,3,2).',
        'Because P0 must always run last by index order.',
        'Because Finish[0] starts as true.',
      ],
      ans: 1,
      exp: 'Need(P0) = (7,5,3) − (0,1,0) = (7,4,3). Comparing (7,4,3) ≤ (3,3,2) fails on A (7 > 3) and B (4 > 3) and C (3 > 2), so P0 waits while P1 runs first.',
    },
    {
      q: '10. In Slide 30, when P1 (Allocation = 2,0,0) finishes first starting from Work = (3,3,2), what does Work become?',
      opts: [
        '(2, 1, 0) because Need(P1) is subtracted from Work',
        '(5, 3, 2) because Work = Work + Allocation(P1)',
        '(6, 5, 4) because Work = Work + Max(P1)',
        '(3, 3, 2) because Work never changes',
      ],
      ans: 1,
      exp: 'Step 3 of Safety Algorithm: Work = Work + Allocation_i = (3,3,2) + (2,0,0) = (5,3,2), because P1 finishes its task and returns all held resources!',
    },
  ];

  const container = document.getElementById('quiz-container');
  const scoreEl = document.getElementById('quiz-score');
  const resetBtn = document.getElementById('quiz-reset');
  if (!container) return;

  let answered = new Map();

  function updateScore() {
    if (!scoreEl) return;
    let correct = 0;
    answered.forEach((choice, qIdx) => {
      if (choice === QUESTIONS[qIdx].ans) correct++;
    });
    scoreEl.textContent = `${correct} / ${QUESTIONS.length} Correct (${answered.size} answered)`;
  }

  function renderQuiz() {
    answered.clear();
    container.innerHTML = QUESTIONS.map(
      (item, qIdx) => `
      <div class="quiz-card" data-q="${qIdx}">
        <p class="quiz-q">${item.q}</p>
        <div class="quiz-options">
          ${item.opts
            .map(
              (opt, oIdx) =>
                `<button type="button" class="btn quiz-opt-btn" data-opt="${oIdx}">${opt}</button>`
            )
            .join('')}
        </div>
        <div class="quiz-feedback" hidden></div>
      </div>`
    ).join('');

    container.querySelectorAll('.quiz-card').forEach((card) => {
      const qIdx = Number(card.dataset.q);
      const fb = card.querySelector('.quiz-feedback');
      const btns = card.querySelectorAll('.quiz-opt-btn');

      btns.forEach((btn) => {
        btn.addEventListener('click', () => {
          if (answered.has(qIdx)) return;
          const choice = Number(btn.dataset.opt);
          const right = QUESTIONS[qIdx].ans;
          answered.set(qIdx, choice);

          btns.forEach((b, idx) => {
            if (idx === right) b.classList.add('is-correct');
            else if (idx === choice) b.classList.add('is-wrong');
            b.disabled = true;
          });

          if (fb) {
            fb.hidden = false;
            fb.textContent =
              (choice === right ? '✓ Correct! ' : '✕ Review: ') + QUESTIONS[qIdx].exp;
          }
          updateScore();
        });
      });
    });

    updateScore();
  }

  if (resetBtn) {
    resetBtn.addEventListener('click', renderQuiz);
  }
  renderQuiz();
})();
