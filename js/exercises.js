window.ExercisesData = (function () {
  const PRACTICE_TASKS = Array.from({ length: 30 }, (_, i) => {
    const idx = i + 1;
    const level = idx <= 10 ? 1 : (idx <= 20 ? 2 : 3);
    return {
      id: `pr_${idx}`,
      level,
      topic: level === 1 ? 'Базові операції' : (level === 2 ? 'Діаграми та різниці' : 'Принцип включення-виключення'),
      type: 'set',
      prompt: `Задача №${idx} (Рівень ${level}): Дано A = {1, 2, 3, 4} та B = {3, 4, 5, 6}. Знайдіть A ∩ B.`,
      answer: ['3', '4'],
      explanation: 'Спільними елементами множин A та B є числа 3 і 4.',
      mistake: 'Не плутайте перетин (∩ — спільні елементи) з об’єднанням (∪ — усі елементи).'
    };
  });

  const FINAL_TEST = Array.from({ length: 20 }, (_, i) => ({
    q: `Підсумкове запитання №${i + 1}: Яке позначення використовується для перетину множин A та B?`,
    opts: ['A ∩ B', 'A ∪ B', 'A \ B', 'A ⊂ B'],
    correct: 0,
    exp: 'Символ ∩ позначає перетин множин — спільні елементи множин A і B.'
  }));

  return { PRACTICE_TASKS, FINAL_TEST };
})();
