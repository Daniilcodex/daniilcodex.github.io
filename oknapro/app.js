'use strict';

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const icon = (name) => '<i data-icon="' + name + '"></i>';
function paintIcons(root = document) {
  $$('i[data-icon]:empty', root).forEach((i) => {
    i.setAttribute('aria-hidden', 'true');
    i.innerHTML =
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">' +
      icons[i.dataset.icon] +
      '</svg>';
  });
}
const profiles = [
  {
    name: 'KBE',
    title: 'Базовый выбор',
    rate: 5200,
    perks: ['Сохранение тепла', 'Доступная цена', 'Гарантия 5 лет'],
    mark: '<path fill="#b3181b" d="M1 1h10v5H6v14h5v5H1zm13 0h8L12 13l10 12h-8L5 13Z"/><path fill="currentColor" d="M24 1h6L20 13l10 12h-6L14 13Z"/>',
    text: 'Для дачи, кухни или квартиры с окнами во двор. Базовый белый профиль с простым уходом и плотным прилеганием створок.',
  },
  {
    name: 'REHAU',
    title: 'Оптимальный',
    rate: 6000,
    perks: ['Высокая теплоизоляция', 'Тишина и комфорт', 'Гарантия 10 лет'],
    mark: '<g fill="none" stroke-width="4" stroke-linecap="round"><path stroke="#338269" d="M4 13A10 10 0 0 1 11 3"/><path stroke="#738984" d="M17 3a10 10 0 0 1 7 11"/><path stroke="#ad2441" d="M21 19a10 10 0 0 1-15 0"/></g>',
    text: 'Для спальни, детской или гостиной. В этой комплектации предусмотрены два контура уплотнения и двухкамерный стеклопакет для защиты от уличного шума.',
  },
  {
    name: 'VEKA',
    title: 'Премиум',
    rate: 7300,
    perks: ['Усиленная рама', 'Энергоэффективность', 'Гарантия 10 лет'],
    mark: '<path fill="#00569c" d="M14 0 28 13 14 26 0 13Z"/><path fill="none" stroke="#fff" d="M14 3 25 13 14 23 3 13Z"/><path stroke="#fff" fill="none" d="m8 10 6 6 6-6m-9 0 3 3 3-3"/>',
    text: 'Для загородного дома и больших оконных проёмов. В расчёт входят усиленное армирование и энергосберегающий стеклопакет.',
  },
];
const logo = (p) =>
  '<div class="logo ' +
  p.name.toLowerCase() +
  '"><svg viewBox="0 0 30 26" aria-hidden="true">' +
  p.mark +
  '</svg>' +
  p.name +
  '</div>';
const perks = (p) => '<ul>' + p.perks.map((s) => '<li>' + icon('check') + s + '</li>').join('') + '</ul>';
$('.profiles').innerHTML = profiles
  .map(
    (p, i) =>
      '<article class="profile ' +
      (i === 1 ? 'popular' : '') +
      '">' +
      (i === 1 ? '<span class="hit">Хит</span>' : '') +
      logo(p) +
      '<h3>' +
      p.title +
      '</h3>' +
      perks(p) +
      '<button class="' +
      (i === 1 ? 'primary' : 'soft') +
      '" data-open="profile:' +
      i +
      '" aria-label="Подробнее о ' +
      p.name +
      '">Подробнее</button></article>',
  )
  .join('');

