/**
 * Головний контролер застосунку (12 розділів, Візуальна лабораторія, Симулятори операцій,
 * 10 інтерактивних мініігор, Практичний тренажер на 30 завдань, Python-лабораторія та панель прогресу).
 */
window.AppUI = (function () {
  const SECTIONS = [
    { id: 'home', title: '1. Головна сторінка' },
    { id: 'intro', title: '2. Вступ до теми' },
    { id: 'theory', title: '3. Теоретичний курс' },
    { id: 'real-life', title: '4. Множини в реальному житті' },
    { id: 'visual-lab', title: '5. Візуальна лабораторія' },
    { id: 'simulators', title: '6. Симулятори операцій' },
    { id: 'python-lab', title: '7. Python-лабораторія' },
    { id: 'practice', title: '8. Практичний тренажер' },
    { id: 'advanced', title: '9. Завдання підвищеної складності' },
    { id: 'final-test', title: '10. Підсумкове тестування' },
    { id: 'my-progress', title: '11. Мій прогрес' },
    { id: 'report', title: '12. Підсумковий звіт' }
  ];

  let currentSection = 'home';
  let activeTheoryModuleId = 'm1';
  let activePracticeLevel = 1;
  let simSetA = '1, 2, 3, 4';
  let simSetB = '3, 4, 5, 6';
  let simSetC = '4, 5, 7';
  let simSetU = '1, 2, 3, 4, 5, 6, 7, 8';
  let simOp = 'union';
  let guessTarget = null;
  let paintRegions = [];

  function init() {
    buildSidebarNav();
    bindRegistration();
    bindMobileMenu();
    startTimer();
    checkInitialRegistration();
    navigateTo(window.ProgressManager.getState().activeSection || 'home');
    refreshAllIndicators();
  }

  function checkInitialRegistration() {
    const st = window.ProgressManager.getState();
    const modal = document.getElementById('register-modal');
    if (!st.student.fullName || !st.student.className) {
      modal.classList.remove('hidden');
    } else {
      modal.classList.add('hidden');
    }
  }

  function bindRegistration() {
    const form = document.getElementById('student-register-form');
    form?.addEventListener('submit', (e) => {
      e.preventDefault();
      const fullName = document.getElementById('reg-fullname').value.trim();
      const className = document.getElementById('reg-class').value.trim();
      if (!fullName || !className) return;
      window.ProgressManager.setStudent(fullName, className);
      document.getElementById('register-modal').classList.add('hidden');
      refreshAllIndicators();
      renderCurrentSection();
    });
  }

  function bindMobileMenu() {
    const btn = document.getElementById('btn-toggle-menu');
    const sidebar = document.getElementById('sidebar');
    btn?.addEventListener('click', () => {
      sidebar.classList.toggle('open');
    });
  }

  function startTimer() {
    setInterval(() => {
      window.ProgressManager.tickSecond();
      const st = window.ProgressManager.getState();
      const metaEl = document.getElementById('nav-student-meta');
      if (metaEl && st.student.fullName) {
        metaEl.textContent = `Клас: ${st.student.className} • Час: ${window.ProgressManager.formatDuration(st.elapsedSeconds)}`;
      }
    }, 1000);
  }

  function buildSidebarNav() {
    const list = document.getElementById('main-nav-list');
    if (!list) return;
    list.innerHTML = SECTIONS.map(sec => `
      <li class="nav-item">
        <button type="button" class="nav-btn" data-nav="${sec.id}">
          <span>${sec.title}</span>
          <span class="nav-status" id="nav-st-${sec.id}">•</span>
        </button>
      </li>
    `).join('');

    list.querySelectorAll('.nav-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        navigateTo(btn.getAttribute('data-nav'));
        document.getElementById('sidebar')?.classList.remove('open');
      });
    });
  }

  function navigateTo(secId) {
    if (!SECTIONS.some(s => s.id === secId)) secId = 'home';
    currentSection = secId;
    const st = window.ProgressManager.getState();
    st.activeSection = secId;
    window.ProgressManager.markSectionOpened(secId);
    window.ProgressManager.saveState();

    document.querySelectorAll('.nav-btn').forEach(btn => {
      btn.classList.toggle('active', btn.getAttribute('data-nav') === secId);
    });

    renderCurrentSection();
    refreshAllIndicators();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function refreshAllIndicators() {
    const st = window.ProgressManager.getState();
    const m = window.ProgressManager.computeMetrics();

    const nameEl = document.getElementById('nav-student-name');
    const metaEl = document.getElementById('nav-student-meta');
    const pctEl = document.getElementById('nav-progress-pct');
    const barEl = document.getElementById('nav-progress-bar');

    if (nameEl) nameEl.textContent = st.student.fullName ? `Учень: ${st.student.fullName}` : 'Учень: не вказано';
    if (metaEl) metaEl.textContent = `Клас: ${st.student.className || '—'} • Час: ${window.ProgressManager.formatDuration(st.elapsedSeconds)}`;
    if (pctEl) pctEl.textContent = `${m.weightedPct}%`;
    if (barEl) barEl.style.width = `${m.weightedPct}%`;

    SECTIONS.forEach(sec => {
      const badge = document.getElementById(`nav-st-${sec.id}`);
      if (!badge) return;
      if (st.completedSections.includes(sec.id)) {
        badge.textContent = '✓';
        badge.classList.add('done');
      } else if (st.openedSections.includes(sec.id)) {
        badge.textContent = 'відкр.';
        badge.classList.remove('done');
      } else {
        badge.textContent = '•';
        badge.classList.remove('done');
      }
    });
  }

  function renderCurrentSection() {
    const main = document.getElementById('main-container');
    if (!main) return;

    switch (currentSection) {
      case 'home': main.innerHTML = renderHome(); bindHomeEvents(); break;
      case 'intro': main.innerHTML = renderIntro(); bindIntroEvents(); break;
      case 'theory': main.innerHTML = renderTheory(); bindTheoryEvents(); break;
      case 'real-life': main.innerHTML = renderRealLife(); bindRealLifeEvents(); break;
      case 'visual-lab': main.innerHTML = renderVisualLab(); bindVisualLabEvents(); break;
      case 'simulators': main.innerHTML = renderSimulators(); bindSimulatorsEvents(); break;
      case 'python-lab': main.innerHTML = renderPythonLab(); bindPythonLabEvents(); break;
      case 'practice': main.innerHTML = renderPractice(false); bindPracticeEvents(false); break;
      case 'advanced': main.innerHTML = renderPractice(true); bindPracticeEvents(true); break;
      case 'final-test': main.innerHTML = '<div id="final-test-root"></div>'; window.AssessmentModule.renderFinalTest('final-test-root'); break;
      case 'my-progress': main.innerHTML = renderMyProgress(); bindMyProgressEvents(); break;
      case 'report': main.innerHTML = '<div id="report-root"></div>'; window.ReportModule.renderReportSection('report-root'); break;
      default: main.innerHTML = renderHome();
    }
  }

  // 1. ГОЛОВНА СТОРІНКА
  function renderHome() {
    const m = window.ProgressManager.computeMetrics();
    const st = window.ProgressManager.getState();
    const outcomes = [
      'Пояснювати поняття множини.',
      'Визначати належність елементів множині.',
      'Розрізняти підмножину та рівність множин.',
      'Виконувати операції над множинами.',
      'Використовувати закони алгебри множин.',
      'Аналізувати діаграми Венна.',
      'Розв’язувати прикладні задачі.',
      'Використовувати множини в Python.',
      'Створювати власні алгоритми обробки множин.'
    ];

    return `
      <div class="section-header-banner" style="display:grid; grid-template-columns:1.25fr 1fr; gap:24px; align-items:center;">
        <div>
          <span class="badge badge-blue" style="margin-bottom:10px;">Інформатика • 10 клас (профільний рівень)</span>
          <h1>МНОЖИНИ: ПОНЯТТЯ, ВЛАСТИВОСТІ ТА ОПЕРАЦІЇ НАД МНОЖИНАМИ</h1>
          <p style="margin-top:10px;">Повноцінне цифрове навчальне середовище: інтерактивний конспект, діаграми Венна, симулятори операцій, локальна Python-лабораторія, 30 практичних завдань, підсумковий тест та звіт у PDF.</p>
          <div style="margin-top:18px; display:flex; gap:12px; flex-wrap:wrap;">
            <button type="button" id="btn-start-learning" class="btn btn-emerald">▶ Розпочати навчання</button>
            <button type="button" id="btn-go-lab" class="btn btn-outline">🧪 Відкрити лабораторію</button>
          </div>
        </div>
        <div>
          <img src="assets/diagrams/hero-venn.svg" alt="Діаграма Венна для трьох множин" style="width:100%; border-radius:14px; box-shadow:0 10px 25px rgba(0,0,0,0.25);" />
        </div>
      </div>

      <div class="grid-3">
        <div class="card">
          <h3>Поточний прогрес учня</h3>
          <p><strong>${st.student.fullName || 'Гість'}</strong> (${st.student.className || '10 клас'})</p>
          <p>Загальний рейтинг: <strong>${m.weightedPct}%</strong> • Поточна оцінка: <strong>${m.grade12} / 12</strong></p>
          <div class="progress-track"><div class="progress-fill" style="width:${m.weightedPct}%"></div></div>
        </div>
        <div class="card">
          <h3>Можливості лабораторії</h3>
          <ul style="padding-left:18px; font-size:17px;">
            <li>9 теоретичних модулів із мініперевірками</li>
            <li>Інтерактивні діаграми Венна (2 і 3 множини)</li>
            <li>Безпечний виконавець коду Python у браузері</li>
            <li>30 задач тренажера + тест на 20 питань</li>
          </ul>
        </div>
        <div class="card">
          <h3>Орієнтовна структура навчання</h3>
          <ol style="padding-left:18px; font-size:17px;">
            <li>Вступ і базові поняття (Модулі 1–4)</li>
            <li>Операції, закони та Венн (Модулі 5–8)</li>
            <li>Практика, Python і тренажер</li>
            <li>Підсумковий тест та звіт у PDF</li>
          </ol>
        </div>
      </div>

      <div class="card">
        <h3>Після вивчення теми ти зможеш:</h3>
        <div class="grid-3">
          ${outcomes.map((item, idx) => `
            <div style="background:#f8fafc; border:1px solid #e2e8f0; border-radius:12px; padding:14px 16px;">
              <strong>${idx + 1}.</strong> ${item}
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }

  function bindHomeEvents() {
    document.getElementById('btn-start-learning')?.addEventListener('click', () => navigateTo('intro'));
    document.getElementById('btn-go-lab')?.addEventListener('click', () => navigateTo('visual-lab'));
  }

  // 2. ВСТУП ДО ТЕМИ + 10 ДОДАТКОВИХ ІНТЕРАКТИВІВ (Частина 13)
  function renderIntro() {
    return `
      <div class="section-header-banner">
        <h2>Вступ до теми та інтерактивні тренажери мислення</h2>
        <p>Поступовий перехід від інтуїтивного розуміння множин до формальних операцій та алгоритмів.</p>
      </div>

      <div class="card">
        <h3>Навіщо програмісту теорія множин?</h3>
        <p>У сучасній інформатиці множини лежать в основі запитів до баз даних, фільтрації пошукових видач, перевірки прав доступу, аналізу графів та оптимізації алгоритмів. Однією з найпоширеніших задач є пошук унікальних елементів, спільних ознак або відмінностей між наборами даних.</p>
        <div class="callout callout-remember">
          <div class="callout-title">Методика роботи у застосунку</div>
          Спочатку ознайомтеся з поняттям та прикладом, перевірте себе на інтерактивній моделі, перейдіть до симуляторів і Python-лабораторії, а потім закріпіть результат у практичному тренажері.
        </div>
      </div>

      <div class="card">
        <h3>10 інтерактивних міні-тренажерів для тренування логіки</h3>
        <p>Кожен інтерактив тренує окрему навичку аналізу множин.</p>

        <div class="grid-2">
          <!-- 1. Збери множину -->
          <div class="exercise-card">
            <span class="badge badge-blue">1. Збери множину</span>
            <p style="margin-top:8px;">Оберіть числа, які належать множині <code>{x ∈ ℕ | x парне і x ≤ 8}</code>:</p>
            <div id="mini1-opts">
              ${['1', '2', '4', '6', '7', '8'].map(n => `<label class="option-label"><input type="checkbox" value="${n}" /><span>${n}</span></label>`).join('')}
            </div>
            <button type="button" class="btn btn-primary btn-sm" id="btn-mini1">Перевірити</button>
            <div class="feedback-box" id="fb-mini1"></div>
          </div>

          <!-- 2. Знайди спільне -->
          <div class="exercise-card">
            <span class="badge badge-green">2. Знайди спільне (A ∩ B)</span>
            <p style="margin-top:8px;">A = {12, 15, 18, 21}, B = {15, 18, 24, 30}. Введіть перетин через кому:</p>
            <input type="text" id="mini2-inp" class="input-field" placeholder="Наприклад: 15, 18" />
            <button type="button" class="btn btn-emerald btn-sm" id="btn-mini2" style="margin-top:10px;">Перевірити</button>
            <div class="feedback-box" id="fb-mini2"></div>
          </div>

          <!-- 3. Що зайве? -->
          <div class="exercise-card">
            <span class="badge badge-violet">3. Що зайве?</span>
            <p style="margin-top:8px;">Який елемент НЕ належить множині степенів двійки {2, 4, 8, 16, 32}?</p>
            <div id="mini3-opts">
              ${['4', '16', '24', '32'].map(n => `<label class="option-label"><input type="radio" name="m3" value="${n}" /><span>${n}</span></label>`).join('')}
            </div>
            <button type="button" class="btn btn-violet btn-sm" id="btn-mini3">Перевірити</button>
            <div class="feedback-box" id="fb-mini3"></div>
          </div>

          <!-- 4. Віднови множину -->
          <div class="exercise-card">
            <span class="badge badge-amber">4. Віднови множину</span>
            <p style="margin-top:8px;">Дано A = {1, 2, 3, 4, 5}, A \ B = {1, 3}, A ∩ B = {2, 4}. Який елемент пропущено в множині B = {2, 4, ?}?</p>
            <input type="text" id="mini4-inp" class="input-field" placeholder="Введіть число" />
            <button type="button" class="btn btn-primary btn-sm" id="btn-mini4" style="margin-top:10px;">Перевірити</button>
            <div class="feedback-box" id="fb-mini4"></div>
          </div>

          <!-- 5. Розфарбуй діаграму -->
          <div class="exercise-card">
            <span class="badge badge-blue">5. Розфарбуй діаграму</span>
            <p style="margin-top:8px;">Клікніть по області діаграми, що відповідає перетину <strong>A ∩ B</strong>:</p>
            <div id="mini5-venn"></div>
            <button type="button" class="btn btn-primary btn-sm" id="btn-mini5" style="margin-top:10px;">Перевірити вибір</button>
            <div class="feedback-box" id="fb-mini5"></div>
          </div>

          <!-- 6. Вгадай операцію -->
          <div class="exercise-card">
            <span class="badge badge-green">6. Вгадай операцію</span>
            <p style="margin-top:8px;">Для A = {1, 2, 3} і B = {3, 4, 5} отримано результат {1, 2, 4, 5}. Яка це операція?</p>
            <select id="mini6-sel" class="select-field">
              <option value="">-- Оберіть операцію --</option>
              <option value="union">A ∪ B (Об’єднання)</option>
              <option value="inter">A ∩ B (Перетин)</option>
              <option value="sym">A △ B (Симетрична різниця)</option>
            </select>
            <button type="button" class="btn btn-emerald btn-sm" id="btn-mini6" style="margin-top:10px;">Перевірити</button>
            <div class="feedback-box" id="fb-mini6"></div>
          </div>

          <!-- 7. Виправ помилку -->
          <div class="exercise-card">
            <span class="badge badge-violet">7. Виправ помилку</span>
            <p style="margin-top:8px;">Учень написав: <code>{5} ∈ {5, 6, 7}</code>. Як виправити запис для включення множини?</p>
            <input type="text" id="mini7-inp" class="input-field" placeholder="Наприклад: {5} ⊂ {5, 6, 7}" />
            <button type="button" class="btn btn-violet btn-sm" id="btn-mini7" style="margin-top:10px;">Перевірити</button>
            <div class="feedback-box" id="fb-mini7"></div>
          </div>

          <!-- 8. Математичний детектив -->
          <div class="exercise-card">
            <span class="badge badge-amber">8. Математичний детектив</span>
            <p style="margin-top:8px;">У коді 12 учнів знають Python, 9 — C++, а всього в обох групах 16 учнів. Скільки учнів вивчають ОБИДВІ мови?</p>
            <input type="text" id="mini8-inp" class="input-field" placeholder="Введіть число" />
            <button type="button" class="btn btn-primary btn-sm" id="btn-mini8" style="margin-top:10px;">Перевірити</button>
            <div class="feedback-box" id="fb-mini8"></div>
          </div>

          <!-- 9. Кодер множин -->
          <div class="exercise-card">
            <span class="badge badge-green">9. Кодер множин</span>
            <p style="margin-top:8px;">Який оператор у Python відповідає різниці множин <code>A \ B</code>?</p>
            <select id="mini9-sel" class="select-field">
              <option value="">-- Оберіть оператор --</option>
              <option value="-">A - B</option>
              <option value="^">A ^ B</option>
              <option value="&">A &amp; B</option>
            </select>
            <button type="button" class="btn btn-emerald btn-sm" id="btn-mini9" style="margin-top:10px;">Перевірити</button>
            <div class="feedback-box" id="fb-mini9"></div>
          </div>

          <!-- 10. Знайди відповідність -->
          <div class="exercise-card">
            <span class="badge badge-blue">10. Знайди відповідність</span>
            <p style="margin-top:8px;">Зіставте запис <code>A̅ = U \ A</code> з його словесним змістом:</p>
            <select id="mini10-sel" class="select-field">
              <option value="">-- Оберіть відповідність --</option>
              <option value="comp">Усі елементи універсальної множини U, що не входять до A</option>
              <option value="inter">Спільні елементи множин U та A</option>
              <option value="sym">Елементи, що належать лише A або лише U</option>
            </select>
            <button type="button" class="btn btn-primary btn-sm" id="btn-mini10" style="margin-top:10px;">Перевірити</button>
            <div class="feedback-box" id="fb-mini10"></div>
          </div>
        </div>
      </div>
    `;
  }

  function showMiniFeedback(id, ok, msg) {
    const box = document.getElementById(id);
    if (!box) return;
    box.className = `feedback-box show ${ok ? 'correct' : 'incorrect'}`;
    box.innerHTML = (ok ? '<strong>Вірно!</strong> ' : '<strong>Спробуйте ще раз.</strong> ') + msg;
  }

  function bindIntroEvents() {
    let selectedMini5Region = null;
    window.VennDiagrams.renderTwoSetsVenn('mini5-venn', {
      highlight: 'custom',
      selectedRegions: [],
      interactive: true,
      onRegionToggle: (reg) => {
        selectedMini5Region = reg;
        window.VennDiagrams.renderTwoSetsVenn('mini5-venn', {
          highlight: 'custom',
          selectedRegions: [reg],
          interactive: true,
          onRegionToggle: (r) => {
            selectedMini5Region = r;
            window.VennDiagrams.renderTwoSetsVenn('mini5-venn', { highlight: 'custom', selectedRegions: [r] });
          }
        });
      }
    });

    document.getElementById('btn-mini1')?.addEventListener('click', () => {
      const vals = [...document.querySelectorAll('#mini1-opts input:checked')].map(i => i.value);
      const ok = window.SetsEngine.areSetsEqual(vals, ['2', '4', '6', '8']);
      window.ProgressManager.recordExtraChallenge('mini1', ok);
      showMiniFeedback('fb-mini1', ok, 'Парні натуральні числа ≤ 8 — це {2, 4, 6, 8}.');
    });

    document.getElementById('btn-mini2')?.addEventListener('click', () => {
      const ok = window.SetsEngine.areSetsEqual(document.getElementById('mini2-inp').value, ['15', '18']);
      window.ProgressManager.recordExtraChallenge('mini2', ok);
      showMiniFeedback('fb-mini2', ok, 'Спільні елементи множин A та B: {15, 18}.');
    });

    document.getElementById('btn-mini3')?.addEventListener('click', () => {
      const sel = document.querySelector('input[name="m3"]:checked')?.value;
      const ok = sel === '24';
      window.ProgressManager.recordExtraChallenge('mini3', ok);
      showMiniFeedback('fb-mini3', ok, '24 не є степенем двійки (2⁴ = 16, 2⁵ = 32).');
    });

    document.getElementById('btn-mini4')?.addEventListener('click', () => {
      const val = document.getElementById('mini4-inp').value.trim();
      const ok = val === '5';
      window.ProgressManager.recordExtraChallenge('mini4', ok);
      showMiniFeedback('fb-mini4', ok, 'Оскільки A \ B = {1, 3}, елемент 5 із A має належати B.');
    });

    document.getElementById('btn-mini5')?.addEventListener('click', () => {
      const ok = selectedMini5Region === 'bothAB';
      window.ProgressManager.recordExtraChallenge('mini5', ok);
      showMiniFeedback('fb-mini5', ok, 'Перетин A ∩ B — це центральна спільна частина двох кругів.');
    });

    document.getElementById('btn-mini6')?.addEventListener('click', () => {
      const ok = document.getElementById('mini6-sel').value === 'sym';
      window.ProgressManager.recordExtraChallenge('mini6', ok);
      showMiniFeedback('fb-mini6', ok, 'Симетрична різниця A △ B = {1, 2, 4, 5}.');
    });

    document.getElementById('btn-mini7')?.addEventListener('click', () => {
      const v = document.getElementById('mini7-inp').value.replace(/\s+/g, '');
      const ok = v.includes('{5}') && (v.includes('⊂') || v.includes('⊆'));
      window.ProgressManager.recordExtraChallenge('mini7', ok);
      showMiniFeedback('fb-mini7', ok, 'Правильний запис включення: {5} ⊂ {5, 6, 7}.');
    });

    document.getElementById('btn-mini8')?.addEventListener('click', () => {
      const ok = document.getElementById('mini8-inp').value.trim() === '5';
      window.ProgressManager.recordExtraChallenge('mini8', ok);
      showMiniFeedback('fb-mini8', ok, 'За формулою |A ∩ B| = 12 + 9 − 16 = 5 учнів.');
    });

    document.getElementById('btn-mini9')?.addEventListener('click', () => {
      const ok = document.getElementById('mini9-sel').value === '-';
      window.ProgressManager.recordExtraChallenge('mini9', ok);
      showMiniFeedback('fb-mini9', ok, 'У Python різниця множин позначається оператором -.');
    });

    document.getElementById('btn-mini10')?.addEventListener('click', () => {
      const ok = document.getElementById('mini10-sel').value === 'comp';
      window.ProgressManager.recordExtraChallenge('mini10', ok);
      showMiniFeedback('fb-mini10', ok, 'Доповнення A̅ = U \ A містить елементи універсуму U поза множиною A.');
    });
  }

  // 3. ТЕОРЕТИЧНИЙ КУРС (9 модулів)
  function renderTheory() {
    const mod = window.TheoryData.MODULES.find(m => m.id === activeTheoryModuleId) || window.TheoryData.MODULES[0];
    const savedQuiz = window.ProgressManager.getState().theoryQuizzes[mod.id];

    return `
      <div class="section-header-banner">
        <h2>Теоретичний курс (9 модулів)</h2>
        <p>Поглиблений виклад теорії з математичними формулами, прикладами, аналізом помилок та мініперевіркою.</p>
      </div>

      <div class="tabs-bar">
        ${window.TheoryData.MODULES.map(m => `
          <button type="button" class="tab-btn ${m.id === mod.id ? 'active' : ''}" data-mod="${m.id}">${m.title.split('.')[0]}</button>
        `).join('')}
      </div>

      <div class="card">
        <h2>${mod.title}</h2>
        <p><em>${mod.summary}</em></p>
        <hr style="margin:14px 0 18px; border:none; border-top:1px solid var(--border-light);" />
        <div>${mod.content}</div>

        <div class="exercise-card" style="margin-top:22px; background:#f8fafc;">
          <div class="exercise-header">
            <span class="badge badge-blue">Мініперевірка модуля</span>
            <span class="caption">${savedQuiz && savedQuiz.solved ? '✓ Зараховано' : 'Перевірте розуміння'}</span>
          </div>
          <p><strong>${mod.quiz.question}</strong></p>
          <div id="theory-quiz-options">
            ${mod.quiz.options.map(opt => `
              <label class="option-label">
                <input type="checkbox" value="${opt.id}" data-correct="${opt.correct}" />
                <span>${opt.text}</span>
              </label>
            `).join('')}
          </div>
          <button type="button" id="btn-check-theory-quiz" class="btn btn-primary">Перевірити відповідь</button>
          <div class="feedback-box" id="theory-quiz-fb"></div>
        </div>
      </div>
    `;
  }

  function bindTheoryEvents() {
    document.querySelectorAll('[data-mod]').forEach(btn => {
      btn.addEventListener('click', () => {
        activeTheoryModuleId = btn.getAttribute('data-mod');
        renderCurrentSection();
      });
    });

    if (activeTheoryModuleId === 'm7') {
      window.VennDiagrams.renderThreeSetsVenn('m7-venn-preview', { highlight: 'abc' });
    }

    document.getElementById('m4-power-btn')?.addEventListener('click', () => {
      const raw = document.getElementById('m4-power-input').value;
      const elems = window.SetsEngine.parseSetInput(raw);
      const subsets = window.SetsEngine.powerSet(elems);
      const out = document.getElementById('m4-power-result');
      out.innerHTML = `
        <p>Потужність |A| = <strong>${elems.length}</strong>, кількість підмножин: <strong>2<sup>${elems.length}</sup> = ${subsets.length}</strong>.</p>
        <p><strong>Усі підмножини:</strong> ${subsets.map(s => s.length ? `{${s.join(', ')}}` : '∅').join(', ')}</p>
      `;
    });

    document.getElementById('btn-check-theory-quiz')?.addEventListener('click', () => {
      const mod = window.TheoryData.MODULES.find(m => m.id === activeTheoryModuleId);
      const checks = [...document.querySelectorAll('#theory-quiz-options input')];
      const selected = checks.filter(c => c.checked).map(c => c.value);
      const expected = mod.quiz.options.filter(o => o.correct).map(o => o.id);
      const ok = window.SetsEngine.areSetsEqual(selected, expected);

      window.ProgressManager.recordTheoryQuiz(mod.id, ok);
      const fb = document.getElementById('theory-quiz-fb');
      fb.className = `feedback-box show ${ok ? 'correct' : 'incorrect'}`;
      fb.innerHTML = (ok ? '<strong>Правильно!</strong> ' : '<strong>Відповідь неточна.</strong> ') + mod.quiz.explanation;
      refreshAllIndicators();
    });
  }

  // 4. МНОЖИНИ В РЕАЛЬНОМУ ЖИТТІ (10 сфер)
  function renderRealLife() {
    return `
      <div class="section-header-banner">
        <h2>Множини в реальному житті (10 сфер)</h2>
        <p>Як теоретико-множинні операції працюють у пошукових системах, базах даних, кібербезпеці, ШІ та аналітиці.</p>
      </div>
      <div class="grid-2">
        ${window.TheoryData.REAL_LIFE_DOMAINS.map((d, idx) => `
          <div class="card">
            <h3>${d.icon} ${d.title}</h3>
            <p><strong>Ситуація:</strong> ${d.situation}</p>
            <p><strong>Математична модель:</strong> ${d.model}</p>
            <div class="math-block" style="font-size:16px;">${d.example}</div>
            <p><strong>Міні-завдання:</strong> ${d.miniQuestion}</p>
            <div id="rl-opts-${idx}">
              ${d.options.map((o, oIdx) => `
                <label class="option-label"><input type="radio" name="rl_${idx}" value="${oIdx}" /><span>${o}</span></label>
              `).join('')}
            </div>
            <button type="button" class="btn btn-primary btn-sm rl-check-btn" data-rl="${idx}">Перевірити</button>
            <div class="feedback-box" id="rl-fb-${idx}"></div>
          </div>
        `).join('')}
      </div>
    `;
  }

  function bindRealLifeEvents() {
    document.querySelectorAll('.rl-check-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.getAttribute('data-rl'));
        const d = window.TheoryData.REAL_LIFE_DOMAINS[idx];
        const sel = document.querySelector(`input[name="rl_${idx}"]:checked`);
        const ok = sel && Number(sel.value) === d.correctIdx;
        window.ProgressManager.recordExtraChallenge(`rl_${idx}`, ok);
        const fb = document.getElementById(`rl-fb-${idx}`);
        fb.className = `feedback-box show ${ok ? 'correct' : 'incorrect'}`;
        fb.innerHTML = ok
          ? `<strong>Правильно!</strong> Обраний варіант «${d.options[d.correctIdx]}» точно описує цю ситуацію.`
          : `<strong>Неправильно.</strong> Правильна відповідь: <strong>${d.options[d.correctIdx]}</strong>.`;
      });
    });
  }

  // 5. ВІЗУАЛЬНА ЛАБОРАТОРІЯ (Конструктор + Інтерактивні Венни 2/3 + Режим «Вгадай результат»)
  function renderVisualLab() {
    return `
      <div class="section-header-banner">
        <h2>Візуальна лабораторія</h2>
        <p>Експериментуйте зі складом множин A, B, C та U, досліджуйте діаграми Венна та перевіряйте інтуїцію в режимі «Вгадай результат».</p>
      </div>

      <div class="card">
        <h3>6.1. Конструктор множин</h3>
        <div class="grid-2">
          <div>
            <label style="font-weight:700;">Універсальна множина U</label>
            <input type="text" id="lab-u" class="input-field" value="${simSetU}" />
          </div>
          <div>
            <label style="font-weight:700;">Множина A</label>
            <input type="text" id="lab-a" class="input-field" value="${simSetA}" />
          </div>
          <div>
            <label style="font-weight:700;">Множина B</label>
            <input type="text" id="lab-b" class="input-field" value="${simSetB}" />
          </div>
          <div>
            <label style="font-weight:700;">Множина C (для діаграми з 3 множин)</label>
            <input type="text" id="lab-c" class="input-field" value="${simSetC}" />
          </div>
        </div>
        <button type="button" id="btn-lab-apply" class="btn btn-primary" style="margin-top:14px;">Оновити діаграми та розрахунки</button>
      </div>

      <div class="grid-2">
        <div class="card">
          <h3>6.3. Діаграма Венна для 2 множин</h3>
          <div style="margin-bottom:10px;">
            <select id="venn2-op" class="select-field">
              <option value="union">Об’єднання (A ∪ B)</option>
              <option value="intersection">Перетин (A ∩ B)</option>
              <option value="diffAB">Різниця (A \ B)</option>
              <option value="diffBA">Обернена різниця (B \ A)</option>
              <option value="symDiff">Симетрична різниця (A △ B)</option>
              <option value="compA">Доповнення A̅ (U \ A)</option>
              <option value="compB">Доповнення B̅ (U \ B)</option>
            </select>
          </div>
          <div id="lab-venn-2"></div>
        </div>

        <div class="card">
          <h3>Діаграма Венна для 3 множин (A, B, C)</h3>
          <div style="margin-bottom:10px;">
            <select id="venn3-op" class="select-field">
              <option value="abc">Потрійний перетин (A ∩ B ∩ C)</option>
              <option value="union">Об’єднання трьох множин (A ∪ B ∪ C)</option>
              <option value="ab">Перетин A та B (A ∩ B)</option>
              <option value="ac">Перетин A та C (A ∩ C)</option>
              <option value="bc">Перетин B та C (B ∩ C)</option>
              <option value="onlyA">Тільки множина A</option>
              <option value="distrib1">Дистрибутивність: A ∩ (B ∪ C)</option>
              <option value="morgan1">Закон де Моргана: (A ∪ B)̅</option>
            </select>
          </div>
          <div id="lab-venn-3"></div>
        </div>
      </div>

      <div class="card">
        <h3>6.4. Режим «Вгадай результат»</h3>
        <p>Система згенерувала дві множини. Введіть результат операції та перевірте себе:</p>
        <div id="guess-challenge-box"></div>
        <div style="display:flex; gap:10px; flex-wrap:wrap; margin-top:10px;">
          <input type="text" id="guess-ans-input" class="input-field" style="max-width:340px;" placeholder="Наприклад: 2, 4 або ∅" />
          <button type="button" id="btn-guess-check" class="btn btn-emerald">Перевірити</button>
          <button type="button" id="btn-guess-next" class="btn btn-outline">Нова задача</button>
        </div>
        <div class="feedback-box" id="guess-fb"></div>
      </div>
    `;
  }

  function generateGuessTask() {
    const ops = [
      { sym: 'A ∪ B', fn: (a, b) => window.SetsEngine.union(a, b) },
      { sym: 'A ∩ B', fn: (a, b) => window.SetsEngine.intersection(a, b) },
      { sym: 'A \ B', fn: (a, b) => window.SetsEngine.difference(a, b) },
      { sym: 'A △ B', fn: (a, b) => window.SetsEngine.symmetricDifference(a, b) }
    ];
    const pool = [1, 2, 3, 4, 5, 6, 7, 8, 9];
    const pick = () => {
      const shuffled = [...pool].sort(() => Math.random() - 0.5);
      return shuffled.slice(0, 4).sort((a, b) => a - b).map(String);
    };
    const a = pick();
    const b = pick();
    const chosenOp = ops[Math.floor(Math.random() * ops.length)];
    guessTarget = { a, b, opSym: chosenOp.sym, expected: chosenOp.fn(a, b) };

    const box = document.getElementById('guess-challenge-box');
    if (box) {
      box.innerHTML = `
        <div class="math-block">
          A = ${window.SetsEngine.formatSet(a)} &nbsp;&nbsp;|&nbsp;&nbsp; B = ${window.SetsEngine.formatSet(b)}<br/>
          Знайдіть: <strong>${chosenOp.sym}</strong>
        </div>
      `;
    }
    const inp = document.getElementById('guess-ans-input');
    if (inp) inp.value = '';
    const fb = document.getElementById('guess-fb');
    if (fb) fb.className = 'feedback-box';
  }

  function bindVisualLabEvents() {
    const redraw = () => {
      simSetU = document.getElementById('lab-u')?.value || simSetU;
      simSetA = document.getElementById('lab-a')?.value || simSetA;
      simSetB = document.getElementById('lab-b')?.value || simSetB;
      simSetC = document.getElementById('lab-c')?.value || simSetC;
      const h2 = document.getElementById('venn2-op')?.value || 'union';
      const h3 = document.getElementById('venn3-op')?.value || 'abc';

      window.VennDiagrams.renderTwoSetsVenn('lab-venn-2', { U: simSetU, A: simSetA, B: simSetB, highlight: h2 });
      window.VennDiagrams.renderThreeSetsVenn('lab-venn-3', { U: simSetU, A: simSetA, B: simSetB, C: simSetC, highlight: h3 });
    };

    redraw();
    document.getElementById('btn-lab-apply')?.addEventListener('click', redraw);
    document.getElementById('venn2-op')?.addEventListener('change', redraw);
    document.getElementById('venn3-op')?.addEventListener('change', redraw);

    generateGuessTask();
    document.getElementById('btn-guess-next')?.addEventListener('click', generateGuessTask);
    document.getElementById('btn-guess-check')?.addEventListener('click', () => {
      if (!guessTarget) return;
      const raw = document.getElementById('guess-ans-input').value.trim();
      const userSet = (raw === '∅' || raw === '{}') ? [] : window.SetsEngine.parseSetInput(raw);
      const ok = window.SetsEngine.areSetsEqual(userSet, guessTarget.expected);
      window.ProgressManager.recordExtraChallenge('guess_lab', ok);
      const fb = document.getElementById('guess-fb');
      fb.className = `feedback-box show ${ok ? 'correct' : 'incorrect'}`;
      fb.innerHTML = (ok ? '<strong>Точно!</strong> ' : '<strong>Не зовсім так.</strong> ') +
        `Результат ${guessTarget.opSym} для A = ${window.SetsEngine.formatSet(guessTarget.a)} та B = ${window.SetsEngine.formatSet(guessTarget.b)} дорівнює <strong>${window.SetsEngine.formatSet(guessTarget.expected)}</strong>.`;
    });
  }

  // 6. СИМУЛЯТОРИ ОПЕРАЦІЙ
  function renderSimulators() {
    return `
      <div class="section-header-banner">
        <h2>Симулятори операцій над множинами</h2>
        <p>Обчисліть результат у реальному часі з покроковим математичним поясненням та діаграмою Венна.</p>
      </div>
      <div class="card">
        <div class="grid-3">
          <div>
            <label style="font-weight:700;">Універсальна множина U</label>
            <input type="text" id="sim-u" class="input-field" value="${simSetU}" />
          </div>
          <div>
            <label style="font-weight:700;">Множина A</label>
            <input type="text" id="sim-a" class="input-field" value="${simSetA}" />
          </div>
          <div>
            <label style="font-weight:700;">Множина B</label>
            <input type="text" id="sim-b" class="input-field" value="${simSetB}" />
          </div>
        </div>
        <div style="display:flex; flex-wrap:wrap; gap:8px; margin-top:16px;">
          ${[
            { key: 'union', label: 'A ∪ B (Об’єднання)' },
            { key: 'intersection', label: 'A ∩ B (Перетин)' },
            { key: 'diffAB', label: 'A \ B (Різниця)' },
            { key: 'diffBA', label: 'B \ A (Обернена різниця)' },
            { key: 'symDiff', label: 'A △ B (Симетрична різниця)' },
            { key: 'compA', label: 'Доповнення A̅' },
            { key: 'compB', label: 'Доповнення B̅' }
          ].map(o => `<button type="button" class="btn ${simOp === o.key ? 'btn-primary' : 'btn-outline'} sim-op-btn" data-op="${o.key}">${o.label}</button>`).join('')}
        </div>
        <div id="sim-result-panel" style="margin-top:20px;"></div>
      </div>
    `;
  }

  function bindSimulatorsEvents() {
    const runSim = () => {
      simSetU = document.getElementById('sim-u')?.value || simSetU;
      simSetA = document.getElementById('sim-a')?.value || simSetA;
      simSetB = document.getElementById('sim-b')?.value || simSetB;

      const A = window.SetsEngine.parseSetInput(simSetA);
      const B = window.SetsEngine.parseSetInput(simSetB);
      const U = window.SetsEngine.union(window.SetsEngine.parseSetInput(simSetU), window.SetsEngine.union(A, B));

      let opTitle = '', formula = '', resArr = [], steps = '';
      if (simOp === 'union') {
        opTitle = 'Об’єднання множин'; formula = 'A ∪ B'; resArr = window.SetsEngine.union(A, B);
        steps = `Беремо всі елементи з A (${window.SetsEngine.formatSet(A)}) та додаємо елементи з B (${window.SetsEngine.formatSet(B)}) без повторів.`;
      } else if (simOp === 'intersection') {
        opTitle = 'Перетин множин'; formula = 'A ∩ B'; resArr = window.SetsEngine.intersection(A, B);
        steps = `Відбираємо елементи, які присутні одночасно і в A, і в B.`;
      } else if (simOp === 'diffAB') {
        opTitle = 'Різниця множин'; formula = 'A \ B'; resArr = window.SetsEngine.difference(A, B);
        steps = `З множини A виключаємо ті елементи, які входять до B (${window.SetsEngine.formatSet(window.SetsEngine.intersection(A, B))}).`;
      } else if (simOp === 'diffBA') {
        opTitle = 'Обернена різниця множин'; formula = 'B \ A'; resArr = window.SetsEngine.difference(B, A);
        steps = `З множини B виключаємо ті елементи, які входять до A.`;
      } else if (simOp === 'symDiff') {
        opTitle = 'Симетрична різниця множин'; formula = 'A △ B = (A \ B) ∪ (B \ A)'; resArr = window.SetsEngine.symmetricDifference(A, B);
        steps = `A \ B = ${window.SetsEngine.formatSet(window.SetsEngine.difference(A, B))}, B \ A = ${window.SetsEngine.formatSet(window.SetsEngine.difference(B, A))}. Об’єднуємо їх.`;
      } else if (simOp === 'compA') {
        opTitle = 'Доповнення множини A'; formula = 'A̅ = U \ A'; resArr = window.SetsEngine.complement(U, A);
        steps = `Від універсальної множини U = ${window.SetsEngine.formatSet(U)} віднімаємо елементи множини A.`;
      } else if (simOp === 'compB') {
        opTitle = 'Доповнення множини B'; formula = 'B̅ = U \ B'; resArr = window.SetsEngine.complement(U, B);
        steps = `Від універсальної множини U = ${window.SetsEngine.formatSet(U)} віднімаємо елементи множини B.`;
      }

      const panel = document.getElementById('sim-result-panel');
      if (!panel) return;
      panel.innerHTML = `
        <div class="grid-2" style="align-items:center;">
          <div>
            <h3>1. ${opTitle}</h3>
            <p><strong>2. Математичний запис:</strong> <span class="math-formula">${formula}</span></p>
            <p><strong>3. Результат:</strong> <span class="math-formula">${window.SetsEngine.formatSet(resArr)}</span> (потужність: ${resArr.length})</p>
            <p><strong>4. Покрокове пояснення:</strong> ${steps}</p>
          </div>
          <div id="sim-venn-box"></div>
        </div>
      `;
      window.VennDiagrams.renderTwoSetsVenn('sim-venn-box', { U, A, B, highlight: simOp });
    };

    runSim();

    document.querySelectorAll('.sim-op-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        simOp = btn.getAttribute('data-op');
        document.querySelectorAll('.sim-op-btn').forEach(b => {
          b.className = `btn ${b.getAttribute('data-op') === simOp ? 'btn-primary' : 'btn-outline'} sim-op-btn`;
        });
        runSim();
      });
    });

    ['sim-u', 'sim-a', 'sim-b'].forEach(id => {
      document.getElementById(id)?.addEventListener('input', runSim);
    });
  }

  // 7. PYTHON-ЛАБОРАТОРІЯ (Демо-приклади + Конструктор коду + 15 завдань тренажера)
  function renderPythonLab() {
    const demos = [
      {
        title: 'Оператори |, &, -, ^ над множинами',
        code: 'A = {1, 2, 3, 4}
B = {3, 4, 5, 6}
print("Об'єднання:", A | B)
print("Перетин:", A & B)
print("Різниця A-B:", A - B)
print("Симетрична різниця:", A ^ B)',
        exp: 'Оператори |, &, -, ^ обчислюють відповідні теоретико-множинні результати та повертають новий set.'
      },
      {
        title: 'Генератор множини та видалення дублікатів',
        code: 'raw = [2, 4, 2, 6, 8, 4]
u = set(raw)
even_sq = {x ** 2 for x in range(1, 6) if x % 2 == 0}
print("Унікальні:", u)
print("Квадрати парних:", even_sq)',
        exp: 'set(raw) прибирає дублікати зі списку, а генератор {x ** 2 ...} створює множину за умовою.'
      }
    ];

    return `
      <div class="section-header-banner">
        <h2>Python-лабораторія (локальний безпечний інтерпретатор)</h2>
        <p>Працює повністю офлайн у браузері без eval() або зовнішнього сервера. Для складних наукових бібліотек на кшталт NumPy/Pyodide у статичному середовищі знадобилося б підключення зовнішніх модулів.</p>
      </div>

      <div class="card">
        <h3>7.1. Демонстрація коду Python</h3>
        <div class="grid-2">
          ${demos.map((d, idx) => `
            <div class="exercise-card">
              <h4>${d.title}</h4>
              <textarea id="py-demo-code-${idx}" class="code-editor" rows="5">${d.code}</textarea>
              <button type="button" class="btn btn-emerald btn-sm py-demo-run" data-idx="${idx}" style="margin-top:10px;">▶ Виконати код</button>
              <div class="code-output" id="py-demo-out-${idx}">Натисніть «Виконати код», щоб побачити виведення.</div>
              <p class="caption" style="margin-top:8px;">${d.exp}</p>
            </div>
          `).join('')}
        </div>
      </div>

      <div class="card">
        <h3>7.2. Конструктор коду Python</h3>
        <div class="grid-3">
          <div>
            <label style="font-weight:700;">Елементи множини A</label>
            <input type="text" id="py-b-a" class="input-field" value="1, 2, 3, 4" />
          </div>
          <div>
            <label style="font-weight:700;">Елементи множини B</label>
            <input type="text" id="py-b-b" class="input-field" value="3, 4, 5, 6" />
          </div>
          <div>
            <label style="font-weight:700;">Операція</label>
            <select id="py-b-op" class="select-field">
              <option value="|">Об’єднання (A | B)</option>
              <option value="&">Перетин (A &amp; B)</option>
              <option value="-">Різниця (A - B)</option>
              <option value="^">Симетрична різниця (A ^ B)</option>
            </select>
          </div>
        </div>
        <textarea id="py-builder-code" class="code-editor" rows="4" style="margin-top:12px;"></textarea>
        <button type="button" id="btn-py-builder-run" class="btn btn-primary" style="margin-top:10px;">▶ Виконати згенерований код</button>
        <div class="code-output" id="py-builder-out">Результат з’явиться тут.</div>
      </div>

      <div class="card">
        <h3>7.3. Тренажер Python (15 завдань)</h3>
        ${window.PythonLab.PYTHON_TASKS.map(t => {
          const prev = window.ProgressManager.getState().pythonResults[t.id];
          return `
            <div class="exercise-card">
              <div class="exercise-header">
                <h4>${t.title}</h4>
                <span class="badge ${prev && prev.solved ? 'badge-green' : 'badge-blue'}">${prev && prev.solved ? '✓ Виконано' : `Спроб: ${prev ? prev.attempts : 0}`}</span>
              </div>
              <p>${t.prompt}</p>
              <p class="caption">${t.sample} • Очікувано: <code>${t.expectedText}</code></p>
              <textarea id="py-task-code-${t.id}" class="code-editor" rows="4">${t.starter}</textarea>
              <div style="display:flex; gap:10px; margin-top:10px; flex-wrap:wrap;">
                <button type="button" class="btn btn-emerald btn-sm py-task-run" data-id="${t.id}">▶ Виконати</button>
                <button type="button" class="btn btn-primary btn-sm py-task-check" data-id="${t.id}">✓ Перевірити</button>
              </div>
              <div class="code-output" id="py-task-out-${t.id}">Вивід програми...</div>
              <div class="feedback-box" id="py-task-fb-${t.id}"></div>
            </div>
          `;
        }).join('')}
      </div>
    `;
  }

  function bindPythonLabEvents() {
    document.querySelectorAll('.py-demo-run').forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = btn.getAttribute('data-idx');
        const code = document.getElementById(`py-demo-code-${idx}`).value;
        const res = window.PythonLab.runPython(code);
        const out = document.getElementById(`py-demo-out-${idx}`);
        out.className = `code-output ${res.ok ? '' : 'error'}`;
        out.textContent = res.output;
      });
    });

    const syncBuilder = () => {
      const aItems = window.SetsEngine.parseSetInput(document.getElementById('py-b-a').value).map(x => Number.isNaN(Number(x)) ? `'${x}'` : x);
      const bItems = window.SetsEngine.parseSetInput(document.getElementById('py-b-b').value).map(x => Number.isNaN(Number(x)) ? `'${x}'` : x);
      const op = document.getElementById('py-b-op').value;
      const ta = document.getElementById('py-builder-code');
      if (ta) {
        ta.value = `A = {${aItems.join(', ')}}
B = {${bItems.join(', ')}}
result = A ${op} B
print(result)`;
      }
    };

    syncBuilder();
    ['py-b-a', 'py-b-b', 'py-b-op'].forEach(id => document.getElementById(id)?.addEventListener('input', syncBuilder));
    document.getElementById('py-b-op')?.addEventListener('change', syncBuilder);

    document.getElementById('btn-py-builder-run')?.addEventListener('click', () => {
      const res = window.PythonLab.runPython(document.getElementById('py-builder-code').value);
      const out = document.getElementById('py-builder-out');
      out.className = `code-output ${res.ok ? '' : 'error'}`;
      out.textContent = res.output;
    });

    document.querySelectorAll('.py-task-run').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-id');
        const code = document.getElementById(`py-task-code-${id}`).value;
        const res = window.PythonLab.runPython(code);
        const out = document.getElementById(`py-task-out-${id}`);
        out.className = `code-output ${res.ok ? '' : 'error'}`;
        out.textContent = res.output;
      });
    });

    document.querySelectorAll('.py-task-check').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-id');
        const task = window.PythonLab.PYTHON_TASKS.find(t => t.id === id);
        const code = document.getElementById(`py-task-code-${id}`).value;
        const res = window.PythonLab.runPython(code);
        const out = document.getElementById(`py-task-out-${id}`);
        out.className = `code-output ${res.ok ? '' : 'error'}`;
        out.textContent = res.output;

        const ok = Boolean(task.check(res));
        window.ProgressManager.recordPythonAttempt(id, ok);
        const fb = document.getElementById(`py-task-fb-${id}`);
        fb.className = `feedback-box show ${ok ? 'correct' : 'incorrect'}`;
        fb.innerHTML = ok
          ? `<strong>Завдання виконано вірно!</strong> Отримано очікуваний результат <code>${task.expectedText}</code>.`
          : `<strong>Перевірте код.</strong> Підказка: ${task.hint}`;
        refreshAllIndicators();
      });
    });
  }

  // 8 & 9. ПРАКТИЧНИЙ ТРЕНАЖЕР (30 завдань) ТА ЗАВДАННЯ ПІДВИЩЕНОЇ СКЛАДНОСТІ (Рівень 3)
  function renderPractice(onlyAdvanced) {
    const tasks = onlyAdvanced
      ? window.ExercisesData.PRACTICE_TASKS.filter(t => t.level === 3)
      : window.ExercisesData.PRACTICE_TASKS.filter(t => t.level === activePracticeLevel);

    const headerTitle = onlyAdvanced
      ? 'Завдання підвищеної складності (Рівень 3)'
      : 'Практичний тренажер (30 завдань за 3 рівнями)';

    const tabsHtml = onlyAdvanced ? '' : `
      <div class="tabs-bar">
        ${[1, 2, 3].map(lvl => `
          <button type="button" class="tab-btn ${activePracticeLevel === lvl ? 'active' : ''}" data-lvl="${lvl}">
            Рівень ${lvl} (${lvl === 1 ? 'Початковий' : lvl === 2 ? 'Середній' : 'Високий'}) — 10 завдань
          </button>
        `).join('')}
      </div>
    `;

    return `
      <div class="section-header-banner">
        <h2>${headerTitle}</h2>
        <p>Кожна відповідь перевіряється з поясненням, покроковим розбором та аналізом типової помилки.</p>
      </div>
      ${tabsHtml}
      ${tasks.map((t, index) => {
        const prev = window.ProgressManager.getState().practiceResults[t.id];
        let inputHtml = '';
        if (t.type === 'single') {
          inputHtml = t.options.map((opt, idx) => `
            <label class="option-label"><input type="radio" name="pr_${t.id}" value="${idx}" /><span>${opt}</span></label>
          `).join('');
        } else if (t.type === 'multi') {
          inputHtml = t.options.map((opt, idx) => `
            <label class="option-label"><input type="checkbox" name="pr_${t.id}" value="${idx}" /><span>${opt}</span></label>
          `).join('');
        } else {
          inputHtml = `<input type="text" id="pr_inp_${t.id}" class="input-field" placeholder="${t.type === 'set' ? 'Наприклад: 1, 2, 3 або {1, 2, 3}' : 'Введіть числову відповідь'}" />`;
        }

        return `
          <div class="exercise-card">
            <div class="exercise-header">
              <span class="badge badge-blue">Завдання ${index + 1} • Рівень ${t.level} • ${t.topic}</span>
              <span class="badge ${prev && prev.solved ? 'badge-green' : 'badge-amber'}">${prev && prev.solved ? '✓ Розв’язано' : `Спроб: ${prev ? prev.attempts : 0}`}</span>
            </div>
            <p><strong>${t.prompt}</strong></p>
            <div style="margin-top:10px;">${inputHtml}</div>
            <button type="button" class="btn btn-primary pr-check-btn" data-task="${t.id}" style="margin-top:12px;">Перевірити</button>
            <div class="feedback-box" id="pr_fb_${t.id}"></div>
          </div>
        `;
      }).join('')}
    `;
  }

  function bindPracticeEvents(onlyAdvanced) {
    if (!onlyAdvanced) {
      document.querySelectorAll('[data-lvl]').forEach(btn => {
        btn.addEventListener('click', () => {
          activePracticeLevel = Number(btn.getAttribute('data-lvl'));
          renderCurrentSection();
        });
      });
    }

    document.querySelectorAll('.pr-check-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-task');
        const t = window.ExercisesData.PRACTICE_TASKS.find(x => x.id === id);
        let ok = false;
        let correctDisplay = '';

        if (t.type === 'single') {
          const sel = document.querySelector(`input[name="pr_${t.id}"]:checked`);
          ok = sel && Number(sel.value) === t.answer;
          correctDisplay = t.options[t.answer];
        } else if (t.type === 'multi') {
          const sel = [...document.querySelectorAll(`input[name="pr_${t.id}"]:checked`)].map(i => Number(i.value));
          ok = window.SetsEngine.areSetsEqual(sel, t.answer);
          correctDisplay = t.answer.map(i => t.options[i]).join('; ');
        } else if (t.type === 'set') {
          const raw = document.getElementById(`pr_inp_${t.id}`).value;
          ok = window.SetsEngine.areSetsEqual(raw, t.answer);
          correctDisplay = window.SetsEngine.formatSet(t.answer);
        } else {
          const raw = document.getElementById(`pr_inp_${t.id}`).value.trim();
          ok = raw === String(t.answer);
          correctDisplay = String(t.answer);
        }

        window.ProgressManager.recordPracticeAttempt(id, t.level, ok);
        const fb = document.getElementById(`pr_fb_${t.id}`);
        fb.className = `feedback-box show ${ok ? 'correct' : 'incorrect'}`;
        fb.innerHTML = ok
          ? `<strong>Правильно!</strong> Покроковий розбір: ${t.explanation}`
          : `<strong>Неправильно.</strong> Правильна відповідь: <strong>${correctDisplay}</strong>.<br/><strong>Покроковий розбір:</strong> ${t.explanation}<br/><strong>Типова помилка:</strong> ${t.mistake}`;
        refreshAllIndicators();
      });
    });
  }

  // 11. МІЙ ПРОГРЕС + 12-БАЛЬНА ШКАЛА
  function renderMyProgress() {
    const st = window.ProgressManager.getState();
    const m = window.ProgressManager.computeMetrics();

    return `
      <div class="section-header-banner">
        <h2>Мій прогрес та система оцінювання</h2>
        <p>Прозора аналітика успішності за 12-бальною шкалою з урахуванням ваги кожного розділу.</p>
      </div>

      <div class="grid-3">
        <div class="card">
          <h3>Загальний бал та оцінка</h3>
          <p style="font-size:28px; font-weight:800; color:var(--primary);">${m.grade12} / 12 балів</p>
          <p>Зважений відсоток виконання: <strong>${m.weightedPct}%</strong></p>
          <p class="caption">Усього спроб: ${m.totalAttempts} • Час роботи: ${window.ProgressManager.formatDuration(st.elapsedSeconds)}</p>
        </div>

        <div class="card">
          <h3>Ваги складових оцінки</h3>
          <ul style="padding-left:18px; font-size:16px;">
            <li>Теоретичні мініперевірки — <strong>15%</strong> (${m.theoryPct}%)</li>
            <li>Практичний тренажер — <strong>45%</strong> (${m.practicePct}%)</li>
            <li>Python-лабораторія — <strong>20%</strong> (${m.pyPct}%)</li>
            <li>Підсумковий тест — <strong>20%</strong> (${m.testPct}%)</li>
          </ul>
        </div>

        <div class="card">
          <h3>Шкала переведення у 12 балів</h3>
          <p class="caption">
            1–2 б.: 1–16% • 3–4 б.: 17–33% • 5–6 б.: 34–51% • 7–8 б.: 52–69% • 9–10 б.: 70–87% • 11 б.: 88–94% • 12 б.: 95–100%.
          </p>
          <button type="button" id="btn-reset-progress" class="btn btn-danger btn-sm" style="margin-top:8px;">🗑 Почати роботу заново</button>
        </div>
      </div>

      <div class="card">
        <h3>Результати за рівнями складності практикуму</h3>
        <table class="data-table">
          <thead><tr><th>Рівень</th><th>Виконано завдань</th><th>Відсоток</th></tr></thead>
          <tbody>
            ${m.byLevel.map(l => `<tr><td>Рівень ${l.level}</td><td>${l.solved} / ${l.total}</td><td>${l.pct}%</td></tr>`).join('')}
          </tbody>
        </table>
      </div>
    `;
  }

  function bindMyProgressEvents() {
    document.getElementById('btn-reset-progress')?.addEventListener('click', () => {
      if (confirm('Ви впевнені, що хочете видалити весь локальний прогрес і почати роботу заново?')) {
        window.ProgressManager.resetAll();
        document.getElementById('register-modal')?.classList.remove('hidden');
        refreshAllIndicators();
        renderCurrentSection();
      }
    });
  }

  return { init, navigateTo, refreshAllIndicators };
})();

document.addEventListener('DOMContentLoaded', () => {
  window.AppUI.init();
});
