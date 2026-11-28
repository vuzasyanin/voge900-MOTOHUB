/* All data and images are packaged with the APK. No fetch, remote font or CDN. */
(function () {
  'use strict';
  var D = window.REPAIR, content = document.getElementById('content'), search = document.getElementById('search');
  var lang = new URLSearchParams(location.search).get('lang');
  if (['ru', 'en', 'es'].indexOf(lang) < 0) lang = 'ru';
  document.getElementById('kb-back').href = 'motohub://garage';
  var units = {}, manuals = {}, zoom = 1;
  D.units.forEach(function (u) { units[u.id] = u; });
  D.manuals.forEach(function (m) { manuals[m.id] = m; });
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return {'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[c]; }); }
  function norm(s) { return String(s).toLowerCase().replace(/ё/g, 'е').replace(/[‐‑–—]/g, '-').replace(/\s+/g, ' ').trim(); }
  function link(hash, title, cls) { return '<a class="' + (cls || '') + '" href="#' + hash + '">' + title + '</a>'; }
  function back(hash, title) { return link(hash, '← ' + esc(title), 'back'); }
  function groupName(g) { return g === 'frame' ? 'Мотоцикл' : 'Двигатель KEL900'; }
  function unitTile(u) { return link('unit/' + u.id, '<img loading="lazy" src="' + u.image + '" alt=""><div class="code">' + esc(u.code) + '</div><h3>' + esc(u.name) + '</h3><span class="meta">' + u.parts.length + ' позиций →</span>', 'tile'); }
  function partCard(p, selected) { return '<article id="' + p.id + '" class="part' + (selected === p.id ? ' selected' : '') + '"><div class="part-head"><span class="position">' + esc(p.position) + '</span><h3>' + esc(p.name) + '</h3><span class="quantity">Кол-во: ' + esc(p.quantity || '—') + '</span></div><div class="part-code">' + esc(p.code === '/' ? 'Артикул не указан' : p.code) + '</div>' + (p.notSeparate ? '<div class="part-note">В каталоге: не поставляется отдельно</div>' : '') + '</article>'; }
  function renderHome() {
    content.innerHTML = '<section class="hero"><div class="eyebrow">VOGE · DS900X / LX900-A</div><h1>Всё для ремонта<br>под рукой.</h1><p class="muted">Схемы узлов, детали и заводские руководства в русском переводе.</p><div class="stats"><div><strong>45</strong><span>схем узлов</span></div><div><strong>951</strong><span>позиция каталога</span></div><div><strong>201</strong><span>страница руководств</span></div></div></section><h2>С чего начнём</h2><div class="grid">' +
      link('group/frame', '<div class="eyebrow">28 СХЕМ</div><h2>Мотоцикл</h2><p class="muted">Подвеска, колёса, тормоза, электрика и облицовка.</p><span class="meta">Открыть узлы →</span>', 'tile') +
      link('group/engine', '<div class="eyebrow">17 СХЕМ</div><h2>Двигатель</h2><p class="muted">ГРМ, сцепление, смазка, охлаждение и коробка.</p><span class="meta">Открыть узлы →</span>', 'tile') + '</div><h2>Быстрый доступ</h2><div class="quick">' +
      link('manual/engine/12', 'Моменты затяжки') + link('manual/engine/26', 'Масло и фильтр') + link('unit/frame-338', 'Тормоза') + link('unit/frame-246', 'Задняя подвеска') + link('manual/engine/21', 'Клапанные зазоры') + '</div><h2>Руководства целиком</h2>' + manualCards();
  }
  function manualCards() { return '<div class="grid">' + D.manuals.map(function (m) { return link('book/' + m.id, '<h3>' + esc(m.title) + '</h3><span class="meta">' + m.pages.length + ' страниц · содержание →</span>', 'tile'); }).join('') + '</div>'; }
  function renderGroup(g) {
    if (g !== 'frame' && g !== 'engine') return missing();
    content.innerHTML = back('home', 'Обзор') + '<h1>' + groupName(g) + '</h1><p class="muted">Выбери узел: схема, артикулы и переход к руководству.</p><div class="grid units">' + D.units.filter(function (u) { return u.group === g; }).map(unitTile).join('') + '</div>' + (g === 'engine' ? '<h2>Двигатель в сборе</h2>' + D.extras.map(function (p) { return partCard(p); }).join('') : '');
  }
  function renderUnit(id, selected) {
    var u = units[id]; if (!u) return missing();
    content.innerHTML = back('group/' + u.group, groupName(u.group)) + '<div class="eyebrow">' + esc(u.code) + ' · DS900X</div><h1>' + esc(u.name) + '</h1>' + link('diagram/' + u.id, '<img src="' + u.image + '" alt="Схема: ' + esc(u.name) + '"><span>Увеличить схему ↗</span>', 'diagram-preview') + '<h2>Порядок работ</h2>' +
      (u.manualPage ? link('manual/' + u.group + '/' + u.manualPage, 'Открыть раздел руководства →', 'button primary') : link('book/' + u.group, 'Выбрать раздел руководства →', 'button')) +
      '<h2>Детали на схеме</h2><label class="sr" for="part-search">Поиск в узле</label><input id="part-search" class="part-search" type="search" placeholder="Номер позиции, артикул, название…"><div id="parts" class="parts">' + u.parts.map(function (p) { return partCard(p, selected); }).join('') + '</div>';
    document.getElementById('part-search').addEventListener('input', function (e) {
      var q = norm(e.target.value), found = u.parts.filter(function (p) { return norm(p.position + ' ' + p.code + ' ' + p.name).indexOf(q) !== -1; });
      document.getElementById('parts').innerHTML = found.length ? found.map(function (p) { return partCard(p); }).join('') : '<p class="empty">В этом узле совпадений нет.</p>';
    });
    if (selected) requestAnimationFrame(function () { var el = document.getElementById(selected); if (el) el.scrollIntoView({block: 'center'}); });
  }
  function imageView(src, alt) {
    return '<div class="viewer-tools"><button type="button" data-zoom="-" aria-label="Уменьшить">−</button><button type="button" data-zoom="reset" id="zoom-value">100%</button><button type="button" data-zoom="+" aria-label="Увеличить">+</button><span class="meta">Масштаб + / −, затем прокрутка</span></div><div class="image-scroll" id="image-scroll"><img id="page-image" src="' + src + '" alt="' + esc(alt) + '"></div>';
  }
  function wireZoom() {
    zoom = 1;
    content.querySelectorAll('[data-zoom]').forEach(function (b) { b.addEventListener('click', function () {
      var action = b.getAttribute('data-zoom');
      zoom = action === 'reset' ? 1 : Math.min(4, Math.max(1, zoom + (action === '+' ? .5 : -.5)));
      document.getElementById('page-image').style.width = (zoom * 100) + '%';
      document.getElementById('zoom-value').textContent = (zoom * 100) + '%';
    }); });
  }
  function renderDiagram(id) {
    var u = units[id]; if (!u) return missing();
    content.innerHTML = back('unit/' + id, 'К списку деталей') + '<h1>' + esc(u.name) + '</h1><p class="meta">Позиции на рисунке соответствуют списку деталей узла.</p>' + imageView(u.image, u.name);
    wireZoom();
  }
  function renderBook(id) {
    var m = manuals[id]; if (!m) return missing();
    content.innerHTML = back('manuals', 'Руководства') + '<h1>' + esc(m.title) + '</h1><p class="muted">Русский перевод · ' + m.pages.length + ' страниц. Номера ниже — страницы PDF.</p>' +
      m.chapters.map(function (c) { return link('manual/' + id + '/' + c.start, '<span>' + esc(c.title) + '</span><span class="meta">' + c.start + '–' + c.end + ' →</span>', 'chapter'); }).join('');
  }
  function renderManual(id, page) {
    var m = manuals[id]; if (!m || !/^\d+$/.test(page || '')) return missing();
    var n = +page; if (n < 1 || n > m.pages.length) return missing();
    var p = m.pages[n - 1], chapters = m.chapters.filter(function (c) { return n >= c.start && n <= c.end; });
    content.innerHTML = back('book/' + id, 'Содержание') + '<h1>' + esc(m.title) + '</h1><p class="meta">' + chapters.map(function (c) { return esc(c.title); }).join(' · ') + '</p><form class="viewer-tools" id="page-form">' +
      (n > 1 ? link('manual/' + id + '/' + (n - 1), '←', 'button') : '<button disabled aria-label="Предыдущая страница">←</button>') +
      '<label for="page-number">Страница</label><input id="page-number" type="number" inputmode="numeric" min="1" max="' + m.pages.length + '" value="' + n + '"><span class="meta">из ' + m.pages.length + '</span><button type="submit">Перейти</button>' +
      (n < m.pages.length ? link('manual/' + id + '/' + (n + 1), '→', 'button') : '<button disabled aria-label="Следующая страница">→</button>') + '</form>' + imageView(p.image, m.title + ', страница PDF ' + n) + '<p class="meta">Значения затяжки и предупреждения смотри на странице вместе с названием операции. Нумерация на самом листе может отличаться.</p>';
    wireZoom();
    document.getElementById('page-form').addEventListener('submit', function (e) { e.preventDefault(); var v = +document.getElementById('page-number').value; if (Number.isInteger(v) && v >= 1 && v <= m.pages.length) location.hash = 'manual/' + id + '/' + v; });
  }
  function renderSearch(q) {
    search.value = q;
    var tokens = norm(q).split(' ').filter(Boolean), results = [];
    if (!tokens.length) return renderHome();
    function matches(s) { var n = norm(s); return tokens.every(function (t) { return n.indexOf(t) !== -1; }); }
    D.units.forEach(function (u) {
      if (matches(u.name + ' ' + u.code)) results.push({rank: 1, hash: 'unit/' + u.id, kind: 'Узел · ' + groupName(u.group), title: u.name, detail: u.code});
      u.parts.forEach(function (p) { if (matches(p.name + ' ' + p.code + ' ' + p.position + ' ' + p.english)) results.push({rank: norm(p.code) === norm(q) ? -1 : 2, hash: 'unit/' + u.id + '/' + p.id, kind: 'Деталь · ' + u.name, title: p.name, detail: p.position + ' · ' + p.code}); });
    });
    D.extras.forEach(function (p) { if (matches(p.name + ' ' + p.code)) results.push({rank: 2, hash: 'group/engine', kind: 'Двигатель в сборе', title: p.name, detail: p.code}); });
    D.manuals.forEach(function (m) { m.pages.forEach(function (p) {
      if (matches(p.text)) {
        var at = norm(p.text).indexOf(tokens[0]), start = Math.max(0, at - 45);
        results.push({rank: 3, hash: 'manual/' + m.id + '/' + p.number, kind: 'Руководство · страница PDF ' + p.number, title: m.title, detail: (start ? '…' : '') + p.text.slice(start, start + 180) + '…'});
      }
    }); });
    results.sort(function (a, b) { return a.rank - b.rank; });
    content.innerHTML = '<h1>Результаты поиска</h1><p class="meta">Найдено: ' + results.length + (results.length > 80 ? ' · первые 80, уточни запрос' : '') + '</p>' +
      (results.length ? results.slice(0, 80).map(function (r) { return link(r.hash, '<small>' + esc(r.kind) + '</small><h3>' + esc(r.title) + '</h3><p>' + esc(r.detail) + '</p>', 'result'); }).join('') : '<p class="empty">Совпадений нет. Попробуй часть названия или артикула.</p>');
  }
  function sources() {
    content.innerHTML = back('home', 'Обзор') + '<h1>Материалы DS900X</h1><div class="card"><h3>Каталог деталей</h3><p>45 схем и 951 позиция из сохранённого каталога LX900 и двигателя KEL900. Названия переведены на русский; повторные позиции и варианты сохранены.</p><h3>Руководства по ремонту</h3><p>Мотоцикл LX900-A — 72 страницы. Двигатель KEL900 — 129 страниц. Использован наш перевод заводских руководств от 29.09.2026, с исходной вёрсткой и иллюстрациями. Подписи внутри отдельных рисунков могут остаться на языке оригинала.</p><p>База предназначена для DS900X / LX900-A. Комплектации и ревизии различаются: при подборе детали сверяй её с мотоциклом и каталогом по VIN.</p></div><h2>Исходники в интернете</h2><a class="source-link" href="https://vogerus.ru/parts/model/ds900x/diagrams">Официальный каталог VOGE на русском ↗</a><a class="source-link" href="https://www.voge.hu/letoltesek.php">Руководства официального импортёра ↗</a><p class="meta">Ссылки открываются в браузере. Схемы, списки деталей, поиск и страницы руководств внутри приложения работают без сети.</p>';
  }
  function missing() { content.innerHTML = back('home', 'Обзор') + '<h1>Раздел не найден</h1><p>Вернись к списку узлов или воспользуйся поиском.</p>'; }
  function route() {
    var path; try { path = decodeURIComponent(location.hash.slice(1) || 'home').split('/'); } catch (_) { return missing(); }
    if (path[0] !== 'search') search.value = '';
    document.querySelectorAll('.tabs a').forEach(function (a) { a.classList.toggle('active', a.hash === '#' + path.slice(0, 2).join('/') || (a.hash === '#manuals' && ['book', 'manual'].indexOf(path[0]) !== -1)); });
    switch (path[0]) {
      case 'home': renderHome(); break;
      case 'group': renderGroup(path[1]); break;
      case 'unit': renderUnit(path[1], path[2]); break;
      case 'diagram': renderDiagram(path[1]); break;
      case 'manuals': content.innerHTML = '<h1>Руководства</h1><p class="muted">Все страницы сохранены в приложении. Можно искать по тексту или открыть нужный раздел.</p>' + manualCards(); break;
      case 'book': renderBook(path[1]); break;
      case 'manual': renderManual(path[1], path[2]); break;
      case 'search': renderSearch(path.slice(1).join('/')); break;
      case 'sources': sources(); break;
      default: missing();
    }
    window.scrollTo(0, 0);
  }
  document.getElementById('search-form').addEventListener('submit', function (e) { e.preventDefault(); search.blur(); var q = search.value.trim(); location.hash = q ? 'search/' + encodeURIComponent(q) : 'home'; });
  window.addEventListener('hashchange', route);
  route();
}());