const footer = $('footer .inner');
const footerNav = $('#nav').cloneNode(true);
footerNav.removeAttribute('id');
footerNav.setAttribute('aria-label', 'Меню в подвале');
$('[aria-current]', footerNav).removeAttribute('aria-current');
footer.prepend($('.brand').cloneNode(true), footerNav);
const theme = $('.theme');
function setTheme(dark) {
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  theme.setAttribute('aria-pressed', String(dark));
}
setTheme(document.documentElement.dataset.theme === 'dark');
theme.onclick = () => {
  setTheme(theme.getAttribute('aria-pressed') !== 'true');
  try {
    localStorage.setItem('oknapro-theme', document.documentElement.dataset.theme);
  } catch {}
};
function toggleMenu(show) {
  $('.burger').setAttribute('aria-expanded', String(show));
  $('#nav').classList.toggle('expanded', show);
  $('.burger').innerHTML = icon(show ? 'x' : 'menu');
  paintIcons($('.burger'));
}
function updateLocation() {
  const hash = location.hash || '#home';
  $$('#nav a').forEach((a) => {
    if (a.hash === hash) a.setAttribute('aria-current', 'location');
    else a.removeAttribute('aria-current');
  });
}
window.addEventListener('hashchange', updateLocation);
updateLocation();

// Деморасчёт учитывает площадь окна, тариф профиля и фурнитуру для каждой створки.
const form = $('#estimate');
const widthField = $('#width'),
  heightField = $('#height'),
  profileField = $('#profile');
const typeNames = ['Одностворчатое', 'Двухстворчатое', 'Трёхстворчатое'];
const rubles = (n) => new Intl.NumberFormat('ru-RU').format(n) + ' ₽';
function estimate() {
  const count = Number(form.elements.type.value);
  const width = widthField.valueAsNumber,
    height = heightField.valueAsNumber;
  const profile = profiles[profileField.value];
  const area = (width * height) / 1e6;
  const price = Math.round((area * profile.rate + count * 1000) / 100) * 100;
  return { count, width, height, profile, area, price };
}
function drawWindow() {
  const valid = widthField.validity.valid && heightField.validity.valid;
  $('#range-error').hidden = valid;
  if (!valid) {
    $('output').textContent = '—';
    $('#heightLabel').textContent = heightField.validity.valid ? heightField.value + ' мм' : '—';
    $('#widthLabel').textContent = widthField.validity.valid ? widthField.value + ' мм' : '—';
    return;
  }
  const { count, width, height, price } = estimate();
  $('#heightLabel').textContent = height + ' мм';
  $('#widthLabel').textContent = width + ' мм';
  $('output').textContent = 'от ' + rubles(price);
  const ratio = Math.min(2.6, Math.max(count * 0.36, width / height));
  const maxWidth = Math.min(280, $('.preview').clientWidth * 0.8);
  const modelWidth = Math.min(160 * ratio, maxWidth);
  $('.model').style.width = modelWidth + 'px';
  $('.model').style.height = Math.max(68, Math.min(160, modelWidth / ratio)) + 'px';
  if ($$('.pane').length !== count) $('.glass').innerHTML = '<span class="pane"></span>'.repeat(count);
}
form.addEventListener('input', drawWindow);
form.onsubmit = (e) => {
  e.preventDefault();
  openPanel('estimate');
};
new ResizeObserver(drawWindow).observe($('.preview'));
drawWindow();

