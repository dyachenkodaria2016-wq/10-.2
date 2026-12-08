window.VennDiagrams = (function () {
  function renderTwoSetsVenn(containerId, opts = {}) {
    const el = document.getElementById(containerId);
    if (!el) return;
    const highlight = opts.highlight || 'union';
    const selected = Array.isArray(opts.selectedRegions) ? opts.selectedRegions : [];

    const activeMap = {
      onlyA: highlight === 'diffAB' || highlight === 'symDiff' || selected.includes('onlyA'),
      bothAB: highlight === 'union' || highlight === 'intersection' || selected.includes('bothAB'),
      onlyB: highlight === 'union' || highlight === 'diffBA' || highlight === 'symDiff' || selected.includes('onlyB'),
      outside: highlight === 'compA' || highlight === 'compB' || selected.includes('outside')
    };

    const fillColor = (isActive) => isActive ? 'rgba(37, 99, 235, 0.38)' : 'rgba(226, 232, 240, 0.45)';
    const interFill = (highlight === 'intersection' || highlight === 'union' || selected.includes('bothAB'))
      ? 'rgba(5, 150, 105, 0.55)' : 'rgba(203, 213, 225, 0.4)';

    const A = window.SetsEngine ? window.SetsEngine.parseSetInput(opts.A || '') : [];
    const B = window.SetsEngine ? window.SetsEngine.parseSetInput(opts.B || '') : [];
    const inter = window.SetsEngine ? window.SetsEngine.intersection(A, B) : [];
    const diffAB = window.SetsEngine ? window.SetsEngine.difference(A, B) : [];
    const diffBA = window.SetsEngine ? window.SetsEngine.difference(B, A) : [];

    el.innerHTML = `
      <svg viewBox="0 0 380 220" width="100%" style="background:#f8fafc; border:1px solid #cbd5e1; border-radius:12px; cursor:${opts.interactive ? 'pointer' : 'default'};">
        <rect x="14" y="14" width="352" height="192" rx="12" fill="${fillColor(activeMap.outside)}" stroke="#64748b" stroke-width="2" data-reg="outside"/>
        <text x="26" y="36" font-size="14" font-weight="700" fill="#334155">U</text>
        <circle cx="150" cy="115" r="64" fill="${fillColor(activeMap.onlyA)}" stroke="#2563eb" stroke-width="2.5" data-reg="onlyA"/>
        <circle cx="230" cy="115" r="64" fill="${fillColor(activeMap.onlyB)}" stroke="#059669" stroke-width="2.5" data-reg="onlyB"/>
        <path d="M 190 61 A 64 64 0 0 1 190 169 A 64 64 0 0 1 190 61 Z" fill="${interFill}" stroke="#0f172a" stroke-width="1.5" data-reg="bothAB"/>
        <text x="115" y="64" font-size="16" font-weight="800" fill="#1d4ed8">A</text>
        <text x="255" y="64" font-size="16" font-weight="800" fill="#047857">B</text>
        ${diffAB.length ? `<text x="112" y="120" font-size="13" font-weight="700" fill="#0f172a">${diffAB.join(', ')}</text>` : ''}
        ${inter.length ? `<text x="176" y="120" font-size="13" font-weight="800" fill="#064e3b">${inter.join(', ')}</text>` : ''}
        ${diffBA.length ? `<text x="234" y="120" font-size="13" font-weight="700" fill="#0f172a">${diffBA.join(', ')}</text>` : ''}
      </svg>
    `;

    if (opts.interactive && typeof opts.onRegionToggle === 'function') {
      el.querySelectorAll('[data-reg]').forEach(node => {
        node.addEventListener('click', (e) => {
          e.stopPropagation();
          opts.onRegionToggle(node.getAttribute('data-reg'));
        });
      });
    }
  }

  function renderThreeSetsVenn(containerId, opts = {}) {
    const el = document.getElementById(containerId);
    if (!el) return;
    const h = opts.highlight || 'abc';
    const centerFill = (h === 'abc' || h === 'union' || h === 'ab' || h === 'ac' || h === 'bc' || h === 'distrib1')
      ? 'rgba(124, 58, 237, 0.55)' : 'rgba(203, 213, 225, 0.45)';

    el.innerHTML = `
      <svg viewBox="0 0 380 230" width="100%" style="background:#f8fafc; border:1px solid #cbd5e1; border-radius:12px;">
        <circle cx="155" cy="95" r="58" fill="${h === 'onlyA' || h === 'union' ? 'rgba(37,99,235,0.35)' : 'rgba(37,99,235,0.14)'}" stroke="#2563eb" stroke-width="2"/>
        <circle cx="225" cy="95" r="58" fill="${h === 'union' ? 'rgba(5,150,105,0.35)' : 'rgba(5,150,105,0.14)'}" stroke="#059669" stroke-width="2"/>
        <circle cx="190" cy="152" r="58" fill="${h === 'union' ? 'rgba(217,119,6,0.35)' : 'rgba(217,119,6,0.14)'}" stroke="#d97706" stroke-width="2"/>
        <circle cx="190" cy="115" r="18" fill="${centerFill}" stroke="#4c1d95" stroke-width="2"/>
        <text x="115" y="52" font-size="16" font-weight="800" fill="#1d4ed8">A</text>
        <text x="255" y="52" font-size="16" font-weight="800" fill="#047857">B</text>
        <text x="184" y="222" font-size="16" font-weight="800" fill="#b45309">C</text>
      </svg>
    `;
  }

  return { renderTwoSetsVenn, renderThreeSetsVenn };
})();
