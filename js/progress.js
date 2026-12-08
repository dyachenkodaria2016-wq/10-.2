/**
 * Управління станом учня, локальним збереженням у LocalStorage,
 * обліком часу, спроб, правильних/неправильних відповідей та 12-бальним оцінюванням.
 */
window.ProgressManager = (function () {
  const STORAGE_KEY = 'sets_lab_10th_grade_state_v1';

  function getDefaultState() {
    const now = new Date().toISOString();
    return {
      student: { fullName: '', className: '' },
      startedAt: now,
      lastSavedAt: now,
      elapsedSeconds: 0,
      activeSection: 'home',
      openedSections: ['home'],
      completedSections: [],
      theoryQuizzes: {},      // moduleId -> { solved: bool, attempts: number }
      practiceResults: {},    // taskId -> { solved: bool, attempts: number, level: number }
      pythonResults: {},      // taskId -> { solved: bool, attempts: number }
      finalTest: {
        submitted: false,
        answers: {},
        score: 0,
        total: 20,
        completedAt: null
      },
      extraChallenges: {}     // challengeKey -> { solved: bool, attempts: number }
    };
  }

  let state = loadState();

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return getDefaultState();
      const parsed = JSON.parse(raw);
      return Object.assign(getDefaultState(), parsed, {
        student: Object.assign(getDefaultState().student, parsed.student || {}),
        finalTest: Object.assign(getDefaultState().finalTest, parsed.finalTest || {})
      });
    } catch (e) {
      return getDefaultState();
    }
  }

  function saveState() {
    state.lastSavedAt = new Date().toISOString();
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      // Ігноруємо помилки квоти сховища у приватному режимі
    }
  }

  function setStudent(fullName, className) {
    state.student.fullName = String(fullName || '').trim();
    state.student.className = String(className || '').trim();
    if (!state.startedAt) state.startedAt = new Date().toISOString();
    saveState();
  }

  function tickSecond() {
    if (state.student.fullName) {
      state.elapsedSeconds = (state.elapsedSeconds || 0) + 1;
      if (state.elapsedSeconds % 5 === 0) saveState();
    }
  }

  function markSectionOpened(secId) {
    if (!state.openedSections.includes(secId)) {
      state.openedSections.push(secId);
      saveState();
    }
  }

  function markSectionCompleted(secId) {
    if (!state.completedSections.includes(secId)) {
      state.completedSections.push(secId);
      saveState();
    }
  }

  function recordTheoryQuiz(moduleId, isCorrect) {
    const cur = state.theoryQuizzes[moduleId] || { solved: false, attempts: 0 };
    cur.attempts += 1;
    if (isCorrect) cur.solved = true;
    state.theoryQuizzes[moduleId] = cur;
    if (Object.keys(state.theoryQuizzes).length >= 5) {
      markSectionCompleted('theory');
    }
    saveState();
  }

  function recordPracticeAttempt(taskId, level, isCorrect) {
    const cur = state.practiceResults[taskId] || { solved: false, attempts: 0, level };
    cur.attempts += 1;
    cur.level = level;
    if (isCorrect) cur.solved = true;
    state.practiceResults[taskId] = cur;

    const solvedCount = Object.values(state.practiceResults).filter(r => r.solved).length;
    if (solvedCount >= 6) markSectionCompleted('practice');
    const lvl3Solved = Object.values(state.practiceResults).filter(r => r.solved && r.level === 3).length;
    if (lvl3Solved >= 3) markSectionCompleted('advanced');
    saveState();
  }

  function recordPythonAttempt(taskId, isCorrect) {
    const cur = state.pythonResults[taskId] || { solved: false, attempts: 0 };
    cur.attempts += 1;
    if (isCorrect) cur.solved = true;
    state.pythonResults[taskId] = cur;
    const solvedPy = Object.values(state.pythonResults).filter(r => r.solved).length;
    if (solvedPy >= 4) markSectionCompleted('python-lab');
    saveState();
  }

  function recordExtraChallenge(key, isCorrect) {
    const cur = state.extraChallenges[key] || { solved: false, attempts: 0 };
    cur.attempts += 1;
    if (isCorrect) cur.solved = true;
    state.extraChallenges[key] = cur;
    saveState();
  }

  function saveFinalTestResult(answers, score, total) {
    state.finalTest = {
      submitted: true,
      answers,
      score,
      total,
      completedAt: new Date().toISOString()
    };
    markSectionCompleted('final-test');
    saveState();
  }

  function computeMetrics() {
    const theoryTotal = 9;
    const theorySolved = Object.values(state.theoryQuizzes).filter(x => x.solved).length;
    const theoryPct = Math.round((theorySolved / theoryTotal) * 100);

    const practiceTotal = 30;
    const practiceEntries = Object.values(state.practiceResults);
    const practiceSolved = practiceEntries.filter(x => x.solved).length;
    const practicePct = Math.round((practiceSolved / practiceTotal) * 100);

    const pyTotal = 15;
    const pyEntries = Object.values(state.pythonResults);
    const pySolved = pyEntries.filter(x => x.solved).length;
    const pyPct = Math.round((pySolved / pyTotal) * 100);

    const testTotal = state.finalTest.total || 20;
    const testPct = state.finalTest.submitted ? Math.round((state.finalTest.score / testTotal) * 100) : 0;

    // Ваги оцінювання: теорія 15%, практикум 45%, Python 20%, підсумковий тест 20%
    const weightedPct = Number((
      theoryPct * 0.15 +
      practicePct * 0.45 +
      pyPct * 0.20 +
      testPct * 0.20
    ).toFixed(1));

    const grade12 = percentToGrade12(weightedPct);

    const totalAttempts =
      Object.values(state.theoryQuizzes).reduce((s, x) => s + (x.attempts || 0), 0) +
      practiceEntries.reduce((s, x) => s + (x.attempts || 0), 0) +
      pyEntries.reduce((s, x) => s + (x.attempts || 0), 0) +
      Object.values(state.extraChallenges).reduce((s, x) => s + (x.attempts || 0), 0) +
      (state.finalTest.submitted ? 1 : 0);

    const totalSolvedItems = theorySolved + practiceSolved + pySolved + (state.finalTest.submitted ? state.finalTest.score : 0);
    const totalPossibleItems = theoryTotal + practiceTotal + pyTotal + testTotal;

    const byLevel = [1, 2, 3].map(lvl => {
      const items = practiceEntries.filter(x => x.level === lvl);
      const ok = items.filter(x => x.solved).length;
      return { level: lvl, solved: ok, total: 10, pct: Math.round((ok / 10) * 100) };
    });

    return {
      theorySolved, theoryTotal, theoryPct,
      practiceSolved, practiceTotal, practicePct,
      pySolved, pyTotal, pyPct,
      testScore: state.finalTest.score || 0, testTotal, testPct,
      weightedPct, grade12,
      totalAttempts, totalSolvedItems, totalPossibleItems,
      byLevel
    };
  }

  function percentToGrade12(pct) {
    if (pct >= 95) return 12;
    if (pct >= 88) return 11;
    if (pct >= 79) return 10;
    if (pct >= 70) return 9;
    if (pct >= 61) return 8;
    if (pct >= 52) return 7;
    if (pct >= 43) return 6;
    if (pct >= 34) return 5;
    if (pct >= 25) return 4;
    if (pct >= 17) return 3;
    if (pct >= 9) return 2;
    return 1;
  }

  function formatDuration(sec) {
    const s = Math.max(0, Number(sec || 0));
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    const rem = s % 60;
    if (h > 0) return `${h} год ${String(m).padStart(2, '0')} хв ${String(rem).padStart(2, '0')} с`;
    return `${String(m).padStart(2, '0')} хв ${String(rem).padStart(2, '0')} с`;
  }

  function resetAll() {
    localStorage.removeItem(STORAGE_KEY);
    state = getDefaultState();
    saveState();
  }

  return {
    getState: () => state,
    saveState,
    setStudent,
    tickSecond,
    markSectionOpened,
    markSectionCompleted,
    recordTheoryQuiz,
    recordPracticeAttempt,
    recordPythonAttempt,
    recordExtraChallenge,
    saveFinalTestResult,
    computeMetrics,
    percentToGrade12,
    formatDuration,
    resetAll
  };
})();