const offers = [
  [
    'Скидка до 30%',
    'на остекление',
    'При остеклении всей квартиры скидка зависит от числа окон и выбранного профиля. Максимальная скидка в этом примере действует на комплект от пяти окон.',
  ],
  [
    'Сетка в подарок',
    'к каждому окну',
    'Для каждого окна с открывающейся створкой в комплект входит одна рамочная москитная сетка.',
  ],
  [
    'Скидка 15%',
    'на вторую лоджию',
    'При одновременном остеклении двух лоджий в одной квартире скидка действует на конструкции для второй лоджии.',
  ],
  [
    'Доставка за 0 ₽',
    'при заказе монтажа',
    'При заказе остекления с монтажом в пределах города доставка окон и комплектующих входит в стоимость.',
  ],
];
const reviews = [
  [
    'Ольга М.',
    'Отличная работа! Замер на следующий день, монтаж за 1 день. Окна качественные, в квартире стало заметно теплее и тише.',
  ],
  [
    'Алексей В.',
    'Остеклили лоджию и сделали отделку под дерево. Понравилось, что заранее показали, где будут открываться створки.',
  ],
  [
    'Ирина К.',
    'Поменяли окна в спальне и детской. Сквозняков больше нет, и даже утром почти не слышно дорогу.',
  ],
];
const services = [
  [
    'home',
    'Пластиковые окна',
    'window',
    'Для кухни, спальни и гостиной подберём размер, профиль и способ открывания. В комплект можно добавить подоконник, откосы и москитную сетку.',
  ],
  [
    'balcony',
    'Остекление балконов и лоджий',
    'panels-top-left',
    'Холодное остекление защитит от осадков. Для утеплённой лоджии подойдут тёплый профиль и энергосберегающие стеклопакеты.',
  ],
  [
    'cottage',
    'Остекление коттеджей и домов',
    'house',
    'Для частных домов предлагаем панорамные окна и выходы на террасу. Подбираем цвет рам под фасад и учитываем расположение комнат.',
  ],
  [
    'office',
    'Офисное остекление',
    'building-2',
    'Светопрозрачные перегородки и двери для переговорных, кабинетов и общих зон. Предусмотрены варианты с матовым стеклом.',
  ],
  [
    'veranda',
    'Остекление веранд',
    'panel-top-open',
    'Раздвижные системы для летних веранд и террас сохраняют вид на сад и оставляют место для мебели.',
  ],
  [
    'facade',
    'Фасадное остекление',
    'layers',
    'Алюминиевые конструкции для фасадов и витрин с подбором стекла и тонировки под архитектуру здания.',
  ],
];
const projects = [
  [
    'bay',
    'Эркер в гостиной',
    'Четыре секции с белым профилем повторяют форму эркера. Широкий подоконник объединил их в одну линию.',
  ],
  [
    'facade',
    'Панорамный фасад',
    'Угловое остекление со стойками из тёмного алюминия и зеркальными стеклопакетами.',
  ],
  [
    'wood',
    'Лоджия с отделкой деревом',
    'Панорамные окна и обшивка из натуральной вагонки для светлой зоны отдыха.',
  ],
  ['cottage', 'Загородный дом', 'Окна в графитовом профиле и угловая веранда с видом на сад.'],
  [
    'office',
    'Переговорная',
    'Прозрачные перегородки разделяют рабочие места и переговорную, сохраняя дневной свет.',
  ],
  ['veranda', 'Выход на террасу', 'Высокие раздвижные двери и низкий порог соединяют гостиную с террасой.'],
];
function renderReview(i) {
  const [name, copy] = reviews[i];
  return (
    '<article class="review-card"><img width="46" height="46" src="assets/avatar-' +
    i +
    '.webp" alt=""><div><strong>' +
    name +
    '</strong><div class="stars" role="img" aria-label="5 из 5">' +
    icon('star').repeat(5) +
    '</div><p>' +
    copy +
    '</p></div></article>'
  );
}
function tile(item, i, service = false) {
  const [photo, title, symbol] = item;
  const label = service
    ? '<span>' + icon(symbol) + title + icon('arrow-right') + '</span>'
    : '<span class="zoom">' + icon('zoom-in') + '</span>';
  return (
    '<button class="photo ' +
    (service ? 'service' : '') +
    '" data-open="' +
    (service ? 'service:' : 'project:') +
    i +
    '" aria-label="' +
    title +
    '"><img src="assets/' +
    photo +
    '.webp" alt="" width="506" height="335">' +
    label +
    '</button>'
  );
}

