/**
 * Модуль інтерактивного підсумкового тестування (20 запитань із перемішуванням варіантів,
 * прогрес-баром, фіксацією після завершення та підрахунком за 12-бальною шкалою).
 */
window.AssessmentModule = (function () {
  let shuffledOrder = [];

  function initShuffledQuestions(questions) {
    const saved = window.ProgressManager.getState().finalTest;
    if (saved && saved.submitted && Array.isArray(saved.shuffledOrder) && saved.shuffledOrder.length === questions.length) {
      shuffledOrder = saved.shuffledOrder;
      return;
    }
    shuffledOrder = questions.map((q, qIdx) => {
      const indices = q.opts.map((_, i) => i);
      for (let i = indices.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [indices[i], indices[j]] = [indices[j], indices[i]];
      }
      return { qIdx, order: indices };
    });
  }

  function renderFinalTest(containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;

    const questions = window.ExercisesData.FINAL_TEST;
    initShuffledQuestions(questions);
    const saved = window.ProgressManager.getState().finalTest;

    let html = `
      <div class="card">
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:12px;">
          <div>
            <h3>Підсумковий контроль знань (20 запитань)</h3>
            <p style="margin-bottom:0;">Охоплює поняття множин, операції, закони алгебри, діаграми Венна, прикладні задачі та Python.</p>
          </div>
          <span class="badge badge-blue">Вага в оцінці: 20%</span>
        </div>
        <div class="global-progress-wrap" style="margin-top:14px;">
          <div class="global-progress-label">
            <span>Питань: ${questions.length}</span>
            <span id="ft-status-label">${saved.submitted ? `Завершено: ${saved.score}/${saved.total}` : 'У процесі виконання'}</span>
          </div>
          <div class="progress-track">
            <div class="progress-fill" id="ft-progress-bar" style="width:${saved.submitted ? 100 : 10}%"></div>
          </div>
        </div>
      </div>
    `;

    shuffledOrder.forEach((entry, displayIdx) => {
      const q = questions[entry.qIdx];
      const chosenOrigIdx = saved.answers ? saved.answers[entry.qIdx] : undefined;
      const isSubmitted = Boolean(saved.submitted);

      let optionsHtml = '';
      entry.order.forEach(origOptIdx => {
        const checked = chosenOrigIdx === origOptIdx ? 'checked' : '';
        const disabled = isSubmitted ? 'disabled' : '';
        let extraStyle = '';
        if (isSubmitted) {
          if (origOptIdx === q.correct) {
            extraStyle = 'border-color:#059669; background:#ecfdf5; font-weight:700;';
          } else if (chosenOrigIdx === origOptIdx && origOptIdx !== q.correct) {
            extraStyle = 'border-color:#e11d48; background:#fff1f2;';
          }
        }
        optionsHtml += `
          <label class="option-label" style="${extraStyle}">
            <input type="radio" name="ft_q_${entry.qIdx}" value="${origOptIdx}" ${checked} ${disabled} />
            <span>${q.opts[origOptIdx]}</span>
          </label>
        `;
      });

      let expHtml = '';
      if (isSubmitted) {
        const isRight = chosenOrigIdx === q.correct;
        expHtml = `
          <div class="feedback-box show ${isRight ? 'correct' : 'incorrect'}">
            <strong>${isRight ? 'Правильно!' : 'Неправильно.'}</strong> Пояснення: ${q.exp}
          </div>
        `;
      }

      html += `
        <div class="exercise-card">
          <div class="exercise-header">
            <span class="badge badge-violet">Питання ${displayIdx + 1} з ${questions.length}</span>
          </div>
          <p><strong>${q.q}</strong></p>
          <div>${optionsHtml}</div>
          ${expHtml}
        </div>
      `;
    });

    if (!saved.submitted) {
      html += `
        <div class="card" style="text-align:center;">
          <button type="button" id="btn-submit-final-test" class="btn btn-emerald" style="padding:14px 28px; font-size:18px;">
            Завершити підсумковий тест та отримати результат
          </button>
        </div>
      `;
    } else {
      const pct = Math.round((saved.score / saved.total) * 100);
      const g12 = window.ProgressManager.percentToGrade12(pct);
      html += `
        <div class="card" style="background:var(--accent-emerald-soft); border-color:#6ee7b7;">
          <h3>Підсумковий тест завершено</h3>
          <p>Правильних відповідей: <strong>${saved.score} із ${saved.total} (${pct}%)</strong> • Оцінка за тест: <strong>${g12} балів</strong>.</p>
          <p class="caption">Відповіді зафіксовано. Перегляньте пояснення до запитань вище або перейдіть до розділу «Підсумковий звіт».</p>
        </div>
      `;
    }

    container.innerHTML = html;

    const submitBtn = document.getElementById('btn-submit-final-test');
    if (submitBtn) {
      submitBtn.addEventListener('click', () => {
        const answers = {};
        let score = 0;
        let answeredCount = 0;

        shuffledOrder.forEach(entry => {
          const q = questions[entry.qIdx];
          const sel = container.querySelector(`input[name="ft_q_${entry.qIdx}"]:checked`);
          if (sel) {
            answeredCount++;
            const val = Number(sel.value);
            answers[entry.qIdx] = val;
            if (val === q.correct) score++;
          }
        });

        if (answeredCount < questions.length) {
          alert(`Ви відповіли на ${answeredCount} із ${questions.length} запитань. Дайте відповідь на всі запитання перед завершенням.`);
          return;
        }

        const st = window.ProgressManager.getState();
        st.finalTest.shuffledOrder = shuffledOrder;
        window.ProgressManager.saveFinalTestResult(answers, score, questions.length);
        renderFinalTest(containerId);
        if (typeof window.AppUI !== 'undefined') window.AppUI.refreshAllIndicators();
      });
    }
  }

  return { renderFinalTest };
})();
