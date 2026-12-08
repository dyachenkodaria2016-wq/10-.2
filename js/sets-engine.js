window.SetsEngine = (function () {
  function parseSetInput(raw) {
    if (Array.isArray(raw)) {
      return [...new Set(raw.map(x => String(x).trim()).filter(Boolean))];
    }
    if (!raw || typeof raw !== 'string') return [];
    const cleaned = raw.replace(/[{}()\[\]]/g, '');
    const parts = cleaned.split(/[,;\s]+/).map(s => s.trim()).filter(Boolean);
    return [...new Set(parts)];
  }

  function sortSet(arr) {
    return [...arr].sort((a, b) => {
      const na = Number(a), nb = Number(b);
      if (!Number.isNaN(na) && !Number.isNaN(nb)) return na - nb;
      return String(a).localeCompare(String(b), 'uk');
    });
  }

  function formatSet(arr) {
    const s = sortSet(parseSetInput(arr));
    if (s.length === 0) return '∅';
    return `{${s.join(', ')}}`;
  }

  function union(a, b) {
    return sortSet([...new Set([...parseSetInput(a), ...parseSetInput(b)])]);
  }

  function intersection(a, b) {
    const setB = new Set(parseSetInput(b));
    return sortSet([...new Set(parseSetInput(a).filter(x => setB.has(x)))]);
  }

  function difference(a, b) {
    const setB = new Set(parseSetInput(b));
    return sortSet([...new Set(parseSetInput(a).filter(x => !setB.has(x)))]);
  }

  function symmetricDifference(a, b) {
    return union(difference(a, b), difference(b, a));
  }

  function complement(u, a) {
    return difference(u, a);
  }

  function areSetsEqual(a, b) {
    const sa = sortSet(parseSetInput(a));
    const sb = sortSet(parseSetInput(b));
    if (sa.length !== sb.length) return false;
    return sa.every((val, idx) => val === sb[idx]);
  }

  function powerSet(arr) {
    const items = sortSet(parseSetInput(arr));
    let subsets = [[]];
    for (const item of items) {
      const next = subsets.map(sub => [...sub, item]);
      subsets = subsets.concat(next);
    }
    return subsets;
  }

  return {
    parseSetInput,
    sortSet,
    formatSet,
    union,
    intersection,
    difference,
    symmetricDifference,
    complement,
    areSetsEqual,
    powerSet
  };
})();