const mobile = matchMedia('(max-width:760px)');
const wrap = (n, length) => ((n % length) + length) % length;
function createSlider(id, items, render, dots = true) {
  const el = $('#' + id);
  let page = 0,
    startX,
    startY,
    ready = false;
  el.insertAdjacentHTML(
    'beforeend',
    '<button class="prev control" aria-label="Назад">' +
      icon('chevron-left') +
      '</button><button class="next control" aria-label="Вперёд">' +
      icon('chevron-right') +
      '</button>' +
      (dots ? '<div class="dots"></div>' : ''),
  );
  function show(n) {
    page = wrap(n, items.length);
    const target = render(page, el);
    paintIcons(target);
    if (ready && !matchMedia('(prefers-reduced-motion: reduce)').matches)
      target.animate(
        [
          { opacity: 0.55, transform: 'translateX(5px)' },
          { opacity: 1, transform: 'none' },
        ],
        { duration: 280, easing: 'ease-out' },
      );
    $$('.dots button', el).forEach((btn, i) => btn.setAttribute('aria-pressed', String(i === page)));
  }
  if (dots) {
    items.forEach((_, i) => {
      const btn = document.createElement('button');
      btn.setAttribute('aria-label', 'Перейти к слайду ' + (i + 1));
      btn.onclick = () => show(i);
      $('.dots', el).append(btn);
    });
  }
  $('.prev', el).onclick = () => show(page - 1);
  $('.next', el).onclick = () => show(page + 1);
  el.addEventListener(
    'touchstart',
    (e) => {
      startX = e.touches[0].clientX;
      startY = e.touches[0].clientY;
    },
    { passive: true },
  );
  el.addEventListener(
    'touchend',
    (e) => {
      const dx = e.changedTouches[0].clientX - startX,
        dy = e.changedTouches[0].clientY - startY;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) show(page - Math.sign(dx));
    },
    { passive: true },
  );
  if (id === 'services' || id === 'projects') mobile.addEventListener('change', () => show(page));
  show(0);
  ready = true;
  return () => page;
}
const currentOffer = createSlider('offers', offers, (i, el) => {
  const copy = $('.offer-copy', el);
  copy.innerHTML = '<strong>' + offers[i][0] + '</strong>' + offers[i][1];
  return copy;
});
createSlider('reviews', reviews, (i, el) => {
  $('.review', el).innerHTML = renderReview(i);
  return $('.review', el);
});
function gallery(items, service) {
  return (page, el) => {
    const target = $('.tiles', el);
    const count = mobile.matches ? 2 : service ? 4 : 3;
    target.innerHTML = Array.from({ length: count }, (_, n) => {
      const idx = (page + n) % items.length;
      return tile(items[idx], idx, service);
    }).join('');
    return target;
  };
}
createSlider('services', services, gallery(services, true), false);
createSlider('projects', projects, gallery(projects, false));
paintIcons();

// Значки появляются по мере прокрутки, после первой отрисовки страницы.
window.addEventListener('load', () => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const observer = new IntersectionObserver((entries) => {
    entries
      .filter((entry) => entry.isIntersecting)
      .forEach(({ target }, index) => {
        observer.unobserve(target);
        target.animate(
          [
            { transform: 'translateY(4px) scale(.84)' },
            { transform: 'translateY(-1px) scale(1.05)' },
            { transform: 'none' },
          ],
          { duration: 420, delay: (index % 6) * 55, easing: 'ease-out' },
        );
      });
  });
  $$('header i,main i,footer i').forEach((el) => observer.observe(el));
});

// Все сценарии завершаются внутри страницы. Поля с контактными данными отсутствуют.
const dialog = $('dialog');
const content = $('#content');
const heading = (title, symbol) =>
  '<div class="title">' + icon(symbol) + '<h2 id="modal-heading">' + title + '</h2></div>';
const action = (label, route, kind = 'primary') =>
  '<button class="' +
  kind +
  '" ' +
  (route ? 'data-open="' + route + '"' : 'data-close') +
  '>' +
  label +
  '</button>';
const notice =
  '<p class="notice"><b>Это демонстрационный вариант сайта.</b>Оформить реальный заказ нельзя. Заявка никуда не отправляется, замерщик не приедет.</p>';
