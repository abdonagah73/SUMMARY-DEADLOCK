/**
 * Interactive UI Controller for SUMMARY DEADLOCK:
 * - Theme toggle (Light / Dark) with localStorage persistence
 * - Language mode toggle (Bilingual EN+AR / English Only)
 * - Scroll progress bar & Sidebar active section Scroll-Spy
 * - Native <dialog> image & SVG diagram lightbox
 * - Interactive Banker's Algorithm Step-by-Step Simulator & Request Tester
 * - Persistent personal notes per section (localStorage)
 */
(function () {
  'use strict';

  // 1. Theme & Language Mode Initialization
  const root = document.documentElement;
  const themeBtn = document.getElementById('theme-toggle');
  const langBtn = document.getElementById('lang-toggle');
  const menuBtn = document.getElementById('mobile-menu-toggle');
  const sidebar = document.getElementById('sidebar-nav');

  const savedTheme = localStorage.getItem('sd-theme') || 'light';
  root.setAttribute('data-theme', savedTheme);
  updateThemeBtn(savedTheme);

  const savedLang = localStorage.getItem('sd-lang') || 'bilingual';
  root.setAttribute('data-lang-mode', savedLang);
  updateLangBtn(savedLang);

  function updateThemeBtn(theme) {
    if (!themeBtn) return;
    const isDark = theme === 'dark';
    themeBtn.setAttribute('aria-pressed', String(isDark));
    const txt = themeBtn.querySelector('.theme-label');
    if (txt) txt.textContent = isDark ? 'Light' : 'Dark';
  }

  function updateLangBtn(mode) {
    if (!langBtn) return;
    const isEnOnly = mode === 'en';
    langBtn.setAttribute('aria-pressed', String(isEnOnly));
    const txt = langBtn.querySelector('.lang-label');
    if (txt) txt.textContent = isEnOnly ? 'Show شرح عربي' : 'English Only';
  }

  if (themeBtn) {
    themeBtn.addEventListener('click', () => {
      const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      root.setAttribute('data-theme', next);
      localStorage.setItem('sd-theme', next);
      updateThemeBtn(next);
    });
  }

  if (langBtn) {
    langBtn.addEventListener('click', () => {
      const next = root.getAttribute('data-lang-mode') === 'en' ? 'bilingual' : 'en';
      root.setAttribute('data-lang-mode', next);
      localStorage.setItem('sd-lang', next);
      updateLangBtn(next);
    });
  }

  if (menuBtn && sidebar) {
    menuBtn.addEventListener('click', () => {
      const open = sidebar.classList.toggle('is-open');
      menuBtn.setAttribute('aria-expanded', String(open));
    });
    sidebar.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        sidebar.classList.remove('is-open');
        menuBtn.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // 2. Reading Progress & Scroll-Spy
  const progressBar = document.getElementById('reading-progress');
  const sections = Array.from(document.querySelectorAll('main section[id]'));
  const navLinks = new Map();
  document.querySelectorAll('.sidebar-nav a[href^="#"]').forEach((a) => {
    navLinks.set(a.getAttribute('href').slice(1), a);
  });

  function onScroll() {
    const docH = document.documentElement.scrollHeight - window.innerHeight;
    if (progressBar && docH > 0) {
      const pct = Math.min(100, Math.max(0, (window.scrollY / docH) * 100));
      progressBar.style.width = pct.toFixed(1) + '%';
    }

    let currentId = sections[0] ? sections[0].id : '';
    const offset = window.scrollY + 130;
    for (const sec of sections) {
      if (sec.offsetTop <= offset) {
        currentId = sec.id;
      }
    }
    navLinks.forEach((link, id) => {
      link.classList.toggle('is-active', id === currentId);
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // 3. Native <dialog> Lightbox for all Figures
  const dialog = document.getElementById('img-lightbox');
  const dialogImg = document.getElementById('lightbox-img');
  const dialogCap = document.getElementById('lightbox-caption');
  const dialogClose = document.getElementById('lightbox-close');

  if (dialog && dialogImg) {
    document.querySelectorAll('.figure-media').forEach((media) => {
      media.setAttribute('tabindex', '0');
      media.setAttribute('role', 'button');
      const img = media.querySelector('img');
      if (!img) return;
      media.setAttribute('aria-label', 'Zoom diagram: ' + (img.alt || 'Lecture visual'));

      const openModal = () => {
        dialogImg.src = img.src;
        dialogImg.alt = img.alt;
        const fig = media.closest('figure');
        const cap = fig ? fig.querySelector('figcaption') : null;
        if (dialogCap) dialogCap.textContent = cap ? cap.textContent : img.alt;
        if (typeof dialog.showModal === 'function') {
          dialog.showModal();
        }
      };

      media.addEventListener('click', openModal);
      media.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openModal();
        }
      });
    });

    if (dialogClose) {
      dialogClose.addEventListener('click', () => dialog.close());
    }
    dialog.addEventListener('click', (e) => {
      if (e.target === dialog) dialog.close();
    });
  }

  // 4. Personal Study Notes Persistence
  document.querySelectorAll('.personal-note-area').forEach((area) => {
    const key = 'sd-note-' + area.dataset.noteId;
    const saved = localStorage.getItem(key);
    if (saved) area.value = saved;
    area.addEventListener('input', () => {
      localStorage.setItem(key, area.value);
    });
  });

  // 5. Interactive Banker's Algorithm Simulator (works online & file://)
  const fallbackEngine = {
    LECTURE_EXAMPLE: {
      processes: ['P0', 'P1', 'P2', 'P3', 'P4'],
      resources: ['A', 'B', 'C'],
      total: [10, 5, 7],
      available: [3, 3, 2],
      allocation: [[0, 1, 0], [2, 0, 0], [3, 0, 2], [2, 1, 1], [0, 0, 2]],
      max: [[7, 5, 3], [3, 2, 2], [9, 0, 2], [2, 2, 2], [4, 3, 3]],
    },
    vecLeq: (a, b) => a.every((v, i) => v <= b[i]),
    vecAdd: (a, b) => a.map((v, i) => v + b[i]),
    vecSub: (a, b) => a.map((v, i) => v - b[i]),
    computeNeed(max, alloc) {
      return max.map((r, i) => r.map((m, j) => m - alloc[i][j]));
    },
    safetyAlgorithm({ available, max, allocation }) {
      const n = allocation.length;
      const need = this.computeNeed(max, allocation);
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
          if (this.vecLeq(need[i], work)) {
            const workBefore = [...work];
            work = this.vecAdd(work, allocation[i]);
            finish[i] = true;
            sequence.push(i);
            progress = true;
            trace.push({ pass, processIndex: i, processName: 'P' + i, need: [...need[i]], allocation: [...allocation[i]], workBefore, workAfter: [...work], finishSnapshot: [...finish], granted: true });
          } else {
            trace.push({ pass, processIndex: i, processName: 'P' + i, need: [...need[i]], allocation: [...allocation[i]], workBefore: [...work], workAfter: [...work], finishSnapshot: [...finish], granted: false });
          }
        }
        pass++;
      }
      return { safe: finish.every(Boolean), sequence, need, initialWork: [...available], finalWork: work, finish, trace };
    },
    resourceRequest({ available, max, allocation, processIndex, request }) {
      const need = this.computeNeed(max, allocation);
      if (request.some((v) => v < 0 || Number.isNaN(v))) {
        return { granted: false, reason: 'invalid', message: 'Enter non-negative integers.' };
      }
      if (!this.vecLeq(request, need[processIndex])) {
        return { granted: false, reason: 'exceeds_need', message: `Rejected: P${processIndex} request [${request.join(', ')}] exceeds Need [${need[processIndex].join(', ')}].` };
      }
      if (!this.vecLeq(request, available)) {
        return { granted: false, reason: 'exceeds_available', message: `Must Wait: Request [${request.join(', ')}] exceeds Available [${available.join(', ')}].` };
      }
      const nextAvailable = this.vecSub(available, request);
      const nextAllocation = allocation.map((r, i) => (i === processIndex ? this.vecAdd(r, request) : [...r]));
      const safety = this.safetyAlgorithm({ available: nextAvailable, max, allocation: nextAllocation });
      if (safety.safe) {
        return { granted: true, reason: 'safe', message: `GRANTED! Pretend state is SAFE — Safe sequence: <${safety.sequence.map((i) => 'P' + i).join(', ')}>.`, nextAvailable, nextAllocation, safety };
      }
      return { granted: false, reason: 'unsafe_state', message: `DENIED (UNSAFE): Granting [${request.join(', ')}] to P${processIndex} leaves Available=[${nextAvailable.join(', ')}] with NO safe sequence! Rolled back.`, nextAvailable, nextAllocation, safety };
    },
  };

  const Engine = window.BankersEngine || fallbackEngine;
  const simBody = document.getElementById('sim-table-body');
  const simBanner = document.getElementById('sim-status-banner');
  const btnPrev = document.getElementById('sim-prev');
  const btnNext = document.getElementById('sim-next');
  const btnAuto = document.getElementById('sim-auto');
  const btnReset = document.getElementById('sim-reset');

  if (simBody && simBanner) {
    let state = structuredClone(Engine.LECTURE_EXAMPLE);
    let simResult = Engine.safetyAlgorithm(state);
    let stepIdx = -1; // -1 = initial T0 snapshot
    let autoTimer = null;

    function renderSim() {
      const need = simResult.need;
      const step = stepIdx >= 0 ? simResult.trace[stepIdx] : null;
      const currentWork = step ? step.workAfter : state.available;
      const finishArr = step ? step.finishSnapshot : [false, false, false, false, false];

      simBody.innerHTML = state.processes
        .map((pName, i) => {
          let rowClass = '';
          if (step && step.processIndex === i) {
            rowClass = step.granted ? 'sim-row-active' : 'sim-row-wait';
          } else if (finishArr[i]) {
            rowClass = 'sim-row-done';
          }
          return `<tr class="${rowClass}">
            <td><strong>${pName}</strong></td>
            <td>[${state.allocation[i].join(', ')}]</td>
            <td>[${state.max[i].join(', ')}]</td>
            <td>[${need[i].join(', ')}]</td>
            <td>${finishArr[i] ? '✓ true' : 'false'}</td>
          </tr>`;
        })
        .join('');

      if (stepIdx === -1) {
        simBanner.innerHTML = `<strong>Snapshot T0:</strong> Work = Available = <strong>[${currentWork.join(', ')}]</strong> • Click <strong>Step Forward</strong> to trace every comparison!`;
      } else if (step) {
        if (step.granted) {
          const doneSeq = simResult.trace
            .slice(0, stepIdx + 1)
            .filter((t) => t.granted)
            .map((t) => t.processName);
          const allDone = doneSeq.length === state.processes.length;
          simBanner.innerHTML = `<strong>Pass ${step.pass} — ${step.processName} RUNS:</strong> Need [${step.need.join(', ')}] ≤ Work [${step.workBefore.join(', ')}] ✓ → Releases [${step.allocation.join(', ')}] → New Work = <strong>[${step.workAfter.join(', ')}]</strong> | Sequence so far: <strong>&lt;${doneSeq.join(', ')}&gt;</strong>${allDone ? ' — <strong>SAFE STATE CONFIRMED!</strong>' : ''}`;
        } else {
          simBanner.innerHTML = `<strong>Pass ${step.pass} — ${step.processName} WAITS:</strong> Need [${step.need.join(', ')}] ≰ Work [${step.workBefore.join(', ')}] ✕ → Must wait for other processes to release resources.`;
        }
      }

      if (btnPrev) btnPrev.disabled = stepIdx < 0;
      if (btnNext) btnNext.disabled = stepIdx >= simResult.trace.length - 1;
    }

    function stopAuto() {
      if (autoTimer) {
        clearInterval(autoTimer);
        autoTimer = null;
        if (btnAuto) btnAuto.textContent = 'Auto-Play';
      }
    }

    if (btnNext) {
      btnNext.addEventListener('click', () => {
        stopAuto();
        if (stepIdx < simResult.trace.length - 1) {
          stepIdx++;
          renderSim();
        }
      });
    }

    if (btnPrev) {
      btnPrev.addEventListener('click', () => {
        stopAuto();
        if (stepIdx >= 0) {
          stepIdx--;
          renderSim();
        }
      });
    }

    if (btnAuto) {
      btnAuto.addEventListener('click', () => {
        if (autoTimer) {
          stopAuto();
          return;
        }
        if (stepIdx >= simResult.trace.length - 1) stepIdx = -1;
        btnAuto.textContent = 'Pause';
        autoTimer = setInterval(() => {
          if (stepIdx < simResult.trace.length - 1) {
            stepIdx++;
            renderSim();
          } else {
            stopAuto();
          }
        }, 1100);
      });
    }

    if (btnReset) {
      btnReset.addEventListener('click', () => {
        stopAuto();
        state = structuredClone(Engine.LECTURE_EXAMPLE);
        simResult = Engine.safetyAlgorithm(state);
        stepIdx = -1;
        const reqOut = document.getElementById('req-result-output');
        if (reqOut) reqOut.hidden = true;
        renderSim();
      });
    }

    // Resource-Request Form
    const reqForm = document.getElementById('req-test-form');
    const reqOut = document.getElementById('req-result-output');
    if (reqForm && reqOut) {
      reqForm.addEventListener('submit', (e) => {
        e.preventDefault();
        stopAuto();
        const pIdx = Number(document.getElementById('req-proc').value);
        const rA = Number(document.getElementById('req-a').value);
        const rB = Number(document.getElementById('req-b').value);
        const rC = Number(document.getElementById('req-c').value);
        const res = Engine.resourceRequest({
          available: state.available,
          max: state.max,
          allocation: state.allocation,
          processIndex: pIdx,
          request: [rA, rB, rC],
        });
        reqOut.hidden = false;
        reqOut.className = 'callout ' + (res.granted ? 'callout-safe' : 'callout-danger');
        reqOut.innerHTML = `<div class="callout-title">${res.granted ? '✓ Request Granted (Safe State)' : '✕ Request Blocked'}</div><p>${res.message}</p>`;
        if (res.granted) {
          state.available = res.nextAvailable;
          state.allocation = res.nextAllocation;
          simResult = res.safety;
          stepIdx = -1;
          renderSim();
        }
      });

      document.querySelectorAll('[data-preset-req]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const [p, a, b, c] = btn.dataset.presetReq.split(',').map(Number);
          state = structuredClone(Engine.LECTURE_EXAMPLE);
          simResult = Engine.safetyAlgorithm(state);
          document.getElementById('req-proc').value = String(p);
          document.getElementById('req-a').value = String(a);
          document.getElementById('req-b').value = String(b);
          document.getElementById('req-c').value = String(c);
          reqForm.requestSubmit();
        });
      });
    }

    renderSim();
  }
})();
