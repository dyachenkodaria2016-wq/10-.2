/**
 * Генератор підсумкового навчального звіту (20 обов'язкових пунктів, SVG-діаграма розділів,
 * сильні сторони, теми для повторення, рекомендації, друк, збереження HTML та PDF із кирилицею).
 */
window.ReportModule = (function () {
  function buildAnalytics(metrics) {
    const strengths = [];
    const needsReview = [];

    if (metrics.theoryPct >= 70) strengths.push('Впевнене володіння базовими поняттями, позначеннями та законами алгебри множин');
    else needsReview.push('Теоретичні модулі, позначення (∈, ⊆, ∪, ∩, \, △) та закони де Моргана');

    if (metrics.practicePct >= 70) strengths.push('Практичне розв’язування задач на операції над множинами та принцип включення-виключення');
    else needsReview.push('Практичний тренажер: складені операції, діаграми Венна та прикладні задачі');

    if (metrics.pyPct >= 70) strengths.push('Практичні навички роботи з типами set та frozenset у мові Python');
    else needsReview.push('Python-лабораторія: генератори множин, методи add/remove/discard та оператори |, &, -, ^');

    if (metrics.testPct >= 70) strengths.push('Високий рівень підсумкового контролю знань');
    else needsReview.push('Повторення ключових тем перед підсумковим тестуванням');

    if (strengths.length === 0) {
      strengths.push('Початок самостійної роботи над темою та перші кроки у формуванні аналітичних навичок');
    }
    if (needsReview.length === 0) {
      needsReview.push('Поглиблене опрацювання олімпіадних задач на 3 множини та доведення тотожностей');
    }

    const recommendations = [
      'Перевірте результати у Візуальній лабораторії та Симуляторі операцій, зіставляючи формулу з діаграмою Венна.',
      'У задачах на потужність об’єднання завжди перевіряйте наявність спільних елементів, щоб уникнути подвійного підрахунку.',
      'У Python використовуйте set() для порожньої множини та discard() для безпечного видалення елементів.'
    ];

    return { strengths, needsReview, recommendations };
  }

  function renderSectionChartSvg(metrics) {
    const bars = [
      { label: 'Теорія (15%)', pct: metrics.theoryPct, color: '#2563eb' },
      { label: 'Практикум (45%)', pct: metrics.practicePct, color: '#059669' },
      { label: 'Python (20%)', pct: metrics.pyPct, color: '#7c3aed' },
      { label: 'Тест (20%)', pct: metrics.testPct, color: '#d97706' }
    ];

    let rows = '';
    bars.forEach((b, idx) => {
      const y = 34 + idx * 54;
      const barW = Math.max(4, Math.round((b.pct / 100) * 320));
      rows += `
        <text x="16" y="${y + 20}" font-size="15" font-weight="700" fill="#0f172a">${b.label}</text>
        <rect x="185" y="${y + 4}" width="320" height="24" rx="6" fill="#e2e8f0"/>
        <rect x="185" y="${y + 4}" width="${barW}" height="24" rx="6" fill="${b.color}"/>
        <text x="515" y="${y + 21}" font-size="15" font-weight="800" fill="#0f172a">${b.pct}%</text>
      `;
    });

    return `
      <svg viewBox="0 0 580 250" width="100%" style="max-width:580px; display:block; margin:12px auto; background:#f8fafc; border:1px solid #cbd5e1; border-radius:12px;">
        <text x="16" y="22" font-size="16" font-weight="800" fill="#1e293b">Діаграма успішності за розділами (%)</text>
        ${rows}
      </svg>
    `;
  }

  function getReportHtmlString() {
    const st = window.ProgressManager.getState();
    const m = window.ProgressManager.computeMetrics();
    const ana = buildAnalytics(m);
    const now = new Date();
    const dateStr = now.toLocaleDateString('uk-UA');
    const startDt = new Date(st.startedAt || now);
    const startTimeStr = startDt.toLocaleTimeString('uk-UA', { hour: '2-digit', minute: '2-digit' });
    const endTimeStr = now.toLocaleTimeString('uk-UA', { hour: '2-digit', minute: '2-digit' });
    const durationStr = window.ProgressManager.formatDuration(st.elapsedSeconds);
    const wrongCount = Math.max(0, m.totalPossibleItems - m.totalSolvedItems);

    return `
      <div id="printable-report-area">
        <div class="section-header-banner" style="margin-bottom:20px;">
          <span class="badge badge-blue" style="margin-bottom:8px;">Офіційний навчальний звіт • 10 клас (профіль)</span>
          <h2>Навчальна робота: «Множини: поняття, властивості та операції над множинами»</h2>
          <p>Тема: Поняття множини, операції над множинами, діаграми Венна та множини в Python</p>
        </div>

        <table class="data-table">
          <tbody>
            <tr><th>Прізвище та ім’я учня</th><td>${st.student.fullName || 'Не вказано'}</td><th>Клас</th><td>${st.student.className || '—'}</td></tr>
            <tr><th>Дата виконання</th><td>${dateStr}</td><th>Час початку / завершення</th><td>${startTimeStr} — ${endTimeStr}</td></tr>
            <tr><th>Загальна тривалість роботи</th><td>${durationStr}</td><th>Кількість спроб</th><td>${m.totalAttempts}</td></tr>
            <tr><th>Виконано / усього елементів</th><td>${m.totalSolvedItems} / ${m.totalPossibleItems}</td><th>Правильних / неповних</th><td>${m.totalSolvedItems} / ${wrongCount}</td></tr>
            <tr><th>Відсоток успішності</th><td><strong>${m.weightedPct}%</strong></td><th>Оцінка (12-бальна шкала)</th><td><strong style="font-size:20px; color:#1d4ed8;">${m.grade12} балів</strong></td></tr>
          </tbody>
        </table>

        <h3>Результати за рівнями складності, Python-лабораторією та підсумковим тестом</h3>
        <table class="data-table">
          <thead>
            <tr><th>Компонент / Рівень</th><th>Результат</th><th>Відсоток</th></tr>
          </thead>
          <tbody>
            ${m.byLevel.map(l => `<tr><td>Практикум — Рівень ${l.level}</td><td>${l.solved} / ${l.total}</td><td>${l.pct}%</td></tr>`).join('')}
            <tr><td>Python-лабораторія (15 завдань)</td><td>${m.pySolved} / ${m.pyTotal}</td><td>${m.pyPct}%</td></tr>
            <tr><td>Підсумковий тест (20 запитань)</td><td>${m.testScore} / ${m.testTotal}</td><td>${m.testPct}%</td></tr>
          </tbody>
        </table>

        ${renderSectionChartSvg(m)}

        <div class="grid-2">
          <div class="callout callout-try">
            <div class="callout-title">Сильні сторони</div>
            <ul>${ana.strengths.map(s => `<li>${s}</li>`).join('')}</ul>
          </div>
          <div class="callout callout-attention">
            <div class="callout-title">Теми, які потребують повторення</div>
            <ul>${ana.needsReview.map(n => `<li>${n}</li>`).join('')}</ul>
          </div>
        </div>

        <div class="callout callout-remember">
          <div class="callout-title">Рекомендації для подальшого навчання</div>
          <ul>${ana.recommendations.map(r => `<li>${r}</li>`).join('')}</ul>
        </div>
      </div>
    `;
  }

  function renderReportSection(containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;

    container.innerHTML = `
      <div class="card no-print">
        <h3>Дії зі звітом</h3>
        <p>Звіт сформовано автоматично на основі вашої локальної роботи без дублювання умов завдань.</p>
        <div style="display:flex; flex-wrap:wrap; gap:12px;">
          <button type="button" id="btn-print-report" class="btn btn-primary">🖨️ Друк звіту</button>
          <button type="button" id="btn-download-pdf" class="btn btn-emerald">📄 Зберегти PDF</button>
          <button type="button" id="btn-download-html" class="btn btn-violet">💾 Зберегти HTML</button>
        </div>
      </div>
      <div class="card">${getReportHtmlString()}</div>
    `;

    document.getElementById('btn-print-report')?.addEventListener('click', () => window.print());

    document.getElementById('btn-download-html')?.addEventListener('click', () => {
      const st = window.ProgressManager.getState();
      const safeName = (st.student.fullName || 'uhen').replace(/[^a-zA-Zа-яА-ЯіІїЇєЄґҐ0-9_-]+/g, '_');
      const fullDoc = `<!DOCTYPE html><html lang="uk"><head><meta charset="UTF-8"/><title>Звіт — ${st.student.fullName}</title><style>body{font-family:Arial,sans-serif;padding:24px;color:#0f172a;font-size:16px;}table{width:100%;border-collapse:collapse;margin:14px 0;}th,td{border:1px solid #cbd5e1;padding:10px;text-align:left;}th{background:#f1f5f9;}</style></head><body>${getReportHtmlString()}</body></html>`;
      const blob = new Blob([fullDoc], { type: 'text/html;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `zvit_mnozhyny_${safeName}.html`;
      a.click();
      URL.revokeObjectURL(url);
    });

    document.getElementById('btn-download-pdf')?.addEventListener('click', () => {
      const area = document.getElementById('printable-report-area');
      const st = window.ProgressManager.getState();
      const safeName = (st.student.fullName || 'uhen').replace(/[^a-zA-Zа-яА-ЯіІїЇєЄґҐ0-9_-]+/g, '_');
      if (typeof window.html2pdf === 'function' && area) {
        window.html2pdf().set({
          margin: 10,
          filename: `zvit_mnozhyny_${safeName}.pdf`,
          image: { type: 'jpeg', quality: 0.96 },
          html2canvas: { scale: 2, useCORS: true },
          jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
        }).from(area).save();
      } else {
        window.print();
      }
    });
  }

  return { renderReportSection };
})();
