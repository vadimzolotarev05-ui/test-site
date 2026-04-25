// ═══════════════════════════════════════════════════════
// МОДУЛЬНАЯ СИСТЕМА ЗАГРУЗКИ СЕКЦИЙ
// ═══════════════════════════════════════════════════════

// Кэш загруженных секций
const sectionCache = {};
let currentSection = 'main';

// Карта секций и их файлов
const SECTION_MAP = {
  'main': 'sections/main.html',
  'anno': 'sections/anno.html',
  'r1': 'sections/r1.html',
  'r2': 'sections/r2.html',
  'r3': 'sections/r3.html',
  'r4': 'sections/r4.html',
  'r5': 'sections/r5.html',
  'r6': 'sections/r6.html',
  'r7': 'sections/r7.html',
  'r8': 'sections/r8.html',
  'p1': 'sections/p1.html',
  'p2': 'sections/p2.html',
  'p3': 'sections/p3.html',
  'p4': 'sections/p4.html',
  'p5': 'sections/p5.html',
  'p6': 'sections/p6.html',
  'p7': 'sections/p7.html',
  'p8': 'sections/p8.html',
  't1': 'sections/t1.html',
  't2': 'sections/t2.html',
  't3': 'sections/t3.html',
  't4': 'sections/t4.html',
  't5': 'sections/t5.html',
  't6': 'sections/t6.html',
  't7': 'sections/t7.html',
  't8': 'sections/t8.html',
  'trainers': 'sections/trainers.html',
  'flash': 'sections/flash.html',
  'match': 'sections/match.html',
  'blitz': 'sections/blitz.html',
  'fillword': 'sections/fillword.html',
  'sorter': 'sections/sorter.html',
  'oddone': 'sections/oddone.html',
  'gloss': 'sections/gloss.html',
  'sources': 'sections/sources.html'
};

// Загрузка секции
async function loadSection(id) {
  // Проверяем кэш
  if (sectionCache[id]) {
    return sectionCache[id];
  }

  const file = SECTION_MAP[id];
  if (!file) {
    console.error(`Секция ${id} не найдена в карте`);
    return `<div style="text-align:center;padding:40px;"><h2>❌ Секция не найдена</h2><p>ID: ${id}</p></div>`;
  }

  try {
    const response = await fetch(file);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const html = await response.text();
    sectionCache[id] = html;
    return html;
  } catch (error) {
    console.error(`Ошибка загрузки ${file}:`, error);
    return `<div style="text-align:center;padding:40px;color:var(--fail);">
      <h2>⚠️ Ошибка загрузки</h2>
      <p>Не удалось загрузить секцию: ${id}</p>
      <p style="font-size:.85rem;color:var(--muted);">Файл: ${file}</p>
    </div>`;
  }
}

// Показать секцию (переопределяем функцию из app.js)
const originalShow = window.show;
window.show = async function(id) {
  currentSection = id;
  
  // Показываем индикатор загрузки
  const container = document.getElementById('contentContainer');
  container.innerHTML = `
    <div style="text-align:center;padding:60px 20px;color:var(--muted);">
      <div style="font-size:3rem;margin-bottom:20px;animation:pulse 1.5s infinite;">⏳</div>
      <p>Загрузка секции...</p>
    </div>
  `;

  // Загружаем секцию
  const html = await loadSection(id);
  container.innerHTML = html;

  // Прокручиваем наверх
  window.scrollTo({top: 0, behavior: 'smooth'});
  history.replaceState(null, '', '#' + id);

  // Вызываем оригинальные обработчики (для тренажёров)
  if (typeof originalShow === 'function') {
    try {
      // Вызываем только логику инициализации тренажёров
      if (id === 'flash' && typeof initFlash === 'function' && flashDeck.length === 0) initFlash();
      if (id === 'match' && typeof initMatch === 'function' && matchPairs.length === 0) initMatch();
      if (id === 'blitz' && typeof initBlitz === 'function' && bzDeck.length === 0) initBlitz();
      if (id === 'fillword' && typeof initFillWord === 'function' && fwDeck.length === 0) initFillWord();
      if (id === 'sorter' && typeof initSorter === 'function' && !sorterTask) initSorter();
      if (id === 'oddone' && typeof initOddOne === 'function' && ooDeck.length === 0) initOddOne();
      if (id === 'gloss' && document.getElementById('glossContainer')) {
        // Инициализация глоссария
        const gc = document.getElementById('glossContainer');
        if (gc && gc.children.length === 0 && typeof glossData !== 'undefined') {
          Object.entries(glossData).forEach(([letter, terms]) => {
            const g = document.createElement('div'); g.className = 'gloss-group';
            const l = document.createElement('div'); l.className = 'gloss-letter';
            l.innerHTML = `${letter} <span class="arrow">▼</span>`;
            const items = document.createElement('div'); items.className = 'gloss-items';
            terms.forEach(([t, d]) => {
              const p = document.createElement('p');
              p.innerHTML = `<strong>${t}</strong> — ${d}`;
              items.appendChild(p);
            });
            l.onclick = () => {
              const open = items.style.display === 'block';
              items.style.display = open ? 'none' : 'block';
              l.classList.toggle('open', !open);
            };
            g.appendChild(l); g.appendChild(items); gc.appendChild(g);
          });
        }
      }
    } catch (e) {
      console.warn('Ошибка инициализации секции:', e);
    }
  }

  // Обновляем прогресс-бар чтения
  setTimeout(() => {
    if (typeof updateReadBar === 'function') updateReadBar(id);
  }, 100);
};

// Загружаем главную страницу при старте
window.addEventListener('DOMContentLoaded', () => {
  const hash = location.hash.replace('#', '');
  const startSection = hash && SECTION_MAP[hash] ? hash : 'main';
  show(startSection);
});

// Предзагрузка популярных секций (опционально)
setTimeout(() => {
  ['r1', 'p1', 't1', 'gloss'].forEach(id => loadSection(id));
}, 2000);