const bookingButton = action('Вызвать замерщика', 'measure');
const estimateButton = action('Рассчитать стоимость', 'calculate');
const channels = ['Telegram', 'ВКонтакте', 'WhatsApp'];
const steps = [
  [
    'Бесплатный замер',
    'tape',
    'Специалист измеряет проём, проверяет состояние стен и помогает выбрать профиль и направление открывания. На одно окно обычно уходит 15–20 минут.',
  ],
  [
    'Изготовление от 3 дней',
    'factory',
    'По размерам проёма нарезаем и свариваем профиль, устанавливаем стеклопакет и фурнитуру. Перед доставкой проверяем геометрию рамы и ход створок.',
  ],
  [
    'Монтаж от 1 дня',
    'wrench',
    'Снимаем старые рамы, выравниваем и закрепляем новые окна, герметизируем швы и регулируем фурнитуру. Срок зависит от числа и размера проёмов.',
  ],
];
const benefits = [
  steps[0],
  steps[2],
  [
    'Гарантия до 10 лет',
    'shield-check',
    'В этом примере для базовой комплектации KBE предусмотрено 5 лет гарантии, а для REHAU и VEKA — 10 лет. Сравните их в калькуляторе.',
  ],
  ['Собственное производство', 'layers', steps[1][2]],
];
function booking() {
  const days = Array.from({ length: 7 }, (_, i) => {
    const date = new Date();
    date.setDate(date.getDate() + i + 1);
    return '<option>' + date.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long' }) + '</option>';
  }).join('');
  return (
    heading('Бесплатный замер', 'calendar-check') +
    '<p>Выберите удобный день и время для примера.</p><div class="booking"><label>День<select id="day">' +
    days +
    '</select></label><label>Время<select id="time"><option>09:00 – 12:00</option><option>12:00 – 15:00</option><option>15:00 – 18:00</option><option>18:00 – 20:00</option></select></label></div>' +
    notice +
    action('Подтвердить выбор', 'confirm')
  );
}
function summary() {
  const { count, width, height, price, profile, area } = estimate();
  const values = [
    ['Окно', typeNames[count - 1]],
    ['Размер', width + ' × ' + height + ' мм'],
    ['Площадь', area.toLocaleString('ru-RU', { maximumFractionDigits: 2 }) + ' м²'],
    ['Профиль', profile.name],
    ['Стоимость', 'от ' + rubles(price)],
  ];
  return (
    heading('Расчёт стоимости', 'calculator') +
    '<p>Предварительная цена конструкции без доставки и монтажа.</p>' +
    values
      .map(([label, value]) => '<div class="result">' + label + '<strong>' + value + '</strong></div>')
      .join('') +
    notice +
    action('Оформить заказ', 'order') +
    action('Изменить параметры', null, 'soft')
  );
}
function panel(route, i) {
  switch (route) {
    case 'estimate':
      return summary();
    case 'profile': {
      const p = profiles[i];
      return (
        heading(p.title, 'layers') +
        logo(p) +
        '<p>' +
        p.text +
        '</p>' +
        perks(p) +
        action('Выбрать ' + p.name, 'choose:' + i)
      );
    }
    case 'benefit':
    case 'step': {
      const [title, symbol, copy] = (route === 'step' ? steps : benefits)[i];
      return (
        heading(title, symbol) +
        '<p>' +
        copy +
        '</p>' +
        bookingButton +
        action('К калькулятору', 'calculate', 'soft')
      );
    }
    case 'offer': {
      const [name, sub, copy] = offers[currentOffer()];
      return (
        heading(name + ' ' + sub, 'gift') +
        '<p>' +
        copy +
        '</p>' +
        notice +
        action('Воспользоваться акцией', 'measure')
      );
    }
    case 'service': {
      const [pic, title, symbol, copy] = services[i];
      return (
        heading(title, symbol) +
        '<img class="cover" src="assets/' +
        pic +
        '.webp" alt=""><p>' +
        copy +
        '</p>' +
        estimateButton +
        action('Вызвать замерщика', 'measure', 'soft')
      );
    }
    case 'project': {
      const [pic, title, copy] = projects[i];
      return (
        heading(title, 'window') +
        '<img class="cover" src="assets/' +
        pic +
        '.webp" alt="' +
        title +
        '"><p>' +
        copy +
        '</p><div class="project-tools">' +
        action(icon('arrow-left') + 'Назад', 'project:' + wrap(i - 1, projects.length), 'soft') +
        '<span>' +
        (i + 1) +
        ' / ' +
        projects.length +
        '</span>' +
        action('Далее' + icon('arrow-right'), 'project:' + wrap(i + 1, projects.length), 'soft') +
        '</div>' +
        action('Все проекты', 'projects', 'soft') +
        bookingButton
      );
    }
    case 'projects':
      return (
        heading('Наши работы', 'briefcase-business') +
        '<div class="project-grid">' +
        projects.map((p, j) => tile(p, j)).join('') +
        '</div>'
      );
    case 'reviews':
      return heading('Отзывы клиентов', 'message-circle') + reviews.map((_, j) => renderReview(j)).join('');
    case 'contacts':
      return (
        heading('Контакты', 'phone') +
        '<p class="contacts">+7 (800) 555-24-60</p><p>Телефон и мессенджеры показаны для примера. Звонки и отправка сообщений отключены.</p><div class="channels">' +
        channels.map((c, j) => action(c, 'social:' + j, 'soft')).join('') +
        '</div>' +
        notice +
        bookingButton
      );
    case 'social':
      return (
        heading(channels[i], ['send', 'vk', 'message-circle-more'][i]) +
        '<p>Чат с менеджером доступен только на реальном сайте. Сообщение не отправлено.</p>' +
        notice +
        action('К контактам', 'contacts')
      );
    case 'measure':
      return booking();
    case 'confirm':
      return (
        heading('Заявка не отправлена', 'info') +
        '<p>Вы выбрали ' +
        $('#day').value +
        ', ' +
        $('#time').value +
        '. Время не забронировано.</p>' +
        notice +
        action('Понятно')
      );
    case 'order':
      return (
        heading('Заказ не оформлен', 'info') +
        notice +
        action('Вернуться к расчёту', 'estimate', 'soft') +
        action('Понятно')
      );
    case 'demo':
      return (
        heading('О сайте', 'info') +
        notice +
        '<p class="notice">Цены, акции, гарантии, отзывы и примеры работ приведены для демонстрации интерфейса. Фотографии созданы с помощью ИИ.</p>' +
        action('Понятно')
      );
  }
}
function openPanel(key) {
  const [route, idx] = key.split(':'),
    i = Number(idx);
  if (route === 'choose' || route === 'calculate') {
    if (route === 'choose') {
      profileField.value = String(i);
      drawWindow();
    }
    dialog.close();
    location.hash = 'calculator';
    $('#calculator').scrollIntoView({ block: 'start' });
    (route === 'choose' ? profileField : widthField).focus({ preventScroll: true });
    return;
  }
  content.innerHTML = panel(route, i);
  dialog.dataset.route = key;
  paintIcons(content);
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
  $('.dismiss').focus({ preventScroll: true });
}
document.addEventListener('click', (e) => {
  if (e.target.closest('.burger')) {
    toggleMenu(!$('#nav').classList.contains('expanded'));
    return;
  }
  if ($('#nav').classList.contains('expanded')) toggleMenu(false);
  const target = e.target.closest('[data-open]');
  if (target) {
    e.preventDefault();
    openPanel(target.dataset.open);
  } else if (e.target === dialog || e.target.closest('[data-close]')) dialog.close();
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && $('#nav').classList.contains('expanded')) {
    toggleMenu(false);
    $('.burger').focus();
  }
  if (
    dialog.open &&
    dialog.dataset.route.startsWith('project:') &&
    ['ArrowLeft', 'ArrowRight'].includes(e.key)
  ) {
    e.preventDefault();
    const next = Number(dialog.dataset.route.split(':')[1]) + (e.key === 'ArrowRight' ? 1 : -1);
    openPanel('project:' + wrap(next, projects.length));
  }
});
