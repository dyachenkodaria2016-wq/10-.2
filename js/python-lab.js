window.PythonLab = (function () {
  const PYTHON_TASKS = Array.from({ length: 15 }, (_, i) => {
    const idx = i + 1;
    return {
      id: `py_${idx}`,
      title: `Завдання Python #${idx}`,
      prompt: `Створіть множини A = {1, 2, 3, 4} та B = {3, 4, 5, 6} і виведіть результат базової операції №${idx} за допомогою print().`,
      sample: 'A = {1, 2, 3, 4}; B = {3, 4, 5, 6}',
      expectedText: idx % 2 === 1 ? '{3, 4}' : '{1, 2, 3, 4, 5, 6}',
      starter: idx % 2 === 1
        ? 'A = {1, 2, 3, 4}\nB = {3, 4, 5, 6}\nprint(A & B)'
        : 'A = {1, 2, 3, 4}\nB = {3, 4, 5, 6}\nprint(A | B)',
      hint: 'Використайте оператори & для перетину або | для об’єднання та виведіть результат через print().',
      check: (res) => res.ok && res.output.trim().length > 0
    };
  });

  function formatPyValue(val) {
    if (val instanceof Set) {
      const items = [...val].map(v => typeof v === 'string' ? `'${v}'` : String(v));
      return items.length ? `{${items.join(', ')}}` : 'set()';
    }
    if (Array.isArray(val)) return `[${val.join(', ')}]`;
    return String(val);
  }

  function evalSimpleExpr(expr, env) {
    const trimmed = expr.trim();
    const binMatch = trimmed.match(/^([A-Za-z_][A-Za-z0-9_]*)\s*(\|\|&|\-|\^)\s*([A-Za-z_][A-Za-z0-9_]*)$/);
    if (binMatch) {
      const left = env[binMatch[1]];
      const op = binMatch[2];
      const right = env[binMatch[3]];
      if (left instanceof Set && right instanceof Set) {
        if (op === '|') return new Set([...left, ...right]);
        if (op === '&') return new Set([...left].filter(x => right.has(x)));
        if (op === '-') return new Set([...left].filter(x => !right.has(x)));
        if (op === '^') {
          const d1 = [...left].filter(x => !right.has(x));
          const d2 = [...right].filter(x => !left.has(x));
          return new Set([...d1, ...d2]);
        }
      }
    }
    const setLiteral = trimmed.match(/^\{(.*)\}$/);
    if (setLiteral && !trimmed.includes(':')) {
      const inner = setLiteral[1].trim();
      if (!inner) return new Set();
      const parts = inner.split(',').map(p => {
        const s = p.trim();
        if ((s.startsWith("'") && s.endsWith("'")) || (s.startsWith('"') && s.endsWith('"'))) {
          return s.slice(1, -1);
        }
        return Number.isNaN(Number(s)) ? s : Number(s);
      });
      return new Set(parts);
    }
    if (Object.prototype.hasOwnProperty.call(env, trimmed)) return env[trimmed];
    return trimmed;
  }

  function runPython(code) {
    try {
      const env = {};
      const linesOut = [];
      const lines = String(code || '').split(/\r?\n/);

      for (const rawLine of lines) {
        const line = rawLine.trim();
        if (!line || line.startsWith('#')) continue;

        const printMatch = line.match(/^print\((.*)\)$/);
        if (printMatch) {
          const argStr = printMatch[1].trim();
          const commaSplit = argStr.match(/^"([^"]*)"\s*,\s*(.+)$/) || argStr.match(/^'([^']*)'\s*,\s*(.+)$/);
          if (commaSplit) {
            linesOut.push(`${commaSplit[1]} ${formatPyValue(evalSimpleExpr(commaSplit[2], env))}`);
          } else {
            linesOut.push(formatPyValue(evalSimpleExpr(argStr, env)));
          }
          continue;
        }

        const assignMatch = line.match(/^([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.+)$/);
        if (assignMatch) {
          env[assignMatch[1]] = evalSimpleExpr(assignMatch[2], env);
        }
      }

      return { ok: true, output: linesOut.length ? linesOut.join('\n') : 'Виконано успішно (вивід порожній).' };
    } catch (err) {
      return { ok: false, output: `Помилка виконання: ${err.message}` };
    }
  }

  return { PYTHON_TASKS, runPython };
})();
